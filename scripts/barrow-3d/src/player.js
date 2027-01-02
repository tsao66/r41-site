// 播放器：場景、字幕、旁白對時。旁白比畫面慢時，畫面停在句尾等它念完；沒有聲音時照字幕長度走。
import { ROLE } from './kit.js';
import { Sfx } from './sfx.js';

const $ = (r, s) => r.querySelector(s), RATES = [1, 1.25, .75];
/** boss = { title, short, LINES, DUR, PHASES, EVENTS, createScene } */
export function mount(root, boss, opt = {}) {
  const { LINES, DUR, PHASES, EVENTS, createScene } = boss;
  const audio = opt.audio || null; // { up: 'voice/up.mp3', ... } 有真人錄音時填這裡，就不用裝置語音
  root.classList.add('o3'); root.innerHTML = `
  <div class="o3-stage"><canvas aria-label="${boss.title} 3D 動畫攻略"></canvas><div class="o3-tags" aria-hidden="true"></div>
    <div class="o3-hp"><b>${boss.title}</b><span><i></i></span><em></em></div>
    <p class="o3-sub" aria-live="off"></p>
    <div class="o3-start"><button type="button" class="o3-go">播放（有聲）</button><button type="button" class="o3-mute">靜音播放，看字幕</button></div></div>
  <div class="o3-bar"><button type="button" class="o3-play" aria-label="播放">播放</button><input type="range" min="0" max="1000" value="0" aria-label="播放進度"><button type="button" class="o3-snd" aria-pressed="false">聲音：關</button><button type="button" class="o3-rate" aria-label="播放速度">1×</button><button type="button" class="o3-full">全螢幕</button></div>
  <div class="o3-ph">${PHASES.map((x, k) => `<button type="button" data-k="${k}"><b>${x.n}</b> ${x.d}</button>`).join("")}</div>
  <ol class="o3-chap">${LINES.map((l, i) => `<li><button type="button" data-i="${i}">${l.title}</button></li>`).join('')}</ol>
  <div class="o3-opt"><ul>${Object.values(ROLE).map(r => `<li style="--c:${r.c}">${r.n}</li>`).join('')}</ul><label hidden>旁白聲音 <select></select></label><p class="o3-note" role="status"></p></div>`;
  const stage = $(root, '.o3-stage'), cv = $(root, 'canvas'), sub = $(root, '.o3-sub'), tags = $(root, '.o3-tags'), bar = $(root, 'input'), bPlay = $(root, '.o3-play'), bSnd = $(root, '.o3-snd'), bRate = $(root, '.o3-rate'), start = $(root, '.o3-start'), sel = $(root, 'select'), note = $(root, '.o3-note'), chap = [...root.querySelectorAll('.o3-chap button')], phs = [...root.querySelectorAll('.o3-ph button')], phOf = i => PHASES.reduce((a, x, k) => i >= x.i ? k : a, 0);
  const small = Math.min(screen.width, screen.height) < 700;
  let sc; try { sc = createScene(cv, { quality: small ? .5 : 1 }); } catch (e) { stage.innerHTML = '<p class="o3-fail">這台裝置開不了 3D 畫面，請看下面的文字攻略。</p>'; root.querySelectorAll('.o3-bar,.o3-ph,.o3-chap,.o3-opt').forEach(x => { x.hidden = true; }); console.error(e); return null; }
  const sfx = new Sfx(EVENTS); let t = 0, wall = 0, last = 0, playing = false, sound = false, rate = 0, cur = -1, said = -1, speaking = false, voice = null, el = null, token = 0, visible = true;

  /* ---- 旁白 ---- */
  const syn = window.speechSynthesis, zh = () => (syn ? syn.getVoices() : []).filter(v => /^(zh|cmn)/i.test(v.lang.replace('_', '-')) && !/(HK|yue|MO)/i.test(v.lang));
  const score = v => (/TW|Hant/i.test(v.lang) ? 10 : 0) + (/natural|online|premium|enhanced|增強|高音質/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 1 : 0);
  function voices() {
    if (audio) return; const l = zh().sort((a, b) => score(b) - score(a)), keep = voice && voice.voiceURI; sel.innerHTML = ''; l.forEach((v, i) => { const o = document.createElement('option'); o.value = i; o.textContent = v.name.replace(/^Microsoft /, '') + (/TW|Hant/i.test(v.lang) ? '（台灣）' : '（普通話）'); sel.append(o); });
    voice = l.find(v => v.voiceURI === keep) || l[0] || null; sel.selectedIndex = Math.max(0, l.indexOf(voice)); sel.onchange = () => { voice = l[sel.value]; said = -1; hush(); }; sel.parentNode.hidden = !l.length;
    say('');
  }
  const say = m => { note.textContent = m || (sound && !audio && !voice ? '這台裝置沒有中文語音，先看字幕。' : ''); };
  if (syn && !audio) { voices(); syn.addEventListener?.('voiceschanged', voices); }
  function hush() { token++; speaking = false; if (syn) syn.cancel(); if (el) { el.pause(); el = null; } }
  function speak(i) {
    hush(); said = i; if (!sound) return; const l = LINES[i], k = token, done = () => { if (k === token) speaking = false; };
    if (audio) { el = new Audio(audio[l.id]); el.playbackRate = RATES[rate]; el.onended = el.onerror = done; speaking = true; el.play().catch(done); return; }
    if (!voice) { say(''); return; }
    const u = new SpeechSynthesisUtterance(l.say); u.voice = voice; u.lang = voice.lang; u.rate = RATES[rate]; u.onend = done; u.onerror = done; speaking = true; mount._u = u; // 留著參考，免得 Chrome 提早回收而收不到 onend
    let begun = false; u.onstart = () => { begun = true; }; setTimeout(() => { if (!begun) done(); }, 2500); setTimeout(done, (l.b - l.a) * 2200 / RATES[rate] + 3000); syn.speak(u);
  }

  /* ---- 控制 ---- */
  const lineAt = x => { let i = 0; LINES.forEach((l, k) => { if (x >= l.a - .001) i = k; }); return i; };
  function setPlay(p) { if (p && t >= DUR - .05) { t = 0; said = -1; } playing = p; start.hidden = p || t > .1; bPlay.textContent = p ? '暫停' : '播放'; bPlay.setAttribute('aria-label', bPlay.textContent); if (p) { said = -1; if (sound) sfx.on(); } else { hush(); sfx.off(); } }
  function setSound(s) { sound = s; bSnd.textContent = '聲音：' + (s ? '開' : '關'); bSnd.setAttribute('aria-pressed', s); if (s) { sfx.init(); if (playing) sfx.on(); voices(); } else { hush(); sfx.off(); } said = -1; say(''); }
  function seek(x) { t = Math.min(DUR, Math.max(0, x)); hush(); said = -1; sc.orbit.yaw = sc.orbit.pitch = 0; sfx.seek(t); start.hidden = true; }
  $(root, '.o3-go').onclick = () => { setSound(true); setPlay(true); }; $(root, '.o3-mute').onclick = () => { setSound(false); setPlay(true); };
  bPlay.onclick = () => setPlay(!playing); bSnd.onclick = () => setSound(!sound); bRate.onclick = () => { rate = (rate + 1) % RATES.length; bRate.textContent = RATES[rate] + '×'; said = -1; hush(); };
  bar.oninput = () => seek(bar.value / 1000 * DUR); chap.forEach((b, i) => b.onclick = () => { seek(LINES[i].a + .01); if (!playing) setPlay(true); });
  phs.forEach((b, k) => b.onclick = () => { seek(LINES[PHASES[k].i].a + .01); if (!playing) setPlay(true); });
  const full = $(root, '.o3-full'); if (!stage.requestFullscreen) full.hidden = true; full.onclick = () => { document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen().catch(() => { full.hidden = true; }); };
  let drag = null; cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, m: 0 }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.m += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; if (drag.m > 6) { sc.orbit.yaw -= dx * .006; if (e.pointerType === 'mouse') sc.orbit.pitch -= dy * .004; } });
  cv.addEventListener('pointerup', () => { if (drag && drag.m <= 6) setPlay(!playing); drag = null; }); cv.addEventListener('pointercancel', () => { drag = null; });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) setPlay(false); });
  new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting; }).observe(stage);

  /* ---- 畫面 ---- */
  const pool = [], hpI = $(root, '.o3-hp i'), hpE = $(root, '.o3-hp em');
  function draw() {
    const out = sc.frame(t, wall); while (pool.length < out.length) { const d = document.createElement('span'); tags.append(d); pool.push(d); }
    pool.forEach((d, i) => { const o = out[i]; d.hidden = !o || !o.show; if (!d.hidden) { if (d.textContent !== o.l.text) d.textContent = o.l.text; d.className = o.l.kind; d.style.transform = `translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px) translate(-50%,-50%)`; } });
    const i = lineAt(t); if (i !== cur) { cur = i; sub.textContent = LINES[i].sub; chap.forEach((b, k) => b.setAttribute('aria-current', k === i)); const k = phOf(i); phs.forEach((b, j) => b.setAttribute('aria-current', j === k)); chap.forEach((b, j) => { b.parentNode.hidden = phOf(j) !== k; }); const li = chap[i].parentNode, ol = li.parentNode; if (ol.scrollWidth > ol.clientWidth) ol.scrollTo({ left: li.offsetLeft - ol.clientWidth / 2 + li.offsetWidth / 2, behavior: 'smooth' }); }
    const h = sc.hp(t); hpI.style.width = h + '%'; hpE.textContent = h + '%'; if (document.activeElement !== bar || playing) bar.value = t / DUR * 1000; bar.style.setProperty('--p', t / DUR * 100 + '%'); bar.setAttribute('aria-valuetext', LINES[i].title);
  }
  function step(dt) {
    wall += dt; if (!playing) return; const i = lineAt(t); if (sound && said !== i && t >= LINES[i].a) speak(i);
    let n = t + dt * RATES[rate]; if (speaking && i < LINES.length && n > LINES[i].b - .05) n = Math.max(t, LINES[i].b - .05); // 等旁白
    t = n; if (sound) sfx.tick(t); if (t >= DUR) { t = DUR; setPlay(false); }
  }
  const fit = () => { const r = stage.getBoundingClientRect(); if (r.width) { sc.resize(r.width, r.height, Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75)); draw(); } };
  new ResizeObserver(fit).observe(stage); fit();
  const loop = now => { requestAnimationFrame(loop); const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; if (!visible) { if (playing) step(dt); return; } step(dt); draw(); };
  if (!opt.manual) requestAnimationFrame(loop);
  return { seek, step, draw, setPlay, setSound, sc, get t() { return t; }, set t(x) { t = x; }, set wall(x) { wall = x; }, get speaking() { return speaking; }, get voice() { return voice && voice.name; } };
}
