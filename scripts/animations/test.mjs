// 每個場景：人都在房間裡、該散開時夠遠、潰擊時在 20 碼外、沒人站在雪堆或大水晶上；另抓錯誤的特效名稱與文字
import fs from 'node:fs'; import vm from 'node:vm';
const dir = new URL('../../public/raidanim/', import.meta.url), run = f => vm.runInThisContext(fs.readFileSync(new URL(f, dir), 'utf8'), { filename: f });
run('raidanim.js'); const names = ['chillhowl', 'amethrax', 'tangleclaw', 'khalith', 'well']; names.forEach(n => run(`scenes/${n}.js`));
const { at } = RaidAnim, d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), src = fs.readFileSync(new URL('raidanim.js', dir), 'utf8'); let bad = 0;
for (const [n, sc] of names.flatMap(n => SCENES[n].variants ? SCENES[n].variants.map(v => [n + ' ' + v[0], v[1]]) : [[n, SCENES[n]]])) {
  const seen = {}, say = (k, ...a) => { if (!seen[k]) { seen[k] = 1; bad++; console.log(n, ...a); } };
  const inside = p => { let c = false; const r = sc.room; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > p.y) !== (r[j][1] > p.y) && p.x < (r[j][0] - r[i][0]) * (p.y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
  for (const id in sc.tracks) sc.tracks[id].forEach((k, i, a) => { if (i && k[0] < a[i - 1][0]) say('ord' + id + i, id, 'time goes back', a[i - 1][0], k[0]); });
  for (const m of sc.mobs) m.track.forEach((k, i, a) => { if (i && k[0] < a[i - 1][0] - 1e-6) say('ord' + m.id + i, m.id, 'time goes back', a[i - 1][0], k[0]); });
  sc.fx.forEach(e => { if (!new RegExp(`\\n    ${e.k}\\(g, e`).test(src)) say('fx' + e.k, 'unknown fx', e.k); });
  sc.hits.forEach((h, i, a) => { if (i && h.t < a[i - 1].t) say('hit' + i, 'hits unsorted'); });
  sc.chapters.forEach((c, i) => { for (const f of ['name', 'short', 'title', 'skill', 'pos']) if (!c[f]) say('c' + i + f, 'missing', i, f); for (const r of ['tank', 'heal', 'melee', 'ranged']) if (!c.duty[r]) say('c' + i + r, 'missing duty', i, r); });
  if (/\/range/.test(JSON.stringify([sc.chapters, sc.fx]))) say('range', 'mentions /range');
  for (let t = 0; t <= sc.length; t += .05) {
    const P = sc.units.map(u => [u.id, at(sc.tracks[u.id], t)]), g = sc.gaps.find(g => t >= g[0] && t <= g[1]), s = Math.floor(t);
    P.forEach(([id, p], i) => {
      for (const [x, y, r] of sc.solid || []) if (d(p, { x, y }) < r + 1.8) say('ring' + id + s, t.toFixed(1), id, 'on crystal ring');
      if (!inside(p)) say('o' + id + s, t.toFixed(1), id, 'outside', p.x.toFixed(0), p.y.toFixed(0));
      for (const z of sc.fx.filter(e => (e.k === 'zone' && t > e.a) || (e.k === 'bigCrystal' && t > e.a + 4.8))) if (d(p, z) < z.r) say('z' + id + s, t.toFixed(1), id, 'in', z.k, d(p, z).toFixed(1));
      if (g) for (let j = i + 1; j < P.length; j++) { const x = d(p, P[j][1]); if (x < g[2] - .001) say('g' + id + P[j][0] + s, t.toFixed(1), id, P[j][0], 'gap', x.toFixed(1), '<', g[2]); }
    });
    if (t > 5) for (const [id, p] of P) { const v = d(p, at(sc.tracks[id], t - .05)) / .05; if (v > 23) say('v' + id + s, t.toFixed(1), id, 'speed', v.toFixed(0)); }
  }
  for (const e of sc.fx.filter(e => e.k === 'smash')) for (const u of sc.units) { const x = d(at(sc.tracks[u.id], e.a), at(sc.mobs[0].track, e.a)); if (x <= 21) say('sm' + u.id, 'smash', u.id, x.toFixed(1)); }
}
console.log(bad ? bad + ' problems' : 'OK'); process.exit(bad ? 1 : 0);
