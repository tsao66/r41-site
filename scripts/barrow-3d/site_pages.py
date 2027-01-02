# 把第 6 王做成自己的一頁，並調整深穴入口頁。用法：python3 -I site_pages.py <r41-site repo>。只跑一次。
import sys,re
R=sys.argv[1]+'/public/'; P=R+'raidanim/pages/'
rd=lambda f:open(f,encoding='utf8',newline='').read()
def wr(f,s): open(f,'w',encoding='utf8',newline='').write(s)
def sub(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a); return s.replace(a,b)
e=rd(P+'entry.txt'); w=rd(P+'well.txt')
i=e.index('<section class="boss" id="ravus">'); j=e.index('<section class="boss" id="sonya">'); rav=e[i:j]; e=e[:i]+e[j:]
# 入口頁
card='<section class="boss" id="ravus"><header><p class="where">第 6 王 · 牢獄右側</p><h2>拉弗斯和妲莉莎</h2><p class="lead">一男一女兩隻魅魔共用一條血。左右分開坦、炸彈丟角落、被魅惑的人半路攔下來。</p></header><div class="cards"><a href="/barrow-deeps/ravus"><b>看 3D 動畫和完整攻略</b><span>2 分 37 秒，有字幕和旁白，下面有十個人的分工和文字攻略。</span></a></div></section>\n'
e=sub(e,'<section class="boss" id="dellynar">',card+'<section class="boss" id="dellynar">')
e=sub(e,'<a href="#dellynar">德萊納</a><a href="#ravus">拉弗斯和妲莉莎</a>','<a href="/barrow-deeps/ravus">拉弗斯和妲莉莎</a><a href="#dellynar">德萊納</a>')
e=sub(e,'門後三隻：德萊納‧歌木、拉弗斯和妲莉莎、宋雅‧暗聖','門後三隻：拉弗斯和妲莉莎、德萊納‧歌木、宋雅‧暗聖')
e=sub(e,'門後四隻是文字整理，沒有圖。','拉弗斯和妲莉莎有 3D 動畫，其他三隻是文字整理，沒有圖。')
e=sub(e,'左邊是德萊納‧歌木，右邊是拉弗斯和妲莉莎，走上樓梯是宋雅‧暗聖。三隻的順序可以自己選，多數團隊先打德萊納。','右邊是拉弗斯和妲莉莎，左邊是德萊納‧歌木，走上樓梯是宋雅‧暗聖。三隻的順序可以自己選，本站把拉弗斯和妲莉莎排第 6、德萊納排第 7、宋雅排第 8。')
e=sub(e,'<p class="where">門後 · 牢獄左側</p>','<p class="where">第 7 王 · 牢獄左側</p>'); e=sub(e,'<p class="where">門後 · 走上樓梯</p>','<p class="where">第 8 王 · 走上樓梯</p>')
e=sub(e,'門後三隻：method.gg 把德萊納評為 2/5、拉弗斯和妲莉莎 3/5、宋雅 4/5，多數團隊照這個順序打；','門後三隻：method.gg 把拉弗斯和妲莉莎評為 3/5、德萊納 2/5、宋雅 4/5；')
wr(P+'entry.txt',e)
# 第 6 王內文：男女兩隻、炸彈丟自己那邊的角落
for a,b,n in [('兩隻魔女共用一條血，打哪一隻都算（method.gg 難度 3/5）。重點是把兩隻分開、擋住被魅惑的人，炸彈丟到牆邊。','拉弗斯是男的，妲莉莎是女的，兩隻共用一條血，打哪一隻都算，會一起倒。重點是左右分開坦、炸彈丟到角落、被魅惑的人半路攔下來。',1),
 ('<li>炸彈丟牆邊</li>','<li>炸彈丟自己那邊的角落</li>',1),
 ('。滅團多半是魅惑沒救回來。','；激情新星約每 20 秒，強擊約每 13 秒。約 1 分 45 秒，第三次魅惑、強擊和第四輪炸彈會擠在一起，補師留一個大招，控制技能也留一個。滅團多半是魅惑沒救回來。',1),
 ('遠程也站中間。地上','遠程各自站在自己這一邊，離自己的首領 30 碼內、離另一隻 30 碼外，激情新星就只會吃到一次。地上',1),
 ('近戰站在首領的另一側，讓被點的人要走比較遠。也可以固定派一名輸出，站在離兩隻都超過 40 碼的地方專門吃魅惑，不要用坦克或主補當誘餌。','兩邊各固定一個人當誘餌，站在首領外側、靠門那邊，被抓到就要走最遠的路。不要用坦克或主補當誘餌。',1),
 ('<p>拿到的人跑到牆邊，沿著同一面牆一灘接一灘放，把中間留給大家；炸完回原位，下一次魅惑才會點到預期的人。</p><p>一面牆放滿了，兩名坦克再一起把首領往前帶。要在沒地方站之前打完。</p>','<p>拿到的人跑到<strong>自己那一邊、靠門的角落</strong>，離隊友 15 碼以上，不要兩個人跑同一個角落。水灘整場不會消失，炸完走出來再回原位，下一灘接著往旁邊放。</p><p>要在沒地方站之前打完。</p>',1),
 ('<dd>站在首領另一側；有人被魅惑就轉打他到半血。</dd>','<dd>誘餌站首領外側；有人被魅惑就幫忙打到半血，一醒就停手。</dd>',1),('炸彈帶到牆邊。','炸彈帶到自己那邊的角落。',1)]:
    rav=sub(rav,a,b,n)
