// 深穴 3D 動畫共用零件：角色、房間材質、場地標記、粒子、地面圈。全部用程式算出來，沒有用遊戲模型、貼圖或別人的影片。
import * as THREE from 'three';
import { V, TAU, clamp, lerp, hash, merge, smooth } from './util.js';

export const ROLE = { tank: { c: '#5c9be6', n: '坦克' }, heal: { c: '#4fc973', n: '補師' }, melee: { c: '#ef6a5f', n: '近戰' }, ranged: { c: '#c08af0', n: '遠程' } };
const mix = (a, b, p) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), p).getHexString();
const cyl = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), box = (x, y, z) => new THREE.BoxGeometry(x, y, z), sph = (r, a = 10, b = 8) => new THREE.SphereGeometry(r, a, b);

/* ---------- 隊員：腿、手臂分開，會走路、揮武器、舉手施法 ---------- */
const CLS = {
  warrior: { c: '#c69b6d', hair: '#5a3a26', plate: 1, w: 'sword', sh: 1 }, paladin: { c: '#f48cba', hair: '#e8d9a8', plate: 1, w: 'mace', sh: 1 }, rogue: { c: '#f2e255', hair: '#2c2a33', hood: 1, w: 'dagger', two: 1 },
  shaman: { c: '#2f7fe0', hair: '#6a4630', plate: .6, w: 'axe', two: 1 }, hunter: { c: '#a4cf6c', hair: '#8a4b2a', w: 'bow' }, priest: { c: '#eef0f4', hair: '#d8b56a', robe: 1, w: 'staff', orb: '#ffe9a0' }, shadow: { c: '#d9d5e6', hair: '#e9e4f2', robe: 1, w: 'staff', orb: '#a66bff' },
  mage: { c: '#45c8ec', hair: '#f0e6c8', robe: 1, hat: 1, w: 'staff', orb: '#9be9ff' }, warlock: { c: '#8f8cf0', hair: '#3a2c4a', robe: 1, hood: 1, w: 'staff', orb: '#7dff6a' }, druid: { c: '#ff8a1f', hair: '#2f7a5c', robe: 1, horns: 1, w: 'staff', orb: '#9dff8a' }
};
export class Hero {
  constructor(cls, role, scene) {
    const k = CLS[cls], d = mix(k.c, '#141018', .5), dd = mix(k.c, '#141018', .72), metal = '#cfd6e2', skin = '#e9bd94', G = this.g = new THREE.Group(); this.role = role;
    this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .68, metalness: k.plate ? .25 : .05 });
    const mesh = p => { const m = new THREE.Mesh(merge(p), this.mat); m.castShadow = true; return m; };
    const b = [[cyl(.5, .4, .95, 10).scale(1, 1, .72).translate(0, 1.55, 0), k.c], [cyl(.44, .46, .2, 10).scale(1, 1, .8).translate(0, 1.1, 0), dd], [box(.16, .5, .1).translate(0, 1.6, .36), d], [cyl(.17, .2, .2).translate(0, 2.1, 0), skin], [sph(.33).scale(.95, 1.08, 1).translate(0, 2.42, .02), skin]];
    for (const s of [-1, 1]) { b.push([sph(k.plate ? .36 : .25, 8, 6).scale(1.1, .8, 1).translate(s * .56, 1.95, 0), k.plate ? metal : d]); if (k.plate === 1) b.push([new THREE.ConeGeometry(.12, .4, 5).rotateZ(-s * .7).translate(s * .78, 2.18, 0), k.c]); }
    if (k.robe) b.push([cyl(.42, .82, 1.15, 12).translate(0, .6, 0), k.c], [cyl(.83, .85, .12, 12).translate(0, .08, 0), d], [box(.3, 1, .06).translate(0, .62, .63).rotateX(-.06), d]);
    else b.push([box(.95, .5, .62).translate(0, .95, 0), dd], [box(.72, 1.05, .07).rotateX(.16).translate(0, 1.35, -.5), d]);
    if (k.hood) b.push([new THREE.ConeGeometry(.48, .85, 9).rotateX(-.25).translate(0, 2.68, -.1), d], [new THREE.TorusGeometry(.33, .09, 6, 12).translate(0, 2.42, .14), dd]);
    else if (k.hat) b.push([cyl(.72, .72, .07, 14).translate(0, 2.66, 0), d], [new THREE.ConeGeometry(.4, .95, 10).rotateX(-.18).translate(0, 3.1, -.08), k.c], [sph(.3).scale(1, .9, 1).translate(0, 2.42, -.12), k.hair]);
    else b.push([sph(.37).scale(1, .95, 1).translate(0, 2.52, -.07), k.hair], [sph(.2).scale(1.2, 1.6, .8).translate(0, 2.25, -.27), k.hair]);
    if (k.horns) for (const s of [-1, 1]) b.push([new THREE.ConeGeometry(.07, .6, 5).rotateZ(-s * .6).translate(s * .36, 2.95, -.05), '#d9c7a4'], [new THREE.ConeGeometry(.05, .32, 5).rotateZ(-s * 1.3).translate(s * .55, 2.95, -.05), '#d9c7a4']);
    if (k.w === 'bow') b.push([cyl(.14, .17, .9, 7).rotateZ(.5).translate(.1, 1.75, -.45), '#6b4a2e'], ...[0, 1, 2].map(i => [box(.05, .3, .05).rotateZ(.5).translate(-.2 + i * .07, 2.25, -.45), '#f4f0e0']));
    G.add(mesh(b)); this.legs = []; this.arms = [];
    for (const s of [-1, 1]) {
      if (!k.robe) { const l = mesh([[cyl(.2, .17, .55).translate(0, -.27, 0), dd], [cyl(.19, .17, .5).translate(0, -.72, 0), k.plate ? metal : d], [box(.27, .18, .48).translate(0, -.95, .08), k.plate ? d : '#4a3628']]); l.position.set(s * .24, 1.04, 0); G.add(l); this.legs.push(l); }
      const p = [[cyl(.15, .13, .5).translate(0, -.25, 0), k.c], [cyl(k.robe ? .2 : .15, .12, .42).translate(0, -.62, 0), k.plate ? metal : d], [sph(.13, 7, 6).translate(0, -.88, 0), skin]], H = -.88;
      if (s > 0 || k.two) { // 武器
        if (k.w === 'sword') p.push([box(.11, .1, 1.5).translate(0, H, .95), '#eef3fa'], [box(.45, .1, .1).translate(0, H, .2), '#d9a441']);
        if (k.w === 'mace') p.push([cyl(.05, .05, 1.1, 6).rotateX(Math.PI / 2).translate(0, H, .5), '#8c6a42'], [new THREE.OctahedronGeometry(.3).translate(0, H, 1.15), '#ffd97a']);
        if (k.w === 'dagger') p.push([new THREE.ConeGeometry(.09, .85, 4).rotateX(Math.PI / 2).translate(0, H, .55), '#dff7e4'], [box(.3, .07, .07).translate(0, H, .12), '#4a4a55']);
        if (k.w === 'axe') p.push([cyl(.05, .05, 1.15, 6).rotateX(Math.PI / 2).translate(0, H, .45), '#6b4a2e'], [cyl(.34, .34, .08, 3).rotateZ(Math.PI / 2).translate(0, H + .16, .9), '#cfe3ff']);
        if (k.w === 'staff') p.push([cyl(.05, .06, 2.7, 6).translate(0, H + .35, .1), '#7a5a3a'], [new THREE.TorusGeometry(.2, .05, 5, 10).translate(0, H + 1.85, .1), '#d9b35a'], [new THREE.OctahedronGeometry(.17).translate(0, H + 1.85, .1), k.orb]);
      } else if (k.sh) p.push([cyl(.62, .62, .1, 6).rotateX(Math.PI / 2).rotateY(Math.PI / 2).translate(-.22, H + .1, .12), metal], [cyl(.28, .28, .14, 6).rotateX(Math.PI / 2).rotateY(Math.PI / 2).translate(-.25, H + .1, .12), k.c]);
      else if (k.w === 'bow') p.push([new THREE.TorusGeometry(.95, .05, 5, 14, 2.3).rotateZ(-1.15).rotateY(-Math.PI / 2).translate(0, H, -.55), '#8a5a30'], [box(.015, 1.72, .015).translate(0, H, -.16), '#f4f0e0']);
      const a = mesh(p); a.position.set(s * .58, 1.95, 0); G.add(a); this.arms.push(a);
    }
    G.rotation.order = 'YXZ'; G.scale.setScalar(1.55); scene.add(G); this.wt = k.w;
    this.ring = new THREE.Mesh(new THREE.RingGeometry(1.35, 1.75, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: ROLE[role].c, transparent: true, opacity: .95, depthWrite: false })); this.ring.renderOrder = 2; scene.add(this.ring);
  }
  /** mode: idle / hit / cast / bow / down；tint: [r,g,b] 乘色 */
  pose(x, z, ry, o) {
    const g = this.g, { wall, seed, mv, mode, hurt = 0, charm = 0, y = 0, tilt = 0 } = o, w = mv ? Math.sin(wall * 9 + seed) : 0;
    g.position.set(x, y + (mv ? Math.abs(w) * .16 : Math.sin(wall * 2 + seed) * .03), z); g.rotation.set(tilt, ry, mv ? w * .05 : 0);
    this.legs.forEach((l, i) => { l.rotation.x = (i ? -1 : 1) * w * .75; }); const c = (wall * (mode === 'hit' ? 1.15 : .55) + seed * .37) % 1;
    let r = -w * .5 - .18, l = w * .5 - .12;
    if (mode === 'hit') { const s = c < .35 ? smooth(c / .35) : 1 - smooth((c - .35) / .65); r = lerp(-1.9, .35, s) - .1; l = this.wt === 'dagger' || this.wt === 'axe' ? lerp(.3, -1.9, s) : -.9; }
    else if (mode === 'cast') { r = -1.1 - Math.sin(wall * 3 + seed) * .12; l = -2.1 - Math.sin(wall * 3.4 + seed) * .2; }
    else if (mode === 'bow') { l = -1.5; r = -1.35 - (c < .6 ? c * .5 : 0); }
    this.arms[0].rotation.set(l, 0, mode === 'cast' ? -.25 : -.1); this.arms[1].rotation.set(r, 0, .1);
    this.ring.position.set(x, .16, z); this.ring.visible = y < .5;
    this.mat.emissive.setRGB(hurt * .9 + charm * .5, hurt * .1 + charm * .06, hurt * .08 + charm * .4);
  }
}

