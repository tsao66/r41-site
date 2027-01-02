# 深穴前五王：一個王一頁＋走位動畫

- 動畫引擎和場景在 `public/raidanim/`：`raidanim.js`、`raidanim.css`、`scenes/<王>.js`（紫晶雷克斯有順時針／逆時針兩版）。
- `node test.mjs`：檢查每個場景的站位、散開距離、時間順序。
- `node pages.mjs [來源 html] [--plain]`：把深穴頁原文拆成入口頁和五個首領頁，輸出 `site/` 和單檔 `preview.html`（兩者不進 repo）。現在的內文來源是 `source/barrow-deeps_2026-12-24_merged.html`，補充都已經併進去，執行：`node pages.mjs source/barrow-deeps_2026-12-24_merged.html --plain`。要改字就改這個檔案。舊的 `barrow-deeps_2026-12-24_0750Z.html` 和 `merge.mjs` 只留作記錄。
- `node templates.mjs`：把 `site/` 轉成 `public/raidanim/pages/*.txt`，頁面有變時更新 `_worker.js` 的 `BD_V`。

網址：`/barrow-deeps`（入口）、`/barrow-deeps/<chillhowl|amethrax|tangleclaw|khalith|well>`。

注意：
- `public/barrow-deeps.html` 是圖片來源，worker 依固定位置切圖（`BD_LEN`、`BD_IMG`），改動這個檔案時要一起重算。
- 網域的瀏覽器快取是 4 小時，改 js／css 後，看過舊版的人要重新整理才會拿到新檔。

2027-01-02 起：`/barrow-deeps/ravus`（第 6 王 3D 動畫）和入口頁的改動直接寫在 `public/raidanim/pages/`（見 `scripts/barrow-3d/site_pages.py`）。重跑 `pages.mjs`／`templates.mjs` 會蓋掉，之後改字請直接改 `pages/*.txt` 並換 `_worker.js` 的 `BD_V`。
