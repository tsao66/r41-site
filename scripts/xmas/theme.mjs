// 耶誕佈景原始檔：node theme.mjs <舊 worker> <新 worker>
import fs from 'fs';
const U=(vb,w,h,b,x='')=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='${vb}' width='${w}' height='${h}'${x}>${b}</svg>`).replace(/%20/g,' ').replace(/%3D/g,'=').replace(/%3A/g,':').replace(/%2F/g,'/').replace(/%2C/g,',')}")`;
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const snow=(n,a,b,s)=>U(`0 0 ${s} ${s}`,s,s,`<g fill='#fff'>${Array.from({length:n},()=>`<circle cx='${(b+rnd()*(s-2*b)).toFixed(0)}' cy='${(b+rnd()*(s-2*b)).toFixed(0)}' r='${(a+rnd()*(b-a)).toFixed(1)}' opacity='${(.45+rnd()*.5).toFixed(2)}'/>`).join('')}</g>`);
const bulb=(c,pts)=>U('0 0 240 46',240,46,pts.map(([x,y])=>`<circle cx='${x}' cy='${y+9}' r='11' fill='${c}' opacity='.22'/><path d='M${x-2.5} ${y}h5v4h-5z' fill='#33483c'/><path d='M${x} ${y+3}c5 2 6 8 0 15c-6-7-5-13 0-15z' fill='${c}'/>`).join(''));
const pine=(x,y,h,c)=>{const w=h*.3;return `<g transform='translate(${x} ${y})'><path d='M-2 0h4v-8h-4z' fill='#3a2a1c'/>`+[0,.27,.52].map((k,i)=>{const b=-h*k-6,t=b-h*(.46-.03*i),q=w*(1-.26*i);return `<path d='M0 ${t.toFixed(0)}L${q.toFixed(0)} ${b.toFixed(0)}Q0 ${(b+6).toFixed(0)} ${(-q).toFixed(0)} ${b.toFixed(0)}z' fill='${c}'/><path d='M0 ${t.toFixed(0)}L${(q*.42).toFixed(0)} ${(t+(b-t)*.42).toFixed(0)}Q${(q*.1).toFixed(0)} ${(t+(b-t)*.3).toFixed(0)} ${(-q*.42).toFixed(0)} ${(t+(b-t)*.42).toFixed(0)}z' fill='#eef5f7'/>`}).join('')+'</g>'};
const forest=U('0 0 720 130',720,130,
 [[40,100,62],[118,104,48],[205,98,70],[300,104,52],[372,98,60],[455,102,74],[540,102,50],[618,98,66],[690,102,46]].map(([x,y,h])=>pine(x,y,h,'#16402f')).join('')+
 `<path d='M0 104Q90 84 190 100T400 98T590 100T720 104V130H0z' fill='#b9cfd8'/>`+
 [[78,116,74],[250,114,60],[420,116,82],[580,115,64]].map(([x,y,h])=>pine(x,y,h,'#1f5a40')).join('')+
 `<path d='M0 116Q120 98 260 113T500 111T720 116V130H0z' fill='#eef5f7'/>`);