/* ---------- 魅魔：翅膀會拍，尾巴會擺 ---------- */
const wingGeo = () => { // 一邊翅膀：四根翼指＋翼膜，往 +x 展開
  const tip = [[3.2, 2.6], [3.9, .7], [3.3, -1.1], [2, -2]], root = [0, 0], mid = [1.5, 1.7], P = [], f = (a, b, c) => P.push(a[0], a[1], 0, b[0], b[1], 0, c[0], c[1], 0);
  for (let i = 0; i < 3; i++) { const a = tip[i], b = tip[i + 1], m = [(a[0] + b[0]) / 2 * .84, (a[1] + b[1]) / 2 * .84 + .1]; f(mid, a, m); f(mid, m, b); } f(root, mid, tip[3]); f(root, tip[3], [.5, -1.3]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const bones = []; const bone = (a, b, r) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); bones.push(cyl(r * .5, r, L, 6).translate(0, L / 2, 0).rotateZ(-Math.atan2(b[0] - a[0], b[1] - a[1])).translate(a[0], a[1], 0)); };
  bone(root, mid, .17); tip.forEach(t => bone(mid, t, .1)); bones.push(new THREE.ConeGeometry(.1, .5, 5).translate(1.5, 2, 0)); return [g, bones];
};
export class Fiend {
  constructor(kind, scene) {
    const m = kind === 'm', skin = m ? '#a8705c' : '#b98bb4', arm = m ? '#31533f' : '#4b2a6e', trim = m ? '#c79a4a' : '#d06bb0', hair = m ? '#1d1a26' : '#5a1f4a', wing = m ? '#5a3a78' : '#6d2f74', G = this.g = new THREE.Group(); this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .55, metalness: .12 });
    const mesh = p => { const q = new THREE.Mesh(merge(p), this.mat); q.castShadow = true; return q; }, W = m ? 1 : .8;
    const b = [[cyl(.86 * W, .52 * W, 1.5, 10).scale(1, 1, .62).translate(0, 3.35, 0), m ? skin : arm], [cyl(.5 * W, .62 * W, .45, 10).scale(1, 1, .7).translate(0, 2.45, 0), arm], [cyl(.24, .3, .4).translate(0, 4.2, 0), skin], [sph(.48, 12, 9).scale(.9, 1.1, 1).translate(0, 4.72, .05), skin], [sph(.53, 12, 8).scale(.95, 1, .95).translate(0, 4.86, -.12), hair], [sph(.3).scale(1.3, m ? 1.4 : 3.1, .7).translate(0, m ? 4.45 : 4.1, -.42), hair],
      [box(1.3 * W, .2, .9 * W).translate(0, 2.62, 0), trim], [box(.55, 1.15, .12).translate(0, 1.95, .42), arm], [box(.5, 1, .12).translate(0, 2, -.42), arm]];
    if (m) b.push([box(.2, 1.9, .1).rotateZ(.62).translate(0, 3.4, .5), arm], [box(.2, 1.9, .1).rotateZ(-.62).translate(0, 3.4, .5), arm], [new THREE.OctahedronGeometry(.22).translate(0, 3.4, .6), trim]); else b.push([cyl(.6, 1.15, 1.9, 12).translate(0, 1.5, 0), arm], [cyl(1.16, 1.2, .14, 12).translate(0, .58, 0), trim], [new THREE.OctahedronGeometry(.18).translate(0, 3.85, .45), trim]);
    for (const s of [-1, 1]) { b.push([sph(.42 * (m ? 1.1 : .85), 8, 6).translate(s * .95 * W, 3.98, 0), m ? skin : arm], [new THREE.TorusGeometry(.42, .11, 6, 9, 2.4).rotateY(s > 0 ? 0 : Math.PI).rotateX(-.5).translate(s * .42, 5.2, -.1), '#2a2130'], [new THREE.ConeGeometry(.1, .42, 5).rotateX(-.4).translate(s * .78, 5.48, .1), '#d9c7a4'], [new THREE.ConeGeometry(.1, .34, 4).rotateZ(-s * 1.4).translate(s * .55, 4.75, 0), skin], [sph(.06, 6, 5).translate(s * .17, 4.78, .5), '#ffb3f0']); if (m) b.push([cyl(.36, .26, 1.1).translate(s * .36, 1.95, 0), arm], [cyl(.24, .17, 1).rotateX(.25).translate(s * .36, 1, -.05), skin], [box(.42, .42, .6).translate(s * .36, .22, .08), '#2a2130']); }
    G.add(mesh(b)); this.arms = [-1, 1].map(s => { const a = mesh([[cyl(.24 * W, .19 * W, .95).translate(0, -.5, 0), skin], [cyl(.24 * W, .16 * W, .9).translate(0, -1.35, 0), arm], [sph(.2, 7, 6).translate(0, -1.88, 0), skin], ...[-1, 0, 1].map(i => [new THREE.ConeGeometry(.05, .4, 4).rotateX(Math.PI).translate(i * .11, -2.16, .05), '#2a2130'])]); a.position.set(s * 1.02 * W, 3.95, 0); G.add(a); return a; });
    const [wg, wb] = wingGeo(); this.wings = [-1, 1].map(s => { const w = new THREE.Group(), q = new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ color: wing, side: THREE.DoubleSide, flatShading: true, roughness: .8, emissive: wing, emissiveIntensity: .25 })), e = new THREE.Mesh(merge(wb.map(x => [x.clone(), mix(wing, '#0d0a12', .45)])), this.mat); q.castShadow = true; w.add(q, e); w.scale.set(s, 1, 1); w.position.set(s * .25, 3.9, -.5); G.add(w); return w; });
    this.tail = Array.from({ length: 9 }, (_, i) => { const t = new THREE.Mesh(i === 8 ? new THREE.ConeGeometry(.24, .5, 4).rotateX(-Math.PI / 2) : sph(.17 - i * .012, 6, 5), new THREE.MeshStandardMaterial({ color: i === 8 ? trim : skin, roughness: .6, flatShading: true })); G.add(t); return t; });
    G.rotation.order = 'YXZ'; G.scale.setScalar(1.5); scene.add(G); this.aura = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.6, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff3b3b', transparent: true, opacity: .8, depthWrite: false })); scene.add(this.aura); this.col = m ? [.9, .35, .2] : [.9, .2, .8];
  }
  pose(x, z, ry, { wall, mv = 0, cast = 0, hit = 0, die = 0, glow = 0, seed = 0 }) {
    const g = this.g, f = Math.sin(wall * (2.2 + mv * 4) + seed); g.position.set(x, .25 + Math.abs(f) * .12 * (1 - die) - die * .1, z); g.rotation.set(-die * 1.45, ry, 0);
    this.wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.set(0, s * (.5 + f * .28 - cast * .35 + die * .5), s * (.08 + f * .1 + cast * .25)); });
    const c = (wall * .8 + seed) % 1, sw = Math.max(hit, 0); this.arms[0].rotation.set(lerp(-.2 - Math.max(0, Math.sin(c * TAU)) * .7, -2.6, cast), 0, lerp(-.2, -.5, cast)); this.arms[1].rotation.set(lerp(lerp(-.2 - Math.max(0, -Math.sin(c * TAU)) * .7, -2.6, cast), -2.7 + sw * 3.2, sw > 0 ? 1 : 0), 0, lerp(.2, .5, cast));
    this.tail.forEach((t, i) => { const u = i / 8; t.position.set(Math.sin(wall * 1.6 + u * 3 + seed) * u * .9, 2.2 - Math.sin(u * 2.4) * 1.6, -.5 - u * 2.1); });
    this.mat.emissive.setRGB(this.col[0] * glow * .6, this.col[1] * glow * .6, this.col[2] * glow * .6); this.aura.position.set(x, .13, z); this.aura.material.opacity = .8 * (1 - die);
  }
}

