#!/bin/bash
# 用法：build.sh <裝了 three 與 esbuild 的資料夾>
cd "$(dirname "$0")"; mkdir -p dist
NODE_PATH=$1/node_modules $1/node_modules/.bin/esbuild src/player.js --bundle --format=iife --global-name=Onyxia3D --minify --legal-comments=inline --outfile=dist/onyxia3d.js
python3 -c "
h=open('src/index.html').read().replace('/*CSS*/',open('src/style.css').read());open('dist/index.html','w').write(h)"
# 網站用的版本（three.js 改從 jsDelivr 載入固定版本，樣式一起帶進去）
mkdir -p site; $1/node_modules/.bin/esbuild src/site.js --bundle --format=esm --minify --charset=utf8 --loader:.css=text --alias:three=https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js '--external:https://*' --outfile=site/app.js
