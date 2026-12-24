// 一個王一頁：把深穴頁的原文拆成入口頁＋五個首領頁，再組一份單檔預覽。
//   node pages.mjs [來源 html] [--plain]
// 不帶參數：用 source/ 的凍結版＋merge.mjs。來源頁自己已經併好補充時：node pages.mjs <那個檔> --plain
// 文字都來自來源檔，不在這裡改；extra/<id>.html 若存在，會接在該王的文字攻略後面（補充文字放這裡）。
import fs from 'node:fs'; import path from 'node:path'; import { MERGE, SOURCES } from './merge.mjs';
const dir = path.dirname(new URL(import.meta.url).pathname), eng = path.join(dir, '../../public/raidanim'), r = f => fs.readFileSync(path.join(eng, f), 'utf8');
const args = process.argv.slice(2), PLAIN = args.includes('--plain'), SRC = args.find(a => a !== '--plain') || path.join(dir, 'source/barrow-deeps_2026-12-24_0750Z.html');
const src = fs.readFileSync(SRC, 'utf8');
const BOSS = [['chillhowl', '寒嘯', 47], ['amethrax', '紫晶雷克斯', 60], ['tangleclaw', '纏爪長者', 69], ['khalith', '卡利斯與阿瑞克斯', 16], ['well', '悲傷之井', 24]], ID = BOSS.map(b => b[0]);
// 技能名稱對齊遊戲用戶端（ForeverChanges 繁中頁）；只換名稱。要還原就清空這個清單。
const NAMES = [['寒冽狂風', '嚴寒疾風'], ['水晶破碎者', '水晶破壞者'], ['恐怖穿刺', '驚懼穿刺'], ['盯人：', '鎖定：'], ['一灘綠水；如果兩灘重疊', '一個魔能水灘；如果兩個重疊'], ['三灘綠水', '三個魔能水灘'], ['綠水', '魔能水灘'], ['小土怪', '拉姆布勒']];
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i + a.length); if (i < 0 || j < 0) throw Error('找不到 ' + a); return src.slice(i, j); };
const css = src.match(/<style>([\s\S]*?)<\/style>/)[1], order = [...src.matchAll(/<section class="[^"]*" id="(\w+)"/g)].map(m => m[1]);
const section = id => { const n = order[order.indexOf(id) + 1]; return cut(src.match(new RegExp(`<section class="[^"]*" id="${id}"`))[0], n ? src.match(new RegExp(`<section class="[^"]*" id="${n}"`))[0] : '<footer>'); };
const top = cut('<header class="top">', '<nav'), nav = cut('<nav', '<main>'), foot = cut('<footer>', '</main>'), footP = foot.match(/<p>[\s\S]*?<\/p>/g), dialog = '<dialog aria-label="放大圖片"><img alt=""></dialog>';
const pick = k => footP.filter(p => k.some(x => p.includes(x))).join('');
const EXTRA = `
.ra-wrap{padding:28px 0 8px}.ra-wrap>h2,.guide>h2{font-size:26px;margin-bottom:14px}.guide{border-top:1px solid var(--line);margin-top:36px;padding-top:32px}.guide .steps{margin-top:0}
.bhead{padding:40px 0 0}.bhead h1{font-size:clamp(32px,6vw,52px)}.bhead h1+p{margin-top:10px;color:var(--ink)}
nav a[aria-current]{color:var(--gold);font-weight:700;box-shadow:inset 0 -3px var(--gold)}
.pn{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:40px}.pn a{border:1px solid var(--line);border-radius:8px;padding:14px 18px;text-decoration:none;color:var(--ink);font-weight:700}.pn a:last-child:not(:first-child),.pn .r{text-align:right}.pn small{display:block;font-weight:400;color:var(--dim);font-size:15px}.pn a:hover{border-color:var(--gold)}
.five{padding:44px 0 12px;border-top:1px solid var(--line)}.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:20px;margin-top:20px}.cards a{display:block;color:var(--ink);text-decoration:none;background:var(--panel);border-radius:8px;overflow:hidden}.cards canvas{display:block;width:100%;aspect-ratio:92/70;object-fit:cover;background:#0d141d}.cards b{display:block;font-size:20px;color:var(--gold);padding:12px 16px 0}.cards span{display:block;padding:2px 16px 16px;font-size:16px;line-height:1.6}.cards a:hover b{text-decoration:underline}`;
const boss = (id, link) => { const i = ID.indexOf(id), name = BOSS[i][1]; let s = section(id);
  for (const [a, b] of PLAIN ? [] : MERGE[id] || []) { const n = typeof a === 'string' ? s.split(a).length - 1 : (s.match(new RegExp(a, 'g')) || []).length; if (n !== 1) throw Error(`${id}：找到 ${n} 次：${a}`); s = s.replace(a, () => b); }
  for (const [a, b] of NAMES) s = s.split(a).join(b);
  const head = s.match(/<header>([\s\S]*?)<\/header>/)[1].replace(/<h2>([\s\S]*?)<\/h2>/, '<h1>$1</h1>'), body = s.slice(s.indexOf('</header>') + 9).replace(/<\/section>\s*$/, '');
  const ex = path.join(dir, 'extra', id + '.html'), extra = fs.existsSync(ex) ? fs.readFileSync(ex, 'utf8') : '', P = BOSS[i - 1], N = BOSS[i + 1];
  return `<nav aria-label="首領"><div><a href="${link('entry')}">← 地深獸穴</a>${BOSS.map(([k, n]) => `<a href="${link(k)}"${k === id ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</div></nav>
<main><header class="bhead">${head}</header><section class="ra-wrap"><h2>走位動畫</h2><div class="anim" data-boss="${id}"></div></section>
<section class="guide"><h2>文字攻略</h2>${body}${extra}</section>
<div class="pn">${P ? `<a href="${link(P[0])}"><small>上一隻</small>${P[1]}</a>` : `<a href="${link('entry')}"><small>回到</small>地深獸穴</a>`}${N ? `<a class="r" href="${link(N[0])}"><small>下一隻</small>${N[1]}</a>` : `<a class="r" href="${link('entry')}#prison"><small>接著</small>開門與門後三王</a>`}</div>
<footer><p>動畫是本站重畫的示意圖，技能名稱和效果參考 <a href="https://foreverchanges.pro/zh-tw/raids/barrow-deeps">ForeverChanges 地深獸穴頁</a>，站位照本頁攻略。碼數照比例，房間形狀和物件落點是示意；各招的先後與間隔有加快。${id === 'amethrax' ? '循環順序另外對照下列各站。' : ''}</p>${SOURCES}${pick(['傷害數字依', 'Skook', 'JX先玩再说', '兩支影片'])}</footer></main>`; };
const entry = link => { let n = nav; for (const id of ID) n = n.replace(`href="#${id}"`, `href="${link(id)}"`); if (link('entry')[0] === '#') n = n.replace('href="guides.html"', 'href="https://r41.site/guides"');
  const lead = id => { const s = section(id); return s.match(/<p class="lead">([\s\S]*?)<\/p>/)[1]; };
  return `${top}${n.trim()}\n<main>${section('start')}<section class="five" id="five"><h2>前五王</h2><p class="lead">一個王一頁，每頁有走位動畫和文字攻略。</p><div class="cards">${BOSS.map(([k, nm]) => `<a href="${link(k)}"><canvas data-still="${k}" aria-hidden="true"></canvas><b>${nm}</b><span>${lead(k)}</span></a>`).join('')}</div></section>\n${order.filter(k => k !== 'start' && !ID.includes(k)).map(section).join('')}${foot}</main>`; };
const shot = `document.querySelectorAll('.shot').forEach(s=>s.onclick=()=>{const i=s.firstElementChild,d=document.querySelector('dialog'),b=d.firstElementChild;b.src=i.src;b.alt=i.alt;d.showModal()});document.querySelector('dialog').onclick=e=>e.currentTarget.close();`;
const stills = `const T=${JSON.stringify(Object.fromEntries(BOSS.map(b => [b[0], b[2]])))};document.querySelectorAll('[data-still]').forEach(c=>RaidAnim.still(c,SCENES[c.dataset.still],T[c.dataset.still]));`;
const page = (title, body, scripts, js) => `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>${css}${EXTRA}</style><link rel="stylesheet" href="/raidanim/raidanim.css"></head><body>${body}${dialog}${scripts.map(s => `<script src="/raidanim/${s}"></script>`).join('')}<script>${shot}${js}</script></body></html>`;
// 1) 網站用的檔案
const out = path.join(dir, 'site'), live = k => (k === 'entry' ? '/barrow-deeps' : '/barrow-deeps/' + k); fs.mkdirSync(path.join(out, 'barrow-deeps'), { recursive: true }); fs.mkdirSync(path.join(out, 'raidanim/scenes'), { recursive: true });
fs.writeFileSync(path.join(out, 'barrow-deeps.html'), page('地深獸穴八王攻略', entry(live).replace('href="guides.html"', 'href="/guides"'), ['raidanim.js', ...ID.map(k => `scenes/${k}.js`)], stills));
for (const [k, n] of BOSS) fs.writeFileSync(path.join(out, 'barrow-deeps', k + '.html'), page(`${n}攻略｜地深獸穴`, boss(k, live), ['raidanim.js', `scenes/${k}.js`], `const el=document.querySelector('.anim');RaidAnim.mount(el,SCENES[el.dataset.boss]);`));
for (const f of ['raidanim.js', 'raidanim.css', ...ID.map(k => `scenes/${k}.js`)]) fs.copyFileSync(path.join(eng, f), path.join(out, 'raidanim', f));
// 2) 單檔預覽：用 #名稱 切換頁面
const hash = k => '#' + (k === 'entry' ? 'barrow-deeps' : k);
fs.writeFileSync(path.join(dir, 'preview.html'), `<!DOCTYPE html>
<html lang="zh-Hant"><head><meta charset="utf-8"><title>深穴前五王走位動畫</title>
<meta name="claude:search" content="地深獸穴攻略的預覽：入口頁連到前五隻首領，一個王一頁，每頁有俯視走位動畫、技能、站位、職責和掉落。動畫可以播放、拖曳、調速度，點技能直接跳段，也能只看自己的職責。深色底、洞穴俯視圖。">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}${EXTRA}
${r('raidanim.css')}</style></head><body>
<div class="view" id="v-entry">${entry(hash).replace(/<iframe[\s\S]*?<\/iframe>/g, '<p style="padding:24px;border:1px solid var(--line);border-radius:8px">影片在預覽裡放不出來，網站上會正常顯示。</p>')}</div>
${BOSS.map(([k]) => `<div class="view" id="v-${k}" hidden>${boss(k, hash).replace(`${hash('entry')}#prison`, '#prison')}</div>`).join('\n')}
${dialog}<script>
${r('raidanim.js')}
${ID.map(k => r(`scenes/${k}.js`)).join('\n')}
{ ${shot}${stills}
  const made = {}, IDS = ${JSON.stringify(ID)};
  const show = () => { const h = location.hash.slice(1), k = IDS.includes(h) ? h : 'entry'; document.querySelectorAll('.view').forEach(v => { v.hidden = v.id !== 'v-' + k; }); for (const i in made) if (i !== k) made[i].pause();
    if (k !== 'entry' && !made[k]) made[k] = RaidAnim.mount(document.querySelector('#v-' + k + ' .anim'), SCENES[k]); const t = k === 'entry' && h && document.getElementById(h); if (t) t.scrollIntoView(); else scrollTo({ top: 0, behavior: 'instant' }); };
  addEventListener('hashchange', show); document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); const h = a.getAttribute('href'); if (location.hash === h) show(); else location.hash = h; }); show(); }
</script></body></html>
`);
const left = NAMES.map(n => n[0]).filter(n => fs.readFileSync(path.join(dir, 'preview.html'), 'utf8').includes(n)); console.log('built', left.length ? '還有舊名稱：' + left : '');
