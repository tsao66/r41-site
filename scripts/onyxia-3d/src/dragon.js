// 自己設計的黑龍：全部用管狀網格和三角面算出來，沒有用任何遊戲模型或貼圖。+z 是前方。
import * as THREE from 'three';
import { V, TAU, Tube, curve, vecs, lerp, clamp, merge, hash } from './util.js';

const BACK = new THREE.Color('#2b2438'), SIDE = new THREE.Color('#43365a'), BELLY = new THREE.Color('#b5532e'), HORN = '#d9c7a4';
const skin = (c, r, s) => { const d = Math.abs(s < .5 ? s : 1 - s) * 2; c.copy(d > .74 ? BELLY : d > .4 ? SIDE : BACK).multiplyScalar(.88 + hash(r * 91 + s * 37) * .24); };
const dark = (c, r, s) => c.set('#352b47').multiplyScalar(.85 + hash(r * 31 + s * 17) * .3);

export class Dragon {
  constructor() {
    const g = this.group = new THREE.Group(), mat = this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .62, metalness: .12 });
    this.N = 46; this.body = new Tube(this.N, 12, mat, skin, 1.1); g.add(this.body.mesh);
    this.pts = vecs(this.N); this.ctrl = vecs(11);
    this.rad = Array.from({ length: this.N }, (_, i) => { // 頸→胸→腹→尾
      const f = i / (this.N - 1) * 10, k = [[0, .95], [1, 1], [2, 1.35], [3, 2.35], [4, 2.55], [5, 2.05], [6, 1.35], [7, .95], [8, .62], [9, .34], [10, .1]];
      const j = Math.min(9, Math.floor(f)); return lerp(k[j][1], k[j + 1][1], f - j);
    });
    // 背刺
    this.spikes = new THREE.InstancedMesh(new THREE.ConeGeometry(.3, 1.5, 4).translate(0, .6, 0), new THREE.MeshStandardMaterial({ color: '#e07b3c', emissive: '#a03410', emissiveIntensity: .5, flatShading: true }), 26);
    this.spikes.frustumCulled = false; this.spikes.castShadow = true; g.add(this.spikes);
    // 頭
    const bone = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .5 });
    const loftHead = (rows, col) => { // rows: [z, y, 半寬, 上高, 下高]
      const P = [], I = [], c = new THREE.Color(), C = [];
      rows.forEach(([z, y, w, u, d]) => { [[0, u], [.7, u * .72], [1, 0], [.72, -d], [-.72, -d], [-1, 0], [-.7, u * .72]].forEach(([x, h], i) => { P.push(x * w, y + h, z); c.set(col).multiplyScalar(i === 0 ? .8 : i > 2 && i < 5 ? 1.35 : 1); C.push(c.r, c.g, c.b); }); });
      const s = 7; for (let r = 0; r < rows.length - 1; r++) for (let k = 0; k < s; k++) { const a = r * s + k, b = r * s + (k + 1) % s; I.push(a, b, a + s, b, b + s, a + s); }
      for (let k = 1; k < s - 1; k++) { I.push(0, k + 1, k); const e = (rows.length - 1) * s; I.push(e, e + k, e + k + 1); }
      const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); m.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); m.setIndex(I);
      const M = new THREE.Mesh(m, bone); M.castShadow = true; return M;
    };
    const head = this.head = new THREE.Group(); g.add(head);
    head.add(loftHead([[-1.3, .1, .95, .8, .7], [0, .35, 1.35, 1.15, .45], [1.4, .3, 1.15, .9, .3], [2.8, .05, .72, .55, .25], [4.1, -.02, .6, .55, .22], [4.6, -.1, .34, .3, .15]], '#3f3355'));
    const jaw = this.jaw = new THREE.Group(); jaw.position.set(0, -.3, 0); jaw.add(loftHead([[-.6, -.1, .9, .15, .55], [1.2, -.12, .85, .12, .5], [3, -.1, .5, .1, .36], [4.1, 0, .28, .1, .2]], '#352b47')); head.add(jaw);
    const teeth = []; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { teeth.push([new THREE.ConeGeometry(.11, .5, 4).rotateX(Math.PI).translate(s * (.95 - i * .09), -.4, 1.2 + i * .56), '#efe6d2']); }
    head.add(new THREE.Mesh(merge(teeth), bone));
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.OctahedronGeometry(.26), new THREE.MeshBasicMaterial({ color: '#ffd23e' })); eye.scale.set(.6, .7, 1.5); eye.position.set(s * 1.16, .78, .95); head.add(eye);
      for (const [r, len, y, x] of [[.36, 4.2, .9, .75], [.24, 2.4, .2, 1.15]]) { // 兩對往後彎的角
        const T = new Tube(8, 6, bone, (c, q) => c.set(HORN).multiplyScalar(.55 + q * .5)), p = vecs(8);
        curve([V(s * x, y, -.4), V(s * (x + len * .16), y + len * .2, -.4 - len * .4), V(s * (x + len * .32), y + len * .2, -.4 - len * .75), V(s * (x + len * .3), y + len * .42, -.4 - len)], 8, p);
        T.set(p, p.map((_, i) => r * (1 - i / 7.4))); head.add(T.mesh);
      }
    }
    this.glow = new THREE.Mesh(new THREE.SphereGeometry(.62, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff9a2e', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); this.glow.position.set(0, -.25, 2.6); head.add(this.glow);
    this.mouth = new THREE.Object3D(); this.mouth.position.set(0, -.3, 4.4); head.add(this.mouth);
    // 腿
    this.legs = [];
    for (const front of [0, 1]) for (const s of [-1, 1]) {
      const T = new Tube(9, 7, mat, dark), claws = [];
      for (const k of [-1, 0, 1]) claws.push([new THREE.ConeGeometry(.17, .95, 4).rotateX(Math.PI / 2).rotateY(k * .5).translate(k * .42, 0, .55), HORN]);
      const foot = new THREE.Mesh(merge(claws), bone); foot.castShadow = true; g.add(T.mesh, foot); this.legs.push({ T, foot, front, s, p: vecs(9) });
    }
    // 翅膀
    this.wings = [-1, 1].map(s => {
      const w = { s, J: vecs(8), arm: new Tube(10, 6, mat, dark), armP: vecs(10), f: [0, 1, 2, 3].map(() => new Tube(6, 5, mat, dark)), fp: vecs(6) };
      const U = 6, W = 5, panels = 5, geo = new THREE.BufferGeometry(), I = []; w.pos = new Float32Array(panels * (U + 1) * (W + 1) * 3); const col = new Float32Array(w.pos.length), c = new THREE.Color();
      for (let q = 0; q < panels; q++) for (let v = 0; v <= W; v++) for (let u = 0; u <= U; u++) {
        const a = q * (U + 1) * (W + 1) + v * (U + 1) + u; c.set('#7a2f3c').lerp(new THREE.Color('#d9683a'), v / W * .55).multiplyScalar(.75 + .25 * Math.sin(u / U * Math.PI)); c.toArray(col, a * 3);
        if (u < U && v < W) I.push(a, a + 1, a + U + 1, a + 1, a + U + 2, a + U + 1);
      }
      geo.setAttribute('position', new THREE.BufferAttribute(w.pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(I);
      const m = w.mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true, roughness: .8, emissive: '#5a1c18', emissiveIntensity: .55 })); m.castShadow = true; m.frustumCulled = false; w.U = U; w.W = W;
      g.add(m, w.arm.mesh, ...w.f.map(f => f.mesh)); return w;
    });
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._a = V(); this._b = V();
  }
  /** air 1=飛 0=站地；flap 拍翅相位；aimX/aimY 頭的偏轉；jaw 0..1；puff 吸氣 0..1 */
  update({ time, air = 1, flap = 0, amp = 1, aimX = 0, aimY = 0, jaw = 0, puff = 0, fire = 0, swing = 0 }) {
    const c = this.ctrl, bob = Math.sin(flap) * .35 * air, sw = (k, a) => Math.sin(time * 1.5 - k * .55) * a;
    const base = [[0, 3.6, 15], [0, 4.1, 12], [0, 2.7, 8.6], [0, .5, 4.6], [0, 0, 0], [0, .1, -4.6], [0, -.3, -9], [0, -.8, -13.5], [0, -1, -18], [0, -.7, -22.5], [0, .1, -26.5]];
    base.forEach((b, i) => {
      let [x, y, z] = b; if (i < 3) { const k = [1, .62, .22][i]; x += aimX * k; y += aimY * k + puff * 1.6 * k; z -= puff * 2.4 * k; }
      if (i > 5) { const k = i - 5; x += sw(k, k * k * .16) + swing * k * k * .55; y += Math.sin(time * 1.1 - k * .5) * k * .22 * air - (1 - air) * k * .35; }
      c[i].set(x, y + (i > 2 ? 0 : bob * -.4), z);
    });
    curve(c, this.N, this.pts); this.body.set(this.pts, this.rad.map((r, i) => r * (1 + puff * .16 * Math.exp(-Math.pow((i - 14) / 6, 2)))));
    const S = this._b.set(.9, .9, .9), up = V(0, 1, 0);
    for (let i = 0; i < 26; i++) { const k = Math.round(1 + i * 1.6), p = this.pts[Math.min(k, this.N - 2)], n = this.pts[Math.min(k + 1, this.N - 1)], s = clamp(this.rad[k] * .55, .22, 1.05); this._a.subVectors(n, p).normalize(); this._q.setFromUnitVectors(V(0, 0, -1), this._a); S.set(s, s, s); this._m.compose(V(p.x, p.y + this.rad[k] * 1.0, p.z), this._q.multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -.55)), S); this.spikes.setMatrixAt(i, this._m); }
    this.spikes.instanceMatrix.needsUpdate = true;
    this.head.position.copy(this.pts[0]); this.head.rotation.set(-aimY * .1 + .12 - puff * .35, aimX * .14, 0, 'YXZ'); this.jaw.rotation.x = jaw * .62;
    this.glow.material.opacity = Math.max(fire, puff * .8); this.glow.scale.setScalar(1 + fire * 1.4 + puff * .5);
    for (const L of this.legs) {
      const s = L.s, z0 = L.front ? 3.9 : -4, fly = L.front ? [[1.7, -.9, z0], [2.5, -2.4, z0 - 1.6], [2.4, -3.6, z0 + .3], [2.3, -4.4, z0 + .1]] : [[1.5, -.6, z0], [2.6, -1.9, z0 + 1.5], [2.5, -3.6, z0 - 1.2], [2.4, -4.7, z0 - 2.4]];
      const gnd = L.front ? [[1.7, -.9, z0], [2.8, -2.7, z0 - 1.2], [2.8, -4.6, z0 + .1], [2.8, -6, z0 + .9]] : [[1.5, -.6, z0], [2.9, -2.4, z0 + 1.6], [2.9, -4.5, z0 - 1.3], [2.9, -6, z0 + .2]];
      const q = fly.map((f, i) => V(s * lerp(gnd[i][0], f[0], air), lerp(gnd[i][1], f[1], air) + (i ? Math.sin(flap - .6) * .14 * i * air : 0), lerp(gnd[i][2], f[2], air)));
      curve(q, 9, L.p); L.T.set(L.p, [1.15, 1.1, .92, .74, .6, .52, .46, .45, .5]); L.foot.position.copy(q[3]); L.foot.rotation.x = air * .75;
    }
    for (const w of this.wings) {
      const s = w.s, a = Math.sin(flap) * .52 * amp + .12, lag = Math.sin(flap - .9) * .5 * amp;
      const open = [[0, 0, 0], [6.2, 2.4, -1.6], [12.4, 3, 2.2], [25, 1.2, -2], [21.5, -.2, -9.2], [15.5, -.8, -12.5], [8.5, -1, -12.5], [-.5, -1.4, -9]], fold = [[0, 0, 0], [2.6, 3.8, -3.4], [3.4, 5.4, 2.6], [5, 3.4, -14], [4.2, 2.2, -13], [3.4, 1.2, -11.5], [2.6, .4, -10], [-.3, -1.2, -8.5]];
      open.forEach((o, i) => {
        let x = lerp(fold[i][0], o[0], air), y = lerp(fold[i][1], o[1], air), z = lerp(fold[i][2], o[2], air);
        if (i !== 7) { const ang = (a + clamp((x - 11) / 14) * lag) * air, C = Math.cos(ang), Sn = Math.sin(ang);[x, y] = [x * C - y * Sn, x * Sn + y * C]; }
        w.J[i].set(s * (x + 1.7), y + 1.7, z + 3.4);
      });
      const [sh, el, wr, , , , , ro] = w.J; curve([sh, el, wr], 10, w.armP); w.arm.set(w.armP, [.8, .74, .64, .56, .52, .5, .46, .42, .4, .34]);
      const sag = (o, i, p, u) => o.copy(wr).lerp(p, u);
      w.f.forEach((F, i) => { for (let k = 0; k < 6; k++) sag(w.fp[k], i, w.J[3 + i], k / 5); F.set(w.fp, [.3, .25, .2, .16, .11, .04]); });
      const { U, W, pos } = w; let k = 0; const A = this._a, B = this._b, put = (v) => { pos[k++] = v.x; pos[k++] = v.y; pos[k++] = v.z; };
      for (let q = 0; q < 5; q++) for (let v = 0; v <= W; v++) for (let u = 0; u <= U; u++) {
        const uu = u / U, vv = v / W, cut = 1 - .2 * Math.sin(uu * Math.PI) * vv;
        if (q < 3) { A.copy(w.J[3 + q]).lerp(w.J[4 + q], uu).sub(wr).multiplyScalar(vv * cut).add(wr); }
        else { const [p0, p1, r0, r1] = q === 3 ? [wr, el, w.J[6], B.copy(w.J[6]).lerp(ro, .5).clone()] : [el, sh, B.copy(w.J[6]).lerp(ro, .5).clone(), ro]; A.copy(r0).lerp(r1, uu); const top = p0.clone().lerp(p1, uu); A.sub(top).multiplyScalar(vv * (q === 3 ? 1 - .1 * Math.sin(uu * Math.PI) * vv : 1)).add(top); }
        A.y -= Math.sin(uu * Math.PI) * vv * .5; put(A);
      }
      w.mesh.geometry.attributes.position.needsUpdate = true;
    }
  }
}
