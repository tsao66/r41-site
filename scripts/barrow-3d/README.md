# 深穴 6–8 王 3D 動畫（自製，three.js）
- src/kit.js 共用零件（Hero 隊員、Fiend 魅魔、場地標記、粒子、圈、石板地）；src/player.js、sfx.js、style.css、script-kit.js 共用；src/ravus/ 第 6 王：script.js 講稿、scene.js 場景、preview.html 預覽頁。
- `npm i three@0.180.0 esbuild` 裝在別的資料夾，`bash build.sh <資料夾> true|false`（true＝隊員名字，false＝只寫職責，給網站用）→ dist/。
- 走位檢查 test-ravus.mjs。看畫面不用瀏覽器：另一個資料夾裝 `gl@10.0.0-rc.4 @napi-rs/canvas jsdom`，用 tools/shot.cjs（拼圖截圖）和 tools/dom.cjs（整頁播一遍、假語音），外面包 `xvfb-run -a -s "-ac -screen 0 1280x1024x24"`；shot.cjs 吃 esbuild --format=cjs 的 index.js。
