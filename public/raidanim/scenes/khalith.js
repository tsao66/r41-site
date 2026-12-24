/* 卡利斯與阿瑞克斯。技能照 ForeverChanges（12/17）；一隻先死另一隻會狂暴，照 Jimmy 12/24 確認。繞圈半徑、蛛網位置是示意。 */
(function (root) {
  const A = [46, 34], pol = RaidAnim.polar, arc = RaidAnim.arc, ids = ['T1', 'M1', 'M2', 'M3', 'H1', 'H2', 'R1', 'R2', 'R3', 'R4'];
  const s0 = { T1: pol(A, -90, 7.4), M1: pol(A, 35, 7), M2: pol(A, 90, 7), M3: pol(A, 145, 7), H1: pol(A, 190, 22), H2: pol(A, 350, 22), R1: pol(A, 35, 22), R2: pol(A, 72, 22), R3: pol(A, 108, 22), R4: pol(A, 145, 22) };
  const k = RaidAnim.kit(ids, Object.fromEntries(ids.map((id, i) => [id, [34 + (i % 5) * 5, 58 + Math.floor(i / 5) * 5]]))), RR = 15.5, KR = 11.6;
  k.all(1, 4.8, s0);
  k.one('R2', 9.9, 11.2, pol(A, 72, RR), 'l'); k.path('R2', 11.2, 23.4, arc(A, RR, 72, 372)); k.one('R2', 24.2, 28, s0.R2);
  k.one('R4', 25.4, 27, pol(A, 150, RR), 'l'); k.path('R4', 27, 35.6, arc(A, RR, 150, 318));
  k.path('R4', 46.6, 79.6, arc(A, RR, 318, 840, 60));
  const K = [[0, ...pol(A, 330, 12)]], kp = (a, b, pts) => { const z = K[K.length - 1]; if (a > z[0]) K.push([a, z[1], z[2]]); pts.forEach((p, i) => K.push([a + (b - a) * (i + 1) / pts.length, ...p, 'l'])); };
  kp(9.8, 12, arc(A, KR, 330, 392, 8)); kp(12, 23.8, arc(A, KR, 32, 330)); kp(24.6, 29, arc(A, KR, 330, 510, 14)); kp(29, 36, arc(A, KR, 150, 278));
  kp(37, 40.4, [pol(A, 235, 15), pol(A, 200, 18.2)]); kp(46.2, 48.6, arc(A, KR, 205, 306, 8)); kp(48.6, 79.6, arc(A, KR, 306, 798, 60));
  const cure = Object.fromEntries(['T1', 'H1', 'M2', 'R4', 'H2', 'M1', 'R1', 'M3', 'R3', 'R2'].map((id, i) => [id, 50.6 + i * .62]));
  root.SCENES = root.SCENES || {};
  root.SCENES.khalith = {
    id: 'khalith', name: '卡利斯與阿瑞克斯', size: [92, 70], view: [4, 2, 84, 66], length: 80,
    theme: { void: '#0f1310', rock1: '#161c17', rock2: '#1b231c', wall: '#4f5c46', shade: '#0a0d0a', rim: '#b3c09a', floor1: '#5e6149', floor2: '#363a2c', crack: '#dfe3c4' },
    room: [[10, 12], [26, 4], [50, 3], [72, 8], [87, 24], [86, 46], [76, 62], [54, 68], [30, 67], [12, 58], [4, 36]],
    units: ids.map(id => ({ id, role: { T: 'tank', M: 'melee', R: 'ranged', H: 'heal' }[id[0]] })), tracks: k.tracks,
    mobs: [{ id: 'B', art: 'spider', r: 4.4, c: '#34383c', c2: '#e6e9ee', leg: '#23262a', eye: '#ff6b4a', track: [[0, ...A]], face: [[0, 'T1']], b: 79 },
      { id: 'K', art: 'spider', r: 3, c: '#d9772b', c2: '#ffd9a0', leg: '#8f4a16', eye: '#10141a', track: K, face: [[0, 'R2'], [24.4, 'R4'], [36.6, 'H1'], [46.2, 'R4']], b: 79 }],
    gaps: [[4.9, 80, 3.6]],
    hits: [{ t: 40.6, who: ['H1'], d: .3 }, { t: 42, who: ['H1'], d: .3 }, { t: 48.8, who: '*', d: .5 }, ...Array.from({ length: 6 }, (_, i) => ({ t: 50 + i, who: '*', d: .16 })), { t: 62, who: ['T1'], d: .72 }, { t: 77, who: ['T1'], d: .5 }].sort((a, b) => a.t - b.t),
    fx: [
      { k: 'web', x: 15, y: 17, r: 6 }, { k: 'web', x: 77, y: 45, r: 6 }, { k: 'goals', a: .8, b: 4.8 },
      { k: 'tag', a: 5, b: 9.4, who: 'B', dx: -13, dy: -13, s: '阿瑞克斯：坦在中央' }, { k: 'tag', a: 5, b: 9.4, who: 'K', dx: 9, dy: -4, s: '卡利斯：坦不住' }, { k: 'tag', a: 5, b: 9.4, who: 'M2', dx: 0, dy: 4.6, s: '近戰：阿瑞克斯背後' }, { k: 'tag', a: 5, b: 9.4, x: 46, y: 60.5, s: '遠程＋補師：外圈，中間讓出跑道' },
      { k: 'lap', a: 5.4, b: 24, x: A[0], y: A[1], r: RR }, { k: 'fixate', a: 9.8, b: 24, who: 'R2', by: 'K' }, { k: 'badge', a: 11.4, b: 24, who: 'K', dy: 4.4, f: '緩速中', bg: '#2f6690', v: [[11.4, 1]] }, { k: 'focus', a: 12, b: 23.6, who: ['M1', 'M2', 'M3'], at: 'K', c: '#ffb199' }, { k: 'tag', a: 12.6, b: 23.6, x: 74, y: 13, s: '繞著阿瑞克斯跑，近戰順劈兩隻' },
      { k: 'fixate', a: 24.6, b: 36.4, who: 'R4', by: 'K' }, { k: 'badge', a: 24.6, b: 36.4, who: 'K', dy: 4.4, f: '緩速中', bg: '#2f6690', v: [[24.6, 1]] }, { k: 'lap', a: 24.6, b: 36, x: A[0], y: A[1], r: RR }, { k: 'ring', a: 25.4, b: 36, x: 15, y: 17, r: 7, c: '#ff6b4a', s: '不要踩', bg: '#c8432a', dy: -7.6 }, { k: 'ring', a: 25.4, b: 36, x: 77, y: 45, r: 7, c: '#ff6b4a', s: '不要踩', bg: '#c8432a', dy: -7.6 },
      { k: 'fixate', a: 37, b: 40.4, who: 'H1', by: 'K' }, { k: 'bubble', a: 40.4, b: 45.4, who: 'H1', s: '被纏住', web: 1 }, { k: 'focus', a: 40.9, b: 45.4, who: ['M3', 'R1', 'R2', 'R3', 'R4'], at: 'H1' },
      { k: 'fixate', a: 46.4, b: 79, who: 'R4', by: 'K' }, { k: 'badge', a: 47.4, b: 78.6, who: 'K', dy: 4.4, f: '緩速中', bg: '#2f6690', v: [[47.4, 1]] },
      { k: 'wave', a: 48.8, c: '#8fd14f' }, { k: 'poison', a: 49, of: cure }, { k: 'tag', a: 49.6, b: 57, x: 74, y: 13, s: '先補血，再逐一解毒' },
      { k: 'cast', a: 60, b: 62, s: '驚懼穿刺', dy: -13, c: '#c8432a' }, { k: 'shield', a: 59.8, b: 62.8, who: 'T1', s: '開減傷', dx: 7, dy: -1 }, { k: 'slam', a: 0, hits: [[62, 'T1'], [77, 'T1']] }, { k: 'focus', a: 62.1, b: 64.6, who: ['H1', 'H2'], at: 'T1', c: '#8df0a6' },
      { k: 'bars', a: 68.4, b: 80, x: 26, y: 4, w: 40, rows: [{ s: '阿瑞克斯', c: '#5b6b75', v: [.25, 0, 68.4, 79] }, { s: '卡利斯', c: '#b5601d', v: [.25, 0, 68.4, 79] }] }, { k: 'focus', a: 68.6, b: 78.8, who: ['M1', 'M2', 'M3', 'R1'], at: 'B' }, { k: 'focus', a: 68.6, b: 78.8, who: ['R2', 'R3'], at: 'K', c: '#ffb199' }, { k: 'tag', a: 68.6, b: 79, x: 46, y: 62, s: '血量一起往下壓，盡量同時倒' }
    ],
    chapters: [
      { t: 0, name: '站位', short: '阿瑞克斯坦在中央，外圈讓出跑道', title: '開場站位', skill: '1 坦 2 補 7 輸出。大隻的阿瑞克斯由坦克拉住；小隻的卡利斯坦不住，只會追人。兩隻要盡量一起死。', pos: '阿瑞克斯固定在房間正中央，近戰在背後。遠程和補師站外圈，中間留一圈空地給被追的人跑。',
        duty: { tank: '阿瑞克斯拉到中央後就不要再移動。', heal: '左右各一人，坦克和外圈都要補得到。', melee: '指定一人專門維持卡利斯的緩速。', ranged: '站外圈，不要擋在跑道上。' } },
      { t: 9.6, name: '鎖定', en: 'Fixate', short: '被追就繞著阿瑞克斯跑，全程緩速', title: '鎖定：被追就繞圈', skill: '卡利斯追一名隨機玩家 20 秒，結束就換下一個人。', pos: '被追的人繞著阿瑞克斯轉圈，讓卡利斯一直經過近戰旁邊，近戰就能同時打到兩隻。',
        duty: { tank: '留在原地，不要去嘲諷卡利斯。', heal: '被追的人先補滿；自己被追也要跑。', melee: '斷筋或致殘毒藥不能斷；自己被追就停手跑，別穿過坦克。', ranged: '被追就進跑道繞圈；冰霜震擊、震盪射擊幫忙緩速。' } },
      { t: 24.4, name: '束縛蛛網', en: 'Binding Webs', short: '外圈蛛網緩速 30%，別踩', title: '束縛蛛網', skill: '外圈地上的蛛網會讓你跑速降低 30%，被追時踩到就跑不掉。', pos: '在中間乾淨的地面繞圈，不要往外圈跑。',
        duty: { tank: '位置不變。', heal: '站位時就避開蛛網。', melee: '位置不變，維持緩速。', ranged: '被追時走內圈，不要往外逃。' } },
      { t: 36.6, name: '盤繞之絞', en: 'Coiled Gallows', short: '有人被纏住，全團立刻打破', title: '盤繞之絞', skill: '用蛛網纏住一名玩家，蛛網被打破之前不能移動，也不能行動。', pos: '不用換位置，搆得到的人馬上轉火蛛網。被追時不要停下來，就不容易被抓到。',
        duty: { tank: '繼續拉住阿瑞克斯。', heal: '留意被纏住的人的血量。', melee: '離得近就轉火蛛網。', ranged: '第一時間轉火蛛網。' } },
      { t: 47.6, name: '毀滅荒疫', en: 'Ruinous Blight', short: '全團中毒：先補血，再解毒', title: '毀滅荒疫', skill: '沒有讀條，全團受到自然傷害，再中 15 秒的毒。這是這場真正會滅團的技能。', pos: '位置不變，留在補師補得到、解得到的範圍。',
        duty: { tank: '血低就先開減傷。', heal: '平常就保持全團滿血；先群補，再逐一解毒。', melee: '會解毒的職業一起幫忙。', ranged: '會解毒的職業一起幫忙。' } },
      { t: 58, name: '驚懼穿刺', en: 'Dreadful Pierce', short: '讀條 2 秒重擊坦克，每次都開減傷', title: '驚懼穿刺', skill: '讀條 2 秒，重擊阿瑞克斯的坦克，約每 15 秒一次。', pos: '坦克留在原位開減傷，補師專心補坦克。',
        duty: { tank: '每次讀條都要有減傷，先排好順序。', heal: '讀條時預補，打完立刻補滿。', melee: '繼續輸出。', ranged: '繼續輸出。' } },
      { t: 68, name: '一起擊殺', short: '一隻先死，另一隻會狂暴', title: '收尾：兩隻盡量一起死', skill: '其中一隻先死，另一隻就會狂暴。兩隻的血量要一路壓得差不多，最後盡量同時倒下。', pos: '維持同樣的站位到最後。被追的人把卡利斯帶到近戰旁邊，用順劈把兩隻一起往下壓。',
        duty: { tank: '位置不變，減傷照輪。', heal: '最後一段還是會有荒疫和穿刺，不要鬆手。', melee: '順劈兩隻，緩速不要斷。', ranged: '哪一隻血多就打哪一隻，不要先打死一隻。' } }
    ]
  };
})(typeof window === 'undefined' ? globalThis : window);
