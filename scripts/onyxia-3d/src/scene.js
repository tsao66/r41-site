// 三個階段連成一條時間軸。所有東西都由時間 t 算出來，所以可以拖曳、慢放、跳段。單位：碼。x 東、z 南。
import * as THREE from 'three';
import { V, TAU, clamp, lerp, smooth, ramp, pulse, hash, track, merge, Tube, vecs, curve } from './util.js';
import { Dragon } from './dragon.js';
import { LINES, DUR, at } from './script.js';

export const ROLE = { tank: { c: '#5c9be6', n: '坦克' }, heal: { c: '#4fc973', n: '補師' }, melee: { c: '#ef6a5f', n: '近戰' }, ranged: { c: '#c08af0', n: '遠程' } };

/* ---------- 房間 ---------- */
const lobe = (a, c, w) => { let d = Math.abs(((a - c + Math.PI * 3) % TAU) - Math.PI); return d < w ? .5 + .5 * Math.cos(d / w * Math.PI) : 0; };
export const roomR = a => 53 + Math.sin(a * 3 + 1) * 1.2 + Math.sin(a * 7) * .8 + 15 * lobe(a, 0, .5) + 15 * lobe(a, Math.PI, .5) + 34 * lobe(a, Math.PI / 2, .17);
const DIR = V(1, 0, 1).normalize();               // 深呼吸：西北 → 東南
const side = (x, z) => x * DIR.z - z * DIR.x;     // 離火線中線的距離（正＝東北側）
export const HALF = 35;

/* ---------- 時間點 ---------- */
const T = {
  tankRun: at('enter', .3), tankSet: at('enter', .95), breath1: at('flank', .42), sweep: at('tail', .36), land1: at('tail', .52), hatch1: at('tail', .55), knock: at('knock', .12), knockEnd: at('knock', .3), wrong: at('threat', .5), wrongFire: at('threat', .68),
  hatch3: at('brood', .15), brood3: at('pull', .2), roar: at('roar', .16), fearEnd: at('roar', .16) + 4, ward: at('ward', .1), lava: at('lava', .1), dead: at('burn', 1) + .1,
  shotA: at('ball', .1), shotB: at('ball', .58), hatch: at('whelp', .25), whelpDead: at('guard', .3), guardIn: at('guard', .12), guardAt: at('guard', .72),
  nova: at('nova', .1), novaHit: at('nova', .62), guardDead: at('ready', .25), fly: at('inhale', 0), edge: at('inhale', .24), inhale: at('inhale', .3), move: at('dodge', .06), safe: at('dodge', .55),
  breath: at('dodge', .66), breathEnd: at('back', .12), home: at('back', .25), homeEnd: at('back', 1), descend: at('land', .15)
};
export const TIMES = T, FIRE = { DIR, side };

/* ---------- 地裂：地板貼圖和岩漿噴發共用同一組線 ---------- */
export const CRACKS = Array.from({ length: 19 }, (_, i) => { let x = hash(i + 210), y = hash(i + 260), q = hash(i + 300) * TAU; const w = [[-47, -14, .3], [-34, 30, .6], [2, 36, .35], [-22, -34, 2.6]][i - 15]; if (w) { x = w[0] / 176 + .5; y = .5 - w[1] / 176; q = w[2]; } const l = [[x, y]]; for (let k = 0; k < 11; k++) { q += (hash(i * 13 + k) - .5) * 1.5; x += Math.cos(q) * .0254; y += Math.sin(q) * .0254; l.push([x, y]); } return l; });
const CW = CRACKS.flatMap(l => l.slice(1).flatMap((b, i) => [0, .25, .5, .75].map(f => [(lerp(l[i][0], b[0], f) - .5) * 176, (.5 - lerp(l[i][1], b[1], f)) * 176]))).filter(([x, z]) => Math.hypot(x, z) < 51);
export const crackDist = (x, z) => { let m = 1e9; for (const c of CW) m = Math.min(m, Math.hypot(c[0] - x, c[1] - z)); return m; };
const offCrack = (x, z) => { for (let n = 0; n < 40 && crackDist(x, z) < 3.4; n++) { let b = CW[0], m = 1e9; for (const c of CW) { const d = Math.hypot(c[0] - x, c[1] - z); if (d < m) { m = d; b = c; } } const a = Math.atan2(z - b[1], x - b[0]); x += Math.cos(a) * .5; z += Math.sin(a) * .5; } return [x, z]; };

