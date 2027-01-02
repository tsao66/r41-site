// 第 6 王場景。所有東西都由時間 t 算出來，可以拖曳、跳段。單位：碼。x 東（面向王的右手邊）、z 南（門口）。
import * as THREE from 'three';
import { V, TAU, clamp, lerp, smooth, ramp, pulse, hash, track, curve, vecs } from '../util.js';
import { ROLE, Hero, Fiend, marker, particles, bolt, disc, link, slabTexture } from '../kit.js';
import { NAME, DUR, at } from './script.js';

/* ---------- 位置 ---------- */
export const POS = { L0: [-10, -10], R0: [10, -10], L: [-29, -7], R: [29, -7], bombL: [-36, 20], bombR: [36, 20], stopL: [3.5, -4], stopR: [-3.5, -9.5] };
export const SPOTS = [[36, 20], [27, 26], [42, 8], [17, 30]];        // 右邊落點，左邊對稱
const HOME = { TL: [-34, -10.6], TR: [34, -10.6], RO: [-33.6, -2.8], SH: [33.6, -2.8], HU: [-17, 3], MA: [17, 3], SP: [-20, 9], WL: [20, 9], H1: [-2.6, 10.5], H2: [2.6, 10.5] };
const DOOR = { TL: [-3.5, 25], TR: [3.5, 25], RO: [-6, 27.5], SH: [6, 27.5], HU: [-9, 29.5], MA: [9, 29.5], SP: [-4.5, 30.5], WL: [4.5, 30.5], H1: [-1.8, 28.5], H2: [1.8, 28.5] };
const INFO = { TL: ['paladin', 'tank'], TR: ['warrior', 'tank'], RO: ['rogue', 'melee'], SH: ['shaman', 'melee'], HU: ['hunter', 'ranged'], SP: ['shadow', 'ranged'], MA: ['mage', 'ranged'], WL: ['warlock', 'ranged'], H1: ['druid', 'heal'], H2: ['priest', 'heal'] };
export const IDS = Object.keys(INFO);

/* ---------- 時間點 ---------- */
const T = {
  go: at('split', .18), set: at('split', .92), love: at('dist', .4), walk: at('groups', .05), walkEnd: at('groups', .75), heal: at('heals', .05), healEnd: at('heals', .5),
  nova: at('nova', .08), novaHit: at('nova', .08) + 2, nova2: at('nova', .62), nova2Hit: at('nova', .62) + 2, rv1: at('ravish', .12), rv2: at('ravish', .55),
  bomb: at('bomb', .3), run: at('run', .1), runEnd: at('run', .62), boom: at('run', .97), back: at('pool', .25), backEnd: at('pool', .6),
  charm: at('charm', .55), leave: at('dead', 0), stop: at('stop', .22), stopR: at('stop', .68), hit: at('hit', .05), wake: at('wake', .03), home: at('wake', .35), homeEnd: at('wake', .98),
  st: at('stack', .22), stBoom: at('stack', .8), dead: at('burn', .72)
};
export const TIMES = T;
export const EVENTS = [[T.nova, 'inhale'], [T.novaHit, 'boom'], [T.nova2Hit, 'boom'], [T.rv1, 'whoosh'], [T.rv1 + .25, 'boom'], [T.rv2 + .25, 'boom'], [T.bomb, 'crack'], [T.boom, 'boom'], [T.charm, 'charm'], [T.stop, 'crack'], [T.stopR, 'whoosh'], [T.wake, 'chime'], [T.st, 'charm'], [T.stBoom, 'boom'], [T.dead, 'roar'], [T.dead + 1, 'boom']];

/* ---------- 走位 ---------- */
export function makeRaid() {
  const R = {}; for (const id of IDS) R[id] = { id, role: INFO[id][1], keys: [[0, ...DOOR[id]]] };
  const go = (id, a, b, p, lin) => { const k = R[id].keys, l = k[k.length - 1]; if (a > l[0]) k.push([a, l[1], l[2]]); k.push(lin ? [b, ...p, 'l'] : [b, ...p]); };
  for (const [id, s] of [['TL', -1], ['TR', 1]]) { go(id, .8 + at('intro', .55), T.go, [s * 11.5, -4.6]); go(id, T.go + .1, lerp(T.go, T.set, .9), [s * 34.4, -9.4]); go(id, lerp(T.go, T.set, .9), T.set, HOME[id]); }
  for (const id of ['RO', 'HU', 'SP', 'SH', 'MA', 'WL']) { const s = HOME[id][0] < 0 ? -1 : 1, d = hash(id.charCodeAt(0)) * .5; go(id, T.walk + d, T.walkEnd - .6 + d, id === 'RO' || id === 'SH' ? [s * 27, 2.5] : HOME[id]); if (id === 'RO' || id === 'SH') go(id, T.walkEnd - .6 + d, T.walkEnd + .9, HOME[id]); }
  go('H1', T.heal, T.healEnd, HOME.H1); go('H2', T.heal, T.healEnd, HOME.H2);
  // 炸彈：獅白往左、麥克斯往右
  go('SP', T.run, T.runEnd, POS.bombL); go('WL', T.run, T.runEnd, POS.bombR); go('SP', T.back, T.backEnd, HOME.SP); go('WL', T.back, T.backEnd, HOME.WL);
  // 魅惑：七海 → 右、Kimi → 左，各自在半路被攔
  go('RO', at('dead', .08), T.stop, POS.stopL, 1); go('SH', at('dead', .08), T.stopR, [POS.stopR[0] + 1.5, POS.stopR[1]], 1); go('SH', T.stopR, T.hit, POS.stopR, 1);
  go('MA', at('stop', .02), T.stop - .1, [10.5, -.5]); go('MA', T.home, T.homeEnd, HOME.MA);
  go('RO', T.home, T.homeEnd - .1, HOME.RO); go('SH', T.home, T.homeEnd - .1, HOME.SH);
  // 最忙的一刻：第四輪炸彈換弓美存、賽蕾絲；七海、Kimi 又被魅惑
  go('HU', T.st + .5, lerp(T.st, T.stBoom, .62), [-17, 30]); go('MA', T.st + .5, lerp(T.st, T.stBoom, .62), [17, 30]); go('RO', T.st + .6, T.stBoom - .2, [-9, -4.5], 1); go('SH', T.st + .6, T.stBoom - .2, [9, -9], 1);
  go('HU', T.stBoom + .5, at('burn', .25), HOME.HU); go('MA', T.stBoom + .5, at('burn', .25), HOME.MA); go('RO', T.stBoom + .8, at('burn', .3), HOME.RO); go('SH', T.stBoom + .8, at('burn', .3), HOME.SH);
  return R;
}
const bossKeys = { L: [[0, ...POS.L0], [T.go + .25, ...POS.L0], [T.set, ...POS.L]], R: [[0, ...POS.R0], [T.go + .25, ...POS.R0], [T.set, ...POS.R]] };
export const bossAt = (k, t) => track(bossKeys[k], t);