const cap=U('0 0 360 30',360,30,`<path d='M0 6Q40 0 90 4T200 3T300 5T360 6V13Q345 22 330 14Q318 9 305 16Q290 29 272 17Q258 10 240 14Q224 24 206 15Q190 8 172 16Q156 27 138 16Q120 9 104 14Q88 23 70 15Q52 8 36 17Q18 24 0 13z' fill='#f6fbfd'/><path d='M0 12Q18 23 36 16Q52 7 70 14Q88 22 104 13Q120 8 138 15Q156 26 172 15Q190 7 206 14Q224 23 240 13Q258 9 272 16Q290 28 305 15Q318 8 330 13Q345 21 360 12' fill='none' stroke='#b9d3df' stroke-width='1.6'/>`);
const flake=U('0 0 24 24',24,24,`<g stroke='#000' stroke-width='1.8' stroke-linecap='round' fill='none'>${[0,60,120].map(a=>`<path transform='rotate(${a} 12 12)' d='M12 2v20M9 4.5l3 3 3-3M9 19.5l3-3 3 3'/>`).join('')}</g>`);
const holly=`<svg viewBox="0 0 64 34" width="46" height="25" aria-hidden="true"><path d="M31 19Q26 9 19 12Q17 5 10 9Q7 6 1 9Q4 14 3 19Q9 19 11 24Q18 21 21 26Q25 20 31 19zM33 19Q38 9 45 12Q47 5 54 9Q57 6 63 9Q60 14 61 19Q55 19 53 24Q46 21 43 26Q39 20 33 19z" fill="#2f9160"/><path d="M29 18L6 12M35 18L58 12" stroke="#bfe3cd" stroke-width="1.2"/><circle cx="27" cy="21" r="5" fill="#d8323f"/><circle cx="37" cy="21" r="5" fill="#d8323f"/><circle cx="32" cy="28" r="5" fill="#ef4653"/><circle cx="30.500" cy="26.500" r="1.300" fill="#fff"/></svg>`.replace(/\.(\d)00"/g,'.$1"');
const hat=`<svg class="xh" viewBox="0 0 120 84" aria-hidden="true"><path d="M20 62C24 30 48 6 76 9C98 12 108 30 109 47C100 38 93 36 88 37C95 46 98 54 98 62z" fill="#c9283a"/><path d="M88 37C82 30 74 27 66 28C78 33 85 44 87 62H98C98 54 95 46 88 37z" fill="#97182a"/><circle cx="109" cy="52" r="10" fill="#fff"/><rect x="10" y="57" width="98" height="21" rx="10.5" fill="#fff"/><path d="M20 72Q60 80 99 72" stroke="#c4d8e2" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
const css=`
:root{--bg:light-dark(#e9f0ee,#0e1a16);--pan:light-dark(#fbfdfc,#16251f);--line:light-dark(#c3d4cc,#2c4439);--mut:light-dark(#54655d,#a3b3a9)}
header{position:relative;isolation:isolate;overflow:hidden;padding:52px 0 150px;border-bottom:0;background:linear-gradient(#0b1c30,#0d2a2b 520px,#0e2b20 1100px)}
header>.w{position:relative;z-index:1}
.xl,.xs,.xt{position:absolute;left:0;right:0;pointer-events:none}
.xl{top:0;height:46px;z-index:2;background:${U('0 0 240 46',240,46,`<path d='M0 4Q60 38 120 4Q180 38 240 4' fill='none' stroke='#33483c' stroke-width='2'/>`)} 50% 0}
.xl i{position:absolute;inset:0;background-position:50% 0}
.xl i:nth-child(1){background-image:${bulb('#ff4d57',[[30,16],[180,20]])}}.xl i:nth-child(2){background-image:${bulb('#ffc94a',[[60,20],[210,16]])}}.xl i:nth-child(3){background-image:${bulb('#43d17c',[[90,16]])}}.xl i:nth-child(4){background-image:${bulb('#7fd0ff',[[150,16]])}}
.xs{top:0;height:1000px;overflow:hidden;z-index:0;-webkit-mask:linear-gradient(#000 60%,#0000);mask:linear-gradient(#000 60%,#0000)}
.xs i{position:absolute;left:0;right:0;top:-430px;bottom:0;background:${snow(16,1,2.4,320)}}.xs i+i{background:${snow(10,2.2,3.8,430)}}
.xt{bottom:0;height:130px;z-index:0;background:${forest} 50% 100%}
.xb{position:relative}.xb .xs{height:auto;bottom:6px;border-radius:10px;-webkit-mask:none;mask:none;z-index:1}
.xb .ban{border-color:#dfeaf0}
.xb::before{content:"";position:absolute;left:-1px;right:-1px;top:-8px;height:30px;z-index:2;pointer-events:none;border-radius:12px 12px 0 0;background:${cap} 0 0}
.xh{position:absolute;z-index:3;left:49.9%;top:-7.5%;width:8.2%;transform:rotate(-5deg);pointer-events:none;filter:drop-shadow(0 2px 3px #0007)}
header .xg{margin:12px 0 14px;max-width:none;display:flex;justify-content:center;align-items:center;gap:12px;font:900 clamp(19px,2.6vw,27px)/1.3 "Noto Serif TC",serif;color:#fff3d6;text-align:center}.xg svg{flex:none}
.hub{background:#b3212f;color:#ffeede}.hub b{color:#fff}.hub:hover{background:#c92a3a}
.hub.join{background:#0c241c;border-color:#e9d9a8}.hub.join:hover{background:#17382c}
.gbx{border-color:#3d7a5c;background:#0c241c}
.dc a.gd{background:#1f6b48;color:#fff8ea}.dc a.gd:hover{background:#277f57}
.rc{background:#10251d;border-color:#35604a;border-left-color:#d8323f}
.bar{border-color:#35604a}.dd{border-top-color:#2c4a3c}.kp div{border-left-color:#d8323f}
.xt~*{position:relative}
main h2::before{content:"";display:inline-block;width:.85em;height:.85em;margin-inline-end:.35em;vertical-align:-.06em;background:currentColor;-webkit-mask:${flake} 50%/contain no-repeat;mask:${flake} 50%/contain no-repeat}
@media(max-width:560px){header{padding-bottom:120px}.xt{height:96px;background-size:auto 96px}.xb::before{background-size:216px 18px;height:18px;top:-6px}.xg svg{width:34px;height:auto}}
@media(prefers-reduced-motion:no-preference){.xs i{animation:xf 26s linear infinite}.xs i+i{animation:xg 19s linear infinite}.xl i{animation:xw 2.8s ease-in-out infinite}.xl i:nth-child(2){animation-delay:-.7s}.xl i:nth-child(3){animation-delay:-1.4s}.xl i:nth-child(4){animation-delay:-2.1s}}
@keyframes xf{to{transform:translate3d(0,320px,0)}}@keyframes xg{to{transform:translate3d(0,430px,0)}}@keyframes xw{50%{opacity:.45}}
@media print{.xs,.xl,.xt,.xh{display:none}}`.replace('.xt~*{position:relative}\n','').trim();
const T={css:`<style class="xm">${css}</style>`,
 deco:`<div class="xl xm" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="xs xm" aria-hidden="true"><i></i><i></i></div><div class="xt xm" aria-hidden="true"></div>`,
 ban:`<div class="xs xm" aria-hidden="true"><i></i><i></i></div>${hat.replace('class="xh"','class="xh xm"')}`,
 greet:`<p class="xg xm">${holly}<span>耶誕快樂・冬幕節愉快</span>${holly}</p>`};
const code=`// ── 首頁耶誕佈景：台北時間 2026-12-28 00:00 起伺服器自動不再加上（原本的首頁沒有改動）。來源 board/xmas/theme.mjs。到期後這一段可以整段刪掉。
const XMAS_END = Date.UTC(2026, 11, 27, 16);
const XMAS = ${JSON.stringify(T)};
function xmas(html, now) {
  if (!(now < XMAS_END)) return html;
  const img = /<img class="ban"[^>]*>/.exec(html);
  if (!img || !html.includes('</head>') || !/<header>/.test(html)) return html;
  // 28 日還開著舊分頁的人：回到分頁時把裝飾拿掉。
  const off = '<script class="xm">{const f=()=>{if(Date.now()>=' + XMAS_END + ')document.querySelectorAll(".xm").forEach(e=>e.remove())};f();document.addEventListener("visibilitychange",f);addEventListener("pageshow",f)}</script>';
  return html.replace('</head>', () => XMAS.css + '</head>')
    .replace('<header>', () => '<header>' + XMAS.deco)
    .replace(img[0], () => '<div class="xb">' + img[0] + XMAS.ban + '</div>' + XMAS.greet)
    .replace(/<\\/body>(?![\\s\\S]*<\\/body>)/, () => off + '</body>');
}

`;
let w=fs.readFileSync(process.argv[2],'utf8');
const r=(a,b)=>{if(w.split(a).length!==2)throw Error('anchor x'+(w.split(a).length-1)+': '+a.slice(0,70));w=w.replace(a,()=>b)};
if(w.includes('XMAS_END'))throw Error('already themed');
r('export default {\n',code+'export default {\n');
r("      const h = new Headers(res.headers); h.delete('content-length'); h.delete('etag');\n      return new Response(html,","      html = xmas(html, Date.now());\n      const h = new Headers(res.headers); h.delete('content-length'); h.delete('etag');\n      return new Response(html,");
fs.writeFileSync(process.argv[3],w);console.log('theme bytes',Buffer.byteLength(code),'worker',Buffer.byteLength(w));
