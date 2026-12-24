// 檢查走位：散開間隔、深呼吸安全距離、守衛新星距離、落地時正面和尾巴沒有人。用法：node test.mjs <esbuild 打包後的 scene>
const { makeRaid, TIMES: T, FIRE, roomR, crackDist } = await import(process.argv[2]); const { track } = await import(process.argv[3]);
const R = makeRaid(), P = t => R.map(r => { const [x, z] = track(r.keys, t); return { r, x, z }; }), out = [];
const ok = (n, v, c) => out.push(`${c ? '通過' : '不通過'} ${n}: ${v}`);
ok('人數 坦補近遠', ['tank', 'heal', 'melee', 'ranged'].map(k => R.filter(r => r.role === k).length), R.length === 40);
let m = 1e9; const s = P(T.shotA - .1).filter(p => p.r.slot); s.forEach((a, i) => s.slice(i + 1).forEach(b => m = Math.min(m, Math.hypot(a.x - b.x, a.z - b.z)))); ok('散開最小間隔', m.toFixed(1), m >= 10);
m = 1e9; for (let t = T.breath; t <= T.breathEnd; t += .1) for (const p of P(t)) m = Math.min(m, Math.abs(FIRE.side(p.x, p.z))); ok('深呼吸離中線', m.toFixed(1), m >= 35);
m = 1e9; for (const p of P(T.novaHit)) if (p.r.role !== 'tank') for (const q of [-1, 1]) m = Math.min(m, Math.hypot(p.x - q * 34, p.z - 33)); ok('新星時非坦克距離', m.toFixed(1), m >= 12);
const bad = P(200).filter(p => p.r.role !== 'tank' && Math.abs(p.x) < 12 && (p.z < -30 || p.z > -8)); ok('落地後站在龍頭前或尾巴後', bad.length, !bad.length);
let w = 0; for (let t = 0; t < 210; t += .25) for (const p of P(t)) if (Math.hypot(p.x, p.z) > roomR(Math.atan2(p.z, p.x)) - 1) w++; ok('走出房間', w, !w);
m = 1e9; const e = P(T.breath); e.forEach((a, i) => e.slice(i + 1).forEach(b => m = Math.min(m, Math.hypot(a.x - b.x, a.z - b.z)))); ok('安全區沒有重疊', m.toFixed(1), m > 2);
const fwd = p => p.r.role !== 'tank' && Math.abs(p.x) < 12 && p.z < -30, b1 = P(T.breath1).filter(fwd); ok('一階段站在龍頭前', b1.length, !b1.length);
const j = R.flatMap(r => r.keys.slice(1).map((k, i) => k[0] - r.keys[i][0])).filter(d => d < -1e-6); ok('時間倒退的關鍵影格', j.length, !j.length);
const c = P(T.lava + .5).filter(p => p.r.id !== R.burnt && p.r.gt !== 1 && crackDist(p.x, p.z) < 2.5); ok('噴發時踩在裂縫上的人（示範那位除外）', c.length, !c.length);
const jump = []; for (let t = 0; t < 205; t += .1) { const a = P(t), b = P(t + .1); a.forEach((p, i) => { const v = Math.hypot(p.x - b[i].x, p.z - b[i].z) / .1; if (v > 45 && !R.lifts.some(l => l[0] === p.r.id && t > l[1] - .2 && t < l[2] + .1)) jump.push([p.r.id, t.toFixed(1), v.toFixed(0)]); }); } ok('移動太快', JSON.stringify(jump.slice(0, 5)), !jump.length);
console.log(out.join('\n')); if (out.some(l => l.startsWith('不'))) process.exit(1);
