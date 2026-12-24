# 深穴前五王：一個王一頁＋走位動畫

- 動畫引擎和場景在 `public/raidanim/`：`raidanim.js`、`raidanim.css`、`scenes/<王>.js`（紫晶雷克斯有順時針／逆時針兩版）。
- `node test.mjs`：檢查每個場景的站位、散開距離、時間順序。
- `node pages.mjs [來源 html] [--plain]`：把深穴頁原文拆成入口頁和五個首領頁，輸出 `site/` 和單檔 `preview.html`（兩者不進 repo）。不帶參數時用 `source/` 的凍結版加 `merge.mjs` 的補充；來源頁已經併好補充時加 `--plain`。
- `node templates.mjs`：把 `site/` 轉成 `public/raidanim/pages/*.txt`，頁面有變時更新 `_worker.js` 的 `BD_V`。

網址：`/barrow-deeps`（入口）、`/barrow-deeps/<chillhowl|amethrax|tangleclaw|khalith|well>`。

注意：
- `public/barrow-deeps.html` 是圖片來源，worker 依固定位置切圖（`BD_LEN`、`BD_IMG`），改動這個檔案時要一起重算。
- 網域的瀏覽器快取是 4 小時，改 js／css 後，看過舊版的人要重新整理才會拿到新檔。