/* ---------- 房間外形 ---------- */
const OUT = [[0, 37], [13, 36], [27, 32.5], [40, 25], [47, 12], [48, -3], [43, -15], [30, -20], [14, -21.5], [0, -22], [-14, -21.5], [-30, -20], [-43, -15], [-48, -3], [-47, 12], [-40, 25], [-27, 32.5], [-13, 36], [0, 37]];
export const EDGE = curve(OUT.map(p => V(p[0], 0, p[1])), 145, vecs(145)).slice(0, 144);
export const inside = (x, z, m = 0) => { let c = false; const k = 1 - m / 40; for (let i = 0, j = EDGE.length - 1; i < EDGE.length; j = i++) { const a = EDGE[i], b = EDGE[j], az = (a.z - 7) * k + 7, bz = (b.z - 7) * k + 7, ax = a.x * k, bx = b.x * k; if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) c = !c; } return c; };

export function createScene(canvas, { quality = 1 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.3;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, 16 / 9, 1, 420); scene.background = new THREE.Color('#0c0814'); scene.fog = new THREE.Fog('#150d22', 90, 260);
  scene.add(new THREE.HemisphereLight('#a79fc4', '#2c2230', 1.25));
  const sun = new THREE.DirectionalLight('#ffeede', 2.5); sun.position.set(-28, 70, 52); sun.target.position.set(0, 0, 4); sun.castShadow = true; sun.shadow.mapSize.setScalar(quality > .5 ? 2048 : 1024); Object.assign(sun.shadow.camera, { left: -58, right: 58, top: 50, bottom: -50, near: 10, far: 180 }); sun.shadow.bias = -.001; sun.shadow.normalBias = .2; scene.add(sun, sun.target);
  const rim = new THREE.DirectionalLight('#c55aff', 1.1); rim.position.set(20, 30, -60); scene.add(rim); const hot = new THREE.PointLight('#d05cff', 0, 70, 1.5); scene.add(hot);

  /* 地板：石板＋左右兩個半圓台的弧線 */
  const SPAN = 104, tex = slabTexture(quality > .5 ? 2048 : 1024, SPAN, { gap: '#120e18', a: '#3f3a47', b: '#5a4e58' }, (g, s) => {
    for (const q of [-1, 1]) for (const [r, w, c] of [[31.5, 1.5, '#948793'], [31.5, .5, '#2a2036'], [18, 1.1, '#7c7180'], [18, .35, '#2a2036'], [8, .8, '#7c7180']]) { g.strokeStyle = c; g.lineWidth = w * s; g.globalAlpha = .8; g.beginPath(); g.arc((SPAN / 2 + q * 42.5) * s, (SPAN / 2 - 7 - 1) * s, r * s, 0, TAU); g.stroke(); } g.globalAlpha = 1; });
  { const P = [0, 0, 7], U = [.5, .5], I = [], uv = (x, z) => [x / SPAN + .5, .5 - (z - 7) / SPAN]; EDGE.forEach((p, i) => { P.push(p.x, 0, p.z); U.push(...uv(p.x, p.z)); I.push(0, 1 + (i + 1) % EDGE.length, 1 + i); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) { I.reverse(); g.setIndex(I); g.computeVertexNormals(); } const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, roughness: .88, side: THREE.DoubleSide })); m.receiveShadow = true; scene.add(m); }
  /* 牆：直條狀的紫色帷幔石壁。只畫朝內那面，鏡頭在外面也看得進去 */
  { const A = EDGE.length, H = 8, P = [], C = [], I = [], c = new THREE.Color(), dk = new THREE.Color('#140d1e'); for (let k = 0; k <= H; k++) for (let i = 0; i < A; i++) { const p = EDGE[i], f = k / H, fold = Math.abs(Math.sin(i * .82)) * 2.1 + hash(i * 3) * .9, out = 1 + (k === 0 ? .004 : fold * .022 + f * f * .1), low = 1 - clamp((p.z - 12) / 9); P.push(p.x * out, f * (23 + hash(i * 1.7) * 7) * low - (low ? 0 : .6), (p.z - 7) * out + 7); c.set(k === 0 ? '#2b2036' : ['#4a3760', '#38294a', '#5a4272'][i % 3]).lerp(dk, f * .82); C.push(c.r, c.g, c.b); if (k < H) { const a = k * A + i, b = k * A + (i + 1) % A; I.push(a, b, a + A, b, b + A, a + A); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); const w = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .95, side: THREE.BackSide })); scene.add(w); }
  { const g = new THREE.BoxGeometry(3.4, 1.6, 1.5), m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: '#4d3f5d', flatShading: true, roughness: 1 }), 72), M = new THREE.Matrix4(), q = new THREE.Quaternion(); for (let i = 0; i < 72; i++) { const a = EDGE[i * 2], b = EDGE[(i * 2 + 1) % 144], d = Math.abs(a.x) < 7 && a.z > 30; q.setFromAxisAngle(V(0, 1, 0), Math.atan2(-(b.z - a.z), b.x - a.x)); m.setMatrixAt(i, M.compose(V(a.x * .995, d ? -5 : .5, a.z), q, V(1, 1 + hash(i) * .5, 1))); } m.castShadow = m.receiveShadow = true; scene.add(m); }
  for (const [x, z] of [[-43, -12], [43, -12], [-19, -19.5], [19, -19.5]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.9, .55, 1.5, 8).translate(0, 2, 0), new THREE.MeshStandardMaterial({ color: '#3a2f48', flatShading: true })); b.position.set(x, 0, z); scene.add(b); }
  const mk = { circle: marker('circle', -29, -7, scene), star: marker('star', 29, -7, scene), skull: marker('skull', 0, -6, scene), cross: marker('cross', -6, -14, scene), tri: marker('tri', 43, -4, scene) };

  /* 角色 */
  const raid = makeRaid(); for (const id of IDS) raid[id].h = new Hero(INFO[id][0], INFO[id][1], scene); const B = { L: new Fiend('m', scene), R: new Fiend('f', scene) };

  /* 地面標示 */
  const love = [disc(scene, 15, '#ff3c50', .16), disc(scene, 15, '#ff3c50', .16)], nov = [disc(scene, 30, '#b66bff', .13), disc(scene, 30, '#ff6bd0', .13)], novW = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 90).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#e6b8ff', transparent: true, opacity: 0, depthWrite: false })); m.position.y = .6; scene.add(m); return m; });
  const bombD = [0, 1, 2, 3].map(() => disc(scene, 15, '#ffb02e', .12)), bombO = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.85, 2), new THREE.MeshBasicMaterial({ color: '#ff74c8', transparent: true, opacity: .85 })); scene.add(m); return m; });
  const spotD = [0, 1, 2, 3, 4, 5, 6, 7].map(() => disc(scene, 6, '#58e08a', .22)), healZ = disc(scene, 4.6, '#58e08a', .25);
  const poolM = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 } }, transparent: true, depthWrite: false, vertexShader: 'attribute float a0;varying vec2 u;varying float A;void main(){u=uv;A=a0;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float t;void main(){vec2 p=(u-.5)*2.;float d=length(p),a=atan(p.y,p.x);if(d>1.)discard;float r=.5+.5*sin(d*22.-t*2.2+a*3.);float e=smoothstep(.86,.97,d);vec3 c=mix(vec3(.17,.03,.3),vec3(.62,.2,.95),r*.55+e);gl_FragColor=vec4(c,.78*smoothstep(1.,.97,d));}' });
  const pools = []; SPOTS.forEach(([x, z], i) => { for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.CircleGeometry(6, 48).rotateX(-Math.PI / 2), poolM); m.position.set(s * x, .09 + i * .004, z); m.renderOrder = 1; scene.add(m); pools.push({ m, i }); } });
  const PT = [T.boom, at('hit', 0) + 999, 0, 0]; // 第 1 灘炸出來；其餘在「最忙的一刻」前補上
  const dLine = link(scene, '#ffe9a0', .16), cl = [link(scene, '#ff5fb0', .2), link(scene, '#ff5fb0', .2)], heals = [link(scene, '#8dffa9', .12), link(scene, '#8dffa9', .12)];
  const hearts = [0, 1].map(() => { const s = new THREE.Sprite(marker.h ||= new THREE.SpriteMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#ff5fb0'; g.beginPath(); g.moveTo(32, 56); g.bezierCurveTo(-6, 30, 10, 2, 32, 20); g.bezierCurveTo(54, 2, 70, 30, 32, 56); g.fill(); return new THREE.CanvasTexture(c); })(), depthTest: false, toneMapped: false })); s.scale.setScalar(2.4); scene.add(s); return s; });
  const ice = new THREE.Group(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, m = new THREE.Mesh(new THREE.ConeGeometry(.42, 1.6 + hash(i) * 1.5, 5), new THREE.MeshStandardMaterial({ color: '#bdeeff', emissive: '#3aa0d8', emissiveIntensity: .5, transparent: true, opacity: .85, flatShading: true })); m.position.set(Math.cos(a) * 1.7, .7, Math.sin(a) * 1.7); m.rotation.set(Math.sin(a) * .4, 0, -Math.cos(a) * .4); ice.add(m); } scene.add(ice);
  const shield = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(3.1, 2), new THREE.MeshBasicMaterial({ color: '#9fd0ff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(m); return m; });
  const arrG = new THREE.ShapeGeometry(new THREE.Shape([[0, 1.8], [1.6, 0], [.65, 0], [.65, -1.6], [-.65, -1.6], [-.65, 0], [-1.6, 0]].map(p => new THREE.Vector2(...p)))).rotateX(-Math.PI / 2), arr = new THREE.InstancedMesh(arrG, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), 16); arr.frustumCulled = false; arr.renderOrder = 3; scene.add(arr);

  /* ---------- 粒子 ---------- */
  const pa = [], P = (id, t, y = 3) => { const [x, z] = track(raid[id].keys, t); return V(x, y, z); }, BP = (k, t, y = 5) => { const [x, z] = bossAt(k, t); return V(x, y, z); }; let n = 0; const rn = () => hash(++n * 7.137);
  const COL = { SP: '#a66bff', MA: '#7fdcff', WL: '#7dff6a', HU: '#e8ffb0' }, TG = { SP: 'L', HU: 'L', MA: 'R', WL: 'R' };
  const volley = (a, b, ids, to, gap = 1.5) => { for (const id of ids) for (let t = a + hash(id.charCodeAt(1)) * gap; t < b - .5; t += gap) { const d = to ? P(to[id], t + .5) : BP(TG[id], t + .5); bolt(pa, P(id, t), d, t, .5, COL[id], id === 'HU' ? 1 : 1.5); } }, all = ['SP', 'MA', 'WL', 'HU'];
  volley(at('heals', .1), T.bomb, all); volley(T.bomb, T.boom + .4, ['HU', 'MA']); volley(T.backEnd, T.charm, all); volley(T.charm, at('stop', 0), all); volley(T.hit, at('hit', .96), all, { SP: 'SH', HU: 'SH', MA: 'RO', WL: 'RO' }, .8); volley(T.homeEnd, T.st, all); volley(T.st, T.stBoom, ['SP', 'WL'], { SP: 'SH', WL: 'RO' }, .8); volley(at('burn', .2), T.dead, all, null, .6);
  const ring = (c, t, N, v, l, col, s, up = 2) => { for (let i = 0; i < N; i++) { const a = rn() * TAU, q = v * (.45 + rn() * .6); pa.push({ p: c.clone(), v: V(Math.cos(a) * q, rn() * up, Math.sin(a) * q), b: t + rn() * .12, l: l * (.6 + rn() * .6), s, c: col }); } };
  for (const t of [T.novaHit, T.nova2Hit]) for (const k of ['L', 'R']) ring(BP(k, t, 1.5), t, 220, 34, 1, k === 'L' ? '#a45cff' : '#ff5cc8', 2.6, 3);
  for (const t of [T.nova, T.nova2]) for (const k of ['L', 'R']) for (let i = 0; i < 90; i++) { const a = rn() * TAU, r = 5 + rn() * 7, c = BP(k, t, 5), p = c.clone().add(V(Math.cos(a) * r, (rn() - .3) * 6, Math.sin(a) * r)), l = .7; pa.push({ p, v: c.clone().sub(p).multiplyScalar(1 / l), b: t + rn() * 1.3, l, s: 1.3, c: '#d48cff' }); }
  for (const t of [T.rv1, T.rv2, lerp(T.st, T.stBoom, .45)]) for (const id of ['TL', 'TR']) ring(P(id, t, 3.4), t + .25, 60, 11, .5, '#ff6a3d', 1.6, 7);
  const bombs = [['SP', T.bomb, T.boom], ['WL', T.bomb, T.boom], ['HU', T.st, T.stBoom], ['MA', T.st, T.stBoom]]; for (const [id, , t] of bombs) { const c = P(id, t, 1.6); ring(c, t, 260, 17, .9, '#c04cff', 3, 12); ring(c, t, 90, 9, .8, '#ffc36b', 2.6, 14); }
  for (const [a, b, who] of [[T.charm, T.wake, [['RO', 'R'], ['SH', 'L']]], [T.st, T.stBoom + .6, [['RO', 'R'], ['SH', 'L']]]]) for (const [id, k] of who) for (let t = a; t < b; t += .09) { const p = P(id, t, 2 + rn() * 2.5); pa.push({ p: p.add(V(rn() - .5, 0, rn() - .5).multiplyScalar(2)), v: V(0, 2 + rn() * 2, 0), b: t, l: .9, s: .9, c: '#ff7ac4' }); }
  ring(V(POS.stopL[0], .6, POS.stopL[1]), T.stop, 130, 11, .7, '#a8ecff', 2.2, 5); bolt(pa, P('HU', T.stopR - .35), P('SH', T.stopR), T.stopR - .35, .35, '#ffe27a', 2.2);
  const hl = (id, a, b, r) => { for (let t = a; t < b; t += 1 / r) { const p = P(id, t, .5); pa.push({ p: p.add(V((rn() - .5) * 2.4, 0, (rn() - .5) * 2.4)), v: V(0, 4 + rn() * 3, 0), b: t, l: .9, s: 1, c: '#7dffa0' }); } };
  for (const id of ['RO', 'SH']) hl(id, T.wake, at('wake', .6), 40); for (const id of ['TL', 'TR']) { hl(id, T.rv1 + .4, T.rv1 + 1.9, 26); hl(id, T.rv2 + .4, T.rv2 + 1.9, 26); hl(id, at('heals', .5), at('heals', 1), 20); } for (const id of IDS) { hl(id, T.novaHit + .2, T.novaHit + 1.4, 12); hl(id, lerp(T.st, T.stBoom, .5), T.stBoom + .8, 14); }
  for (const k of ['L', 'R']) for (let i = 0; i < 240; i++) pa.push({ p: BP(k, T.dead, .5 + rn() * 6).add(V((rn() - .5) * 5, 0, (rn() - .5) * 5)), v: V((rn() - .5) * 5, 4 + rn() * 8, (rn() - .5) * 5), b: T.dead + rn() * 2, l: 1.2, s: 2.2, c: k === 'L' ? '#a45cff' : '#ff5cc8' });
  for (const [x, z] of [[-43, -12], [43, -12], [-19, -19.5], [19, -19.5]]) for (let t = -1; t < DUR; t += .07) pa.push({ p: V(x + (rn() - .5), 2.8, z + (rn() - .5)), v: V(0, 3 + rn() * 2, 0), b: t, l: .7, s: 1.6, c: '#9a5cff' });
  const fx = particles(quality > .5 ? pa : pa.filter((_, i) => i % 5 < 3)); scene.add(fx);

  /* ---------- 鏡頭 [時間, 眼睛, 看向] ---------- */
  const K = [
    [0, [-4, 9, 44], [0, 4, -8]], [at('intro', .55), [-2, 7, 30], [0, 4.5, -10]], [at('intro', 1), [0, 7, 16], [0, 4.5, -10]],
    [at('split', .25), [0, 26, 30], [0, 2, -7]], [at('split', 1), [0, 42, 42], [0, 0, -3]], [at('dist', .3), [-4, 38, 42], [0, 0, -4]], [at('dist', 1), [4, 36, 42], [0, 0, -4]],
    [at('groups', .3), [-6, 34, 46], [-6, 0, 2]], [at('groups', .48), [-17, 17, 29], [-25, 1, -3]], [at('groups', .6), [-15, 17, 29], [-25, 1, -3]], [at('groups', .75), [17, 17, 29], [25, 1, -3]], [at('groups', 1), [15, 16, 28], [25, 1, -3]],
    [at('heals', .25), [3, 20, 38], [0, 1, 4]], [at('heals', .6), [-3, 24, 38], [0, 1, 0]], [at('heals', 1), [0, 40, 46], [0, 0, 1]], [at('nova', .1), [0, 44, 46], [0, 0, 0]], [at('nova', 1), [5, 46, 47], [0, 0, 0]],
    [at('ravish', .08), [-20, 11, -19], [-31, 3.5, -8]], [at('ravish', .44), [-21, 10, -18.5], [-31.5, 3.5, -8]], [at('ravish', .54), [20, 11, -19], [31, 3.5, -8]], [at('ravish', .94), [21, 10, -18.5], [31.5, 3.5, -8]], [at('bomb', .06), [0, 22, 34], [0, 2, 0]],
    [at('bomb', .25), [-11, 13, 29], [-21, 2, 5]], [at('bomb', .75), [-13, 12, 30], [-21, 2, 6]], [at('run', .1), [-9, 20, 42], [-22, 1, 8]], [at('run', .5), [0, 42, 54], [0, 0, 8]], [at('pool', 0), [0, 44, 55], [0, 0, 8]], [at('pool', .3), [-20, 15, 44], [-35, 1, 18]], [at('pool', .55), [-15, 20, 48], [-31, 0, 18]], [at('pool', 1), [-8, 38, 56], [-8, 0, 10]],
    [at('charm', .4), [0, 24, 40], [0, 2, -5]], [at('charm', .6), [0, 32, 40], [0, 1, -5]], [at('charm', 1), [0, 34, 40], [0, 1, -5]], [at('bait', .3), [-6, 32, 38], [-4, 1, -5]], [at('bait', .55), [-20, 12, 12], [-33, 2, -6]], [at('bait', .66), [20, 12, 12], [33, 2, -6]], [at('bait', 1), [8, 30, 36], [2, 1, -5]],
    [at('dead', .5), [0, 30, 33], [0, 0, -6]], [at('stop', .1), [4, 17, 21], [2, 1.5, -5]], [at('stop', .4), [9, 11, 12], [3, 2, -5]], [at('stop', .62), [-9, 12, 13], [-3, 2, -8]], [at('stop', 1), [-7, 11, 13], [-2, 2, -8]],
    [at('hit', .4), [0, 13, 19], [0, 2, -6]], [at('hit', 1), [5, 12, 18], [0, 2, -6]], [at('wake', .3), [3, 13, 20], [0, 2, -5]], [at('wake', 1), [0, 34, 42], [0, 0, 0]],
    [at('stack', .15), [0, 44, 54], [0, 0, 6]], [at('stack', .55), [6, 46, 56], [0, 0, 7]], [at('stack', 1), [-4, 46, 56], [0, 0, 7]], [at('burn', .3), [0, 34, 46], [0, 0, -2]], [at('burn', .7), [0, 28, 42], [0, 1, -4]], [DUR, [0, 25, 40], [0, 2, -5]]
  ].map(([t, e, l]) => ({ t, e: V(...e), l: V(...l) }));
  const eye = V(), look = V(), sph = new THREE.Spherical(), camAt = t => { let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++; const a = K[i], b = K[i + 1], p = smooth((t - a.t) / (b.t - a.t || 1)); eye.lerpVectors(a.e, b.e, p); look.lerpVectors(a.l, b.l, p); };

  /* ---------- 標籤 ---------- */
  const who = (id, y = 7.4) => () => V(raid[id].x, y, raid[id].z), boss = (k, y = 12.4) => () => V(B[k].x, y, B[k].z), cnt = (t, b) => '炸彈 ' + Math.max(0, Math.ceil((b - t) / (T.boom - T.bomb) * 6)) + ' 秒', hpT = t => Math.round(lerp(100, 50, clamp((t - T.hit) / (at('hit', .97) - T.hit))));
  const LB = [
    [.3, T.go + .4, '拉弗斯', boss('L'), 'name'], [.3, T.go + .4, '妲莉莎', boss('R'), 'name'], [at('intro', .35), at('intro', 1), '同一條血', () => V(0, 8, -10), ''],
    [at('split', .3), at('split', 1), '拉到圓圈', () => V(-29, 16, -7), 'ok'], [at('split', .55), at('split', 1), '拉到星星', () => V(29, 16, -7), 'ok'],
    [at('dist', .05), at('dist', 1), '至少 40 碼', () => V(0, 3, -7), 'ok'], [T.love, at('dist', 1), '15 碼內會互相強化', () => V(-22, 1, 8), 'warn'], [T.love, at('dist', 1), '15 碼內會互相強化', () => V(22, 1, 8), 'warn'],
    [at('heals', .45), at('heals', 1), '離兩隻都超過 30 碼', () => V(0, 1, 17), 'ok'], [T.nova, T.novaHit + .6, '激情新星：30 碼', boss('L', 15), 'warn'], [T.nova, T.novaHit + .6, '激情新星：30 碼', boss('R', 15), 'warn'], [T.novaHit + .2, at('nova', 1), '站中間偏門口，吃不到', () => V(0, 1, 24), 'ok'], [at('nova', .55), at('nova', 1), '這組只吃一次', () => V(-25, 1, 17), ''], [at('nova', .55), at('nova', 1), '這組只吃一次', () => V(25, 1, 17), ''],
    [T.rv1, at('ravish', .47), '強擊：開減傷', who('TL', 9.5), 'warn'], [T.rv2, at('ravish', 1), '強擊：開減傷', who('TR', 9.5), 'warn'],
    [T.bomb, T.boom, t => cnt(t, T.boom), who('SP', 11), 'warn'], [T.bomb, T.boom, t => cnt(t, T.boom), who('WL', 11), 'warn'], [T.runEnd, T.boom + .5, '離隊友 15 碼以上', () => V(-27, 1, 14), ''], [T.boom + .5, at('pool', .55), '水灘不會消失', () => V(-27, 1, 24), 'warn'], [at('pool', .55), at('pool', 1), '下一灘放這裡', () => V(-27, 4, 27), 'ok'],
    [T.charm, at('bait', .1), '被魅惑', who('RO', 11), 'pink'], [T.charm, at('bait', .1), '被魅惑', who('SH', 11), 'pink'], [at('bait', .32), at('bait', .61), '拉弗斯外側', who('RO', 11), 'ok'], [at('bait', .61), at('bait', 1), '妲莉莎外側', who('SH', 11), 'ok'],
    [at('dead', .05), T.stop, '進紅圈就會死', () => V(20, 1, 6), 'warn'], [at('dead', .05), T.stop, '進紅圈就會死', () => V(-20, 1, 6), 'warn'], [T.stop, at('stop', .6), '冰霜新星：定住', who('RO', 11), 'ok'], [T.stopR, at('stop', 1), '震盪射擊：減速', who('SH', 11), 'ok'],
    [T.hit, T.wake, t => '血量 ' + hpT(t) + '%', who('RO', 10.4), 'pink'], [T.hit, T.wake, t => '血量 ' + hpT(t) + '%', who('SH', 10.4), 'pink'], [at('hit', .5), at('hit', 1), '不要上持續傷害', () => V(0, 1, 4), 'warn'], [T.wake, at('wake', .6), '醒了，停手', who('RO', 11), 'ok'], [T.wake, at('wake', .6), '補血', who('SH', 11), 'ok'],
    [T.st, T.stBoom + .5, '第三次魅惑', () => V(0, 7, -7), 'pink'], [T.st + .8, T.stBoom + .5, '強擊', who('TL', 10), 'warn'], [T.st + .8, T.stBoom + .5, '強擊', who('TR', 10), 'warn'], [T.st + 1.4, T.stBoom, '第四輪炸彈', who('HU', 9.5), 'warn'], [T.st + 1.4, T.stBoom, '第四輪炸彈', who('MA', 9.5), 'warn'], [at('burn', .25), T.dead, '爆發全開', () => V(0, 8, -7), 'ok'],
    ...IDS.map(id => [0, 1e9, NAME[id], who(id, 6.6), 'name', id])
  ].map(([a, b, text, pos, kind, id]) => ({ a, b, text, pos, kind, id }));

  const orbit = { yaw: 0, pitch: 0 }; let W = 16, H = 9; const prj = V(), hp1 = V(), hp2 = V(), Mx = new THREE.Matrix4(), Qx = new THREE.Quaternion();
  function frame(t, wall) {
    t = clamp(t, 0, DUR); const die = ramp(t, T.dead, T.dead + 1.3), nv = Math.max(pulse(t, T.nova, T.novaHit + .2, .4), pulse(t, T.nova2, T.nova2Hit + .2, .4)), cast = Math.max(nv, pulse(t, T.charm - .5, T.charm + 1.2, .4), pulse(t, T.st - .4, T.st + .8, .4)), stR = lerp(T.st, T.stBoom, .45);
    for (const [k, s] of [['L', -1], ['R', 1]]) { const [x, z, dx, dz] = bossAt(k, t), mv = Math.hypot(dx, dz) > .3, tk = track(raid[k === 'L' ? 'TL' : 'TR'].keys, t), b = B[k]; b.x = x; b.z = z; const ry = t < at('intro', .6) ? s * -.12 : mv ? Math.atan2(dx, dz) : Math.atan2(tk[0] - x, tk[1] - z); const hit = Math.max(pulse(t, (k === 'L' ? T.rv1 : T.rv2) - .25, (k === 'L' ? T.rv1 : T.rv2) + .55, .25), pulse(t, stR - .2, stR + .6, .25)); b.pose(x, z, ry, { wall, mv: +mv, cast: cast * (1 - die), hit, die, glow: Math.max(cast, hit * .7, .08), seed: s > 0 ? 2 : 0 }); }
    const B1 = pulse(t, T.charm, T.wake, .25), B2 = pulse(t, T.st, T.stBoom + .7, .25), ch = Math.max(B1, B2);
    for (const id of IDS) {
      const r = raid[id], [x, z, dx, dz] = track(r.keys, t), mv = Math.hypot(dx, dz) > .25; r.x = x; r.z = z; const charmed = (id === 'RO' || id === 'SH') && ch > .1, k = x < 0 ? 'L' : 'R'; let tx = B[k].x, tz = B[k].z, mode = 'idle';
      if (t > at('hit', 0) && t < T.wake && r.role === 'ranged') { const g = raid[id === 'MA' || id === 'WL' ? 'RO' : 'SH']; tx = g.x; tz = g.z; } if (r.role === 'heal') { const g = t > T.wake && t < T.homeEnd ? raid[id === 'H1' ? 'RO' : 'SH'] : raid[id === 'H1' ? 'TL' : 'TR']; tx = g.x; tz = g.z; }
      if (id === 'MA' && t > at('stop', 0) && t < T.hit) { tx = raid.RO.x; tz = raid.RO.z; } if (id === 'HU' && t > at('stop', .3) && t < T.hit) { tx = raid.SH.x; tz = raid.SH.z; }
      if (t > T.go && t < T.dead && !mv && !charmed) { if (r.role === 'tank') mode = 'hit'; else if (r.role === 'melee') mode = t > T.walkEnd && (t < T.wake || t > T.homeEnd - .2) ? 'hit' : 'idle'; else if (t > at('heals', 0)) mode = id === 'HU' ? 'bow' : 'cast'; }
      if (charmed) { const g = B[id === 'RO' ? 'R' : 'L']; tx = g.x; tz = g.z; }
      let ry = mv && !(t > T.go && t < T.set && r.role === 'tank') ? Math.atan2(dx, dz) : Math.atan2(tx - x, tz - z); if (r.ry === undefined || Math.abs(t - (r.lt ?? 0)) > .4) r.ry = ry; else r.ry += (((ry - r.ry + Math.PI * 3) % TAU) - Math.PI) * .18; r.lt = t;
      let hurt = 0; const hh = (a, d = .9) => { if (t > a && t < a + d) hurt = Math.max(hurt, 1 - (t - a) / d); }; if (r.role !== 'heal') { hh(T.novaHit + .2); hh(T.nova2Hit + .2); } if (id === 'TL') { hh(T.rv1 + .25); hh(stR + .2); } if (id === 'TR') { hh(T.rv2 + .25); hh(stR + .2); } if (id === 'SP' || id === 'WL') hh(T.boom); if (id === 'HU' || id === 'MA') hh(T.stBoom); if (charmed && t > T.hit && t < T.wake) hurt = Math.max(hurt, .35 + .35 * Math.sin(wall * 13)); if (t > T.stBoom) ;
      r.h.pose(x, z, r.ry, { wall, seed: hash(id.charCodeAt(0) * 3 + id.charCodeAt(1)) * 9, mv, mode, hurt, charm: charmed ? ch * .8 : 0 });
    }
    // 標示
    const lo = Math.max(pulse(t, T.love, at('dist', 1), .5), pulse(t, at('dead', .02), T.hit, .5), B2 * .8), bl = .75 + .25 * Math.sin(wall * 6); love.forEach((d, i) => { const b = B[i ? 'R' : 'L']; d.position.x = b.x; d.position.z = b.z; d.op(lo, bl); });
    nov.forEach((d, i) => { const b = B[i ? 'R' : 'L']; d.position.x = b.x; d.position.z = b.z; d.op(Math.max(pulse(t, T.nova, at('nova', 1.02), .5), pulse(t, at('heals', .5), at('heals', 1), .5) * .7), 1 + nv * .6); const a = t > T.nova2Hit ? T.nova2Hit : T.novaHit, p = (t - a) / .8, w = novW[i]; w.visible = p > 0 && p < 1; if (w.visible) { w.position.x = b.x; w.position.z = b.z; w.scale.setScalar(2 + p * 28); w.material.opacity = 1 - p; } });
    healZ.position.set(0, .13, 10.5); healZ.op(pulse(t, at('heals', .15), at('nova', 1), .5));
    bombs.forEach(([id, a, b], i) => { const r = raid[id], o = pulse(t, a, b + .15, .2), q = bombO[i]; bombD[i].position.x = r.x; bombD[i].position.z = r.z; bombD[i].op(o, .6 + .6 * Math.abs(Math.sin(wall * (4 + (t - a))))); q.visible = o > .02; q.position.set(r.x, 7.9 + Math.sin(wall * 3) * .2, r.z); q.scale.setScalar((.8 + .25 * Math.sin(wall * 9)) * o); });
    pools.forEach(({ m, i }) => { const a = i === 0 ? T.boom : i === 3 ? T.stBoom : at('stack', 0) + i * .15, k = ramp(t, a, a + .5); m.visible = k > .01; m.scale.setScalar(Math.max(.01, k)); }); poolM.uniforms.t.value = wall;
    spotD.forEach((d, i) => { const k = i >> 1, s = i & 1 ? 1 : -1; d.position.x = s * SPOTS[k][0]; d.position.z = SPOTS[k][1]; d.op(k === 0 ? pulse(t, at('run', .05), T.boom, .4) : k === 1 ? pulse(t, at('pool', .5), at('pool', 1), .4) : k === 2 ? pulse(t, at('pool', .68), at('pool', 1), .4) : 0); });
    dLine.set(hp1.set(B.L.x, 1.2, B.L.z), hp2.set(B.R.x, 1.2, B.R.z), pulse(t, at('dist', .02), at('dist', 1), .5) * .8);
    [['RO', 'R'], ['SH', 'L']].forEach(([id, k], i) => { const r = raid[id], o = ch * (t > T.hit && t < T.wake ? .5 : 1); cl[i].set(hp1.set(r.x, 4, r.z), hp2.set(B[k].x, 6.5, B[k].z), o * (.45 + .2 * Math.sin(wall * 7))); hearts[i].visible = ch > .05; hearts[i].position.set(r.x, 8.6 + Math.sin(wall * 4) * .2, r.z); });
    ['TL', 'TR'].forEach((id, i) => { const r = raid[id], h = raid[i ? 'H2' : 'H1'], rv = i ? T.rv2 : T.rv1; heals[i].set(hp1.set(h.x, 4.5, h.z), hp2.set(r.x, 3.5, r.z), Math.max(pulse(t, at('heals', .5), at('heals', 1), .4), pulse(t, rv + .3, rv + 2, .3)) * .5); const o = Math.max(pulse(t, rv - .6, rv + 2.2, .3), pulse(t, stR - .6, T.stBoom, .3)); shield[i].visible = o > .01; shield[i].position.set(r.x, 2.8, r.z); shield[i].material.opacity = o * (.2 + .05 * Math.sin(wall * 5)); });
    { const o = ramp(t, T.stop, T.stop + .2) * (1 - ramp(t, T.hit + .6, T.hit + 1)); ice.visible = o > .01; ice.position.set(raid.RO.x, 0, raid.RO.z); ice.scale.setScalar(Math.max(.01, o)); }
    { // 箭頭：炸彈跑位、魅惑路線
      const a1 = pulse(t, at('run', .02), T.runEnd, .3), a2 = pulse(t, at('bait', .1), T.stop, .4), o = Math.max(a1, a2); arr.visible = o > .01; arr.material.opacity = o * .9; arr.material.color.set(a2 > a1 ? '#ff8ccb' : '#ffffff'); if (arr.visible) { const path = a2 > a1 ? [[[-31, -2.8], [12, -3.6]], [[31, -4.5], [-12, -10]]] : [[HOME.SP, POS.bombL], [HOME.WL, POS.bombR]]; for (let i = 0; i < 16; i++) { const [A, C] = path[i >> 3], f = ((i & 7) / 8 + wall * .12) % 1; Qx.setFromAxisAngle(V(0, 1, 0), Math.atan2(-(C[0] - A[0]), -(C[1] - A[1]))); arr.setMatrixAt(i, Mx.compose(V(lerp(A[0], C[0], f), .3, lerp(A[1], C[1], f)), Qx, V(1, 1, 1).multiplyScalar(Math.max(.01, Math.sin(f * Math.PI))))); } arr.instanceMatrix.needsUpdate = true; } }
    const hi = (k, a, b) => pulse(t, a, b, .4); mk.circle.op(.55 + .45 * hi('c', at('split', .1), at('dist', 1))); mk.star.op(.55 + .45 * hi('s', at('split', .1), at('dist', 1))); mk.skull.op(.5 + .5 * hi('k', at('heals', 0), at('heals', 1))); mk.cross.op(.35); mk.tri.op(.35);
    hot.position.set(t < T.boom + 2 && t > T.boom ? -36 : 0, 6, t < T.boom + 2 && t > T.boom ? 20 : -6); hot.intensity = 900 * Math.max(pulse(t, T.boom, T.boom + .7, .15), pulse(t, T.novaHit, T.novaHit + .6, .15), pulse(t, T.stBoom, T.stBoom + .7, .15), nv * .25);
    fx.U.uT.value = t; camAt(t); eye.sub(look); sph.setFromVector3(eye); if (cam.aspect < 1) sph.radius *= 1.16; sph.theta += orbit.yaw + Math.sin(wall * .22) * .02; sph.phi = clamp(sph.phi + orbit.pitch, .12, 1.5); eye.setFromSpherical(sph).add(look); const shk = Math.max(pulse(t, T.boom, T.boom + .5, .1), pulse(t, T.stBoom, T.stBoom + .5, .1), pulse(t, T.novaHit, T.novaHit + .35, .1) * .6) * .35; cam.position.copy(eye); cam.position.y = Math.max(2.5, cam.position.y); cam.position.x += Math.sin(wall * 41) * shk; cam.position.y += Math.sin(wall * 37) * shk; cam.lookAt(look); renderer.render(scene, cam);
    return LB.filter(l => t >= l.a && t < l.b).map(l => { prj.copy(l.pos()).project(cam); const text = typeof l.text === 'function' ? l.text(t) : l.text, hw = l.kind === 'name' ? 0 : (text.length * clamp(W * .019, 14, 21) + 26) / 2, X = (prj.x * .5 + .5) * W; return { l: { text, kind: l.kind }, x: hw ? clamp(X, hw + 2, W - hw - 2) : X, y: (-prj.y * .5 + .5) * H, show: prj.z < 1 && Math.abs(prj.x) < .97 && Math.abs(prj.y) < .94 }; });
  }
  function resize(w, h, dpr) { W = w; H = h; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); const asp = w / h; cam.aspect = asp; const hf = 2 * Math.atan(Math.tan(21.5 * Math.PI / 180) * 16 / 9); cam.fov = asp > 1.6 ? 43 : Math.min(80, 2 * Math.atan(Math.tan(hf / 2) / asp) * 180 / Math.PI); cam.updateProjectionMatrix(); fx.U.uH.value = h * dpr / (2 * Math.tan(cam.fov * Math.PI / 360)); }
  const seg = (t, a, b) => clamp((t - a) / (b - a)), hp = t => Math.round(100 - 20 * seg(t, at('heals', 0), at('bomb', 0)) - 15 * seg(t, at('bomb', 0), T.charm) - 10 * seg(t, T.homeEnd, at('stack', 0)) - 15 * seg(t, at('stack', 0), at('burn', 0)) - 40 * seg(t, at('burn', .1), T.dead));
  return { frame, resize, orbit, raid, dur: DUR, hp, renderer, info: () => renderer.info.render };
}