h=re.search(r'<header>.*?</header>',rav,re.S); head=h.group(0); body=rav[h.end():].replace('</section>','',1).strip()
lead=re.search(r'<p class="lead">.*?</header>',head,re.S).group(0)
k=w.index('<body>'); nav='<nav aria-label="首領"><div><a href="/barrow-deeps">← 地深獸穴</a><a href="/barrow-deeps/chillhowl">寒嘯</a><a href="/barrow-deeps/amethrax">紫晶雷克斯</a><a href="/barrow-deeps/tangleclaw">纏爪長者</a><a href="/barrow-deeps/khalith">卡利斯與阿瑞克斯</a><a href="/barrow-deeps/well">悲傷之井</a><a href="/barrow-deeps/ravus" aria-current="page">拉弗斯和妲莉莎</a></div></nav>'
sty='''<style>#o3{min-height:420px}#o3 .o3w{padding:40px 16px;text-align:center;background:var(--panel);border-radius:10px;color:var(--dim)}.sides{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;margin-top:18px}.sides section{background:var(--panel);border-radius:8px;padding:16px 18px}.sides h3{margin:0 0 8px}.sides dl{margin:0;display:grid;gap:8px}.sides dt{font-weight:700;color:var(--gold)}.sides dd{margin:0;font-size:16px;line-height:1.6}.team{border-top:1px solid var(--line);margin-top:36px;padding-top:32px}.team h2{font-size:26px}.tip{color:var(--dim);font-size:16px;margin-top:12px;max-width:46em}@media(max-width:760px){.sides{grid-template-columns:1fr}}</style>'''
pv=open('src/ravus/preview.html',encoding='utf8').read(); sides=pv[pv.index('<div class="sides">'):pv.index('<p class="tip">紅叉')]
sides=sides.replace('<h3>左邊，圓圈<small>打拉弗斯</small></h3>','<h3>左邊圓圈：拉弗斯</h3>').replace('<h3>中間，骷髏往門口<small>離兩隻都超過 30 碼</small></h3>','<h3>中間：骷髏往門口一點</h3>').replace('<h3>右邊，星星<small>打妲莉莎</small></h3>','<h3>右邊星星：妲莉莎</h3>'); assert 'small' not in sides
foot='''<footer><p>動畫是本站自製的示意，房間、水灘大小和角落位置不是實際測量，各招的間隔有加快。</p><p>時間、距離和滅團原因依 <a href="https://talentsforever.com/raids/barrow-deeps/ravus-and-darlissa">Talents Forever</a> 的戰鬥記錄整理。兩隻要隔多遠，17173 寫 60 碼；圓圈到星星照截圖估大約 58 碼。</p><p>中文攻略參考：<a href="https://www.bilibili.com/video/BV1W6UqznERS/">奇怪小鴨</a>、<a href="https://www.bilibili.com/video/BV1QgmmzoER7/">大能魔獸世界</a>、<a href="https://www.bilibili.com/video/BV1WTUEzcEut/">阿衛</a>、<a href="https://www.bilibili.com/video/BV1GLUGzhEfb/">Panda</a>（Bilibili），<a href="https://news.17173.com/content/01022027/130316381.shtml">17173 深穴後四 BOSS</a>；英文參考 <a href="https://www.method.gg/wow-forever/raids/the-barrow-deeps/ravus-and-darlissa">method.gg</a>。中文名稱和掉落查自阿莫比。</p></footer></main>'''
js='''<script type="module">{const el=document.getElementById('o3'),w=el.firstElementChild;const go=()=>import('/raidanim/boss3d-ravus.js?v=1').then(m=>{w.remove();m.mount(el)}).catch(e=>{w.textContent='動畫載入失敗，請重新整理，或先看下面的文字攻略。';if(!w.isConnected)el.append(w);console.error(e)});const io=new IntersectionObserver(x=>{if(x[x.length-1].isIntersecting){io.disconnect();go()}},{rootMargin:'400px'});io.observe(el)}</script></body></html>'''
top=w[:k].replace('<link rel="stylesheet" href="/raidanim/raidanim.css">',''); top=re.sub(r'<title>.*?</title>','<title>拉弗斯和妲莉莎攻略 · 地深獸穴</title>',top); top=sub(top,'</head>',sty+'</head>')
page=top+'<body>'+nav+'\n<main><header class="bhead"><p class="where">第 6 王 · 牢獄右側</p><h1>拉弗斯和妲莉莎</h1>'+lead+'<section class="ra-wrap"><h2>3D 動畫講解</h2><div id="o3"><p class="o3w">動畫載入中</p></div><p class="tip">左右拖曳畫面可以轉視角，點一下暫停。手機橫著看，再按全螢幕最清楚。</p></section>\n<section class="team"><h2>動畫裡十個人的分工</h2>'+sides+'<p class="tip">紅叉和綠色三角可以移到靠門的左右兩個角落，當作炸彈的落點。</p></section>\n<section class="guide"><h2>文字攻略</h2>\n'+body+'</section>\n<div class="pn"><a href="/barrow-deeps/well"><small>上一隻</small>悲傷之井</a><a class="r" href="/barrow-deeps#dellynar"><small>下一隻</small>德萊納‧歌木</a></div>\n'+foot+js
wr(P+'ravus.txt',page)
for b in ['chillhowl','amethrax','tangleclaw','khalith','well']:
    s=rd(P+b+'.txt'); q=s.index('</div></nav>'); s=s[:q]+'<a href="/barrow-deeps/ravus">拉弗斯和妲莉莎</a>'+s[q:]
    if b=='well': s=sub(s,'<a class="r" href="/barrow-deeps#prison"><small>接著</small>開門與門後三王</a>','<a class="r" href="/barrow-deeps/ravus"><small>下一隻</small>拉弗斯和妲莉莎</a>')
    wr(P+b+'.txt',s)
k=rd(R+'_worker.js'); k=sub(k,"'khalith', 'well'];","'khalith', 'well', 'ravus'];"); k=sub(k,"BD_V = 'a8d0aeb2'","BD_V = 'b6rav001'"); wr(R+'_worker.js',k)