/* ---------- 團員走位 ---------- */
export function makeRaid() {
  const R = [];
  // 一階段：在通道排隊 → 沿兩側弧線進場 → 站到側面（也就是二階段的起點）
  const add = (role, x, z, o = {}) => {
    const id = R.length, r = { id, role, keys: [], start: [x, z], ...o }, q = id % 40; R.push(r); if (o.gt === 1) { r.keys = [[0, 0, 53]]; const P = [[0, 53], [9, 34], [17, 12], [16, -14], [9, -34], [0, -42]]; path(r, T.tankRun, T.tankSet, P); return r; }
    const s = x >= 0 ? 1 : -1, cx = ((q % 5) - 2) * 2, cz = 58 + Math.floor(q / 5) * 2.7; r.keys = [[0, cx, cz]];
    const a = at('goin', .05) + (cz - 58) * .06; path(r, a, a + 5.4, [[cx, cz], [s * 5, 49], [s * 27, 36], [s * 35, 14], [s * Math.max(27, Math.abs(x)), Math.min(4, z + 12)], [x, z]]); return r;
  };
  const path = (r, a, b, pts) => { const n = 26, v = curve(pts.map(p => V(p[0], 0, p[1])), n, vecs(n)); v.forEach((p, i) => { if (i) r.keys.push([lerp(a, b, i / (n - 1)), p.x, p.z, 'l']); else if (a > 0) r.keys.push([a, p.x, p.z]); }); };
  const lifts = R.lifts = []; const pre = r => { // 一階段示範：被掃飛的人、被打飛的主坦
    if (r.id === R.vict) { const [x, z] = r.start; go(r, at('flank', .85), at('tail', .28), 5, 4); go(r, T.sweep, T.land1, 48, 3); go(r, at('knock', .1), at('knock', .75), x, z); lifts.push([r.id, T.sweep, T.land1, 9]); }
    if (r.gt === 1) { go(r, T.knock, T.knockEnd, -13, -45); go(r, at('knock', .62), at('knock', .92), 0, -42); lifts.push([r.id, T.knock, T.knockEnd, 7]); }
  };
  const go = (r, a, b, x, z) => { const l = r.keys[r.keys.length - 1]; if (a > l[0]) r.keys.push([a, l[1], l[2]]); r.keys.push([b, x, z]); };
  // 26 名遠程與補師：間隔 11 碼的蜂巢格
  const slots = []; for (let j = -4; j <= 4; j++) for (let i = -5; i <= 5; i++) { const x = (i + (j & 1) * .5) * 11.4, z = j * 10 - 1; const r = Math.hypot(x * 1.08, z); if (r < 41 && r > 8) slots.push([x, z]); }
  slots.sort((a, b) => Math.hypot(...a) - Math.hypot(...b)); const use = slots.slice(0, 26);
  const cnt = { 1: 0, '-1': 0 }; use.forEach(([x, z], i) => { // 開場擠在龍的兩側，然後散開
    const s = x >= 0 ? 1 : -1, r = add(i % 5 < 2 ? 'heal' : 'ranged', s * (15.5 + (cnt[s] % 4) * 4.1 + hash(i) * .8), -27 + Math.floor(cnt[s]++ / 4) * 5.4 + hash(i + 50), { slot: [x, z] }); if (R.vict === undefined && s > 0) R.vict = r.id; pre(r);
    go(r, at('spread', .2) + hash(i) * .8, at('spread', .85) + hash(i) * .5, x, z);
  });
  // 兩側各一名副坦＋五名近戰
  for (const s of [-1, 1]) {
    const t = add('tank', s * (s > 0 ? 8 : 12), s > 0 ? -38 : -13, { off: s }); go(t, at('up', .55), at('spread', .7), s * 45, 0);
    for (let k = 0; k < 5; k++) { const m = add('melee', s * (7 + hash(k + 9) * 3), -24 + k * 3.4, { grp: s, k }); go(m, at('up', .55) + k * .15, at('spread', .7) + k * .15, s * (39 + (k % 2) * 3), -7.6 + k * 3.8); }
    const g = add('tank', s > 0 ? 0 : -14, s > 0 ? -42 : -6, { gt: s }); pre(g); go(g, at('up', .6), at('spread', .7), s * 9, 40);
  }
  // 火球示範：第二發前，四個人不小心站在一起
  const near = use.map((p, i) => [Math.hypot(p[0] - 14, p[1] - 21), i]).sort((a, b) => a[0] - b[0]).slice(0, 4).map(e => e[1]), c = use[near[0]];
  near.slice(1).forEach((id, k) => { const a = k * 2.1 + .6, r = R[id]; go(r, T.shotB - 2.6, T.shotB - 1, c[0] + Math.cos(a) * 3.6, c[1] + Math.sin(a) * 3.6); go(r, T.shotB + 1.6, T.shotB + 3, ...r.slot); });
  R.victB = near; R.posB = c; const ia = use.map((p, i) => [Math.hypot(p[0] + 17, p[1] - 9), i]).sort((a, b) => a[0] - b[0])[0][1]; R.victA = [ia]; R.posA = use[ia];
  // 近戰：雛龍 → 守衛 → 退開 → 回來
  for (const r of R) if (r.role === 'melee') {
    const s = r.grp, [gx, gz] = [s * 34, 33], a = (r.k - 2) * .5 + (s > 0 ? -2.3 : -.84);
    go(r, T.whelpDead + r.k * .1, T.guardAt + r.k * .1, gx + Math.cos(a) * 5, gz + Math.sin(a) * 5);
    go(r, T.nova + .2 + r.k * .08, T.nova + 1.7 + r.k * .08, gx + Math.cos(a) * 14.5, gz + Math.sin(a) * 14.5);
    go(r, T.novaHit + .5, T.novaHit + 1.7, gx + Math.cos(a) * 5, gz + Math.sin(a) * 5);
  }
  for (const r of R) if (r.gt) go(r, T.guardIn + 1.4, T.guardAt, r.gt * 38.5, 29.5);
  for (const r of R) if (r.off) go(r, T.guardAt, T.guardAt + 2, r.off * 41, 6);
  // 深呼吸：各自往近的那一側橫移到 35 碼外
  const safe = { 1: [], '-1': [] }; for (let q = -4; q <= 4; q++) for (let d = 0; d < 4; d++) for (const s of [1, -1]) { const u = q * 5.2 + (d & 1) * 2.6, w = s * (37.2 + d * 4); const x = u * DIR.x + w * DIR.z, z = u * DIR.z - w * DIR.x; if (Math.hypot(x, z) < 49.5) safe[s].push([x, z]); }
  const pos = r => r.keys[r.keys.length - 1].slice(1), order = R.map(r => [side(...pos(r)), r]).sort((a, b) => b[0] - a[0]);
  const grid = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 11; j++) for (const s of [1, -1]) { const x = s * (18.5 + i * 4.6 + (j & 1) * 2), z = -29 + j * 4.6; if (Math.hypot(x, z) < 46 && crackDist(x, z) > 3.4) grid.push([x, z]); }
  order.forEach(([, r], i) => {
    const s = i < 20 ? 1 : -1, p = pos(r), list = safe[s]; let bi = 0, bd = 1e9; list.forEach((q, k) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < bd) { bd = d; bi = k; } });
    const [q] = list.splice(bi, 1); go(r, T.move + hash(r.id) * .5, T.safe + hash(r.id) * .4, ...q);
    const h = r.slot || [r.off ? r.off * 40 : r.gt ? (r.gt > 0 ? 0 : -8) : r.grp * (37 + (r.k % 2) * 3.2), r.off ? 4 : r.gt ? (r.gt > 0 ? -42 : -38) : -11 + r.k * 4.6];
    go(r, T.home + hash(r.id) * .6, T.homeEnd - .6 + hash(r.id) * .5, ...h);
    // 落地前讓出龍頭前方和尾巴後方，站到兩側
    if (r.slot) { const sx = h[0] >= 0 ? 1 : -1, i = grid.map((g, k) => [g[0] * sx > 0 ? Math.hypot(g[0] - h[0], g[1] - h[1]) : 1e9, k]).sort((a, b) => a[0] - b[0])[0][1], [g] = grid.splice(i, 1); go(r, at('land', .08) + hash(r.id), at('land', .5) + hash(r.id), ...g); }
  });
  // 三階段
  R.wrongHit = R.filter(r => r.start[0] > 12 && r.start[1] > -34 && r.start[1] < -8 && r.role !== 'tank').map(r => r.id);
  for (const r of R) {
    const p = () => r.keys[r.keys.length - 1].slice(1, 3), main = r.gt === 1;
    if (r.grp) { const q = offCrack(r.grp * (8.5 + (r.k % 2) * 3), -25 + r.k * 3.6); go(r, at('pull', .1) + r.k * .1, at('pull', .8) + r.k * .1, ...q); }
    else if (r.off === 1) { go(r, at('brood', .05), at('brood', .4), 28, 14); go(r, at('pull', .55), at('pull', 1), ...offCrack(13, -9)); }
    else if (r.off) go(r, at('pull', .1), at('pull', .8), ...offCrack(-13, -9));
    
    if (main) continue; // 主坦有防恐懼，留在原地
    const h = p(); let a = hash(r.id * 3.3) * TAU; const f = 2; for (let k = 0; k < f; k++) { const x = clamp(h[0] + Math.cos(a) * 12, -38, 38), z = clamp(h[1] + Math.sin(a) * 12, -32, 34); go(r, k ? T.roar + .4 + k * 1.8 : T.roar + .4, T.roar + .4 + (k + 1) * 1.8, x, z); a += 2 + hash(r.id + k) * 2; }
    go(r, T.fearEnd + .1, T.fearEnd + 1.9 + hash(r.id) * .5, ...h);
    if (r.id === R.vict + 2) { let c = CW.map(c => [Math.hypot(c[0] - h[0], c[1] - h[1]), c]).sort((x, y) => x[0] - y[0])[0][1]; R.burnt = r.id; go(r, at('ward', .7), at('ward', 1), ...c); go(r, T.lava + 2.2, T.lava + 3.6, ...h); }
  }
  return R;
}