/* ---------- 場地標記：光柱＋圖示（自己畫的簡單圖形） ---------- */
const ICON = {
  circle: ['#ff9a2e', g => { g.beginPath(); g.arc(64, 64, 44, 0, TAU); g.fill(); g.strokeStyle = '#7a3a05'; g.lineWidth = 8; g.beginPath(); g.arc(64, 64, 26, 0, TAU); g.stroke(); }],
  cross: ['#ff4038', g => { g.translate(64, 64); g.rotate(Math.PI / 4); g.fillRect(-52, -12, 104, 24); g.fillRect(-12, -52, 24, 104); }],
  skull: ['#f4f1e6', g => { g.beginPath(); g.arc(64, 54, 40, 0, TAU); g.fill(); g.fillRect(44, 80, 40, 30); g.fillStyle = '#1b1722'; for (const x of [48, 80]) { g.beginPath(); g.arc(x, 56, 11, 0, TAU); g.fill(); } g.beginPath(); g.moveTo(64, 68); g.lineTo(57, 82); g.lineTo(71, 82); g.fill(); for (const x of [54, 64, 74]) g.fillRect(x - 1.5, 94, 3, 16); }],
  star: ['#ffe14a', g => { g.beginPath(); for (let i = 0; i < 8; i++) { const r = i & 1 ? 17 : 54, a = i / 8 * TAU - Math.PI / 2; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.fill(); }],
  tri: ['#5bea4a', g => { g.beginPath(); g.moveTo(14, 26); g.lineTo(114, 26); g.lineTo(64, 112); g.fill(); }],
  heart: ['#ff5fb0', g => { g.beginPath(); g.moveTo(64, 108); g.bezierCurveTo(-10, 60, 20, 6, 64, 40); g.bezierCurveTo(108, 6, 138, 60, 64, 108); g.fill(); }]
};
export const iconTex = k => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = ICON[k][0]; ICON[k][1](g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export function marker(k, x, z, scene) {
  const G = new THREE.Group(), col = new THREE.Color(ICON[k][0]), beam = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.9, 13, 24, 1, true).translate(0, 6.5, 0), new THREE.ShaderMaterial({ uniforms: { c: { value: col }, o: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform vec3 c;uniform float o;void main(){gl_FragColor=vec4(c,pow(1.-u.y,1.3)*.34*o);}' }));
  const disc = new THREE.Mesh(new THREE.CircleGeometry(2.6, 32).rotateX(-Math.PI / 2).translate(0, .1, 0), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .32, depthWrite: false })), ic = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTex(k), depthWrite: false, toneMapped: false })); ic.scale.setScalar(3.4); ic.position.y = 11; G.add(beam, disc, ic); G.position.set(x, 0, z); scene.add(G); G.op = o => { beam.material.uniforms.o.value = o; disc.material.opacity = .32 * o; ic.material.opacity = .35 + .65 * o; }; return G;
}

