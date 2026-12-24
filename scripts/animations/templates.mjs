// site/ 的整頁 HTML → public/raidanim/pages/*.txt 範本（圖片換成 @@n@@，worker 送出時從 public/barrow-deeps.html 切回同一張圖）。
// 先跑 pages.mjs，再跑：node templates.mjs。頁面有變時會一併更新 _worker.js 的 BD_V（ETag 用）。
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto';
const dir = path.dirname(new URL(import.meta.url).pathname), pub = path.join(dir, '../../public'), rd = f => fs.readFileSync(f, 'utf8');
const ID = ['chillhowl', 'amethrax', 'tangleclaw', 'khalith', 'well'], IMG = /data:image[^"')]+/g;
const idx = new Map([...rd(path.join(pub, 'barrow-deeps.html')).matchAll(IMG)].map((m, i) => [m[0], i])); let changed = 0; const h = createHash('sha256');
for (const id of ['entry', ...ID]) {
  let s = rd(path.join(dir, 'site', id === 'entry' ? 'barrow-deeps.html' : `barrow-deeps/${id}.html`)); if (s.includes('@@')) throw Error(id + '：內文有 @@');
  s = s.replace(IMG, m => { if (!idx.has(m)) throw Error(id + '：public/barrow-deeps.html 沒有這張圖'); return `@@${idx.get(m)}@@`; });
  if (id === 'entry') { const a = '<script src="/raidanim/raidanim.js">'; if (s.split(a).length !== 2) throw Error('entry'); s = s.replace(a, () => `<script>if(/^#(${ID.join('|')})$/.test(location.hash))location.replace('/barrow-deeps/'+location.hash.slice(1))</script>` + a); }
  h.update(s); const f = path.join(pub, 'raidanim/pages', id + '.txt'); if (rd(f) !== s) { fs.writeFileSync(f, s); changed++; }
}
if (changed) { const w = path.join(pub, '_worker.js'), s = rd(w), n = s.replace(/const BD_V = '\w+'/, `const BD_V = '${h.digest('hex').slice(0, 8)}'`); fs.writeFileSync(w, n); }
console.log('改了', changed, '頁');
