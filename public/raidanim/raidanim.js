/* 團本走位動畫引擎：每個畫面都由時間 t 算出來，所以可以拖曳、慢放、跳段。
   單位是碼。場景資料在 scenes/*.js，用 RaidAnim.mount(元素, 場景) 掛上去。 */
(function (root) {
  const TAU = Math.PI * 2;
  const ROLE = {
    tank: { c: '#5c9be6', n: '坦克' }, heal: { c: '#4fb96a', n: '補師' },
    melee: { c: '#e06058', n: '近戰' }, ranged: { c: '#b07ce0', n: '遠程' }
  };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = p => p * p * (3 - 2 * p);
  const prog = (t, a, b) => clamp((t - a) / (b - a));
  const polar = (c, deg, r) => [c[0] + Math.cos(deg * Math.PI / 180) * r, c[1] + Math.sin(deg * Math.PI / 180) * r];
  // 排走位用：kit(ids, 起點).all(開始, 結束, 新位置) / .one(id, ...)
  function kit(ids, start) {
    const tr = {}; ids.forEach(id => tr[id] = [[0, ...start[id]]]);
    const go = (id, a, b, p, o) => { const z = tr[id][tr[id].length - 1]; if (a > z[0]) tr[id].push([a, z[1], z[2]]); tr[id].push([b, p[0], p[1], ...(o ? [o] : [])]); };
    return { tracks: tr, one: go, all(a, b, set, o) { for (const id of ids) if (set[id]) go(id, a, b, set[id], o); }, path(id, a, b, pts) { pts.forEach((p, i) => go(id, i ? a + (b - a) * i / pts.length : a, a + (b - a) * (i + 1) / pts.length, p, 'l')); } };
  }
  const arc = (c, r, a0, a1, n = 24) => Array.from({ length: n }, (_, i) => polar(c, a0 + (a1 - a0) * (i + 1) / n, r));
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // 關鍵影格 [t, x, y, 'l'?]；'l' 表示等速走到這一格
  function at(track, t) {
    if (t <= track[0][0]) return { x: track[0][1], y: track[0][2] };
    for (let i = 1; i < track.length; i++) {
      const a = track[i - 1], b = track[i];
      if (t <= b[0]) {
        let p = b[0] === a[0] ? 1 : (t - a[0]) / (b[0] - a[0]);
        if (b[3] !== 'l') p = smooth(p);
        return { x: a[1] + (b[1] - a[1]) * p, y: a[2] + (b[2] - a[2]) * p };
      }
    }
    const z = track[track.length - 1];
    return { x: z[1], y: z[2] };
  }
  function hpAt(sc, id, t) {
    let hp = 1, last = 0;
    for (const e of sc.hits) {
      if (e.t > t) break;
      if (e.who !== '*' && !e.who.includes(id)) continue;
      hp = Math.min(1, hp + (e.t - last) * 0.22) - e.d; last = e.t;
    }
    return clamp(hp + (t - last) * 0.22, 0.08, 1);
  }
  function stepAt(list, t) { let v = list[0]; for (const e of list) if (e[0] <= t) v = e; return v; }
  function chapterAt(sc, t) { let i = 0; sc.chapters.forEach((c, k) => { if (t >= c.t) i = k; }); return i; }

  /* ---------- 繪圖 ---------- */
  const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };
  function roomPath(g, pts) {
    g.beginPath();
    const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const s = mid(pts[n - 1], pts[0]); g.moveTo(s[0], s[1]);
    for (let i = 0; i < n; i++) { const m = mid(pts[i], pts[(i + 1) % n]); g.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); }
    g.closePath();
  }
  function drawRoom(g, sc) {
    const [W, H] = sc.size, th = sc.theme;
    g.fillStyle = th.void; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 150; i++) { // 牆外的岩石
      const x = hash(i) * W, y = hash(i + 500) * H, r = 2 + hash(i + 900) * 5;
      g.fillStyle = i % 2 ? th.rock1 : th.rock2;
      g.beginPath(); g.moveTo(x - r, y + r * .6); g.lineTo(x - r * .3, y - r * .8); g.lineTo(x + r * .8, y - r * .4); g.lineTo(x + r, y + r * .6); g.closePath(); g.fill();
    }
    g.save(); g.translate(0, 1.6); roomPath(g, sc.room); g.lineWidth = 5; g.strokeStyle = th.shade; g.lineJoin = 'round'; g.stroke(); g.restore();
    roomPath(g, sc.room); g.lineWidth = 3.2; g.strokeStyle = th.wall; g.stroke();
    const f = g.createLinearGradient(0, 0, W * .5, H); f.addColorStop(0, th.floor1); f.addColorStop(1, th.floor2);
    g.fillStyle = f; g.fill();
    g.save(); g.clip();
    for (let i = 0; i < 26; i++) { // 地面的大塊明暗
      const x = hash(i + 40) * W, y = hash(i + 70) * H, r = 5 + hash(i + 20) * 10;
      g.globalAlpha = .10; g.fillStyle = i % 3 ? '#fff' : '#000';
      g.beginPath(); g.ellipse(x, y, r, r * .45, hash(i) * 3, 0, TAU); g.fill();
    }
    g.globalAlpha = .28; g.strokeStyle = th.crack; g.lineWidth = .22;
    for (let i = 0; i < 24; i++) {
      let x = hash(i + 210) * W, y = hash(i + 260) * H, a = hash(i + 300) * TAU; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 4; k++) { a += (hash(i * 7 + k) - .5) * 1.4; x += Math.cos(a) * 3; y += Math.sin(a) * 3; g.lineTo(x, y); } g.stroke();
    }
    // 內牆陰影
    g.globalAlpha = .35; roomPath(g, sc.room); g.lineWidth = 5; g.strokeStyle = th.shade; g.stroke();
    g.restore();
    roomPath(g, sc.room); g.lineWidth = .5; g.strokeStyle = th.rim; g.stroke();
  }
  function text(g, s, x, y, px, o = {}) { // px 是螢幕像素，換算成碼
    const u = px / g.K; g.font = `${o.w || 700} ${u}px "Noto Sans TC","Microsoft JhengHei","PingFang TC",sans-serif`;
    g.textAlign = o.al || 'center'; g.textBaseline = 'middle';
    if (o.bg) {
      const w = g.measureText(s).width + u * .9, h = u * 1.6, W = g.W;
      x = clamp(x, g.X + w / 2 + .5, g.X + W - w / 2 - .5);
      g.fillStyle = o.bg; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, u * .3); g.fill();
    } else { g.lineWidth = u * .28; g.lineJoin = 'round'; g.strokeStyle = 'rgba(8,12,18,.85)'; g.strokeText(s, x, y); }
    g.fillStyle = o.c || '#fff'; g.fillText(s, x, y + u * .04);
  }
  const ICON = {
    tank(g) { g.beginPath(); g.moveTo(0, -1.15); g.quadraticCurveTo(.6, -.75, 1.05, -.8); g.quadraticCurveTo(1.05, .55, 0, 1.2); g.quadraticCurveTo(-1.05, .55, -1.05, -.8); g.quadraticCurveTo(-.6, -.75, 0, -1.15); g.fill(); },
    heal(g) { g.fillRect(-.34, -1.05, .68, 2.1); g.fillRect(-1.05, -.34, 2.1, .68); },
    melee(g) { g.save(); g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(0, -1.4); g.lineTo(.27, -1); g.lineTo(.27, .45); g.lineTo(-.27, .45); g.lineTo(-.27, -1); g.fill(); g.fillRect(-.72, .45, 1.44, .28); g.fillRect(-.15, .7, .3, .6); g.restore(); },
    ranged(g) { g.lineWidth = .26; g.beginPath(); g.arc(-.45, 0, 1.12, -1.2, 1.2); g.stroke(); g.beginPath(); g.moveTo(-.05, -1.02); g.lineTo(-.05, 1.02); g.lineWidth = .1; g.stroke(); g.fillRect(-1, -.1, 1.7, .2); g.beginPath(); g.moveTo(1.25, 0); g.lineTo(.55, -.38); g.lineTo(.55, .38); g.fill(); }
  };
  function token(g, u, p, hp, dim) {
    const R = 2.05; g.save(); g.translate(p.x, p.y); g.globalAlpha *= dim ? .34 : 1;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(.35, .6, R * 1.02, R * .95, 0, 0, TAU); g.fill();
    g.fillStyle = '#0c1118'; g.beginPath(); g.arc(0, 0, R + .28, 0, TAU); g.fill();
    g.lineWidth = .42; g.strokeStyle = hp < .45 ? '#ff6b4a' : hp < .75 ? '#e8bf63' : '#d9f2df';
    g.beginPath(); g.arc(0, 0, R + .05, -Math.PI / 2, -Math.PI / 2 + TAU * hp); g.stroke();
    const f = g.createLinearGradient(-R, -R, R, R); f.addColorStop(0, ROLE[u.role].c); f.addColorStop(1, ROLE[u.role].d || ROLE[u.role].c);
    g.fillStyle = f; g.beginPath(); g.arc(0, 0, R - .3, 0, TAU); g.fill();
    g.fillStyle = g.strokeStyle = '#fff'; g.scale(.92, .92); ICON[u.role](g); g.restore();
  }
  function frostBoss(g, p, face, pulse) { // 自己畫的冰霜野獸圖示
    g.save(); g.translate(p.x, p.y);
    g.fillStyle = 'rgba(0,0,0,.38)'; g.beginPath(); g.ellipse(.7, 1.2, 4.6, 4.3, 0, 0, TAU); g.fill();
    g.save(); g.rotate(face); g.fillStyle = '#e8bf63'; g.beginPath(); g.moveTo(6.1, 0); g.lineTo(4.3, -1.5); g.lineTo(4.3, 1.5); g.fill(); g.restore();
    g.fillStyle = '#dff1fb'; g.strokeStyle = '#0c1118'; g.lineWidth = .35; g.beginPath();
    for (let i = 0; i <= 36; i++) { const a = i / 36 * TAU, r = (i % 2 ? 4.5 : 3.85) + pulse * .4; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#6fa3c4'; g.beginPath(); g.ellipse(0, .7, 2.7, 2.3, 0, 0, TAU); g.fill();
    g.fillStyle = '#a8e4ff'; g.strokeStyle = '#2d5570'; g.lineWidth = .18; // 頭頂冰柱
    for (const [x, h, w] of [[-1.9, 2.2, .7], [0, 3.1, .85], [1.9, 2.2, .7]]) { g.beginPath(); g.moveTo(x - w, -1.3); g.lineTo(x * 1.15, -1.3 - h); g.lineTo(x + w, -1.3); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = '#10202c'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * .45, .35); g.lineTo(s * 1.75, -.35); g.lineTo(s * 1.55, .75); g.fill(); }
    g.fillStyle = '#ffd36a'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 1.2, .32, .26, 0, TAU); g.fill(); }
    g.fillStyle = '#10202c'; g.beginPath(); g.ellipse(0, 1.95, 1.35, .62, 0, 0, TAU); g.fill();
    g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * .9, 1.5); g.lineTo(s * .4, 1.5); g.lineTo(s * .65, 2.4); g.fill(); }
    g.restore();
  }

  const shade = (g, r) => { g.fillStyle = 'rgba(0,0,0,.38)'; g.beginPath(); g.ellipse(r * .15, r * .26, r * 1.02, r * .96, 0, 0, TAU); g.fill(); };
  const eyes = (g, c, x, y, r) => { g.fillStyle = c; for (const s of [-1, 1]) { circle(g, s * x, y, r); g.fill(); } };
  function facingMark(g, face, r) { g.save(); g.rotate(face); g.fillStyle = '#e8bf63'; g.beginPath(); g.moveTo(r + 1.6, 0); g.lineTo(r - .1, -1.4); g.lineTo(r - .1, 1.4); g.fill(); g.restore(); }
  const ART = { // 全部是自己畫的圖示
    frost(g, m, face, pulse) { frostBoss(g, { x: 0, y: 0 }, face, pulse); },
    crystal(g, m, face) {
      shade(g, 4.4); facingMark(g, face, 4.6); g.strokeStyle = '#0c1118'; g.lineWidth = .3;
      for (const [x, y, w, h, a] of [[-3, -1.6, 1.1, 3.4, -.75], [3, -1.6, 1.1, 3.4, .75], [-1.6, -2.8, 1.1, 3.1, -.3], [1.6, -2.8, 1.1, 3.1, .3], [0, -3, 1.3, 3.7, 0]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#c58bf2'; g.beginPath(); g.moveTo(-w, 0); g.lineTo(-w * .7, -h * .6); g.lineTo(0, -h); g.lineTo(w * .7, -h * .6); g.lineTo(w, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ecd4ff'; g.beginPath(); g.moveTo(-w, 0); g.lineTo(-w * .7, -h * .6); g.lineTo(0, -h); g.lineTo(-.1, 0); g.fill(); g.restore(); }
      g.fillStyle = '#463a5c'; g.beginPath(); g.moveTo(-4, -.8); g.lineTo(-2.4, -2.6); g.lineTo(2.4, -2.6); g.lineTo(4, -.8); g.lineTo(3.3, 2.7); g.lineTo(1.2, 4); g.lineTo(-1.2, 4); g.lineTo(-3.3, 2.7); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#6a5887'; g.beginPath(); g.moveTo(-4, -.8); g.lineTo(-2.4, -2.6); g.lineTo(2.4, -2.6); g.lineTo(.6, -.9); g.lineTo(-1.8, -.4); g.closePath(); g.fill(); eyes(g, '#f3c7ff', 1.3, .4, .42); g.fillStyle = '#221a30'; g.fillRect(-1.5, 2, 3, .55);
    },
    bear(g, m, face) {
      shade(g, 4.3); facingMark(g, face, 4.5); g.strokeStyle = '#0c1118'; g.lineWidth = .32; g.fillStyle = '#7a5a40'; for (const s of [-1, 1]) { circle(g, s * 3, -2.9, 1.45); g.fill(); g.stroke(); } g.fillStyle = '#b98d66'; for (const s of [-1, 1]) { circle(g, s * 3, -2.9, .7); g.fill(); }
      g.fillStyle = '#7a5a40'; g.beginPath(); g.ellipse(0, 0, 4.2, 3.9, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#62b6c9'; for (const s of [-1, 1]) for (const y of [.5, 1.35]) { g.beginPath(); g.moveTo(s * 1.9, y); g.lineTo(s * 3.8, y - .35); g.lineTo(s * 3.6, y + .25); g.fill(); }
      g.fillStyle = '#c9a17a'; g.beginPath(); g.ellipse(0, 1.5, 1.75, 1.4, 0, 0, TAU); g.fill(); g.fillStyle = '#1a120c'; g.beginPath(); g.ellipse(0, .8, .75, .48, 0, 0, TAU); g.fill(); g.fillRect(-.8, 2, 1.6, .28); eyes(g, '#ffd36a', 1.45, -.65, .45); g.fillStyle = '#e8e2d2'; g.beginPath(); g.moveTo(-.55, -3.6); g.lineTo(0, -6); g.lineTo(.55, -3.6); g.fill(); g.stroke();
    },
    spider(g, m, face, pulse, t) {
      const k = m.r / 4.4; g.scale(k, k); shade(g, 3.6); if (m.r > 3.5) facingMark(g, face, 4.7); g.save(); g.rotate(face + Math.PI / 2); g.strokeStyle = m.leg; g.lineWidth = .62; g.lineJoin = 'round';
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = -1.05 + i * .62 + (m.r < 3.5 ? Math.sin(t * 12 + i * 2) * .08 : 0); g.beginPath(); g.moveTo(s * 1.2, i * .5 - 1); g.lineTo(s * 3.4, Math.sin(a) * 3.2 - .6); g.lineTo(s * 4.6, Math.sin(a) * 4.8 + .3); g.stroke(); }
      g.strokeStyle = '#0c1118'; g.lineWidth = .3; g.fillStyle = m.c; g.beginPath(); g.ellipse(0, 1.7, 2.5, 2.7, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = m.c2; g.beginPath(); g.moveTo(0, .1); g.lineTo(1.1, 1.8); g.lineTo(0, 3.6); g.lineTo(-1.1, 1.8); g.fill(); g.fillStyle = m.c; g.beginPath(); g.ellipse(0, -1.7, 1.7, 1.5, 0, 0, TAU); g.fill(); g.stroke(); eyes(g, m.eye, .6, -2.2, .34); eyes(g, m.eye, 1.05, -1.6, .2); g.restore();
    },
    well(g, m, face, pulse, t) {
      shade(g, 5); g.lineWidth = 1.3; g.strokeStyle = '#5e6d70'; circle(g, 0, 0, 5); g.stroke(); g.lineWidth = .25; g.strokeStyle = '#0c1118'; circle(g, 0, 0, 5.7); g.stroke(); circle(g, 0, 0, 4.35); g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * 4.35, Math.sin(a) * 4.35); g.lineTo(Math.cos(a) * 5.7, Math.sin(a) * 5.7); g.stroke(); }
      const f = g.createRadialGradient(0, 0, .3, 0, 0, 4.3); f.addColorStop(0, '#5bb9d6'); f.addColorStop(1, '#0f4157'); g.fillStyle = f; circle(g, 0, 0, 4.3); g.fill(); g.strokeStyle = 'rgba(200,240,250,.6)'; g.lineWidth = .28; for (let i = 0; i < 3; i++) { circle(g, 0, 0, 1.2 + ((t * .5 + i / 3) % 1) * 3); g.stroke(); }
      g.fillStyle = '#a7e6f2'; g.strokeStyle = '#0c2c3a'; g.beginPath(); g.moveTo(0, -5.4); g.bezierCurveTo(3.4, -1.6, 3, 1.9, 0, 2.2); g.bezierCurveTo(-3, 1.9, -3.4, -1.6, 0, -5.4); g.fill(); g.stroke(); g.fillStyle = '#0c2c3a'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * .9, -.7, .42, .75, s * .35, 0, TAU); g.fill(); } g.beginPath(); g.ellipse(0, .95, .7, .3, 0, 0, TAU); g.fill();
    },
    rock(g) { shade(g, 1.2); g.fillStyle = '#a67c4f'; g.strokeStyle = '#1c130b'; g.lineWidth = .22; g.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * (1.2 + hash(i) * .25), Math.sin(a) * (1.2 + hash(i) * .25)); } g.closePath(); g.fill(); g.stroke(); eyes(g, '#ffd36a', .42, -.1, .2); },
    tear(g) { shade(g, 1.8); g.fillStyle = '#7fd8b4'; g.strokeStyle = '#0c2c22'; g.lineWidth = .28; g.beginPath(); g.moveTo(0, -3); g.bezierCurveTo(2.3, -.5, 2, 1.9, 0, 2); g.bezierCurveTo(-2, 1.9, -2.3, -.5, 0, -3); g.fill(); g.stroke(); eyes(g, '#0c2c22', .65, .1, .32); }
  };

  // 特效：每種都收 (g, e, t, S)，S 有 pos(id,t) 和 boss(t)
  const FX = {
    halfRings(g, e, t, S) { // 每人半徑 2.5 碼，圈不重疊 = 隔 5 碼
      const a = Math.min(prog(t, e.a, e.a + .6), 1 - prog(t, e.b - .6, e.b));
      g.save(); g.globalAlpha = a * .9; g.setLineDash([.9, .6]); g.lineWidth = .28; g.strokeStyle = '#fff';
      for (const u of S.sc.units) { const p = S.pos(u.id, t); circle(g, p.x, p.y, e.r || 2.5); g.stroke(); } g.restore();
    },
    zone(g, e, t) { // 留下的冰面
      if (t < e.a) return; const k = smooth(prog(t, e.a, e.a + 1));
      const x = e.x, y = e.y; g.save(); g.globalAlpha = .92 * k; g.beginPath();
      for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = e.r * k * (.86 + hash(i + e.x) * .2); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); }
      g.closePath(); const f = g.createRadialGradient(x, y, 0, x, y, e.r); f.addColorStop(0, '#e9fbff'); f.addColorStop(1, '#7fd0ea'); g.fillStyle = f; g.fill();
      g.lineWidth = .4; g.strokeStyle = '#ff6b4a'; g.stroke();
      g.strokeStyle = '#3d86a8'; g.lineWidth = .2; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + e.x; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * e.r * .75, y + Math.sin(a) * e.r * .75); g.stroke(); }
      g.restore(); if (k > .9 && e.label) text(g, e.label, x, y, 14, { c: '#0f3347', bg: 'rgba(255,255,255,.86)' });
    },
    spike(g, e, t, S) { // 石筍：地底裂縫追著人走，然後爆開
      const src = S.boss(e.a);
      if (t < e.hit) {
        const k = prog(t, e.a, e.hit), p = S.pos(e.who, t), hx = src.x + (p.x - src.x) * k, hy = src.y + (p.y - src.y) * k;
        g.save(); g.strokeStyle = '#bff0ff'; g.lineWidth = .5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(src.x, src.y);
        const n = 14, dx = hx - src.x, dy = hy - src.y, L = Math.hypot(dx, dy) || 1;
        for (let i = 1; i <= n; i++) { const o = i === n ? 0 : (hash(i + e.a) - .5) * 1.6; g.lineTo(src.x + dx * i / n - dy / L * o, src.y + dy * i / n + dx / L * o); } g.stroke();
        g.fillStyle = '#eafaff'; g.beginPath(); g.moveTo(hx, hy - 1.8); g.lineTo(hx + 1, hy + .8); g.lineTo(hx - 1, hy + .8); g.fill();
        g.strokeStyle = '#ff6b4a'; g.lineWidth = .4; g.setLineDash([1.1, .7]); circle(g, p.x, p.y, 5); g.stroke(); g.fillStyle = 'rgba(255,107,74,.14)'; g.fill(); g.restore();
        text(g, '5 碼', p.x, p.y + 6.6, 13, { c: '#ffd9cf' });
      } else if (t < e.hit + 1.5) {
        const k = prog(t, e.hit, e.hit + 1.5), p = S.pos(e.who, e.hit); g.save(); g.globalAlpha = 1 - k; g.fillStyle = 'rgba(191,240,255,.55)'; circle(g, p.x, p.y, 5); g.fill();
        g.fillStyle = '#eafaff'; g.strokeStyle = '#3d86a8'; g.lineWidth = .15; const h = Math.sin(Math.min(1, k * 4) * Math.PI / 2);
        for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = 3.3, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r * .8; g.beginPath(); g.moveTo(x - .7, y + .5); g.lineTo(x + Math.cos(a) * .8, y - 3.4 * h); g.lineTo(x + .7, y + .5); g.closePath(); g.fill(); g.stroke(); } g.restore();
      }
    },
    snowball(g, e, t, S) {
      const tgt = S.pos(e.who, e.go), src = S.boss(e.go);
      if (t < e.go) { const p = S.pos(e.who, t), b = S.boss(t), k = .5 + .5 * Math.sin(t * 9); g.save(); g.strokeStyle = '#ff6b4a'; g.lineWidth = .35; g.setLineDash([1.4, 1]); g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(p.x, p.y); g.stroke(); g.setLineDash([]); g.lineWidth = .55; circle(g, p.x, p.y, 3.2 + k * .5); g.stroke(); g.restore(); text(g, '被點名', p.x, p.y - 5, 14, { bg: '#c8432a' }); const r = 2.4 * prog(t, e.a, e.go); g.fillStyle = '#fff'; circle(g, b.x, b.y - 6.2, r); g.fill(); g.strokeStyle = '#7ab4d2'; g.lineWidth = .25; g.stroke(); return; }
      if (t < e.land) {
        const k = prog(t, e.go, e.land); g.save(); g.fillStyle = 'rgba(255,107,74,.2)'; g.strokeStyle = '#ff6b4a'; g.lineWidth = .5; circle(g, tgt.x, tgt.y, 5); g.fill(); g.stroke(); g.restore();
        text(g, '落點已固定', tgt.x, tgt.y + 6.8, 13, { bg: '#c8432a' });
        const x = src.x + (tgt.x - src.x) * k, y = src.y - 6.2 + (tgt.y - src.y + 6.2) * k, z = Math.sin(k * Math.PI) * 9;
        g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y + 1, 2, 1, 0, 0, TAU); g.fill();
        const f = g.createRadialGradient(x - .8, y - z - .9, .2, x, y - z, 2.5); f.addColorStop(0, '#fff'); f.addColorStop(1, '#a9d3ea'); g.fillStyle = f; circle(g, x, y - z, 2.4); g.fill(); g.strokeStyle = '#4c89a8'; g.lineWidth = .2; g.stroke();
      } else if (t < e.land + 1.2) {
        const k = prog(t, e.land, e.land + 1.2); g.save(); g.globalAlpha = 1 - k; g.fillStyle = 'rgba(255,255,255,.55)'; circle(g, tgt.x, tgt.y, 5); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = 1 + k * (4 + hash(i) * 4); circle(g, tgt.x + Math.cos(a) * r, tgt.y + Math.sin(a) * r, .7 * (1 - k * .6)); g.fill(); } g.restore();
      }
    },
    squall(g, e, t, S) { // 暴風雪 + 往內拉 + 20 碼圈
      const b = S.boss(t), a = Math.min(prog(t, e.a, e.a + .6), 1 - prog(t, e.b, e.b + .4)), left = clamp(1 - (t - e.a) / (e.b - e.a));
      if (a <= 0) return; g.save(); g.globalAlpha = a; roomPath(g, S.sc.room); g.clip();
      g.fillStyle = 'rgba(210,238,255,.13)'; circle(g, b.x, b.y, 35); g.fill();
      g.fillStyle = 'rgba(255,107,74,.20)'; circle(g, b.x, b.y, 20); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = .22; g.beginPath();
      for (let i = 0; i < 230; i++) { const an = hash(i) * TAU, r = Math.sqrt(hash(i + 300)) * 35, ph = (t * (.9 + hash(i + 60) * .6) + hash(i + 90)) % 1, x = b.x + Math.cos(an) * r + (1 - ph) * 3, y = b.y + Math.sin(an) * r - (1 - ph) * 7; g.moveTo(x, y); g.lineTo(x - .5, y + 1.3); } g.stroke();
      g.strokeStyle = '#d8f3ff'; g.lineWidth = .5; // 往內的箭頭
      for (let i = 0; i < 14; i++) { const an = i / 14 * TAU + .2, ph = (t * .55 + hash(i)) % 1, r = 33 - ph * 25, c = Math.cos(an), s = Math.sin(an), x = b.x + c * r, y = b.y + s * r; g.globalAlpha = a * Math.sin(ph * Math.PI) * .8; g.beginPath(); g.moveTo(x + c * 1.3 - s * 1, y + s * 1.3 + c * 1); g.lineTo(x, y); g.lineTo(x + c * 1.3 + s * 1, y + s * 1.3 - c * 1); g.stroke(); }
      g.globalAlpha = a; g.strokeStyle = '#ff6b4a'; g.lineWidth = .7; circle(g, b.x, b.y, 20); g.stroke(); g.restore();
      const ly = b.y + 20; text(g, '20 碼', b.x, ly, 15, { bg: '#c8432a' });
      if (t <= e.b) { const w = 17, x = clamp(b.x, g.X + w / 2 + 2, g.X + g.W - w / 2 - 2), y = b.y - 7.4 < 4 ? b.y + 8 : b.y - 7.4; g.fillStyle = '#0c1118'; g.fillRect(x - w / 2 - .3, y - 1.3, w + .6, 2.6); g.fillStyle = '#a5641f'; g.fillRect(x - w / 2, y - 1, w * left, 2); text(g, '拉扯剩 ' + Math.ceil(left * 10) + ' 秒', x, y, 13.5); }
    },
    smash(g, e, t, S) {
      if (t < e.a || t > e.a + 1.3) return; const k = prog(t, e.a, e.a + 1.3), b = S.boss(e.a);
      g.save(); roomPath(g, S.sc.room); g.clip(); g.globalAlpha = 1 - k; g.fillStyle = 'rgba(255,107,74,.6)'; circle(g, b.x, b.y, 20 * smooth(Math.min(1, k * 2.4))); g.fill(); g.lineWidth = 1.2; g.strokeStyle = '#fff'; g.stroke(); g.restore();
      text(g, '狂怒潰擊', b.x, b.y + 9, 18, { bg: '#c8432a' });
    },
    goals(g, e, t, S) { // 每個人接下來要去哪
      const a = Math.min(prog(t, e.a, e.a + .4), 1 - prog(t, e.b - .5, e.b)); if (a <= 0) return; g.save(); g.lineWidth = .35; g.setLineDash([1.1, .8]);
      for (const u of S.sc.units) { if (e.who && !e.who.includes(u.id)) continue; const p = S.pos(u.id, t), q = S.pos(u.id, e.b), L = Math.hypot(q.x - p.x, q.y - p.y); if (L < 3) continue; g.globalAlpha = a * .95; g.strokeStyle = '#ffe9b0'; const ux = (q.x - p.x) / L, uy = (q.y - p.y) / L; g.beginPath(); g.moveTo(p.x + ux * 2.4, p.y + uy * 2.4); g.lineTo(q.x - ux * .8, q.y - uy * .8); g.stroke(); g.setLineDash([]); g.fillStyle = '#ffe9b0'; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x - ux * 1.9 - uy, q.y - uy * 1.9 + ux); g.lineTo(q.x - ux * 1.9 + uy, q.y - uy * 1.9 - ux); g.fill(); g.setLineDash([1.1, .8]); } g.restore();
    },
    route(g, e, t) { // 首領沿牆的位置
      const a = Math.min(prog(t, e.a, e.a + .5), 1 - prog(t, e.b - .5, e.b)); if (a <= 0) return; g.save(); g.globalAlpha = a; g.strokeStyle = '#e8bf63'; g.lineWidth = .4; g.setLineDash([1.4, 1]); g.beginPath(); e.pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.stroke(); g.setLineDash([]);
      e.pts.forEach((p, i) => { g.fillStyle = '#0c1118'; circle(g, p[0], p[1], 2.1); g.fill(); g.strokeStyle = '#e8bf63'; g.lineWidth = .35; g.stroke(); text(g, String(i + 1), p[0], p[1], 15, { c: '#ffe9b0' }); }); g.restore();
    },
    badge(g, e, t, S) { if (t < e.a || t > e.b) return; const p = S.pos(e.who, t), v = stepAt(e.v, t); if (t < v[0] || v[1] === '' || v[1] === 0) return; const pop = 1 - prog(t, v[0], v[0] + .3); text(g, e.f.replace('#', v[1]), p.x + (e.dx || 0), p.y + (e.dy || -4.3), 13.5 + pop * 3, { bg: e.hot !== undefined && v[1] >= e.hot ? '#c8432a' : e.bg || '#2f6690' }); },
    tag(g, e, t, S) { const k = Math.min(prog(t, e.a, e.a + .35), 1 - prog(t, e.b - .35, e.b)); if (k <= 0) return; const p = e.who ? S.pos(e.who, t) : e; g.save(); g.globalAlpha = k; if (e.who && Math.hypot(e.dx || 0, e.dy || 0) > 7) { g.strokeStyle = '#ffe9b0'; g.lineWidth = .25; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + e.dx, p.y + e.dy); g.stroke(); } text(g, e.s, p.x + (e.dx || 0), p.y + (e.dy || 0), e.px || 14, { bg: e.bg || 'rgba(12,17,24,.86)', c: e.c || '#ffe9b0' }); g.restore(); },
    ring(g, e, t, S) { const k = Math.min(prog(t, e.a, e.a + .4), 1 - prog(t, e.b - .4, e.b)); if (k <= 0) return; const p = e.who ? S.pos(e.who, t) : e; g.save(); g.globalAlpha = k; if (e.fill) { g.fillStyle = e.fill; circle(g, p.x, p.y, e.r); g.fill(); } g.strokeStyle = e.c || '#ffe9b0'; g.lineWidth = .4; if (e.dash !== 0) g.setLineDash([1.3, .9]); circle(g, p.x, p.y, e.r); g.stroke(); g.restore(); if (e.s) { g.save(); g.globalAlpha = k; text(g, e.s, p.x + (e.dx || 0), p.y + (e.dy === undefined ? e.r : e.dy), 13.5, { bg: e.bg || 'rgba(12,17,24,.86)', c: '#fff' }); g.restore(); } },
    cast(g, e, t, S) { // 讀條
      if (t < e.a || t > e.b + .25) return; const p = S.pos(e.who || S.sc.mobs[0].id, t), k = prog(t, e.a, e.b), w = 15, x = clamp(p.x, g.X + w / 2 + 1, g.X + g.W - w / 2 - 1), y = p.y + (e.dy || 7.4); g.fillStyle = '#0c1118'; g.fillRect(x - w / 2 - .3, y - 1.2, w + .6, 2.4); g.fillStyle = e.c || '#a5641f'; g.fillRect(x - w / 2, y - .9, w * k, 1.8); text(g, e.s, x, y, 13); },
    wave(g, e, t, S) { // 全團傷害的波
      const L = e.len || 1.1; if (t < e.a || t > e.a + L) return; const k = prog(t, e.a, e.a + L), p = S.pos(e.who || S.sc.mobs[0].id, e.a); g.save(); roomPath(g, S.sc.room); g.clip(); g.globalAlpha = 1 - k; g.strokeStyle = e.c; g.lineWidth = 2.6 * (1 - k) + .5; for (const o of [0, 5]) { circle(g, p.x, p.y, Math.max(.1, k * (e.r || 60) - o)); g.stroke(); } g.globalAlpha = (1 - k) * .2; g.fillStyle = e.c; circle(g, p.x, p.y, Math.max(.1, k * (e.r || 60))); g.fill(); g.restore(); },
    shield(g, e, t, S) { const k = Math.min(prog(t, e.a, e.a + .3), 1 - prog(t, e.b - .3, e.b)); if (k <= 0) return; const p = S.pos(e.who, t); g.save(); g.globalAlpha = k; g.strokeStyle = '#ffd36a'; g.lineWidth = .6; circle(g, p.x, p.y, 3 + .2 * Math.sin(t * 8)); g.stroke(); g.fillStyle = 'rgba(255,211,106,.16)'; g.fill(); text(g, e.s || '減傷', p.x + (e.dx || 0), p.y + (e.dy || 4.8), 13.5, { bg: '#9a6a00' }); g.restore(); },
    cone(g, e, t, S) { // 正面扇形
      if (t < e.a || t > e.hit + .5) return; const b = S.mob(0, t), f = facing(S, S.sc.mobs[0], t), hit = t > e.hit, k = hit ? 1 - prog(t, e.hit, e.hit + .5) : prog(t, e.a, e.hit); g.save(); roomPath(g, S.sc.room); g.clip(); g.beginPath(); g.moveTo(b.x, b.y); g.arc(b.x, b.y, e.r, f - e.w, f + e.w); g.closePath(); g.fillStyle = `rgba(255,107,74,${hit ? .75 * k : .16 + .28 * k})`; g.fill(); g.strokeStyle = '#ff6b4a'; g.lineWidth = .45; g.stroke(); g.restore(); },
    bigCrystal(g, e, t) { // 大水晶
      if (t < e.a) return; const k = smooth(prog(t, e.a, e.a + 1.2)); g.save(); g.globalAlpha = k; g.fillStyle = 'rgba(197,139,242,.28)'; g.strokeStyle = '#ff6b4a'; g.lineWidth = .45; circle(g, e.x, e.y, e.r * (.94 + .04 * Math.sin(t * 4))); g.fill(); g.stroke(); g.strokeStyle = '#2a1840'; g.lineWidth = .25;
      for (const [x, w, h, a] of [[-2.2, 1, 3.6, -.45], [2.2, 1, 3.6, .45], [0, 1.4, 5.6, 0]]) { g.save(); g.translate(e.x + x * .7, e.y + 2); g.rotate(a); g.scale(k, k); g.fillStyle = '#a45de0'; g.beginPath(); g.moveTo(-w, 0); g.lineTo(-w, -h * .65); g.lineTo(0, -h); g.lineTo(w, -h * .65); g.lineTo(w, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#e4c2ff'; g.beginPath(); g.moveTo(-w, 0); g.lineTo(-w, -h * .65); g.lineTo(0, -h); g.lineTo(-w * .1, 0); g.fill(); g.restore(); } g.restore(); if (k > .9) text(g, '大水晶', e.x, e.y + 4.6, 13, { bg: '#5b2d86' }); },
    shards(g, e, t, S) { // 房間裡的小水晶：脈衝時發亮、同調時被吸過去
      const pull = e.pull || []; for (let i = 0; i < e.pts.length; i++) { let [x, y] = e.pts[i], al = 1, sc = 1; for (const [a, b, c, d] of pull) { if (t < a) break; const m = S.mob(0, Math.min(t, c)); if (t < b) { const k = smooth(prog(t, a, b)), n = S.mob(0, b); x += (n.x - x) * k; y += (n.y - y) * k; } else if (t < c) al = 0; else if (t < d) { const k = prog(t, c, d), n = S.mob(0, c); x = n.x + (x - n.x) * k; y = n.y + (y - n.y) * k - Math.sin(k * Math.PI) * 6; } } if (!al) continue; let glow = 0; for (const p of e.glow || []) if (t >= p && t < p + 1.2) glow = 1 - (t - p) / 1.2; g.save(); g.globalAlpha = al; if (glow) { g.fillStyle = `rgba(214,160,255,${glow * .55})`; circle(g, x, y, 5.5 - glow * 2); g.fill(); } g.fillStyle = '#b06be8'; g.strokeStyle = '#2a1840'; g.lineWidth = .2; for (const [dx, h] of [[-.9, 1.7], [.9, 1.9], [0, 2.7]]) { g.beginPath(); g.moveTo(x + dx - .6, y + .7); g.lineTo(x + dx, y + .7 - h * sc); g.lineTo(x + dx + .6, y + .7); g.closePath(); g.fill(); g.stroke(); } g.restore(); } },
    crystalRing(g, e) { // 房間中間的水晶圈（擋路）
      g.save(); g.fillStyle = 'rgba(0,0,0,.35)'; circle(g, e.x + .8, e.y + 1.2, e.r); g.fill(); g.fillStyle = '#2d2840'; g.strokeStyle = '#0c0a14'; g.lineWidth = .35; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = e.r * (.93 + hash(i + e.x) * .1); g[i ? 'lineTo' : 'moveTo'](e.x + Math.cos(a) * r, e.y + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#6f6592'; circle(g, e.x, e.y, e.r * .42); g.fill(); g.stroke();
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + e.y, x = e.x + Math.cos(a) * e.r * .7, y = e.y + Math.sin(a) * e.r * .7, h = 1.8 + hash(i + e.y) * 1.6; g.fillStyle = i % 2 ? '#b06be8' : '#d49cff'; g.lineWidth = .18; g.beginPath(); g.moveTo(x - .8, y + .8); g.lineTo(x, y + .8 - h); g.lineTo(x + .8, y + .8); g.closePath(); g.fill(); g.stroke(); } g.restore(); },
    loop(g, e, t) { // 繞圈路線：編號與方向箭頭
      const k = prog(t, e.a, e.a + .6); g.save(); g.globalAlpha = k * .85; g.strokeStyle = '#e8bf63'; g.lineWidth = .45; g.setLineDash([1.6, 1.2]); g.beginPath(); e.path.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.stroke(); g.setLineDash([]); g.fillStyle = '#e8bf63';
      for (let i = 1; i < e.path.length; i++) { const p = e.path[i - 1], q = e.path[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 9) continue; g.save(); g.translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); g.rotate(Math.atan2(q[1] - p[1], q[0] - p[0])); g.beginPath(); g.moveTo(1.7, 0); g.lineTo(-1, -1.2); g.lineTo(-1, 1.2); g.fill(); g.restore(); }
      e.pts.forEach((p, i) => { g.globalAlpha = k; g.fillStyle = '#0c1118'; circle(g, p[0], p[1], 2.1); g.fill(); g.lineWidth = .35; g.stroke(); text(g, String(i + 1), p[0], p[1], 15, { c: '#ffe9b0' }); }); g.restore(); },
    bolt(g, e, t, S) { if (t < e.a || t > e.a + .9) return; const pts = [S.mob(0, t), ...e.to.map(id => S.pos(id, t))]; g.save(); g.globalAlpha = 1 - prog(t, e.a + .4, e.a + .9); for (const [c, w] of [['#4aa8ff', 1.3], ['#f2fbff', .5]]) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for (let j = 1; j < pts.length; j++) { const p = pts[j - 1], q = pts[j], L = Math.hypot(q.x - p.x, q.y - p.y); for (let i = 1; i <= 7; i++) { const o = i === 7 ? 0 : (hash(i + j * 9 + Math.floor(t * 14)) - .5) * 3; g.lineTo(p.x + (q.x - p.x) * i / 7 - (q.y - p.y) / L * o, p.y + (q.y - p.y) * i / 7 + (q.x - p.x) / L * o); } } g.stroke(); } g.restore(); },
    totem(g, e, t) { // 圖騰
      if (t < e.a || t > e.die + .8) return; const T = { fire: ['火', '#f08a55'], wind: ['風', '#a5dfe3'], water: ['水', '#7fb2f2'], earth: ['地', '#cfa878'] }[e.el], up = smooth(prog(t, e.a, e.a + .5)), dead = prog(t, e.die, e.die + .8); g.save(); g.translate(e.x, e.y); g.globalAlpha = 1 - dead; if (dead) g.rotate(dead * 1.2); g.scale(up, up); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(.3, 2.3, 1.7, .7, 0, 0, TAU); g.fill(); g.fillStyle = '#5b4330'; g.strokeStyle = '#0c1118'; g.lineWidth = .28; g.beginPath(); g.roundRect(-1.15, -2.2, 2.3, 4.6, .35); g.fill(); g.stroke(); g.fillStyle = T[1]; g.beginPath(); g.roundRect(-1.75, -3.6, 3.5, 2.5, .5); g.fill(); g.stroke(); g.fillStyle = '#0c1118'; g.fillRect(-.7, -.4, .45, .45); g.fillRect(.25, -.4, .45, .45); g.fillRect(-.6, .8, 1.2, .35); g.restore();
      if (!dead && up > .9) { text(g, T[0], e.x, e.y - 2.35, 14, { c: '#fff' }); const hp = 1 - prog(t, e.hp || e.die - 4, e.die); g.fillStyle = '#0c1118'; g.fillRect(e.x - 2.3, e.y + 3, 4.6, .95); g.fillStyle = '#e8bf63'; g.fillRect(e.x - 2.1, e.y + 3.2, 4.2 * hp, .55); if (e.n) text(g, String(e.n), e.x - 2.6, e.y - 3.6, 14, { bg: '#e8bf63', c: '#0c1118' }); } },
    focus(g, e, t, S) { // 集火線
      const k = Math.min(prog(t, e.a, e.a + .3), 1 - prog(t, e.b - .3, e.b)); if (k <= 0) return; const q = typeof e.at === 'string' ? S.pos(e.at, t) : e.at; g.save(); g.globalAlpha = k * .85; g.strokeStyle = e.c || '#ffe9b0'; g.lineWidth = .3; g.setLineDash([1, 1]); g.lineDashOffset = -t * 9; for (const id of e.who) { const p = S.pos(id, t); g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke(); } g.setLineDash([]); g.lineWidth = .5; circle(g, q.x, q.y, 4 + .3 * Math.sin(t * 9)); g.stroke(); g.restore(); },
    bubble(g, e, t, S) { if (t < e.a || t > e.b + .5) return; const p = S.pos(e.who, t), pop = prog(t, e.b, e.b + .5); g.save(); g.globalAlpha = 1 - pop; const f = g.createRadialGradient(p.x - 1, p.y - 1.2, .3, p.x, p.y, 3.6); f.addColorStop(0, 'rgba(255,255,255,.75)'); f.addColorStop(1, e.web ? 'rgba(235,235,235,.75)' : 'rgba(80,160,240,.6)'); g.fillStyle = f; g.strokeStyle = e.web ? '#fff' : '#bfe2ff'; g.lineWidth = .4; circle(g, p.x, p.y, 3.4 + pop * 2); g.fill(); g.stroke(); if (e.web) { g.lineWidth = .28; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(p.x - 3.1, p.y + i * 1.1); g.quadraticCurveTo(p.x, p.y + i * 1.1 + 1.3, p.x + 3.1, p.y + i * 1.1); g.stroke(); } } g.restore(); if (!pop) text(g, e.s, p.x, p.y + (e.dy || 5), 14, { bg: '#c8432a' }); },
    web(g, e) { g.save(); g.globalAlpha = .72; g.strokeStyle = '#eef2f4'; g.lineWidth = .22; g.fillStyle = 'rgba(238,242,244,.14)'; circle(g, e.x, e.y, e.r); g.fill(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(e.x + Math.cos(a) * e.r, e.y + Math.sin(a) * e.r); g.stroke(); } for (const k of [.35, .65, 1]) { g.beginPath(); for (let i = 0; i <= 8; i++) { const a = i / 8 * TAU; g[i ? 'lineTo' : 'moveTo'](e.x + Math.cos(a) * e.r * k, e.y + Math.sin(a) * e.r * k); } g.stroke(); } g.restore(); text(g, '蛛網 −30% 跑速', e.x, e.y + e.r + 1.2, 12.5, { c: '#e6e9ee' }); },
    fixate(g, e, t, S) { if (t < e.a || t > e.b) return; const p = S.pos(e.who, t), q = S.pos(e.by, t); g.save(); g.strokeStyle = '#ff6b4a'; g.lineWidth = .4; g.setLineDash([1.1, .8]); g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke(); g.setLineDash([]); g.lineWidth = .55; circle(g, p.x, p.y, 3.1 + .25 * Math.sin(t * 9)); g.stroke(); g.restore(); text(g, '被鎖定', p.x, p.y + (q.y > p.y ? -4.9 : 4.9), 14, { bg: '#c8432a' }); },
    lap(g, e, t) { const k = Math.min(prog(t, e.a, e.a + .5), 1 - prog(t, e.b - .5, e.b)); if (k <= 0) return; g.save(); g.globalAlpha = k * .8; g.strokeStyle = '#ffe9b0'; g.lineWidth = .35; g.setLineDash([1.4, 1.1]); circle(g, e.x, e.y, e.r); g.stroke(); g.setLineDash([]); g.fillStyle = '#ffe9b0'; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3; g.save(); g.translate(e.x + Math.cos(a) * e.r, e.y + Math.sin(a) * e.r); g.rotate(a + Math.PI / 2); g.beginPath(); g.moveTo(1.3, 0); g.lineTo(-.8, -.95); g.lineTo(-.8, .95); g.fill(); g.restore(); } g.restore(); },
    poison(g, e, t, S) { for (const id in e.of) { const b = e.of[id]; if (t < e.a || t > b) continue; const p = S.pos(id, t); g.save(); g.fillStyle = '#8fd14f'; g.strokeStyle = '#1d3208'; g.lineWidth = .18; for (let i = 0; i < 3; i++) { const h = (t * .9 + i / 3) % 1; g.globalAlpha = 1 - h; circle(g, p.x + (i - 1) * 1.5, p.y - 1.6 - h * 3, .62); g.fill(); g.stroke(); } g.globalAlpha = 1; g.strokeStyle = '#8fd14f'; g.lineWidth = .45; circle(g, p.x, p.y, 2.75); g.stroke(); g.restore(); } },
    aura(g, e, t, S) { if (t < e.a || t > e.b) return; const p = S.pos(e.who, t), v = stepAt(e.v, t)[1], hot = v >= 10; g.save(); g.strokeStyle = hot ? '#ff6b4a' : '#c08bff'; g.fillStyle = hot ? 'rgba(255,107,74,.13)' : 'rgba(176,124,224,.13)'; g.lineWidth = .4; circle(g, p.x, p.y, 8); g.fill(); g.stroke(); const k = (t * 1.1) % 1; g.globalAlpha = 1 - k; circle(g, p.x, p.y, k * 8); g.stroke(); g.restore(); },
    pool(g, e, t) { if (t < e.a || t > e.b + .6) return; const k = smooth(prog(t, e.a, e.a + .6)) * (1 - prog(t, e.b, e.b + .6)); g.save(); g.globalAlpha = .95; g.fillStyle = '#3f9e4a'; g.strokeStyle = '#b6f08a'; g.lineWidth = .35; g.beginPath(); g.ellipse(e.x, e.y, 3.3 * k, 2.5 * k, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(200,255,170,.6)'; g.beginPath(); g.ellipse(e.x - .9 * k, e.y - .7 * k, 1.1 * k, .5 * k, 0, 0, TAU); g.fill(); g.restore(); if (k > .9 && e.s) text(g, e.s, e.x, e.y + 4, 13, { bg: '#256b30' }); },
    bars(g, e, t) { if (t < e.a || t > e.b) return; e.rows.forEach((r, i) => { const y = e.y + i * 3.6, v = r.v[0] + (r.v[1] - r.v[0]) * prog(t, r.v[2], r.v[3]); g.fillStyle = '#0c1118'; g.fillRect(e.x, y - 1.4, e.w, 2.8); g.fillStyle = r.c; g.fillRect(e.x + .3, y - 1.1, (e.w - .6) * v, 2.2); text(g, r.s + (r.fmt ? r.fmt(v) : ' ' + Math.round(v * 100) + '%'), e.x + e.w / 2, y, 13); }); },
    slam(g, e, t, S) { for (const [h, id] of e.hits) { const k = prog(t, h, h + .45); if (k <= 0 || k >= 1) continue; const p = S.pos(id, t); g.save(); g.globalAlpha = 1 - k; g.strokeStyle = '#eafaff'; g.lineWidth = .7; circle(g, p.x, p.y, 2 + k * 2.4); g.stroke(); g.restore(); } },
    taunt(g, e, t, S) { if (t < e.a || t > e.a + 1.6) return; const p = S.pos(e.who, t), b = S.boss(t); g.save(); g.strokeStyle = '#ffd36a'; g.lineWidth = .6; g.globalAlpha = 1 - prog(t, e.a + .8, e.a + 1.6); for (const o of e.at ? e.at.map(id => S.pos(id, t)) : [b]) { g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(o.x, o.y); g.stroke(); } g.restore(); text(g, '嘲諷', p.x, p.y + 4.4, 15, { bg: '#9a6a00' }); },
    note(g, e, t) { if (t < e.a || t > e.b) return; g.save(); g.globalAlpha = Math.min(prog(t, e.a, e.a + .3), 1 - prog(t, e.b - .3, e.b)); text(g, e.s, e.x, e.y, 14, { bg: 'rgba(12,17,24,.82)', c: '#ffe9b0' }); g.restore(); }
  };
  const UNDER = ['crystalRing', 'web', 'loop', 'zone', 'bigCrystal', 'pool', 'shards', 'cone', 'aura', 'wave', 'halfRings', 'ring', 'squall', 'spike', 'lap', 'goals', 'route', 'totem', 'focus'];

  function facing(S, m, t) {
    if (!m.face) return Math.PI / 2; const e = stepAt(m.face, t), i = m.face.indexOf(e), prev = i ? m.face[i - 1] : e, b = at(m.track, t);
    const an = id => { const p = typeof id === 'string' ? S.pos(id, t) : { x: id[0], y: id[1] }; return Math.atan2(p.y - b.y, p.x - b.x); }; let a = an(prev[1]), d = an(e[1]) - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return a + d * smooth(prog(t, e[0], e[0] + .5));
  }
  const view = sc => sc.view || [0, 0, ...sc.size];
  // g.K：每碼幾像素（給文字用）；g.X、g.W：畫面左緣和寬度
  function render(g, sc, t, role, bg) {
    const mob = Object.fromEntries(sc.mobs.map(m => [m.id, m])), S = { sc, pos: (id, k) => typeof id === 'object' ? id : at(mob[id] ? mob[id].track : sc.tracks[id], k), mob: (i, k) => at(sc.mobs[i].track, k), boss: k => at(sc.mobs[0].track, k) };
    const V = view(sc); g.drawImage(bg, V[0], V[1], V[2], V[3]);
    for (const n of UNDER) for (const e of sc.fx) if (e.k === n && !(t < e.a)) FX[n](g, e, t, S);
    for (const u of sc.units) { // 走過的殘影
      const dim = role && u.role !== role; g.fillStyle = ROLE[u.role].c;
      for (let i = 1; i <= 5; i++) { const p = S.pos(u.id, t), q = S.pos(u.id, Math.max(0, t - i * .16)); if (Math.hypot(p.x - q.x, p.y - q.y) < .25) continue; g.globalAlpha = (dim ? .1 : .34) * (1 - i / 6); circle(g, q.x, q.y, 1.7 - i * .16); g.fill(); } g.globalAlpha = 1;
    }
    const beat = sc.fx.some(e => e.k === 'squall' && t > e.a && t < e.b) ? .5 + .5 * Math.sin(t * 14) : 0;
    for (const m of sc.mobs) { if (t < (m.a || 0) || t > (m.b || 1e9) + .6) continue; const p = at(m.track, t), out = m.b ? prog(t, m.b, m.b + .6) : 0, k = (m.a ? smooth(prog(t, m.a, m.a + .4)) : 1) * (1 - out * .5); g.save(); g.globalAlpha = 1 - out; g.translate(p.x, p.y); g.scale(k, k); ART[m.art](g, m, facing(S, m, t), beat, t); g.restore(); }
    for (const u of sc.units) token(g, u, S.pos(u.id, t), hpAt(sc, u.id, t), role && u.role !== role);
    for (const e of sc.fx) if (!UNDER.includes(e.k) && !(t < e.a)) FX[e.k](g, e, t, S);
    const c = sc.chapters[chapterAt(sc, t)]; text(g, c.name + (c.en ? '　' + c.en : ''), g.X + 1.2, V[1] + V[3] - 2.4, 17, { al: 'left', c: '#ffe08a' });
  }

  /* ---------- 播放器 ---------- */
  function mount(el, sc, opt = {}) {
    const uid = 'ra-' + sc.id, still = root.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
    el.classList.add('ra'); el.style.setProperty('--ra-ar', view(sc).slice(2).join('/'));
    el.innerHTML = `<div class="ra-main">${sc.variants ? `<div class="ra-var" role="group" aria-label="方向">${sc.variants.map(([n], i) => `<button type="button" aria-pressed="${!i}">${n}</button>`).join('')}</div>` : ''}<div class="ra-stage"><canvas role="img" aria-label="${sc.name}走位動畫"></canvas><button type="button" class="ra-big" aria-label="播放${sc.name}動畫"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg></button></div>
<div class="ra-bar"><button type="button" class="ra-play" id="${uid}-play"></button><input type="range" id="${uid}-seek" min="0" max="${sc.length}" step="0.05" value="0" aria-label="動畫時間"><button type="button" class="ra-speed" id="${uid}-speed" aria-label="播放速度">1×</button></div>
<div class="ra-cap"><h3></h3><dl><div><dt>技能</dt><dd></dd></div><div><dt>站位</dt><dd></dd></div><div class="ra-duty"><dt></dt><dd></dd></div></dl></div>
<div class="ra-role" role="group" aria-label="只看我的職責">${['', 'tank', 'heal', 'melee', 'ranged'].map(r => `<button type="button" data-r="${r}" ${r ? `style="--c:${ROLE[r].c}"` : ''} aria-pressed="${!r}">${r ? ROLE[r].n : '全部'}</button>`).join('')}</div></div>
<ol class="ra-list" aria-label="${sc.name}的站位和技能">${sc.chapters.map((c, i) => `<li><button type="button" data-i="${i}"><b>${c.name}${c.en ? ` <i>${c.en}</i>` : ''}</b><span>${c.short}</span></button></li>`).join('')}</ol>`;
    const q = s => el.querySelector(s), cv = q('canvas'), g = cv.getContext('2d'), [VX, VY, W, H] = view(sc);
    const play = q('.ra-play'), big = q('.ra-big'), seek = q('input'), spd = q('.ra-speed'), chaps = [...el.querySelectorAll('.ra-list button')], roles = [...el.querySelectorAll('.ra-role button')];
    let t = 0, on = false, last = 0, speed = 1, role = '', cur = -1, bg, raf = 0, started = false;
    function size() { const w = cv.clientWidth; if (!w) return; const d = Math.min(root.devicePixelRatio || 1, 2); cv.width = Math.round(w * d); cv.height = Math.round(w * H / W * d);
      bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height; const b = bg.getContext('2d'); b.scale(cv.width / W, cv.width / W); b.translate(-VX, -VY); drawRoom(b, sc); draw(); }
    function draw() { if (!bg) return; const w = cv.clientWidth, k = cv.width / W; g.setTransform(k, 0, 0, k, -VX * k, -VY * k); g.X = VX; g.K = w / W * clamp(720 / w, 1, 1.18); g.W = W; render(g, sc, t, role, bg);
      seek.value = t; seek.style.setProperty('--p', t / sc.length * 100 + '%'); const c = chapterAt(sc, t); if (c !== cur) { cur = c; info(); } }
    function info() { const c = sc.chapters[cur], dd = el.querySelectorAll('.ra-cap dd'), du = q('.ra-duty'); q('.ra-cap h3').textContent = c.title; dd[0].textContent = c.skill; dd[1].textContent = c.pos; du.hidden = !role; if (role) { du.style.setProperty('--c', ROLE[role].c); du.firstChild.textContent = ROLE[role].n; dd[2].textContent = c.duty[role]; } chaps.forEach((b, i) => b.setAttribute('aria-current', i === cur)); }
    function tick(n) { if (!on) return; const dt = clamp((n - last) / 1000, 0, .1); last = n; t += dt * speed; if (t >= sc.length) { t = sc.length; set(false); } draw(); if (on) raf = requestAnimationFrame(tick); }
    function set(v) { if (v && t >= sc.length) t = 0; if (v) started = true; on = v; play.textContent = v ? '暫停' : t >= sc.length ? '重播' : '播放'; big.hidden = started; cancelAnimationFrame(raf); if (v) { last = performance.now(); raf = requestAnimationFrame(tick); } }
    play.onclick = () => set(!on); big.onclick = () => set(true); cv.onclick = () => set(!on);
    seek.oninput = () => { started = true; big.hidden = true; t = +seek.value; if (!on) set(false); draw(); };
    spd.onclick = () => { const a = [1, 1.5, 2, .5]; speed = a[(a.indexOf(speed) + 1) % 4]; spd.textContent = speed + '×'; };
    chaps.forEach((b, i) => b.onclick = () => { t = sc.chapters[i].t + .01; draw(); set(true); show(); });
    function show() { const r = cv.getBoundingClientRect(), top = 60; if (r.top < top || r.top + r.height * .7 > root.innerHeight) root.scrollBy({ top: r.top - top, behavior: still ? 'auto' : 'smooth' }); } // 手機上點技能時把動畫捲回畫面
    roles.forEach(b => b.onclick = () => { role = b.dataset.r; roles.forEach(x => x.setAttribute('aria-pressed', x === b)); info(); draw(); });
    const vars = [...el.querySelectorAll('.ra-var button')], all = sc.variants; vars.forEach((b, i) => b.onclick = () => { sc = all[i][1]; vars.forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
    set(false); const ro = new ResizeObserver(size); ro.observe(cv);
    if (root.IntersectionObserver) { const io = new IntersectionObserver(es => { if (!es[0].isIntersecting && on) set(false); }); io.observe(cv); }
    if (opt.autoplay && !still) set(true);
    const nav = document.querySelector('nav [aria-current]'); if (nav) { const b = nav.parentNode; b.scrollLeft = nav.offsetLeft - b.offsetLeft - (b.clientWidth - nav.offsetWidth) / 2; } // 窄畫面：目前的王捲進導覽列
    const api = { pause() { set(false); }, seek(v) { set(false); started = true; big.hidden = true; t = v; draw(); }, get t() { return t; } }; el.raidAnim = api; return api;
  }
  function still(cv, sc, t) { // 靜態縮圖
    const [X, Y, W, H] = view(sc), w = cv.clientWidth || 320, d = Math.min(root.devicePixelRatio || 1, 2); cv.width = Math.round(w * d); cv.height = Math.round(w * H / W * d);
    const g = cv.getContext('2d'), bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height; const b = bg.getContext('2d'), k = cv.width / W; b.scale(k, k); b.translate(-X, -Y); drawRoom(b, sc); g.setTransform(k, 0, 0, k, -X * k, -Y * k); g.K = w / W * .8; g.X = X; g.W = W; render(g, sc, t, '', bg);
  }
  root.RaidAnim = { mount, still, render, drawRoom, view, at, hpAt, chapterAt, kit, polar, arc, ROLE };
})(typeof window === 'undefined' ? globalThis : window);
