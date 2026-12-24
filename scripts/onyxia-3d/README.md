# 黑龍 3D 動畫（自製）
three.js（MIT）即時 3D。龍、房間、團員、守衛、火焰、音效全部由程式算出來，沒有用遊戲素材或別人的影片。
- src/script.js 講稿和時間軸；scene.js 場景；dragon.js 龍；player.js 播放器和對時；sfx.js 音效；style.css；site.js 網站入口；index.html 預覽頁。
- `npm i three@0.180 esbuild` 裝在別的資料夾，再 `bash build.sh <那個資料夾>`：dist/ 是單獨預覽頁，site/app.js 是網站用的。走位檢查 test.mjs（先用 esbuild 把 scene.js、util.js 打包成 esm）。
- 旁白：預設用裝置內建中文語音，優先台灣腔。改用錄音：mount(el,{audio:{enter:'….mp3',...}})，檔案要 mp3，代號看 script-zh.md。旁白比較慢時畫面會停在句尾等。
- 上線方式：/onyxia 由 _worker.js 的 PATCH 加上 #anim 段，捲到附近才從 jsDelivr 載入本 repo 某個 commit 的 scripts/onyxia-3d/site/app.js。改動畫＝commit 新的 app.js，再把 PATCH 裡的 commit 換掉、重新部署。repo 要保持公開，改成私人的話動畫會載不到。
