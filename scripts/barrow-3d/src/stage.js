// 7、8 王共用的舞台：繪圖器、燈光、圓形石室、鏡頭、標籤、走位工具。單位：碼。x 東、z 南（門口、鏡頭這一側）。
import * as THREE from 'three';
import { V, TAU, clamp, lerp, smooth, hash } from './util.js';
import { slabTexture } from './kit.js';
export function stage(canvas, quality, { bg, fog, sky, ground, sun = '#ffeede', rim = '#6aa0ff', hot = '#6ab4ff', span = 50, expo = 1.3 }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = expo;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, 16 / 9, 1, 420); scene.background = new THREE.Color(bg); scene.fog = new THREE.Fog(fog, 90, 260); const hemi = new THREE.HemisphereLight(sky, ground, 1.25); scene.add(hemi);
  const s = new THREE.DirectionalLight(sun, 2.5); s.position.set(-28, 70, 48); s.castShadow = true; s.shadow.mapSize.setScalar(quality > .5 ? 2048 : 1024); Object.assign(s.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 10, far: 180 }); s.shadow.bias = -.001; s.shadow.normalBias = .2; scene.add(s, s.target);
  const r = new THREE.DirectionalLight(rim, 1.1); r.position.set(20, 30, -60); scene.add(r); const h = new THREE.PointLight(hot, 0, 70, 1.5); scene.add(h);
  return { renderer, scene, cam, hot: h, sun: s, hemi };
}
/** 圓形房間：石板地＋矮牆；靠鏡頭這一側的牆降低，看得進去 */
export function roundRoom(scene, R, { base, draw, wall, dark, curb, height = 22, quality = 1, open = 10 }) {
  const SPAN = R * 2 + 4, tex = slabTexture(quality > .5 ? 2048 : 1024, SPAN, base, draw && ((g, s, size) => { g.save(); g.translate(size / 2, size / 2); g.scale(s, s); draw(g); g.restore(); }));
  const g0 = new THREE.CircleGeometry(R, 96).rotateX(-Math.PI / 2), uv = g0.attributes.uv, p = g0.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / SPAN + .5, .5 - p.getZ(i) / SPAN);
  const f = new THREE.Mesh(g0, new THREE.MeshStandardMaterial({ map: tex, roughness: .85 })); f.receiveShadow = true; scene.add(f);
  const A = 120, H = 7, P = [], C = [], I = [], c = new THREE.Color(), dk = new THREE.Color(dark); for (let k = 0; k <= H; k++) for (let i = 0; i < A; i++) { const a = i / A * TAU, x = Math.sin(a), z = Math.cos(a), fr = k / H, low = 1 - clamp((z * R - open) / 9), block = Math.floor(i / 2) + Math.floor(k) * 17, out = R * (1.004 + (k ? (hash(block) * .018 + fr * fr * .05) : 0)); P.push(x * out, fr * height * low - (low ? 0 : .6), z * out); c.set(wall[Math.floor(hash(block + 3) * wall.length)]).lerp(dk, fr * .75); C.push(c.r, c.g, c.b); if (k < H) { const a0 = k * A + i, b0 = k * A + (i + 1) % A; I.push(a0, a0 + A, b0, b0, a0 + A, b0 + A); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const n = V(g.attributes.normal.getX(A + 60), 0, g.attributes.normal.getZ(A + 60)), q = V(P[(A + 60) * 3], 0, P[(A + 60) * 3 + 2]); // 只畫朝內那面
  scene.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .95, side: n.dot(q) < 0 ? THREE.FrontSide : THREE.BackSide })));
  const N = 72, m = new THREE.InstancedMesh(new THREE.BoxGeometry(TAU * R / N * .96, 1.5, 1.5), new THREE.MeshStandardMaterial({ color: curb, flatShading: true, roughness: 1 }), N), M = new THREE.Matrix4(), Q = new THREE.Quaternion(); for (let i = 0; i < N; i++) { const a = i / N * TAU; Q.setFromAxisAngle(V(0, 1, 0), a); m.setMatrixAt(i, M.compose(V(Math.sin(a) * R, Math.abs(Math.sin(a)) < .12 && Math.cos(a) > 0 ? -5 : .5, Math.cos(a) * R), Q, V(1, 1 + hash(i) * .5, 1))); } m.castShadow = m.receiveShadow = true; scene.add(m);
}
/** 走位：R[id].keys；go(id, 開始, 到達, [x,z], 直線) */
export const mover = R => (id, a, b, p, lin) => { const k = R[id].keys, l = k[k.length - 1]; if (a > l[0]) k.push([a, l[1], l[2]]); k.push(lin ? [b, ...p, 'l'] : [b, ...p]); };
/** 角度慢慢轉，跳段時直接到位 */
export const turn = (o, ry, t, k = .18) => { if (o.ry === undefined || Math.abs(t - (o.lt ?? 0)) > .4) o.ry = ry; else o.ry += (((ry - o.ry + Math.PI * 3) % TAU + TAU) % TAU - Math.PI) * k; o.lt = t; return o.ry; };
export function director({ renderer, scene, cam }, keys, LB, fx) {
  const K = keys.map(([t, e, l]) => ({ t, e: V(...e), l: V(...l) })), eye = V(), look = V(), sph = new THREE.Spherical(), prj = V(), orbit = { yaw: 0, pitch: 0 }; let W = 16, H = 9;
  return { orbit,
    shoot(t, wall, shk) { let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++; const a = K[i], b = K[i + 1], p = smooth((t - a.t) / (b.t - a.t || 1)); eye.lerpVectors(a.e, b.e, p); look.lerpVectors(a.l, b.l, p);
      eye.sub(look); sph.setFromVector3(eye); if (cam.aspect < 1) sph.radius *= 1.16; sph.theta += orbit.yaw + Math.sin(wall * .22) * .02; sph.phi = clamp(sph.phi + orbit.pitch, .12, 1.5); eye.setFromSpherical(sph).add(look); cam.position.copy(eye); cam.position.y = Math.max(2.5, cam.position.y); cam.position.x += Math.sin(wall * 41) * shk; cam.position.y += Math.sin(wall * 37) * shk; cam.lookAt(look); renderer.render(scene, cam);
      return LB.filter(l => t >= l.a && t < l.b && (!l.when || l.when(t))).map(l => { prj.copy(l.pos(t)).project(cam); const text = typeof l.text === 'function' ? l.text(t) : l.text, hw = l.kind === 'name' ? 0 : (text.length * clamp(W * .019, 14, 21) + 26) / 2, X = (prj.x * .5 + .5) * W; return { l: { text, kind: l.kind }, x: hw ? clamp(X, hw + 2, W - hw - 2) : X, y: (-prj.y * .5 + .5) * H, show: prj.z < 1 && Math.abs(prj.x) < .97 && Math.abs(prj.y) < .94 }; }); },
    resize(w, h, dpr) { W = w; H = h; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); const asp = w / h; cam.aspect = asp; const hf = 2 * Math.atan(Math.tan(21.5 * Math.PI / 180) * 16 / 9); cam.fov = asp > 1.6 ? 43 : Math.min(80, 2 * Math.atan(Math.tan(hf / 2) / asp) * 180 / Math.PI); cam.updateProjectionMatrix(); fx.U.uH.value = h * dpr / (2 * Math.tan(cam.fov * Math.PI / 360)); } };
}
