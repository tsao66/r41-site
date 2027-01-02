// 走位檢查。用法：node test-ravus.mjs <esbuild 打包後的 scene.mjs>
const { makeRaid, TIMES: T, bossAt, inside, IDS, SPOTS, track, lerp } = await import(process.argv[2]);
const R = makeRaid(), at = (id, t) => track(R[id].keys, t), d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), out = [], ok = (n, v, c) => out.push(`${c ? '通過' : '不通過'} ${n}: ${v}`), f = x => x.toFixed(1);
const L = bossAt('L', T.set + 1), Q = bossAt('R', T.set + 1); ok('兩隻距離', f(d(L, Q)), d(L, Q) >= 40);
const t0 = T.nova; for (const h of ['H1', 'H2']) { const p = at(h, t0); ok(h + ' 離兩隻', f(d(p, L)) + ' / ' + f(d(p, Q)), d(p, L) > 30 && d(p, Q) > 30); for (const k of [h === 'H1' ? 'TL' : 'TR']) ok(h + ' 補得到 ' + k, f(d(p, at(k, t0))), d(p, at(k, t0)) <= 40); }
for (const id of ['HU', 'SP']) ok(id + ' 只在左圈', f(d(at(id, t0), L)) + ' / ' + f(d(at(id, t0), Q)), d(at(id, t0), L) < 30 && d(at(id, t0), Q) > 30); for (const id of ['MA', 'WL']) ok(id + ' 只在右圈', f(d(at(id, t0), Q)), d(at(id, t0), Q) < 30 && d(at(id, t0), L) > 30);
const far = b => IDS.filter(i => R[i].role !== 'tank').sort((x, y) => d(at(y, t0), b) - d(at(x, t0), b))[0]; ok('離拉弗斯最遠的非坦', far(L), far(L) === 'SH'); ok('離妲莉莎最遠的非坦', far(Q), far(Q) === 'RO');
for (const [t, who] of [[T.boom, ['SP', 'WL']], [T.stBoom, ['HU', 'MA']]]) for (const w of who) { const m = Math.min(...IDS.filter(i => i !== w).map(i => d(at(i, t), at(w, t)))); ok(w + ' 爆炸時離最近隊友', f(m), m > 15); }
let m = 1e9; for (let t = T.charm; t < T.wake + 2; t += .05) m = Math.min(m, d(at('RO', t), Q), d(at('SH', t), L)); ok('被魅惑的人離首領最近', f(m), m > 15);
ok('法師離定身目標', f(d(at('MA', T.stop), at('RO', T.stop))), d(at('MA', T.stop), at('RO', T.stop)) <= 10); ok('獵人射程', f(d(at('HU', T.stopR), at('SH', T.stopR))), d(at('HU', T.stopR), at('SH', T.stopR)) <= 35);
let w = 0, c = 0, sp = []; for (let t = 0; t < 130; t += .1) { const P = IDS.map(i => at(i, t)); P.forEach((p, i) => { if (!inside(p[0], p[1], 1)) w++; const q = at(IDS[i], t + .1), v = d(p, q) / .1; if (v > 22) sp.push(IDS[i] + '@' + f(t) + '=' + f(v)); }); P.forEach((a, i) => P.slice(i + 1).forEach(b => { if (d(a, b) < 1.6) c++; })); }
ok('走出房間', w, !w); ok('重疊的格數', c, c < 12); ok('跑太快', sp.slice(0, 4).join(' ') || 0, !sp.length); ok('水灘在房間裡', SPOTS.map(s => inside(s[0], s[1], 3)).join(), SPOTS.every(s => inside(s[0], s[1], 3)));
console.log(out.join('\n'));