/* ---------- 粒子：{p, v, b 出生, l 壽命, s 大小, c 顏色, g 重力} ---------- */
export function particles(list) {
  const n = list.length, g = new THREE.BufferGeometry(), A = (m, f) => { const a = new Float32Array(n * m); list.forEach((o, i) => { const v = f(o); if (m === 1) a[i] = v; else a.set(v, i * 3); }); return new THREE.BufferAttribute(a, m); }, cc = new THREE.Color();
  g.setAttribute('position', A(3, o => [o.p.x, o.p.y, o.p.z])); g.setAttribute('vel', A(3, o => [o.v.x, o.v.y, o.v.z])); g.setAttribute('col', A(3, o => { cc.set(o.c); return [cc.r, cc.g, cc.b]; })); g.setAttribute('q4', (() => { const a = new Float32Array(n * 4); list.forEach((o, i) => a.set([o.b, o.l, o.s, o.g || 0], i * 4)); return new THREE.BufferAttribute(a, 4); })());
  const U = { uT: { value: 0 }, uH: { value: 500 } }, m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'uniform float uT,uH;attribute vec3 vel,col;attribute vec4 q4;varying float q;varying vec3 C;void main(){float a=uT-q4.x;q=a/q4.y;C=col;vec3 p=position+vel*a;p.y-=q4.w*a*a;vec4 e=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*e;gl_PointSize=(q<0.||q>1.)?0.:min(uH*.3,q4.z*(.5+sin(q*3.14)*.7)*uH/-e.z);}',
    fragmentShader: 'varying float q;varying vec3 C;void main(){if(q<0.||q>1.)discard;float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),1.7)*(1.-q)*smoothstep(0.,.06,q);gl_FragColor=vec4(mix(C,vec3(1.),pow(max(0.,1.-d),5.)*.6),a*.85);}' });
  const P = new THREE.Points(g, m); P.frustumCulled = false; P.renderOrder = 6; P.U = U; return P;
}
/** 一發從 a 飛到 b 的法術 */
export const bolt = (out, a, b, t, l, c, s = 1.5) => { const v = b.clone().sub(a).multiplyScalar(1 / l); for (let j = 0; j < 5; j++) out.push({ p: a.clone(), v: v.clone(), b: t + j * .03, l: l * 1.04, s: s - j * .2, c }); for (let j = 0; j < 5; j++) { const r = () => (hash(t * 31 + j * 7 + out.length) - .5) * 7; out.push({ p: b.clone(), v: V(r(), r() + 2, r()), b: t + l, l: .35, s: s * .8, c }); } };

