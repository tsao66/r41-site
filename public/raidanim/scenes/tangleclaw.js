/* 纏爪長者。技能照 ForeverChanges（12/17）；站位約 17 碼圓圈照本站深穴頁。圖騰的落點是示意。 */
(function (root) {
  const B = [46, 35], pol = RaidAnim.polar, ids = ['T1', 'M1', 'M2', 'M3', 'H1', 'H2', 'R1', 'R2', 'R3', 'R4'];
  const s0 = { T1: pol(B, 0, 7), M1: pol(B, 130, 7), M2: pol(B, 180, 7), M3: pol(B, 230, 7), H1: pol(B, -90, 17), H2: pol(B, 90, 17), R1: pol(B, -45, 17), R2: pol(B, 45, 17), R3: pol(B, 135, 17), R4: pol(B, -135, 17) };
  const E = { fire: [40, 25], wind: [40, 45], water: [31, 31], earth: [31, 39] };
  const near = { fire: [30, 140, -80], wind: [-140, 80, -30], water: [70, 180, -30], earth: [30, 180, -70] };
  const mel = el => Object.fromEntries(['M1', 'M2', 'M3'].map((id, i) => [id, pol(E[el], near[el][i], 4.4)]));
  const k = RaidAnim.kit(ids, Object.fromEntries(ids.map((id, i) => [id, [22 + (i % 5) * 4.6, 46 + Math.floor(i / 5) * 5]])));
  k.all(1, 4.8, s0); k.all(20.2, 21.6, mel('fire')); k.all(29.4, 31, mel('wind')); k.all(39.6, 42.4, mel('water')); k.all(51.4, 52.8, mel('earth')); k.all(60.6, 62.4, s0);
  k.all(65.4, 66.8, mel('fire')); k.all(70.2, 71.8, mel('wind')); k.all(74.2, 75.8, mel('water')); k.all(78, 79, mel('earth'));
  const dps = ['M1', 'M2', 'M3', 'R1', 'R2', 'R3', 'R4'], pt = el => ({ x: E[el][0], y: E[el][1] });
  const tot = (el, a, hp, die, n) => ({ k: 'totem', el, x: E[el][0], y: E[el][1], a, hp, die, n });
  const novas = [21.6, 23.3, 25, 26.7, 28.3], nova2 = [66.6, 68.2];
  const speed = [21, 22.6, 24.2, 25.8, 27.4, 29, 30.6, 32.2, 33.8, 35.4].map((t, i) => [t, (i + 1) * 10]);
  const rock = (id, a, b, off, from) => ({ id, art: 'rock', a, b, track: [[a, ...from], [a + 1.6, ...pol([53, 35], off, 4.8), 'l']] });
  const rocks = [...[-70, -25, 25, 70].map((o, i) => rock('g' + i, 42.4 + i * .15, 60, o, E.earth)), rock('g4', 47, 60, 0, E.earth), rock('g5', 52, 60, 110, E.earth), ...[-70, -25, 25, 70].map((o, i) => rock('j' + i, 65.8 + i * .15, 81, o, E.earth))];
  root.SCENES = root.SCENES || {};
  root.SCENES.tangleclaw = {
    id: 'tangleclaw', name: '纏爪長者', size: [92, 70], view: [11, 7, 71, 55], length: 84,
    theme: { void: '#14110d', rock1: '#1d1812', rock2: '#241d15', wall: '#6b5338', shade: '#0d0a07', rim: '#cda878', floor1: '#6d5a42', floor2: '#403426', crack: '#e2cba6' },
    room: [[17, 19], [29, 10], [48, 8], [66, 11], [77, 22], [79, 38], [73, 53], [58, 60], [37, 60], [20, 54], [14, 37]],
    units: ids.map(id => ({ id, role: { T: 'tank', M: 'melee', R: 'ranged', H: 'heal' }[id[0]] })), tracks: k.tracks,
    mobs: [{ id: 'B', art: 'bear', track: [[0, ...B]], face: [[0, 'T1']] }, ...rocks],
    gaps: [[4.9, 20.1, 5], [21.7, 29.3, 5], [31.1, 39.5, 5], [42.5, 51.3, 5], [52.9, 60.5, 5], [62.5, 65.3, 5], [66.9, 70.1, 5], [71.9, 74.1, 5], [75.9, 77.9, 5], [79.1, 84, 5]],
    hits: [{ t: 13, who: ['R1'], d: .4 }, { t: 17.6, who: ['R3'], d: .4 }, ...novas.map((t, i) => ({ t, who: '*', d: .16 + i * .07 })), ...[31.5, 32.6, 33.6, 34.5, 35.3, 36.1, 36.9, 37.7].map(t => ({ t, who: ['T1'], d: .26 })), ...[44, 45, 46, 47].map(t => ({ t, who: ['H2'], d: .3 })), ...nova2.map((t, i) => ({ t, who: '*', d: .2 + i * .06 })), ...[67.6, 68.4, 69.2, 70].map(t => ({ t, who: ['H1'], d: .28 })), ...[68, 69, 70, 71, 72].map(t => ({ t, who: ['T1'], d: .26 }))].sort((a, b) => a.t - b.t),
    fx: [
      { k: 'goals', a: .8, b: 4.8 }, { k: 'halfRings', a: 4.8, b: 9.6, r: 2.6 }, { k: 'ring', a: 4.8, b: 9.6, x: B[0], y: B[1], r: 17, s: '約 17 碼', dx: 7, dy: -16 },
      { k: 'tag', a: 5, b: 9.6, who: 'T1', dx: 14, dy: -6, s: '坦克：首領拉在中央' }, { k: 'tag', a: 5, b: 9.6, who: 'M2', dx: -11, dy: 0, s: '近戰：背後' }, { k: 'tag', a: 5, b: 9.6, who: 'R2', dx: 11, dy: 5, s: '遠程＋補師：外圈一圈' },
      { k: 'cast', a: 10, b: 13, s: '閃電鏈', c: '#2f6aa8' }, { k: 'bolt', a: 13, to: ['R1'] }, { k: 'ring', a: 12, b: 15, who: 'R1', r: 5, s: '5 碼內沒人＝不會連跳', dy: -7 }, { k: 'cast', a: 14.6, b: 17.6, s: '閃電鏈', c: '#2f6aa8' }, { k: 'bolt', a: 17.6, to: ['R3'] },
      tot('fire', 19.6, 21.5, 29), tot('wind', 19.6, 30.8, 39), { k: 'focus', a: 21, b: 29, who: dps, at: pt('fire') }, ...novas.map((t, i) => ({ k: 'wave', a: t, who: pt('fire'), c: '#ff7a3c', r: 40 + i * 6 })), { k: 'badge', a: 21.6, b: 29, who: pt('fire'), dx: 0, dy: -6.4, f: '烈焰新星 ×#', hot: 4, bg: '#a5641f', v: novas.map((t, i) => [t, i + 1]) },
      { k: 'badge', a: 21, b: 39, who: 'B', dx: 7, dy: -6.6, f: '攻速 +#%', hot: 50, bg: '#2b7f86', v: speed }, { k: 'focus', a: 30.6, b: 39, who: dps, at: pt('wind') }, { k: 'shield', a: 31, b: 39, who: 'T1', s: '坦克開減傷', dx: 5, dy: 5 },
      tot('water', 41.6, 43, 51.2), tot('earth', 41.6, 52.8, 60), { k: 'focus', a: 42.6, b: 51.2, who: ['M1', 'M2', 'M3', 'R1', 'R4'], at: pt('water') }, { k: 'bubble', a: 43.4, b: 48, who: 'H2', s: '補師被困', dy: 5.2 }, { k: 'focus', a: 43.9, b: 48, who: ['R2', 'R3'], at: 'H2', c: '#9fd4ff' }, { k: 'focus', a: 48.4, b: 51.2, who: ['R2', 'R3'], at: pt('water') },
      { k: 'focus', a: 52.6, b: 60, who: dps, at: pt('earth') }, { k: 'tag', a: 52.8, b: 60, x: 68, y: 28, s: '拉姆布勒：坦克拉住就好' },
      { k: 'cast', a: 62.8, b: 65, s: '30%　圖騰復甦', c: '#c8432a' }, tot('fire', 65, 66.4, 70, 1), tot('wind', 65, 71, 74, 2), tot('water', 65, 75, 77.8, 3), tot('earth', 65, 78.4, 81, 4),
      { k: 'focus', a: 66.4, b: 70, who: ['M1', 'M2', 'M3', 'R2', 'R3'], at: pt('fire') }, ...nova2.map(t => ({ k: 'wave', a: t, who: pt('fire'), c: '#ff7a3c', r: 50 })), { k: 'bubble', a: 67, b: 70.4, who: 'H1', s: '補師被困', dy: -5 }, { k: 'focus', a: 67.4, b: 70.4, who: ['R1', 'R4'], at: 'H1', c: '#9fd4ff' },
      { k: 'badge', a: 66, b: 74, who: 'B', dx: 7, dy: -6.6, f: '攻速 +#%', hot: 50, bg: '#2b7f86', v: [66, 67.6, 69.2, 70.8, 72.4].map((t, i) => [t, (i + 1) * 10]) }, { k: 'shield', a: 67, b: 74, who: 'T1', s: '坦克開減傷', dx: 5, dy: 9 },
      { k: 'focus', a: 71.2, b: 74, who: dps, at: pt('wind') }, { k: 'focus', a: 75.2, b: 77.8, who: dps, at: pt('water') }, { k: 'focus', a: 78.4, b: 81, who: dps, at: pt('earth') }
    ],
    chapters: [
      { t: 0, name: '站位', short: '首領在中央，外圍站一圈', title: '開場站位', skill: '1 坦 2 補 7 輸出。他每次放兩根隨機圖騰，圖騰只能用單體技能打。', pos: '坦克把首領拉在房間中央，近戰在背後。遠程和補師在約 17 碼外站成一圈，每人認一個方位。',
        duty: { tank: '首領固定在中央，面向沒有人的一側。', heal: '一人站上、一人站下，分工涵蓋全團。', melee: '在首領背後，彼此隔 5 碼。', ranged: '圓圈上每人一個方位，隔 5 碼以上。' } },
      { t: 9.8, name: '閃電鏈', en: 'Chain Lightning', short: '隔 5 碼就不會連跳', title: '閃電鏈', skill: '讀條 3 秒打一名玩家，會在附近的人之間跳躍。', pos: '保持圓圈的方位，彼此至少 5 碼。場地夠的話可以拉到 10 碼。',
        duty: { tank: '附近不要站其他人。', heal: '把被打到的人補滿。', melee: '彼此也要隔 5 碼。', ranged: '不要為了打圖騰擠到同一邊。' } },
      { t: 19.2, name: '烈焰新星', en: 'Flame Nova', short: '火焰圖騰：永遠第一個打', title: '火焰圖騰：烈焰新星', skill: '火焰圖騰一直打全團，每次脈衝再痛 20%，拖越久越危險。', pos: '近戰移到火焰圖騰旁邊，遠程留在原本的方位轉火。',
        duty: { tank: '繼續拉住首領。', heal: '群體治療，層數高時準備大招。', melee: '第一時間轉火焰圖騰，只用單體技能。', ranged: '在原位轉火，不用跑過去。' } },
      { t: 29.6, name: '狂怒進擊', en: 'Furious Assault', short: '風之圖騰：第二個打，坦克開減傷', title: '風之圖騰：狂怒進擊', skill: '風之圖騰還在時，首領每揮一下攻速再加 10%，坦克會越來越痛。', pos: '近戰換到風之圖騰旁邊，遠程在原位轉火。',
        duty: { tank: '減傷留到這時候開。', heal: '一名補師專心補坦克。', melee: '火焰圖騰倒了就換這根。', ranged: '在原位轉火。' } },
      { t: 41.2, name: '碾碎水波', en: 'Crushing Waters', short: '水之圖騰：先打破泡泡救人', title: '水之圖騰：碾碎水波', skill: '泡泡困住一名玩家並持續扣血，坦克和補師都可能中。打掉圖騰不會放人，要直接打破泡泡。', pos: '離泡泡最近的遠程轉火泡泡，其他人繼續打圖騰。被困的是補師就優先救。',
        duty: { tank: '自己被困時，近戰會來救。', heal: '另一名補師被困時，幫忙補全團和泡泡裡的人。', melee: '打圖騰；泡泡在旁邊就順手打破。', ranged: '最近的兩人先打破泡泡，再回去打圖騰。' } },
      { t: 51.6, name: '大地呼喚', short: '大地圖騰：最後打，小怪坦克拉', title: '大地圖騰：大地呼喚', skill: '先召喚四隻拉姆布勒，之後一次一隻。圖騰一倒，小怪跟著消失。', pos: '坦克原地接住小怪。輸出全部打圖騰，不用清小怪。',
        duty: { tank: '小怪一出來就拉住，留在首領旁邊。', heal: '注意坦克的血量。', melee: '不要追小怪，打圖騰。', ranged: '不要用範圍技能，打圖騰。' } },
      { t: 62.2, name: '圖騰復甦', en: 'Totemic Resurgence', short: '30% 四根全開：火→風→水→地', title: '30%：圖騰復甦', skill: '30% 時四根圖騰全部出現，還活著的圖騰回滿血，只會發生一次。', pos: '照 1 火、2 風、3 水、4 地的順序轉火。補師被困時由遠程救，近戰繼續打火焰圖騰。',
        duty: { tank: '開大減傷，撐到風之圖騰倒。', heal: '大招和藥水留到這裡。', melee: '爆發留到這裡，照順序打。', ranged: '先救補師，再照順序轉火。' } }
    ]
  };
})(typeof window === 'undefined' ? globalThis : window);
