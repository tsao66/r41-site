#!/bin/bash
# 用法：build.sh <裝了 three 與 esbuild 的資料夾> [true|false 是否顯示隊員名字]
cd "$(dirname "$0")"; mkdir -p dist; N=${2:-true}
NODE_PATH=$1/node_modules $1/node_modules/.bin/esbuild src/ravus/index.js --bundle --format=iife --global-name=Boss3D --minify --charset=utf8 --legal-comments=inline --define:NAMED=$N --outfile=dist/ravus.js
python3 -c "
h=open('src/ravus/preview.html').read().replace('/*CSS*/',open('src/style.css').read());open('dist/index.html','w').write(h)"
# 網站用：three.js 改從 jsDelivr 載入
mkdir -p site; for b in ravus; do $1/node_modules/.bin/esbuild src/$b/site.js --bundle --format=esm --minify --charset=utf8 --define:NAMED=$N --loader:.css=text --alias:three=https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js '--external:https://*' --outfile=site/boss3d-$b.js; done
