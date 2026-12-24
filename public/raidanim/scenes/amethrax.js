/* 紫晶雷克斯。房間照本站深穴頁的俯視圖重畫：右側是圓弧外牆、左邊開口、中間兩個水晶圈，六個點繞一圈。
   循環照多數攻略（classicwowforever 12/22、method.gg 12/17、warcrafttavern）：脈衝 ×2 → 同調＋大水晶 → 破壞者 ×3 → 爆發＋大水晶。
   每輪兩顆：五個來源一致；ForeverChanges、forg.gg 寫一顆。大水晶範圍沒有來源寫明，是示意。順時針、逆時針兩版共用。 */
(function (root) {
  const P = [[83.7, 50.4], [67.5, 78.5], [35.4, 78.5], [18, 50.5], [43, 17], [67.6, 22]], OUT = [0, 100, 90, 180, 250, 300];
  const RINGS = [[32, 33.5, 7.8], [53, 60, 7.5]];
  // 點 i 到點 i+1 的路：首領經過的點 [x, y, 面向外牆的角度]，以及後排（遠程、補師）從內側走的中途點
  const EDGE = [
    { via: [[83, 59, 30], [77, 69.5, 65]] },
    { via: [[59, 82, 95], [44, 82, 92]], back: [[62, 46], [46, 46]], lat: [-1, 0], dep: [0, 1] },
    { via: [[27, 74, 130], [20.5, 63, 165]] },
    { via: [[15.3, 38, 190], [19, 24, 225], [30, 16, 252]], back: [[37, 49], [47, 41]], lat: [.65, -.65], dep: [-.7, -.5] },
    { via: [[51, 16, 265], [60, 18, 285]] }
  ];
  const ids = ['T1', 'T2', 'M1', 'M2', 'M3', 'R1', 'R2', 'R3', 'H1', 'H2'], BACK = { R1: [0, -5], R2: [0, 0], R3: [0, 5], H1: [-5, -2.6], H2: [-5, 2.6] };
  const slot = (id, b, d, side, sw) => { const a = d * Math.PI / 180, [o, k] = { [sw ? 'T2' : 'T1']: [6.4, 0], [sw ? 'T1' : 'T2']: [1.6, 7 * side], M1: [-5.4, -5], M2: [-6.2, 0], M3: [-5.4, 5], R1: [-11.4, -5], R2: [-12, 0], R3: [-11.4, 5], H1: [-16, -5.5], H2: [-16, 5.5] }[id]; return [b[0] + Math.cos(a) * o - Math.sin(a) * k, b[1] + Math.sin(a) * o + Math.cos(a) * k]; };
  const off = p => { for (const [x, y, r] of RINGS) { const dx = p[0] - x, dy = p[1] - y, L = Math.hypot(dx, dy), R = r + 2.3; if (L < R) p = [x + dx / L * R, y + dy / L * R]; } return p; };
  const mix = (pts, f) => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const s = f * L[L.length - 1]; let i = 1; while (i < pts.length - 1 && L[i] < s) i++; const q = (s - L[i - 1]) / (L[i] - L[i - 1]); return pts[i].map((v, j) => pts[i - 1][j] + (v - pts[i - 1][j]) * q); };

  function make(dir) { // dir 1 順時針、-1 逆時針
    const order = dir > 0 ? [0, 1, 2, 3, 4, 5] : [0, 5, 4, 3, 2, 1], Q = order.map(i => P[i]);
    const edge = n => { const i = order[n], j = order[n + 1]; let e, rev = false; if (dir > 0) e = EDGE[i]; else if (i === 0) return { boss: [[...P[0], 0], [81, 37, -18], [76, 28, -40], [...P[5], -60]], back: [] }; else { e = EDGE[j]; rev = true; } const seq = [[...P[rev ? j : i], OUT[rev ? j : i]], ...e.via, [...P[rev ? i : j], OUT[rev ? i : j]]], bk = e.back || []; return { boss: rev ? seq.slice().reverse() : seq, back: rev ? bk.slice().reverse() : bk, lat: e.lat, dep: e.dep }; };
    const out = n => (dir < 0 && order[n] === 5 ? 300 : OUT[order[n]]);
    const form = (n, sw) => Object.fromEntries(ids.map(id => [id, off(slot(id, Q[n], out(n), dir, sw))]));
    const k = RaidAnim.kit(ids, Object.fromEntries(ids.map((id, i) => [id, [40 + (i % 5) * 5, 40 + Math.floor(i / 5) * 6]]))), boss = [[0, ...Q[0]]];
    k.all(1, 4.6, form(0));
    const walk = (n, a, b) => { const e = edge(n), N = 24, from = form(n), to = form(n + 1); boss.push([a, ...Q[n]]);
      for (let i = 1; i <= N; i++) { const f = i / N, t0 = a + (b - a) * (i - 1) / N, t1 = a + (b - a) * f, [x, y, d] = mix(e.boss, f); boss.push([t1, x, y, 'l']);
        for (const id of ids) { let p; if (BACK[id] && e.back.length) p = mix([from[id], ...e.back.map(v => [v[0] + BACK[id][1] * e.lat[0] + BACK[id][0] * e.dep[0], v[1] + BACK[id][1] * e.lat[1] + BACK[id][0] * e.dep[1]]), to[id]], f); else { p = slot(id, [x, y], d, dir); if (i === N) p = to[id]; } k.one(id, t0, t1, off(p), 'l'); } } };
    const W = [[20.9, 26.5], [46, 52], [57.8, 63], [69.2, 75.4], [81, 86]];
    walk(0, ...W[0]);
    k.all(31.7, 32.8, { T1: form(1, 1).T1, T2: form(1, 1).T2 }); k.all(35.7, 36.8, { T1: form(1).T1, T2: form(1).T2 });
    walk(1, ...W[1]); walk(2, ...W[2]); walk(3, ...W[3]); walk(4, ...W[4]);
    const crys = [20.6, 45.6, 57.4, 68.8, 80.6], pulses = [10.5, 15, 53.4, 55, 76.6, 78.2], hits = [31, 35, 39], quick = [64.2, 65.4, 66.6, 87.6, 88.8, 90], every = (t, d) => ({ t, who: '*', d });
    const lab = (a, b, s) => ({ k: 'tag', a, b, x: 57, y: 33, s, px: 15 });
    return {
      id: 'amethrax', name: '紫晶雷克斯', size: [100, 98], view: [6, 5, 91, 86], length: 94,
      theme: { void: '#110f1c', rock1: '#1a1629', rock2: '#201b33', wall: '#5b4d7e', shade: '#0b0914', rim: '#c9b3ee', floor1: '#756b9b', floor2: '#474168', crack: '#e8dcff' },
      room: [[-14, -10], [22, -12], [34, 7], [52, 7], [68, 6], [82, 14], [92, 28], [97, 44], [97, 62], [91, 78], [80, 89], [62, 93], [44, 92], [26, 94], [8, 88], [-14, 92]],
      units: ids.map(id => ({ id, role: { T: 'tank', M: 'melee', R: 'ranged', H: 'heal' }[id[0]] })), tracks: k.tracks,
      mobs: [{ id: 'B', art: 'crystal', track: boss, face: [[0, 'T1'], [31.5, 'T2'], [35.5, 'T1']] }], solid: RINGS,
      gaps: [[4.7, 20.8, 4.2], [26.6, 31.6, 4.2], [36.9, 45.9, 4.2], [52.1, 57.7, 4.2], [63.1, 69.1, 4.2], [75.5, 80.9, 4.2], [86.1, 94, 4.2]],
      hits: [...pulses.map(t => every(t, .4)), ...[10.5, 15].flatMap(t => [1, 2, 3].map(i => every(t + i, .06))), { t: 31, who: ['T1'], d: .5 }, { t: 35, who: ['T2'], d: .5 }, { t: 39, who: ['T1'], d: .62 }, ...quick.map(t => ({ t, who: ['T1'], d: .3 }))].sort((a, b) => a.t - b.t),
      fx: [
        ...RINGS.map(([x, y, r]) => ({ k: 'crystalRing', x, y, r })),
        { k: 'shards', pts: [[13, 22], [12, 70], [45, 33], [62, 40], [57, 13], [90, 36], [88, 68], [47, 87], [26, 87], [40, 52]], glow: pulses, pull: [[17.6, 20.6, 45.4, 46.8], [55.4, 57.4, 68.6, 70], [78.6, 80.6, 92, 93.4]] },
        { k: 'loop', a: 4.8, pts: Q, path: [0, 1, 2, 3, 4].flatMap(n => edge(n).boss.slice(0, -1).map(p => p.slice(0, 2))).concat(dir > 0 ? [P[5], [76, 28], [81, 37], P[0]] : [P[1], [77, 69.5], [83, 59], P[0]]) },
        { k: 'goals', a: .8, b: 4.6 },
        { k: 'cone', a: 5, hit: 8, r: 15, w: .55 }, { k: 'tag', a: 4.8, b: 8.4, who: 'T1', dx: -3, dy: -14, s: '主坦：背貼外牆，正面只有他' }, { k: 'tag', a: 4.8, b: 8.4, who: 'T2', dx: -3, dy: 11 * dir, s: '副坦：側面待命' }, { k: 'tag', a: 4.8, b: 8.4, who: 'M2', dx: -10, dy: 14, s: '近戰：背後' }, { k: 'tag', a: 4.8, b: 8.4, who: 'H1', dx: -12, dy: -8, s: '遠程＋補師：內側' },
        { k: 'cast', a: 8.6, b: 10.5, s: '晶簇脈衝', dy: -9.4, c: '#7d4bb0' }, { k: 'wave', a: 10.5, c: '#c58bf2', r: 90 }, { k: 'cast', a: 13.1, b: 15, s: '晶簇脈衝', dy: -9.4, c: '#7d4bb0' }, { k: 'wave', a: 15, c: '#c58bf2', r: 90 }, lab(11, 14.6, '兩次中間把全團補滿'),
        { k: 'cast', a: 17.6, b: 20.6, s: '紫晶同調', dy: -9.4, c: '#7d4bb0' }, lab(17.6, 20.6, '避開小水晶飛過來的路徑'), lab(21, 27.6, '沿著外牆走到下一點，後排走內側'),
        ...crys.map((a, i) => ({ k: 'bigCrystal', a, x: Q[i][0], y: Q[i][1], r: 7 })), ...W.map(([a, b]) => ({ k: 'goals', a, b, who: ['T1', 'R2'] })),
        ...hits.flatMap((h, i) => [{ k: 'cast', a: h - 1, b: h, s: '水晶破壞者 ' + (i + 1), dy: -9.4, c: '#c8432a' }, { k: 'cone', a: h - 1, hit: h, r: 15, w: .55 }]), { k: 'slam', a: 0, hits: [[31, 'T1'], [35, 'T2'], [39, 'T1'], ...quick.map(t => [t, 'T1'])] }, { k: 'taunt', a: 31.5, who: 'T2' }, { k: 'taunt', a: 35.5, who: 'T1' },
        { k: 'badge', a: 31.1, b: 41.6, who: 'T1', dx: 1, dy: 4.8, f: '遍體鱗傷', bg: '#c8432a', v: [[31.1, 1]] }, { k: 'badge', a: 35.1, b: 41.6, who: 'T2', dx: 1, dy: 4.8, f: '遍體鱗傷', bg: '#c8432a', v: [[35.1, 1]] }, { k: 'shield', a: 37.4, b: 39.6, who: 'T1', s: ' ' }, lab(37.4, 39.8, '第三下開大減傷'),
        { k: 'cast', a: 42.6, b: 45.6, s: '紫晶爆發', dy: -9.4, c: '#c8432a' }, lab(46, 51.8, '又一顆大水晶，再走一格'),
        lab(52.4, 63.6, '第 2 輪（快轉）'), lab(75.6, 86, '第 3 輪（快轉）'), ...pulses.slice(2).map(a => ({ k: 'wave', a, c: '#c58bf2', r: 90 })), ...quick.map(h => ({ k: 'cone', a: h - .7, hit: h, r: 15, w: .55 })), lab(63.8, 75.2, '同一個方向繞，不走回舊水晶'), lab(86.4, 94, '繞回第 1 點之前要打完')
      ],
      chapters: [
        { t: 0, name: '站位', short: '主坦背貼外牆，其他人在內側', title: '開場站位', skill: '2 坦 2 補 6 輸出。約一分鐘一輪，循環固定，看他的讀條就知道下一招。', pos: '主坦背貼外牆面對首領。副坦在側面待命，不要站進正面。其他人都在首領背後，也就是房間內側。',
          duty: { tank: '主坦背貼外牆；副坦站在等一下要走的那一側。', heal: '站在內側，兩名坦克都要補得到。', melee: '站正背後，不要繞到正面。', ranged: '站內側，跟隊伍一起移動。' } },
        { t: 8.3, name: '晶簇脈衝', en: 'Geode Pulse', short: '連續兩次全團傷害，跑不掉', title: '晶簇脈衝 ×2', skill: '讀條 1.9 秒，全團受到秘法傷害，後面再跳幾秒。沒有範圍可以躲。', pos: '位置不變，站在補師補得到的地方。',
          duty: { tank: '確認下一段外牆是乾淨的，準備要走。', heal: '第一次之前先補滿，兩次之間再補滿一次。', melee: '照常輸出，血低就自己喝藥。', ranged: '照常輸出，血低就自己喝藥。' } },
        { t: 17.3, name: '紫晶同調・大水晶', en: 'Amethyst Attunement', short: '原地長出大水晶，沿外牆走到下一點', title: '紫晶同調：長出大水晶', skill: '讀條 3 秒，把地上的小水晶吸向他，路徑上的人會受傷。接著在他站的地方長出一顆不穩定的紫水晶，一直傷害附近的人，不會消失。', pos: '坦克沿著外牆把他拖到下一點，全團跟著走內側。順時針或逆時針都可以，開打前選好一邊，全程同一個方向。',
          duty: { tank: '背貼外牆慢慢拖，不要切過中間。', heal: '移動時補還在水晶旁邊的人。', melee: '跟著首領背後走。', ranged: '從內側先往下一點走，不要留在水晶旁。' } },
        { t: 28, name: '水晶破壞者・遍體鱗傷', en: 'Crystal Breaker', short: '每一下都換坦，背後要有牆', title: '水晶破壞者 ×3', skill: '正面扇形重擊，擊退並清空仇恨。中的人帶著遍體鱗傷 15 秒，下一次破壞者再痛 50%。', pos: '每一下之後，副坦馬上嘲諷並換到貼牆的位置，原本的坦克退到側面。其他人留在背後。',
          duty: { tank: '一人吃第 1、3 下，另一人吃第 2 下；第 3 下開大減傷。', heal: '每一下都要點補當時的坦克。', melee: '擊退後等首領站定再打，不要跟到正面。', ranged: '離開正面；換坦慢了，首領會轉過來。' } },
        { t: 42.2, name: '紫晶爆發・大水晶', en: 'Amethyst Expulsion', short: '小水晶拋開，再長一顆，再走一格', title: '紫晶爆發：再走一格', skill: '讀條 3 秒，把小水晶拋向房間各處，原地再長出一顆大水晶。每輪兩顆，破壞者之前一顆、之後一顆。', pos: '跟上次一樣，往同一個方向走到下一點，停好再繼續打。',
          duty: { tank: '爆發讀完就拖，不要在原地停留。', heal: '趁移動把坦克補回來。', melee: '跟著首領背後走。', ranged: '從內側走，避開剛落地的小水晶。' } },
        { t: 52.2, name: '繞圈', short: '同一個方向繞一圈，不走回舊水晶', title: '繞著房間走完一圈', skill: '同樣的順序一直重複。大水晶都留在場上，乾淨的外牆越來越少。', pos: '照 1 到 6 沿著外牆繞，中間兩個水晶圈都留在內側。不要回頭穿過舊水晶，要在繞回第 1 點之前打完。',
          duty: { tank: '方向不要中途改，每次都換到下一點。', heal: '脈衝前先補滿，留法力給後面幾輪。', melee: '跟著隊伍移動，保持在背後。', ranged: '走內側，不要穿過舊水晶。' } }
      ]
    };
  }
  const cw = make(1), ccw = make(-1); cw.variants = [['順時針', cw], ['逆時針', ccw]];
  root.SCENES = root.SCENES || {}; root.SCENES.amethrax = cw;
})(typeof window === 'undefined' ? globalThis : window);
