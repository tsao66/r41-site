# r41-site

公會「羅斯福路四段一號」網站 **r41.site** 的原始碼（魔獸世界：永恆 台灣區）。

- 主機：Cloudflare Pages 專案 `roosevelt41`（Direct Upload，Pages advanced mode `_worker.js`）
- 資料庫：D1 `r41-board`，綁定名稱 `DB`（需求互助留言、本週開團區塊、加入公會申請）
- 管理密碼：Secret `ADMIN_PASSWORD`，只存在 Cloudflare，**不在這個 repo 裡**

> 這是**公開** repo：不要 commit 密碼、token、`.dev.vars` 或公會成員原始資料。

## 資料夾

| 路徑 | 內容 |
|---|---|
| `public/` | 線上部署 `ecda72d4`（2026-12-28 09:22 TW）的完整快照，和 Cloudflare 上的檔案逐位元相同（插件 zip 除外，放在 r41-addon）。含 `_worker.js`、`_routes.json` |
| `pages-final/` | 首頁和攻略頁「訪客實際看到」的版本。線上這幾頁是較舊的檔案，由 `_worker.js` 即時套用修正（台灣用語、首頁區塊等）；深穴五個首領頁在 `pages-final/barrow-deeps/`。首頁是耶誕佈景結束後的樣子。這裡是套用後的整份 HTML，下次整理部署時可直接取代 `public/` 對應檔案 |
| `schema.sql` | D1 資料表：posts、blocks、block_history、join_requests（含 agreed 欄位） |
| `scripts/patches/` | 產生 `_worker.js` 內頁面修正（台灣用語替換等）的腳本。`patches.json` 就是線上 `_worker.js` 裡的 `PATCH`；深穴頁不在裡面，改走 `public/raidanim/pages/` 的範本。`edits_日期*.py` 是每次改內文的記錄（當時的工作檔，路徑沒整理，不能直接執行） |
| `scripts/homepage/` | 產生首頁公會裝備統計的腳本與樣板。最新是 `build9.py`（資料來自暴雪官方 API，物品等級依編號對照），會列出身上有穿、但還沒有出處的裝備；`sources_1228*.py` 是 2026-12-28 補裝備出處的記錄。需要的公會成員原始資料（roster/gear）沒有放進 repo |
| `scripts/animations/` | 深穴前五王一王一頁和走位動畫的產生、檢查腳本，用法看裡面的 README |
| `scripts/onyxia-3d/` | 黑龍頁的 3D 動畫（原創，三個階段、字幕和旁白）。黑龍頁從 jsDelivr 載入 `site/app.js`，網址鎖定某個 commit，所以這個 repo 要保持公開；改了動畫要重新 build、commit，再把 `_worker.js` 裡的 commit 編號換掉並部署 |
| `scripts/logo/` | R 標誌原圖和產生圖示的 `icon.py`（輸出 `favicon.ico`、`r-icon.png`）。圖示連結和攻略頁左上角的 R 由 `_worker.js` 的 `brand()` 在送出時加上，HTML 檔（含 `pages-final/`）都不用改，也不要自己加，否則會重複 |
| `scripts/xmas/` | 首頁耶誕佈景：`node theme.mjs <舊 worker> <新 worker>` 把佈景加進 `_worker.js`。台北時間 2026-12-28 00:00 起 worker 自動不再加上，首頁恢復原樣 |
| `wrangler.toml.example` | 本機測試用的 wrangler 設定範例 |

## 頁面

首頁 `/`、`/board`（需求互助）、`/guides`、`/onyxia`、`/barrow-deeps`（前五王各有一頁 `/barrow-deeps/<王>`，檔案在 `public/raidanim/`）、`/hyjal`、`/winterveil`、`/lv60`、`/addon`、`/drakefire`（龍火護符）、`/brd`（黑石深淵）、`/dungeons`（副本任務影片專區）、`/raids-edit`（管理員編輯本週開團）、`/join`（加入公會，含入會說明與同意勾選）、`/join-admin`、`/top100`（各職業前 100 名）、`/all60`（台灣 PvP 聯盟 60 級裝等查詢）。

已下架：`/gold`（賺G攻略，2026-12-23）。舊連結由 `_worker.js` 轉回首頁；內容留在 git 歷史（commit `b0105c7`）。

## 部署注意

每次部署要經 Pages API，並一起帶上 `_worker.js` + `_routes.json`，且保留 D1 綁定和 `ADMIN_PASSWORD`。
在 Cloudflare 後台直接上傳 zip 會讓留言板後端消失。每次部署都是完整快照，一次只能有一個人部署。

插件 zip（`/R41-v0.7.0-BETA.zip`，內含玩家資料）、`/all60-data/rows.json` 和 `gear.json`（玩家資料）只在 Cloudflare 上，不在這個 repo；用基底部署的檔案清單部署時會自動保留。2027-01-30 起 `_worker.js`（`ALL60_END`）不再送出這些資料。

## 沒有放進來的東西

公會成員裝備/名單原始資料（gear、roster 的 jsonl、xlsx、批次檔、page-data）、預覽草稿資料夾、抓取的參考原始資料。