/* ---------- 粒子：全部在著色器裡用時間算 ---------- */
function fire(list, uniforms) { // {p, v, b, l, s, k} 位置 速度 出生 壽命 大小 顏色
  const n = list.length, g = new THREE.BufferGeometry(), f = (k, m) => { const a = new Float32Array(n * m); list.forEach((o, i) => { m === 1 ? a[i] = o[k] : o[k].toArray(a, i * 3); }); return new THREE.BufferAttribute(a, m); };
  g.setAttribute('position', f('p', 3)); g.setAttribute('vel', f('v', 3)); for (const k of ['b', 'l', 's', 'k']) g.setAttribute(k, f(k, 1));
  const m = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float uT,uH;attribute vec3 vel;attribute float b,l,s,k;varying float q;varying float K;void main(){float a=uT-b;q=a/l;K=k;vec3 p=position+vel*a;p.x+=sin(a*5.+b*40.)*.5*q;vec4 e=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*e;gl_PointSize=(q<0.||q>1.)?0.:min(uH*.22,s*(.45+sin(q*3.14)*.8)*uH/-e.z);}`,
    fragmentShader: `varying float q;varying float K;void main(){if(q<0.||q>1.)discard;float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),1.6)*(1.-q)*smoothstep(0.,.08,q);vec3 h=mix(vec3(1.,.82,.38),vec3(1.,.27,.04),smoothstep(0.,.6,q));h=mix(h,vec3(.45,.03,.02),smoothstep(.55,1.,q));if(K>.5)h=mix(vec3(.75,.95,1.),vec3(.25,.5,1.),q);gl_FragColor=vec4(h,a*.62);}`
  });
  const P = new THREE.Points(g, m); P.frustumCulled = false; return P;
}

export function createScene(canvas, { quality = 1 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.25;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, 16 / 9, 1, 420); scene.background = new THREE.Color('#0b0a12'); scene.fog = new THREE.Fog('#120e1a', 120, 330);
  scene.add(new THREE.HemisphereLight('#a9b4e8', '#5a2f22', 1.55));
  const sun = new THREE.DirectionalLight('#ffe3c2', 2.5); sun.position.set(-40, 95, 45); sun.castShadow = true; sun.shadow.mapSize.setScalar(quality > .5 ? 2048 : 1024); Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 10, far: 220 }); sun.shadow.bias = -.0012; sun.shadow.normalBias = .25; scene.add(sun);
  const rim = new THREE.DirectionalLight('#7a8cff', .9); rim.position.set(50, 40, -80); scene.add(rim);
  const hot = new THREE.PointLight('#ff7a2a', 0, 90, 1.4); scene.add(hot);

  /* 地板 */
  const tex = (() => {
    const S = 1024, mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; }, a = mk(), e = mk(), g = a.getContext('2d'), h = e.getContext('2d');
    g.fillStyle = '#5c5368'; g.fillRect(0, 0, S, S); h.fillStyle = '#000'; h.fillRect(0, 0, S, S);
    for (let i = 0; i < 900; i++) { const x = hash(i) * S, y = hash(i + 3000) * S, r = 8 + hash(i + 6000) * 46; g.globalAlpha = .1; g.fillStyle = hash(i + 77) > .5 ? '#8a7f92' : '#2f2838'; g.beginPath(); for (let k = 0; k < 7; k++) { const q = k / 7 * TAU, rr = r * (.6 + hash(i * 7 + k) * .5); g.lineTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr * .8); } g.fill(); }
    g.globalAlpha = 1; const crack = (c, w, col, seedOff) => { c.strokeStyle = col; c.lineWidth = w; for (const l of CRACKS) { c.beginPath(); l.forEach(([x, y]) => c.lineTo(x * S, y * S)); c.stroke(); } };
    crack(g, 9, '#2a2030'); crack(h, 8, '#3a0d02'); crack(h, 3, '#d1480f'); crack(g, 3, '#c25a22');
    const t = [a, e].map(c => { const q = new THREE.CanvasTexture(c); q.colorSpace = THREE.SRGBColorSpace; q.anisotropy = 4; return q; }); return t;
  })();
  let floorM; { const A = 120, K = 10, P = [], U = [], I = []; for (let k = 0; k <= K; k++) for (let i = 0; i < A; i++) { const a = i / A * TAU, r = (roomR(a) + 2) * k / K, x = Math.cos(a) * r, z = Math.sin(a) * r; P.push(x, 0, z); U.push(x / 176 + .5, z / 176 + .5); if (k < K) { const p = k * A + i, q = k * A + (i + 1) % A; I.push(p, q, p + A, q, q + A, p + A); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex[0], emissiveMap: tex[1], emissive: '#ffffff', emissiveIntensity: .9, roughness: .95 })); m.receiveShadow = true; scene.add(m); floorM = m.material; }
  /* 岩壁：只畫朝內那面，鏡頭在外面時就看得進去 */
  { const A = 150, H = 9, P = [], C = [], I = [], c = new THREE.Color(); for (let k = 0; k <= H; k++) for (let i = 0; i < A; i++) { const a = i / A * TAU, f = k / H, h = hash(i * 3.7 + k * 91), r = roomR(a) + (k ? Math.pow(f, 1.5) * 9 + (h - .5) * 4.2 : 0); P.push(Math.cos(a) * r, f * (31 + hash(i * 1.3) * 9) + (k ? h * 1.6 : -.5), Math.sin(a) * r); c.set(k === 0 ? '#3a2b38' : h > .5 ? '#6d6078' : '#574c66').lerp(new THREE.Color('#1b1726'), f * .75); C.push(c.r, c.g, c.b); if (k < H) { const p = k * A + i, q = k * A + (i + 1) % A; I.push(p, p + A, q, q, p + A, q + A); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
    const w = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: THREE.BackSide })); w.receiveShadow = true; scene.add(w); w.name = 'wall'; }
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), YA = V(0, 1, 0), S3 = V(), P3 = V(), COL = new THREE.Color();
  const inst = (geo, mat, n, shadow = true) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = shadow; m.frustumCulled = false; scene.add(m); return m; };
  const put = (m, i, x, y, z, ry = 0, s = 1, sy = s) => { Q.setFromAxisAngle(YA, ry); m.setMatrixAt(i, M4.compose(P3.set(x, y, z), Q, S3.set(s, sy, s))); };
  { const rk = inst(new THREE.ConeGeometry(1, 2.4, 5), new THREE.MeshStandardMaterial({ color: '#5a4e66', flatShading: true, roughness: 1 }), 74); let n = 0; for (let i = 0; i < 74; i++) { const a = i / 74 * TAU + hash(i) * .05; if (lobe(a, Math.PI / 2, .22) > 0) { put(rk, n++, 0, -20, 0); continue; } const r = roomR(a) - .3, s = 1.1 + hash(i + 8) * 2.4; put(rk, n++, Math.cos(a) * r, s * .9, Math.sin(a) * r, hash(i) * 6, s, s * (1 + hash(i + 4))); } rk.receiveShadow = true; }

  /* 蛋 */
  const EG = []; for (const s of [-1, 1]) for (let i = 0; i < 24; i++) { const a = (hash(i + s * 9 + 40) - .5) * .62, r = 53.5 + hash(i * 2 + s + 80) * (roomR(a) - 56), x = s * Math.cos(a) * r, z = Math.sin(a) * r; EG.push({ x, z, s: 1.1 + hash(i + 3) * .7, side: s, g: i < 8 ? 2 : i > 13 ? 3 : s > 0 ? 1 : 0, w: i < 8 ? i : i > 13 ? i - 14 : i - 8 }); }
  const egg = inst(new THREE.SphereGeometry(1, 9, 7).scale(1, 1.35, 1), new THREE.MeshStandardMaterial({ color: '#8d7a5e', emissive: '#6b2408', emissiveIntensity: .6, flatShading: true, roughness: .7 }), EG.length);

  /* 團員 */
  const raid = makeRaid(); const figGeo = role => {
    const c = ROLE[role].c, d = new THREE.Color(c).multiplyScalar(.5).getStyle(), p = [[new THREE.CylinderGeometry(.42, .78, 1.7, 8).translate(0, 1.1, 0), c], [new THREE.CylinderGeometry(.8, .7, .3, 8).translate(0, 1.85, 0), d], [new THREE.SphereGeometry(.5, 9, 7).translate(0, 2.5, 0), '#f1cda5'], [new THREE.SphereGeometry(.54, 9, 5, 0, TAU, 0, 1.45).translate(0, 2.56, -.05), d]];
    if (role === 'tank') p.push([new THREE.CylinderGeometry(.85, .85, .18, 6).rotateX(Math.PI / 2).translate(-.35, 1.3, .85), '#d8dee8'], [new THREE.CylinderGeometry(.3, .3, .24, 6).rotateX(Math.PI / 2).translate(-.35, 1.3, .9), c], [new THREE.BoxGeometry(.14, 1.7, .22).rotateX(.6).translate(.85, 1.9, .6), '#e9eef5']);
    if (role === 'melee') for (const s of [-1, 1]) p.push([new THREE.BoxGeometry(.13, 1.6, .2).rotateX(.85).translate(s * .82, 1.6, .75), '#e9eef5']);
    if (role === 'ranged') p.push([new THREE.CylinderGeometry(.07, .07, 2.9, 5).translate(.85, 1.5, .3), '#8c6a42'], [new THREE.OctahedronGeometry(.32).translate(.85, 3.1, .3), '#e3c4ff']);
    if (role === 'heal') p.push([new THREE.CylinderGeometry(.07, .07, 2.6, 5).translate(.85, 1.4, .3), '#e8d9a8'], [new THREE.BoxGeometry(.75, .2, .2).translate(.85, 2.7, .3), '#fff3c4'], [new THREE.BoxGeometry(.2, .75, .2).translate(.85, 2.7, .3), '#fff3c4']);
    return merge(p);
  };
  const fig = {}, ring = {}; for (const r in ROLE) { const l = raid.filter(q => q.role === r); l.forEach((q, i) => q.i = i); fig[r] = inst(figGeo(r), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, flatShading: true }), l.length); ring[r] = inst(new THREE.RingGeometry(1, 1.35, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: ROLE[r].c, transparent: true, opacity: .9, depthWrite: false }), l.length, false); }

  /* 雛龍、守衛 */
  const HB = { 1: T.hatch1, 2: T.hatch, 3: T.hatch3 };
  const WH = EG.filter(e => e.g).map((e, i) => { const a = hash(i + 5) * TAU, d = .8 + hash(i + 11) * 1.6, o = { ...e, i, a, d };
    if (e.g === 2) Object.assign(o, { tx: e.side * (48.2 + Math.cos(a) * 1.9), tz: -1 + (e.w - 3.5) * 1.75, kill: T.whelpDead - 2.4 + d * 1.1, run: 1.9 });
    if (e.g === 1) Object.assign(o, { tx: 45 + Math.cos(e.w * 1.2) * 3.4, tz: 3 + Math.sin(e.w * 1.2) * 3.4, kill: at('knock', .15) + d * .3, run: 1.4 });
    if (e.g === 3) { const q = (e.w + (e.side > 0 ? 0 : .5)) / 10 * TAU, R = 3.6 + (e.w % 2) * 1.8; Object.assign(o, { tx: 28 + Math.cos(q) * R, tz: 14 + Math.sin(q) * R, kill: T.brood3 + d * 1.2, run: e.side > 0 ? 2.2 : 3.8 }); }
    return o; });
  const wm = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, roughness: .7 });
  const wb = inst(merge([[new THREE.ConeGeometry(.55, 1.5, 6).rotateX(-Math.PI / 2).translate(0, .9, -.9), '#54406e'], [new THREE.SphereGeometry(.62, 7, 6).scale(1, .9, 1.3).translate(0, .95, .1), '#5d477a'], [new THREE.BoxGeometry(.55, .5, .95).translate(0, 1.5, 1.05), '#6d5590'], [new THREE.ConeGeometry(.1, .6, 4).rotateX(-1).translate(.2, 1.9, .6), '#d9c7a4'], [new THREE.ConeGeometry(.1, .6, 4).rotateX(-1).translate(-.2, 1.9, .6), '#d9c7a4']]), wm, WH.length);
  const wg = s => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .5, s * 1.9, .5, .3, 0, 0, -.6, s * 1.9, .5, .3, s * 1.5, .1, -1.1, 0, 0, -.6], 3)); return merge([[g, '#c25a3a']]); };
  const wl = inst(wg(-1), wm, WH.length), wr = inst(wg(1), wm, WH.length);
  const guard = [-1, 1].map(s => {
    const G = new THREE.Group(), m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .6 }), b = new THREE.Mesh(merge([
      [new THREE.SphereGeometry(1.7, 9, 7).scale(1.15, 1.25, .95).translate(0, 5.2, 0), '#6b3f52'], [new THREE.SphereGeometry(1.25, 8, 6).translate(0, 3.6, -.2), '#573347'], [new THREE.CylinderGeometry(.5, .8, 1.5, 7).rotateX(.7).translate(0, 7, .5), '#6b3f52'], [new THREE.BoxGeometry(1.3, 1.1, 1.3).translate(0, 7.8, 1.1), '#7d4c60'], [new THREE.BoxGeometry(.95, .65, 1.4).translate(0, 7.6, 2.3), '#7d4c60'],
      ...[-1, 1].flatMap(q => [[new THREE.ConeGeometry(.24, 1.8, 5).rotateX(-1).translate(q * .5, 8.6, .1), '#e6d3ae'], [new THREE.CylinderGeometry(.62, .45, 2.3, 7).translate(q * 1, 2.4, .1), '#573347'], [new THREE.CylinderGeometry(.45, .35, 1.6, 7).rotateX(.35).translate(q * 1, .9, -.1), '#4a2c3e'], [new THREE.BoxGeometry(.9, .4, 1.5).translate(q * 1, .2, .4), '#e0a45c'], [new THREE.SphereGeometry(.85, 7, 5).translate(q * 2.05, 6.2, 0), '#d58b3c'], [new THREE.CylinderGeometry(.42, .36, 2.6, 6).rotateX(-.7).translate(q * 2.2, 4.9, .8), '#573347']]),
      [new THREE.ConeGeometry(.8, 5, 6).rotateX(-1.9).translate(0, 2.4, -2.8), '#573347'], [new THREE.CylinderGeometry(.14, .14, 9.5, 6).translate(2.2, 4.6, 1.9), '#3b2c22'], [new THREE.ConeGeometry(.5, 1.9, 4).translate(2.2, 10.2, 1.9), '#ffd28a']]), m); b.castShadow = true; G.add(b); scene.add(G); return { G, s, m };
  });

  /* 龍 */
  const dragon = new Dragon(); dragon.group.scale.setScalar(.92); dragon.group.rotation.order = 'YXZ'; scene.add(dragon.group);

  /* 地面標示 */
  const flat = (geo, color, op) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 1; scene.add(m); return m; };
  const poly = (f, cap) => { const pts = []; const n = 720; const raw = Array.from({ length: n }, (_, i) => { const a = i / n * TAU, r = Math.min(roomR(a) - .8, cap); return [Math.cos(a) * r, Math.sin(a) * r]; }); for (let i = 0; i < n; i++) { const A = raw[i], B = raw[(i + 1) % n], a = f(...A), b = f(...B); if (a >= 0) pts.push(A); if (a * b < 0) { const p = a / (a - b); pts.push([lerp(A[0], B[0], p), lerp(A[1], B[1], p)]); } } return pts; };
  const shapeGeo = pts => new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, z)))).rotateX(Math.PI / 2);
  const clip2 = (pts, f) => { const o = []; for (let i = 0; i < pts.length; i++) { const A = pts[i], B = pts[(i + 1) % pts.length], a = f(...A), b = f(...B); if (a >= 0) o.push(A); if (a * b < 0) { const p = a / (a - b); o.push([lerp(A[0], B[0], p), lerp(A[1], B[1], p)]); } } return o; };
  const lane = w => clip2(poly((x, z) => w - side(x, z), 54), (x, z) => side(x, z) + w);
  const danger = flat(shapeGeo(lane(HALF)), '#ff4a1c', 0), core = flat(shapeGeo(lane(9)), '#ffb02e', 0), okA = flat(shapeGeo(poly((x, z) => side(x, z) - HALF, 53)), '#58e08a', 0), okB = flat(shapeGeo(poly((x, z) => -side(x, z) - HALF, 53)), '#58e08a', 0);
  danger.position.y = .08; core.position.y = .12; okA.position.y = okB.position.y = .1;
  const scorch = flat(shapeGeo(lane(HALF)), '#0a0508', 0); scorch.position.y = .06;
  const arrowG = new THREE.ShapeGeometry(new THREE.Shape([[0, 3], [3, 0], [1.3, 0], [1.3, -3], [-1.3, -3], [-1.3, 0], [-3, 0]].map(p => new THREE.Vector2(...p)))).rotateX(-Math.PI / 2); // 指向 -z
  const arrows = inst(arrowG, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), 12, false); arrows.renderOrder = 3;
  const disc = (r, c) => { const g = new THREE.Group(), a = flat(new THREE.CircleGeometry(r, 48).rotateX(-Math.PI / 2), c, .3), b = flat(new THREE.RingGeometry(r - .35, r, 64).rotateX(-Math.PI / 2), c, .95); g.add(a, b); g.position.y = .14; scene.add(g); g.op = o => { a.material.opacity = o * .3; b.material.opacity = o * .95; g.visible = o > .01; }; return g; };
  const splash = [disc(8, '#ff6a3d'), disc(8, '#ff6a3d')], novaD = [disc(12, '#7fb4ff'), disc(12, '#7fb4ff')], spread = disc(5, '#ffffff'), spreads = [];
  for (let i = 0; i < 26; i++) { const m = flat(new THREE.RingGeometry(4.75, 5, 36).rotateX(-Math.PI / 2), '#ffffff', 0); m.position.y = .1; spreads.push(m); } spread.visible = false; scene.remove(spread);

  /* 龍的位置 */
  const homeP = V(0, 21, 0), startP = V(0, 5.65, -20), waitP = V(0, 5.65, 8);
  const dragonPose = t => {
    if (t < at('up')) { const m = ramp(t, lerp(T.tankRun, T.tankSet, .25), T.tankSet), w = pulse(t, T.wrong, at('threat', 1), .9); return { p: waitP.clone().lerp(startP, m), yaw: Math.PI * m - w * Math.PI / 2, pitch: 0, air: 0, up: 0, dn: 0, walk: Math.sin(Math.PI * m), w }; }
    const up = ramp(t, at('up', .3), at('up', .95)), out = ramp(t, T.fly, T.edge), back = ramp(t, T.breathEnd + .3, at('back', .95)), dn = ramp(t, T.descend, at('land', .95));
    const p = startP.clone().lerp(homeP, up); if (t > T.fly) p.copy(homeP).lerp(EDGE, out * (1 - back)); if (dn) p.lerp(startP, dn);
    let yaw = lerp(Math.PI, Math.PI * 2, up); if (t > T.fly) { const go1 = ramp(t, T.fly, T.fly + 1), tn = ramp(t, T.edge - .5, T.edge + 1.2); yaw = lerp(lerp(lerp(0, -Math.PI * .75, go1), -Math.PI * 1.75, tn), -TAU, back); if (dn) yaw = -TAU - Math.PI * dn; }
    const moving = Math.sin(Math.PI * out) + Math.sin(Math.PI * back), die = ramp(t, T.dead, T.dead + 1.5); p.y -= die * 3.3;
    return { p, yaw, pitch: .32 * moving, air: clamp(up * 1.6) * (1 - ramp(dn, .75, 1)), dn, up, die };
  };
  /* 正面扇形、尾巴區、咆哮、結界、圖騰 */
  const fan = (z0, R, a) => { const p = [[0, 0]]; for (let i = 0; i <= 20; i++) { const q = lerp(-a, a, i / 20); p.push([Math.sin(q) * R, Math.cos(q) * R]); } return new THREE.ShapeGeometry(new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, z)))).rotateX(Math.PI / 2).translate(0, 0, z0); };
  const zone = new THREE.Group(); scene.add(zone); zone.rotation.order = 'YXZ'; const front = flat(fan(9, 24, .62), '#ff3b1c', 0), rear = flat(fan(0, 21, .55).rotateY(Math.PI).translate(0, 0, -8), '#ff8a1c', 0); zone.add(front, rear); front.position.y = .13; rear.position.y = .12;
  const wave = flat(new THREE.RingGeometry(.86, 1, 72).rotateX(-Math.PI / 2), '#b58cff', 0); wave.position.y = .5;
  const bubble = new THREE.Mesh(new THREE.IcosahedronGeometry(2.9, 2), new THREE.MeshBasicMaterial({ color: '#ffe9a0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(bubble);
  const totem = inst(merge([[new THREE.CylinderGeometry(.55, .75, 2.6, 6).translate(0, 1.3, 0), '#8a5a34'], [new THREE.BoxGeometry(1.7, .35, .5).translate(0, 2.2, 0), '#4fc9a8'], [new THREE.OctahedronGeometry(.55).translate(0, 3.2, 0), '#8ff0d2']]), new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true }), 2), tRing = [disc(9, '#6fe3c4'), disc(9, '#6fe3c4')], TP = [offCrack(13.5, -19), offCrack(-13.5, -19)];
  const crackG = inst(new THREE.CircleGeometry(1.5, 10).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff5a14', transparent: true, opacity: 0, depthWrite: false }), CW.length, false); CW.forEach(([x, z], i) => put(crackG, i, x, .09, z)); crackG.renderOrder = 1;

  /* 火球 */
  const ballM = new THREE.MeshBasicMaterial({ color: '#ffb347' }), balls = [];
  const hoverMouth = V(0, 24, 9);
  const shots = [{ t: T.shotA, p: raid.posA, v: raid.victA }, { t: T.shotB, p: raid.posB, v: raid.victB }]; for (let i = 0; i < 9; i++) { const base = i < 3 ? at('guard', 0) + i * 3 : i < 5 ? at('ready', .1) + (i - 3) * 2.6 : at('back', .6) + (i - 5) * 2.3; if (base > at('land', .1)) continue; const r = raid[(i * 7 + 3) % 26]; const [x, z] = track(r.keys, base + 1.1); shots.push({ t: base, p: [x, z], v: [r.id], small: 1 }); }
  const parts = []; const rnd = (i, k) => hash(i * 7.13 + k * 191.7); let pi = 0;
  for (const s of shots) { // 火球：尾焰＋爆開
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 1), ballM); scene.add(b); balls.push(b); s.fly = 1.1;
    const to = V(s.p[0], 1.6, s.p[1]); s.to = to; for (let k = 0; k < 40; k++) { const f = k / 40; pi++; parts.push({ p: hoverMouth.clone().lerp(to, f * f * .4 + f * .6), v: V(rnd(pi, 1) - .5, rnd(pi, 2) * 1.6, rnd(pi, 3) - .5), b: s.t + f * s.fly, l: .55 + rnd(pi, 4) * .3, s: 2.4, k: 0 }); }
    for (let k = 0; k < 70; k++) { pi++; const a = rnd(pi, 1) * TAU, q = 4 + rnd(pi, 2) * 9; parts.push({ p: to.clone().setY(.8), v: V(Math.cos(a) * q, 1 + rnd(pi, 3) * 7, Math.sin(a) * q), b: s.t + s.fly, l: .5 + rnd(pi, 4) * .5, s: 3.2, k: 0 }); }
  }
  for (const s of [-1, 1]) for (let k = 0; k < 200; k++) { pi++; const a = rnd(pi, 1) * TAU; parts.push({ p: V(s * 34, 1 + rnd(pi, 2) * 1.5, 33), v: V(Math.cos(a) * 17, .6, Math.sin(a) * 17), b: T.novaHit + rnd(pi, 3) * .12, l: .7, s: 3, k: 1 }); }
  // 深呼吸：火柱從嘴射到地面，落點沿著火線往前推；地面留下火牆
  const EDGE = DIR.clone().multiplyScalar(-43).setY(17), sweep = at('back', 0) - T.breath, mouthW = EDGE.clone().add(DIR.clone().multiplyScalar(13.5)).setY(17.5);
  const nB = quality > .5 ? 1 : .55;
  for (let k = 0; k < 1500 * nB; k++) { pi++; const f = rnd(pi, 1), b = T.breath + f * sweep, d = lerp(-34, 56, f) + (rnd(pi, 2) - .5) * 8, w = (rnd(pi, 3) - .5) * 16, to = V(DIR.x * d + DIR.z * w, .8, DIR.z * d - DIR.x * w), l = .35 + mouthW.distanceTo(to) / 130; parts.push({ p: mouthW.clone(), v: to.sub(mouthW).multiplyScalar(1 / l), b, l: l * 1.25, s: 5, k: 0 }); }
  for (let k = 0; k < 3600 * nB; k++) { pi++; const u = rnd(pi, 1), d = lerp(-50, 53, u), w = (rnd(pi, 2) - .5) * 2, ww = Math.sign(w) * Math.pow(Math.abs(w), 1.25) * 33, x = DIR.x * d + DIR.z * ww, z = DIR.z * d - DIR.x * ww; if (Math.hypot(x, z) > roomR(Math.atan2(z, x)) - 1.5) continue; const t0 = T.breath + .35 + clamp((d + 34) / 90) * sweep + Math.abs(ww) * .012, b = t0 + rnd(pi, 4) * Math.max(.2, T.breathEnd - t0); parts.push({ p: V(x, .4, z), v: V((rnd(pi, 5) - .5) * 2, 3.5 + rnd(pi, 6) * 6, (rnd(pi, 7) - .5) * 2), b, l: .8 + rnd(pi, 8) * .7, s: 5.5 + rnd(pi, 9) * 3, k: 0 }); }
  for (let k = 0; k < 260; k++) { pi++; const a = rnd(pi, 1) * TAU, R = 6 + rnd(pi, 2) * 7, m = mouthW, l = .7 + rnd(pi, 3) * .5, p = m.clone().add(V(Math.cos(a) * R, Math.sin(a) * R, Math.sin(a * 3) * R * .5).add(DIR.clone().multiplyScalar(5))); parts.push({ v: m.clone().sub(p).multiplyScalar(1 / l), p, b: lerp(T.inhale, T.breath - .3, rnd(pi, 4)), l, s: 1.7, k: 0 }); }
  // 一階段火息術、錯誤示範、輸出、岩漿
  const cone = (o, yaw, t0, n, L) => { for (let k = 0; k < n; k++) { pi++; const a = yaw + (rnd(pi, 1) - .5) * 1.05, q = L * (.7 + rnd(pi, 2) * .5), l = .75 + rnd(pi, 3) * .3; parts.push({ p: o.clone(), v: V(Math.sin(a) * q / l, -5.5 / l + rnd(pi, 5) * 2, Math.cos(a) * q / l), b: t0 + rnd(pi, 4) * 1.5, l, s: 4, k: 0 }); } };
  cone(V(0, 7, -37.5), Math.PI, T.breath1, 330, 11); cone(V(17.5, 7, -20), Math.PI / 2, T.wrongFire, 420, 20);
  const vol = (a, b, gap) => { for (const r of raid) if (r.role === 'ranged') for (let q = a + hash(r.id) * gap; q < b; q += gap) { const [x, z] = track(r.keys, q), D = dragonPose(q + .7).p, f = V(x + .8, 4, z), l = .7; for (let j = 0; j < 4; j++) parts.push({ p: f, v: V(D.x, D.y + .5, D.z).sub(f).multiplyScalar(1 / l), b: q + j * .035, l: l * 1.1, s: 2.3 - j * .4, k: 1 }); } };
  vol(at('flank', .2), at('threat', .45), 2.4); vol(at('spread', .95), at('ready', .9), 2.6); vol(at('back', 1), at('land', .1), 2); vol(at('pull', .85), T.roar, 2.4); vol(at('ward', .4), T.lava, 2.6); vol(at('burn', .02), T.dead - .4, .95);
  for (const [cx, cz] of CW) for (let k = 0; k < (quality > .5 ? 9 : 5); k++) { pi++; parts.push({ p: V(cx + rnd(pi, 1) - .5, .3, cz + rnd(pi, 2) - .5), v: V((rnd(pi, 3) - .5) * 3, 7 + rnd(pi, 4) * 9, (rnd(pi, 5) - .5) * 3), b: T.lava + .4 + rnd(pi, 6) * 1.7, l: .6 + rnd(pi, 7) * .5, s: 3.6, k: 0 }); }
  const U = { uT: { value: 0 }, uH: { value: 500 } }; const fx = fire(parts, U); fx.renderOrder = 5; scene.add(fx);
  const emb = []; for (let i = 0; i < 90; i++) emb.push([hash(i) * 110 - 55, hash(i + 1) * 100 - 50, 3 + hash(i + 2) * 5, hash(i + 3)]); const ember = inst(new THREE.OctahedronGeometry(.13), new THREE.MeshBasicMaterial({ color: '#ff8b3d' }), 90, false);

  /* ---------- 鏡頭：[時間, 眼睛, 看向] ---------- */
  const K = [
    [0, [6, 12, 35], [0, 2, 62]], [at('enter', .27), [9, 13, 33], [0, 2, 60]], [at('enter', .62), [38, 20, 20], [2, 5, -6]], [at('enter', 1), [32, 22, 10], [0, 5, -24]],
    [at('goin', .3), [0, 74, 60], [0, 0, 14]], [at('goin', 1), [0, 72, 46], [0, 0, 0]],
    [at('flank', .28), [29, 25, 4], [0, 2, -31]], [at('flank', 1), [27, 24, 0], [0, 2, -32]],
    [at('tail', .22), [22, 19, 32], [5, 2, 2]], [at('tail', .38), [24, 18, 30], [12, 3, 3]], [at('tail', .58), [24, 15, 24], [48, 2, 1]], [at('tail', 1), [26, 13, 20], [48, 2, 1]],
    [at('knock', .1), [23, 12, -36], [0, 5, -40]], [at('knock', 1), [21, 14, -33], [0, 4, -40]],
    [at('threat', .3), [-12, 32, 18], [6, 2, -22]], [at('threat', 1), [-9, 34, 20], [12, 2, -20]],
    [at('up', .12), [30, 10, 24], [0, 9, -16]], [at('up', .45), [36, 13, 36], [0, 15, -8]], [at('up', 1), [30, 20, 62], [0, 17, 0]],
    [at('spread', .35), [0, 58, 66], [0, 3, 4]], [at('spread', 1), [-6, 62, 60], [0, 2, 3]],
    [at('ball', .06), [-34, 17, 40], [-13, 8, 6]], [at('ball', .36), [-38, 15, 34], [-15, 3, 8]], [at('ball', .55), [36, 18, 50], [13, 7, 18]], [at('ball', 1), [34, 16, 47], [13, 3, 20]],
    [at('whelp', .16), [22, 15, 26], [55, 3, -1]], [at('whelp', .55), [20, 14, 20], [50, 2, -1]], [at('whelp', .68), [-14, 17, 27], [-47, 2, -1]], [at('whelp', 1), [-16, 14, 22], [-47, 2, -1]],
    [at('guard', .14), [-7, 9, 20], [0, 5, 62]], [at('guard', .45), [-9, 10, 16], [2, 4, 50]], [at('guard', .85), [4, 21, 12], [32, 3, 35]], [at('nova', .15), [8, 23, 14], [34, 2, 33]], [at('nova', 1), [11, 27, 12], [34, 1, 33]],
    [at('ready', .35), [26, 14, 40], [0, 21, 0]], [at('ready', 1), [30, 17, 44], [-4, 21, 0]],
    [at('inhale', .22), [-3, 15, 6], [-31, 17, -31]], [at('inhale', .55), [-7, 12, 2], [-31, 17, -31]], [at('inhale', .82), [34, 72, 44], [-2, 0, 0]], [at('inhale', 1), [32, 76, 42], [-2, 0, -1]],
    [at('dodge', .58), [30, 78, 42], [-2, 0, 0]], [at('dodge', .8), [46, 38, 50], [-6, 4, -4]], [at('back', .1), [50, 32, 44], [-4, 4, -2]],
    [at('back', .8), [24, 44, 62], [0, 6, 0]], [at('land', .3), [30, 15, 34], [0, 12, -8]], [at('land', 1), [33, 11, 26], [0, 8, -14]],
    [at('stop', 1), [26, 13, 24], [0, 5, -18]], [at('brood', .3), [2, 44, 52], [6, 0, 4]], [at('brood', 1), [10, 36, 48], [16, 0, 6]],
    [at('pull', .5), [28, 32, 10], [0, 1, -22]], [at('pull', 1), [26, 34, 10], [0, 1, -21]], [at('roar', .2), [16, 26, 26], [0, 5, -18]], [at('roar', .55), [6, 54, 44], [0, 0, -6]], [at('roar', 1), [2, 54, 42], [0, 0, -6]],
    [at('ward', .2), [22, 15, -24], [2, 3, -37]], [at('ward', .5), [24, 16, -20], [2, 3, -34]], [at('ward', 1), [28, 24, 0], [4, 2, -24]],
    [at('lava', .15), [10, 42, 50], [0, 0, 2]], [at('lava', 1), [2, 40, 48], [0, 0, 0]], [at('burn', .3), [31, 15, 22], [0, 5, -18]], [DUR, [22, 10, 10], [0, 4, -20]]
  ].map(([t, e, l]) => ({ t, e: V(...e), l: V(...l) }));
  const eye = V(), look = V(), sph = new THREE.Spherical();
  const camAt = t => { let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++; const a = K[i], b = K[i + 1], p = smooth((t - a.t) / (b.t - a.t)); eye.lerpVectors(a.e, b.e, p); look.lerpVectors(a.l, b.l, p); };

  /* ---------- 標籤 ---------- */
  const rp = (i, y) => V(raid[i].x, y, raid[i].z), mainT = raid.find(q => q.gt === 1), sec = raid.find(q => q.off === 1);
  const labels = [
    [.6, T.tankRun + 1, '全團先等', () => V(0, 6, 60), ''], [T.tankRun, at('enter', .6), '主坦', () => rp(mainT.id, 6), 'ok'], [at('enter', .8), at('goin', .15), '龍頭朝北牆', () => V(0, 15, -34), ''],
    [at('goin', .2), at('goin', 1), '沿兩側繞過去', () => V(31, 1, 28), 'ok'], [at('goin', .2), at('goin', 1), '沿兩側繞過去', () => V(-31, 1, 28), 'ok'],
    [at('flank', .3), at('flank', 1), '只有坦克', () => V(0, 1, -47), 'warn'], [at('flank', .05), at('flank', .95), '站這裡', () => V(18, 8, -12), 'ok'],
    [at('tail', .1), T.sweep, '不要站尾巴後面', () => V(2, 9, 6), 'warn'], [T.land1, at('tail', 1), '蛋全孵出來了', () => V(48, 10, 2), 'warn'],
    [T.knock, at('knock', .6), '主坦被打飛', () => rp(mainT.id, 8 + (mainT.y || 0)), 'warn'], [at('knock', .42), at('knock', 1), '副坦接住', () => rp(sec.id, 7), 'ok'],
    [T.wrong, at('threat', 1), '錯誤示範：龍轉頭了', () => V(20, 14, -20), 'warn'],
    [at('stop', .1), at('stop', 1), '等主坦喊開', () => rp(mainT.id, 8), ''], [T.hatch3 + .5, T.brood3, '這名坦克接雛龍', () => rp(sec.id, 8), 'ok'],
    [at('pull', .4), at('pull', 1), '只有坦克', () => V(0, 1, -47), 'warn'], [at('pull', .5), at('pull', 1), '站側面', () => V(20, 6, -14), 'ok'],
    [T.roar + .3, T.fearEnd, '恐懼 4 秒', () => V(0, 16, -14), 'warn'], [T.ward, at('ward', .95), '防護恐懼結界', () => rp(mainT.id, 9), 'ok'], [at('ward', .35), at('ward', 1), '戰慄圖騰', () => V(TP[0][0], 6.5, TP[0][1]), 'ok'],
    [T.lava + .4, T.lava + 2.6, '踩在裂縫上', () => rp(raid.burnt, 7), 'warn'], [at('lava', .7), at('lava', 1), '咆哮前補滿', () => V(0, 14, -10), 'ok'], [at('burn', .1), T.dead, '全力輸出', () => V(0, 17, -20), 'ok'],
    [at('up', .5), at('up', 1), '近戰打不到', () => V(0, 34, 0), 'warn'], [at('spread', .55), at('ball', .04), '間隔 10 碼', () => V(raid.posA[0], 6, raid.posA[1]), ''],
    [T.shotA + 1, at('ball', .42), '只有一個人受傷', () => V(raid.posA[0], 7, raid.posA[1]), 'ok'], [T.shotB + .9, at('ball', 1), '四個人一起受傷', () => V(raid.posB[0], 7, raid.posB[1]), 'warn'],
    [at('ball', .5), T.shotB + .8, '8 碼', () => V(raid.posB[0], 6, raid.posB[1]), 'warn'],
    [T.hatch + .6, at('whelp', .6), '東側雛龍', () => V(50, 10, -3), 'warn'], [at('whelp', .72), at('whelp', 1), '西側副坦接怪', () => V(-46, 9, 0), ''],
    [T.guardIn + .8, T.guardAt - .5, '巢穴守衛', () => guard[1].G.position.clone().setY(14), 'warn'], [T.guardAt, T.nova, '拉到側牆邊', () => V(34, 14, 33), ''], [T.nova, T.novaHit + .4, '衝擊新星 12 碼', () => V(34, 14, 33), 'warn'], [T.nova + .5, T.novaHit + 1, '近戰退開', () => V(19, 6, 26), 'ok'],
    [T.inhale, at('inhale', .72), '深深吸一口氣', () => V(-31, 31, -31), 'warn'], [at('inhale', .85), T.breath + .6, '火線', () => V(0, 1, 0), 'warn'], [at('dodge', .12), T.breath + 1.2, '安全', () => V(DIR.z * 43, 1, -DIR.x * 43), 'ok'], [at('dodge', .12), T.breath + 1.2, '安全', () => V(-DIR.z * 43, 1, DIR.x * 43), 'ok'],
    [at('land', .3), at('stop', .1), '先停手', () => V(0, 17, -22), 'warn']
  ].map(([a, b, text, pos, kind]) => ({ a, b, text, pos, kind }));

  const orbit = { yaw: 0, pitch: 0 }; let W = 16, H = 9;
  const prj = V(), AIN = curve([V(5, 0, 50), V(26, 0, 38), V(34, 0, 16), V(29, 0, -2), V(20, 0, -14)], 40, vecs(40));

  function frame(t, wall) {
    t = clamp(t, 0, DUR); const D = dragonPose(t), g = dragon.group, idle = wall * 1;
    // 拍翅用實際時間，畫面停住等語音時龍還是會動
    const flap = idle * 4.6; g.position.copy(D.p); g.position.y += Math.sin(flap - 1.6) * .7 * D.air; g.rotation.set(D.pitch, D.yaw, 0);
    let fire1 = 0, aimX = Math.sin(idle * .5) * .8, aimY = D.up ? -2.2 * D.air : 0, b1 = pulse(t, T.breath1 - .2, T.breath1 + 1.8, .25), b2 = pulse(t, T.wrongFire - .2, T.wrongFire + 1.8, .25), ro = pulse(t, T.roar - .5, T.roar + 2, .4), ro2 = pulse(t, T.lava - .7, T.lava + 1, .4), dieK = D.die || 0;
    { const kn = pulse(t, at('knock', .3), at('knock', .8), .6); aimX = lerp(aimX, -5, kn); aimY += Math.max(ro, ro2) * 2.6 - Math.max(b1, b2) * 1.6 - pulse(t, T.knock - .3, T.knock + .5, .25) * 4 - dieK * 3.2; if (D.walk) g.position.y += Math.abs(Math.sin(t * 5)) * .5 * D.walk; g.rotation.z = dieK * .42; }
    const swing = t > T.sweep - 1 && t < T.sweep + 1.6 ? -ramp(t, T.sweep - .9, T.sweep - .35) * (1 - ramp(t, T.sweep - .2, T.sweep + .25)) + ramp(t, T.sweep - .2, T.sweep + .25) * (1 - ramp(t, T.sweep + .6, T.sweep + 1.6)) : 0;
    for (const s of shots) { const k = pulse(t, s.t - .55, s.t + .35, .25); if (k > fire1) { fire1 = k; aimX = lerp(aimX, clamp(s.p[0] * .12, -4, 4), k); } }
    const puff = ramp(t, T.inhale, T.inhale + 1.6) * (1 - ramp(t, T.breath - .25, T.breath + .05)), br = pulse(t, T.breath, at('back', .02), .2);
    dragon.update({ time: idle, air: D.air, flap, amp: 1 - puff * .35, aimX: aimX * (1 - puff) * (1 - br), aimY: lerp(aimY, -1.4, br), jaw: Math.max(fire1, br, puff * .45, b1, b2, ro, ro2), puff, fire: Math.max(fire1 * .7, br, b1, b2), swing: -swing * Math.cos(D.yaw) * -1 });
    if (br > .01) { const d = lerp(-34, 56, clamp((t - T.breath) / sweep)); hot.position.set(DIR.x * d, 7, DIR.z * d); hot.intensity = 1800 * br; } else if (b1 + b2 > .01) { hot.position.set(b2 > b1 ? 26 : 0, 5, b2 > b1 ? -20 : -43); hot.intensity = 1300 * Math.max(b1, b2); } else { hot.intensity = 260 * pulse(t, T.lava + .4, T.lava + 2.6); hot.position.set(0, 14, 0); }

    // 團員
    const hurt = new Map(); for (const s of shots) if (t > s.t + s.fly && t < s.t + s.fly + 1.4) for (const v of s.v) hurt.set(v, 1 - (t - s.t - s.fly) / 1.4);
    if (b2 > .01) for (const v of raid.wrongHit) hurt.set(v, b2 * .9); { const k = pulse(t, T.lava + .5, T.lava + 2.4); if (k) hurt.set(raid.burnt, k); const q = pulse(t, T.knock, T.knockEnd + .6); if (q) hurt.set(mainT.id, q); const w = pulse(t, T.sweep, T.land1 + .8); if (w) hurt.set(raid.vict, w); }
    for (const r of raid) {
      const [x, z, dx, dz] = track(r.keys, t); r.x = x; r.z = z; const mv = Math.hypot(dx, dz) > .3, lf = raid.lifts.find(l => l[0] === r.id && t > l[1] && t < l[2]), hop = lf ? Math.sin((t - lf[1]) / (lf[2] - lf[1]) * Math.PI) * lf[3] : mv ? Math.abs(Math.sin(t * 9 + r.id)) * .35 : 0; r.y = hop;
      let ry; if (mv) ry = Math.atan2(dx, dz); else if ((r.grp || r.off) && t < T.whelpDead && t > at('spread')) ry = r.grp || r.off > 0 ? (x > 0 ? Math.PI / 2 : -Math.PI / 2) : -Math.PI / 2; else if ((r.grp || r.gt) && t < T.guardDead && t > T.guardAt) ry = Math.atan2((x > 0 ? 34 : -34) - x, 33 - z); else ry = Math.atan2(D.p.x - x, D.p.z - z);
      if (r.ry === undefined || Math.abs(t - (r.lt ?? 0)) > .5) r.ry = ry; else { let q = ((ry - r.ry + Math.PI * 3) % TAU) - Math.PI; r.ry += q * .16; } r.lt = t;
      const act = !mv && (r.role === 'melee' || r.off || r.gt) && ((t < T.guardDead && t > T.hatch) || (t > at('flank') && t < at('up')) || (t > at('pull', .9) && t < T.dead) || (r.gt === 1 && t > T.tankSet && t < T.dead && !D.air)) ? Math.sin(wall * 10 + r.id) * .12 : 0;
      put(fig[r.role], r.i, x, hop + Math.abs(act), z, r.ry + act, 1.28); put(ring[r.role], r.i, x, .17, z, 0, 1.15); const h = hurt.get(r.id) || 0; fig[r.role].setColorAt(r.i, COL.setRGB(1 + h * 4, 1 - h * .72, 1 - h * .78));
    }
    for (const r in fig) { fig[r].instanceMatrix.needsUpdate = ring[r].instanceMatrix.needsUpdate = true; fig[r].instanceColor.needsUpdate = true; }
    const so = pulse(t, at('spread', .45), at('ball', .07), .5); spreads.forEach((m, i) => { m.visible = so > .01; m.position.x = raid[i].x; m.position.z = raid[i].z; m.material.opacity = so * .75; });
    // 火球
    shots.forEach((s, i) => { const p = (t - s.t) / s.fly, b = balls[i]; b.visible = p >= 0 && p < 1; if (b.visible) b.position.copy(hoverMouth).lerp(s.to, p * p * .4 + p * .6); if (i < 2) { splash[i].position.set(s.p[0], .14, s.p[1]); splash[i].op(pulse(t, s.t - .2, s.t + s.fly + 2, .3)); } });
    // 蛋與雛龍
    EG.forEach((e, i) => { const B = HB[e.g] ?? 1e9, k = 1 - ramp(t, B + e.w * .13, B + e.w * .13 + .35), sh = t < B && t > B - 1.4 ? Math.sin(wall * 34 + i) * .1 : 0; put(egg, i, e.x + sh, e.s * k * 1.1, e.z, i, e.s * Math.max(k, .001)); }); egg.instanceMatrix.needsUpdate = true;
    WH.forEach((w, i) => {
      const b = HB[w.g] + w.w * .13 + .2, k = ramp(t, b, b + .4), dead = ramp(t, w.kill, w.kill + .45), m = ramp(t, b + .3, b + .3 + w.run), x = lerp(w.x, w.tx, m), z = lerp(w.z, w.tz, m) + Math.sin(wall * 3 + i) * .25, y = .5 + Math.abs(Math.sin(wall * 5 + i)) * .5, s = 1.15 * k * (1 - dead), ry = m < 1 || w.g === 2 ? (w.side > 0 ? -Math.PI / 2 : Math.PI / 2) : w.g === 3 ? Math.atan2(28 - w.tx, 14 - w.tz) : Math.atan2(45 - w.tx, 3 - w.tz), f = Math.sin(wall * 17 + i) * .75;
      put(wb, i, x, y * (1 - dead), z, ry, Math.max(s, .001)); for (const [M, q] of [[wl, -1], [wr, 1]]) { Q.setFromEuler(new THREE.Euler(0, ry, q * f, 'YXZ')); M.setMatrixAt(i, M4.compose(P3.set(x, (y + 1.25 * s) * (1 - dead), z), Q, S3.setScalar(Math.max(s, .001)))); }
    }); for (const m of [wb, wl, wr]) m.instanceMatrix.needsUpdate = true;
    // 守衛
    for (const q of guard) {
      const s = q.s, p = track([[T.guardIn, s * 3.2, 80], [lerp(T.guardIn, T.guardAt, .5), s * 7, 49], [T.guardAt, s * 34, 33]], t), dead = ramp(t, T.guardDead, T.guardDead + 1.1); q.G.visible = t > T.guardIn - .1 && dead < 1; const mv = t < T.guardAt;
      q.G.position.set(p[0], (mv ? Math.abs(Math.sin(t * 7)) * .35 : 0) - dead * 3, p[1]); q.G.rotation.set(-dead * 1.3, mv ? Math.atan2(p[2] || s, p[3] || -1) : Math.atan2(s * 3.5, 2.5), 0, 'YXZ'); const c = pulse(t, T.nova, T.novaHit + .1, .5); q.G.scale.setScalar((1.02 + c * .1 + c * Math.sin(wall * 20) * .015) * (1 - dead * .3)); q.m.emissive.set('#3f7cff'); q.m.emissiveIntensity = c * .42;
      const d = novaD[s < 0 ? 0 : 1]; d.position.set(s * 34, .14, 33); d.op(pulse(t, T.nova, T.novaHit + .6, .3)); }
    // 一、三階段的標示
    zone.position.set(D.p.x, 0, D.p.z); zone.rotation.y = D.yaw; const zf = Math.max(pulse(t, at('flank', .25), at('flank', 1), .5), pulse(t, T.wrong, at('threat', 1), .5), pulse(t, at('pull', .35), at('pull', 1.05), .5)), zr = Math.max(pulse(t, at('flank', .9), T.sweep + 1, .5), pulse(t, at('pull', .35), at('pull', 1.05), .5)); front.material.opacity = zf * .42; rear.material.opacity = zr * .4; front.visible = zf > .01; rear.visible = zr > .01;
    { const q = t > T.lava - .5 ? T.lava - .4 : T.roar, k = clamp((t - q) / 1.5), on = t > q && k < 1; wave.visible = on; if (on) { wave.position.set(0, .5, -20); wave.scale.setScalar(4 + k * 62); wave.material.opacity = (1 - k) * .85; } }
    const wd = ramp(t, T.ward, T.ward + .5) * (1 - ramp(t, T.dead, T.dead + 1)); bubble.visible = wd > .01; bubble.material.opacity = wd * (.24 + Math.sin(wall * 3) * .06); bubble.position.set(mainT.x, 2.2, mainT.z);
    const tt = ramp(t, at('ward', .3), at('ward', .38)); totem.visible = tt > .01; TP.forEach(([x, z], i) => { put(totem, i, x, 0, z, 0, Math.max(.001, tt)); tRing[i].position.set(x, .13, z); tRing[i].op(pulse(t, at('ward', .3), at('ward', 1), .4) * .8); }); totem.instanceMatrix.needsUpdate = true;
    const cg = Math.max(pulse(t, T.lava - .3, T.lava + 2.8, .5), pulse(t, T.lava + 2.8, at('lava', 1), .5) * .45); crackG.visible = cg > .01; crackG.material.opacity = cg * .55; floorM.emissiveIntensity = .9 + cg * 2.5;
    // 火線與安全區
    const dg = pulse(t, at('inhale', .68), T.breathEnd, .5), ok = pulse(t, at('dodge', .04), T.breathEnd + .3, .4), bl = .75 + .25 * Math.sin(wall * 6);
    danger.material.opacity = dg * .3 * (br > .1 ? 1 : bl); core.material.opacity = dg * .5; okA.material.opacity = okB.material.opacity = ok * .34; for (const m of [danger, core, okA, okB]) m.visible = m.material.opacity > .005;
    scorch.material.opacity = ramp(t, T.breath + 1, T.breathEnd) * (1 - ramp(t, T.home, T.homeEnd)) * .5; scorch.visible = scorch.material.opacity > .01;
    const ao = pulse(t, at('dodge', .02), T.safe + .3, .3); arrows.visible = ao > .01; arrows.material.opacity = ao * .92; if (ao > .01) { for (let i = 0; i < 12; i++) { const s = i < 6 ? 1 : -1, row = (i % 3 - 1) * 19, f = ((i % 6 < 3 ? 0 : .5) + wall * .45) % 1, w = s * lerp(13, 32, f); put(arrows, i, DIR.x * row + DIR.z * w, .3, DIR.z * row - DIR.x * w, Math.atan2(-DIR.z * s, DIR.x * s), 1.25 * Math.sin(f * Math.PI)); } arrows.instanceMatrix.needsUpdate = true; }
    const ai = pulse(t, at('goin', .12), at('goin', 1), .4); if (ai > .01) { arrows.visible = true; arrows.material.opacity = ai * .9; for (let i = 0; i < 12; i++) { const s = i < 6 ? 1 : -1, f = ((i % 6) / 6 + wall * .16) % 1, j = Math.min(38, f * 39), k = Math.floor(j), A = AIN[k], B = AIN[k + 1], u = j - k; put(arrows, i, s * lerp(A.x, B.x, u), .35, lerp(A.z, B.z, u), Math.atan2(-s * (B.x - A.x), -(B.z - A.z)), 1.1 * Math.min(1, Math.sin(f * Math.PI) * 2)); } arrows.instanceMatrix.needsUpdate = true; }
    emb.forEach(([x, z, sp, h], i) => { const y = (wall * sp * .5 + h * 34) % 34; put(ember, i, x + Math.sin(wall + i) * 1.5, y, z, wall * 2, 1 - y / 40); }); ember.instanceMatrix.needsUpdate = true;
    U.uT.value = t;
    // 鏡頭
    camAt(t); eye.sub(look); sph.setFromVector3(eye); sph.theta += orbit.yaw + Math.sin(wall * .22) * .02; sph.phi = clamp(sph.phi + orbit.pitch, .12, 1.52); eye.setFromSpherical(sph).add(look); const shk = Math.max(br * .35, ro * .25, ro2 * .25, pulse(t, at('land', .92), at('stop', .08), .2) * .5, b2 * .2); cam.position.copy(eye); cam.position.y = Math.max(2.5, cam.position.y); cam.position.x += Math.sin(wall * 41) * shk; cam.position.y += Math.sin(wall * 37) * shk; cam.lookAt(look);
    renderer.render(scene, cam);
    return labels.filter(l => t >= l.a && t < l.b).map(l => { prj.copy(l.pos()).project(cam); return { l, x: (prj.x * .5 + .5) * W, y: (-prj.y * .5 + .5) * H, show: prj.z < 1 && Math.abs(prj.x) < .96 && Math.abs(prj.y) < .92 }; });
  }
  function resize(w, h, dpr) { W = w; H = h; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); const asp = w / h; cam.aspect = asp; const hf = 2 * Math.atan(Math.tan(21.5 * Math.PI / 180) * 16 / 9); cam.fov = asp > 1.6 ? 43 : Math.min(74, 2 * Math.atan(Math.tan(hf / 2) / asp * .86) * 180 / Math.PI); cam.updateProjectionMatrix(); U.uH.value = h * dpr / (2 * Math.tan(cam.fov * Math.PI / 360)); }
  const seg = (t, a, b) => clamp((t - a) / (b - a)), hp = t => Math.round(100 - 35 * seg(t, at('flank', .2), at('up', .1)) - 25 * seg(t, at('spread', .5), at('land', 0)) - 10 * seg(t, at('pull', .9), at('burn', 0)) - 30 * seg(t, at('burn', 0), T.dead));
  return { frame, resize, orbit, raid, dur: DUR, hp, renderer, info: () => renderer.info.render };
}
