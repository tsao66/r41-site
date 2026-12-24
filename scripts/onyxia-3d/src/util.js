import * as THREE from 'three';
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, p) => a + (b - a) * p;
export const smooth = p => { p = clamp(p); return p * p * (3 - 2 * p); };
export const ramp = (t, a, b) => smooth((t - a) / (b - a));
export const pulse = (t, a, b, f = .4) => ramp(t, a, a + f) * (1 - ramp(t, b - f, b));
export const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

/** 管狀網格：每一圈的位置和半徑可以每一格重算（龍身、尾巴、腿、翅骨、角都用它） */
export class Tube {
  constructor(rings, seg, material, colorFn, tall = 1) {
    this.rings = rings; this.seg = seg; this.tall = tall;
    const g = this.geo = new THREE.BufferGeometry(), n = (rings + 2) * seg;
    this.pos = new Float32Array(n * 3); const col = new Float32Array(n * 3), idx = [], c = new THREE.Color();
    for (let r = 0; r < rings + 2; r++) for (let s = 0; s < seg; s++) {
      colorFn(c, clamp((r - 1) / (rings - 1)), s / seg); c.toArray(col, (r * seg + s) * 3);
      if (r < rings + 1) { const a = r * seg + s, b = r * seg + (s + 1) % seg; idx.push(a, a + seg, b, b, a + seg, b + seg); }
    }
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, material); this.mesh.castShadow = true; this.mesh.frustumCulled = false;
    this._T = V(); this._S = V(); this._U = V(); this._up = V(0, 1, 0);
  }
  /** pts: Vector3[rings]，rad: number[rings] */
  set(pts, rad, up) {
    const { seg, pos, _T: T, _S: S, _U: U } = this; let k = 0; if (up) this._up.copy(up);
    for (let q = 0; q < this.rings + 2; q++) {
      const r = clamp(q - 1, 0, this.rings - 1), cap = q === 0 || q === this.rings + 1, p = pts[r];
      T.subVectors(pts[Math.min(r + 1, this.rings - 1)], pts[Math.max(r - 1, 0)]).normalize();
      S.crossVectors(this._up, T); if (S.lengthSq() < 1e-4) S.set(1, 0, 0); S.normalize(); U.crossVectors(T, S);
      const R = cap ? 0 : rad[r];
      for (let s = 0; s < seg; s++) {
        const a = s / seg * TAU, x = Math.sin(a) * R, y = Math.cos(a) * R * this.tall; // s=0 是背部
        pos[k++] = p.x + S.x * x + U.x * y; pos[k++] = p.y + S.y * x + U.y * y; pos[k++] = p.z + S.z * x + U.z * y;
      }
    }
    this.geo.attributes.position.needsUpdate = true;
  }
}
/** 在折線上取 n 個點，圓滑 */
export function curve(ctrl, n, out) {
  const m = ctrl.length - 1;
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1) * m, k = Math.min(m - 1, Math.floor(f)), u = f - k;
    const a = ctrl[Math.max(0, k - 1)], b = ctrl[k], c = ctrl[k + 1], d = ctrl[Math.min(m, k + 2)];
    for (const x of ['x', 'y', 'z']) out[i][x] = .5 * (2 * b[x] + (c[x] - a[x]) * u + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * u * u + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * u * u * u);
  }
  return out;
}
export const vecs = n => Array.from({ length: n }, () => V());
/** 把幾個小幾何併成一個，各自上色 */
export function merge(parts) {
  const P = [], N = [], C = [], c = new THREE.Color();
  for (const [g0, color] of parts) {
    const g = g0.index ? g0.toNonIndexed() : g0; g.computeVertexNormals(); c.set(color);
    P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array);
    for (let i = 0; i < g.attributes.position.count; i++) C.push(c.r, c.g, c.b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  return g;
}
/** 關鍵影格 [t, x, z]，中間圓滑移動 */
export function track(keys, t) {
  if (t <= keys[0][0]) return [keys[0][1], keys[0][2], 0, 0];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const a = keys[i - 1], b = keys[i], q = (t - a[0]) / (b[0] - a[0] || 1), p = b[3] === 'l' ? q : smooth(q);
    return [lerp(a[1], b[1], p), lerp(a[2], b[2], p), b[1] - a[1], b[2] - a[2]];
  }
  const z = keys[keys.length - 1]; return [z[1], z[2], 0, 0];
}