/* ---------- 地面圈：填色＋外框＋可選虛線 ---------- */
export function disc(scene, r, c, fill = .2) {
  const mk = (g, o) => { const m = new THREE.Mesh(g.rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 1; return m; }, G = new THREE.Group(), a = mk(new THREE.CircleGeometry(r, 64), fill), b = mk(new THREE.RingGeometry(r - Math.max(.22, r * .014), r, 96), .95); G.add(a, b); G.position.y = .12; G.visible = false; scene.add(G); G.op = (o, f = 1) => { G.visible = o > .01; a.material.opacity = fill * o * f; b.material.opacity = .95 * o; }; return G;
}
/** 兩點之間的牽線 */
export function link(scene, c, w = .22) { const m = new THREE.Mesh(new THREE.CylinderGeometry(w, w, 1, 7).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending })); m.frustumCulled = false; scene.add(m); m.set = (a, b, o) => { m.visible = o > .01; if (!m.visible) return; m.position.copy(a).lerp(b, .5); m.scale.z = a.distanceTo(b); m.lookAt(b); m.material.opacity = o; }; return m; }

/* ---------- 石板地：不規則石塊 ---------- */
export function slabTexture(size, span, base, draw) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), s = size / span; g.fillStyle = base.gap; g.fillRect(0, 0, size, size); const R = 2.9, N = Math.ceil(span / R), jit = (i, j, k) => [(hash(i * 57 + j * 131 + k) - .5) * R * .75, (hash(i * 91 + j * 17 + k) - .5) * R * .75], node = (i, j) => { const q = jit(i, j, 1); return [((i + (j & 1) * .5) * R * 1.35 + q[0]) * s, (j * R * .78 + q[1]) * s]; };
  const col = new THREE.Color(); for (let j = -1; j < N * 1.5; j += 2) for (let i = -1; i < N; i++) { // 兩列節點圍出六邊石塊
    for (const o of [0, 1]) { const I = i, J = j + o, p = [node(I, J), node(I + 1, J), node(I + 1 + ((J) & 1), J + 1), node(I + ((J) & 1), J + 1)], cx = p.reduce((a, q) => a + q[0], 0) / 4, cy = p.reduce((a, q) => a + q[1], 0) / 4, h = hash(I * 7 + J * 31); col.set(base.a).lerp(new THREE.Color(base.b), h); g.fillStyle = '#' + col.getHexString(); g.beginPath(); p.forEach(([x, y]) => g.lineTo(cx + (x - cx) * .93, cy + (y - cy) * .93)); g.closePath(); g.fill(); g.strokeStyle = '#ffffff12'; g.lineWidth = 2; g.stroke(); }
  }
  for (let i = 0; i < 2600; i++) { g.fillStyle = hash(i + 9) > .5 ? '#ffffff0d' : '#0000001c'; const r = 1 + hash(i) * 7; g.beginPath(); g.ellipse(hash(i + 1) * size, hash(i + 2) * size, r, r * .6, hash(i) * 6, 0, TAU); g.fill(); }
  draw?.(g, s, size); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
