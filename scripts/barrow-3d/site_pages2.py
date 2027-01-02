# 把第 7、8 王各做成一頁，並調整入口頁和導覽。用法（在 barrow-3d 裡）：python3 -I site_pages2.py <r41-site repo>。只跑一次。
import sys,re
R=sys.argv[1]+'/public/'; P=R+'raidanim/pages/'
rd=lambda f:open(f,encoding='utf8',newline='').read()
def wr(f,s): open(f,'w',encoding='utf8',newline='\n').write(s)
def sub(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a); return s.replace(a,b)
W={}
e=rd(P+'entry.txt'); rv=rd(P+'ravus.txt'); N='<a href="/barrow-deeps/dellynar">德萊納‧歌木</a><a href="/barrow-deeps/sonya">宋雅‧暗聖</a>'
def cut(id,nxt):
    global e
    i=e.index(f'<section class="boss" id="{id}">'); j=e.index(f'<section class="boss" id="{nxt}">'); s=e[i:j]; e=e[:i]+'@'+id+'@'+e[j:]; return s
sec={'dellynar':cut('dellynar','sonya'),'sonya':cut('sonya','umbrinoth')}
CARD='<section class="boss" id="{id}"><header><p class="where">{where}</p><h2>{name}</h2><p class="lead">{lead}</p></header><div class="cards"><a href="/barrow-deeps/{id}"><b>看 3D 動畫和完整攻略</b><span>{len}，有字幕和旁白，下面有十個人的分工和文字攻略。</span></a></div></section>\n'
B={'dellynar':dict(name='德萊納‧歌木',where='第 7 王 · 牢獄左側',lead='全團分兩組，輪流擋秘法球；他傳到牆邊往前衝的時候，全團跑到對面牆。打到約 10% 就結束。',len='2 分 36 秒'),
   'sonya':dict(name='宋雅‧暗聖',where='第 8 王 · 走上樓梯',lead='平常輪流換坦。75%、50%、25% 各一次轉場，全團貼著沿外圈走；最後先打掉復仇化身。',len='3 分 4 秒')}
for k,v in B.items(): e=sub(e,'@'+k+'@',CARD.format(id=k,**v))
e=sub(e,'<a href="#dellynar">德萊納</a><a href="#sonya">宋雅</a>','<a href="/barrow-deeps/dellynar">德萊納</a><a href="/barrow-deeps/sonya">宋雅</a>')
e=sub(e,'拉弗斯和妲莉莎有 3D 動畫，其他三隻是文字整理，沒有圖。','門後三王各有一頁 3D 動畫，隱藏王是文字整理，沒有圖。')
W['entry']=e
S=sec['dellynar']
for a,b in [('method.gg 評為門後最簡單（2/5），但戰鬥記錄裡滅團比例比拉弗斯和妲莉莎高，多半死在秘法球。開打前把全團分成兩組，輪流擋秘法球，再跟著首領的推進換邊。','招式不多，但戰鬥記錄裡滅團比例比拉弗斯和妲莉莎高，大多死在秘法球。開打前把全團分成兩組，輪流擋秘法球，他推進時再一起跑到對面牆。'),
 ('再過約 21 秒第二顆，接著就是推進，之後重複。','再過約 21 秒第二顆，接著就是推進，之後大約每分鐘推進一次，兩次推進中間是兩顆球。')]: S=sub(S,a,b)
sec['dellynar']=S; S=sec['sonya']
for a,b in [('八王的最後一隻（method.gg 難度 4/5，約 4–6 分鐘）。','八王的最後一隻，也是滅團比例最高的一隻，大約打 4 到 6 分鐘。'),
 ('。團長開打前的提醒','。團長開打前的提醒'),
 ('她一閃過來就一起往逆時針走 10 碼以上，停在水池外面','她一閃過來就一起往前走 10 碼以上，停在水池外面'),
 ('每次轉場都換到乾淨的區域。</p>','每次轉場都換到乾淨的區域。中文攻略多半順時針走，method.gg 寫逆時針，全團講好同一個方向就好。</p>'),
 ('<p>method.gg 說轉場在 75%、50%、25%；Umbral Market 的記錄則是每 60–80 秒一次。照戰鬥記錄準備最保險。</p>',''),
 ('補師盯被暗影球打的人，暗影防護有幫助。</p>','補師盯被暗影球打的人，暗影防護有幫助。</p><p>中文攻略提到化身會反射法術 3 秒，看到護罩，法系先停手。團隊傷害不夠時，可以把化身拉到門邊的牆角後面，讓靈魂看不到人，暗影球就打不過來（17173）。</p>')]: S=sub(S,a,b)
i=S.index('</header>'); S=S[:i]+'<p class="hf"><b>節奏</b>　強力踢擊約 17 秒、33 秒各一次，之後約每 20 秒；刀扇第一次約 22 秒。渡鴉印記在第一次轉場開始後約 35 秒出現。</p>'+S[i:]
sec['sonya']=S
FOOT={'dellynar':'<footer><p>動畫是本站自製的示意，房間大小、分身落點和法力池位置不是實際測量，各招的間隔也有調整。</p><p>時間、傷害和滅團原因依 <a href="https://talentsforever.com/raids/barrow-deeps">Talents Forever</a> 的戰鬥記錄整理。</p><p>中文攻略參考：<a href="https://www.bilibili.com/video/BV1W6UqznERS/">奇怪小鴨</a>、<a href="https://www.bilibili.com/video/BV1QgmmzoER7/">大能魔獸世界</a>（Bilibili），<a href="https://news.17173.com/content/01022027/130316381.shtml">17173 深穴後四 BOSS</a>；英文參考 <a href="https://www.method.gg/wow-forever/raids/the-barrow-deeps/dellynar-songwood">method.gg</a>。中文名稱和掉落查自阿莫比。</p></footer></main>',
 'sonya':'<footer><p>動畫是本站自製的示意，柱子、雕像、陷阱的位置和暗影池大小不是實際測量，各招的間隔有加快。</p><p>時間、傷害和滅團原因依 <a href="https://talentsforever.com/raids/barrow-deeps">Talents Forever</a> 的戰鬥記錄整理。</p><p>中文攻略參考：<a href="https://www.bilibili.com/video/BV1W6UqznERS/">奇怪小鴨</a>、<a href="https://www.bilibili.com/video/BV1QgmmzoER7/">大能魔獸世界</a>、<a href="https://www.bilibili.com/video/BV1WTUEzcEut/">阿衛</a>（Bilibili），17173 的<a href="https://news.17173.com/content/01022027/130316381.shtml">深穴後四 BOSS</a> 和<a href="https://news.17173.com/content/12292026/164600577.shtml">用牆角擋靈魂</a>；英文參考 <a href="https://www.method.gg/wow-forever/raids/the-barrow-deeps/sonya-darkhallow">method.gg</a>。中文名稱和掉落查自阿莫比。</p></footer></main>'}
PN={'dellynar':'<a href="/barrow-deeps/ravus"><small>上一隻</small>拉弗斯和妲莉莎</a><a class="r" href="/barrow-deeps/sonya"><small>下一隻</small>宋雅‧暗聖</a>','sonya':'<a href="/barrow-deeps/dellynar"><small>上一隻</small>德萊納‧歌木</a><a class="r" href="/barrow-deeps#umbrinoth"><small>隱藏王</small>Umbrinoth</a>'}
TIP={'dellynar':'左右兩組的人和 6 王一樣。四面牆中間各放一個標記，推進時喊標記比喊方向快。','sonya':'外圈先放三個標記，喊「下一個」就往前走，比喊方向快。'}
js=rv[rv.index('<script type="module">'):]
rvn=sub(rv,'aria-current="page">拉弗斯和妲莉莎</a></div></nav>','aria-current="page">拉弗斯和妲莉莎</a>'+N+'</div></nav>'); rvn=sub(rvn,'<a class="r" href="/barrow-deeps#dellynar">','<a class="r" href="/barrow-deeps/dellynar">'); W['ravus']=rvn
nav=re.search(r'<nav .*?</nav>',rvn,re.S).group(0).replace(' aria-current="page"','')
for k,v in B.items():
    s=sec[k]; h=re.search(r'<header>.*?</header>',s,re.S); lead=h.group(0)[h.group(0).index('<p class="lead">'):]; body=s[h.end():].strip(); assert body.endswith('</section>'); body=body[:-10]
    pv=rd('src/'+k+'/preview.html'); sides=pv[pv.index('<div class="sides">'):]; sides=sides[:sides.index('<p class="tip">')]; sides=re.sub(r'<h3>(.*?)<small>(.*?)</small></h3>',r'<h3>\1：\2</h3>',sides)
    top=rv[:rv.index('<body>')]; top=sub(top,'<title>拉弗斯和妲莉莎攻略','<title>'+v['name']+'攻略'); top=sub(top,'repeat(3,minmax(0,1fr));gap:20px;margin-top:18px','repeat(2,minmax(0,1fr));gap:20px;margin-top:18px')
    W[k]=top+'<body>'+sub(nav,f'href="/barrow-deeps/{k}"',f'href="/barrow-deeps/{k}" aria-current="page"')+f'\n<main><header class="bhead"><p class="where">{v["where"]}</p><h1>{v["name"]}</h1>'+lead+'<section class="ra-wrap"><h2>3D 動畫講解</h2><div id="o3"><p class="o3w">動畫載入中</p></div><p class="tip">左右拖曳畫面可以轉視角，點一下暫停。手機橫著看，再按全螢幕最清楚。</p></section>\n<section class="team"><h2>動畫裡十個人的分工</h2>'+sides+f'<p class="tip">{TIP[k]}</p></section>\n<section class="guide"><h2>文字攻略</h2>\n'+body+f'</section>\n<div class="pn">{PN[k]}</div>\n'+FOOT[k]+sub(js,'boss3d-ravus.js?v=1',f'boss3d-{k}.js?v=1')
for b in ['chillhowl','amethrax','tangleclaw','khalith','well']:
    W[b]=sub(rd(P+b+'.txt'),'<a href="/barrow-deeps/ravus">拉弗斯和妲莉莎</a></div></nav>','<a href="/barrow-deeps/ravus">拉弗斯和妲莉莎</a>'+N+'</div></nav>')
k=rd(R+'_worker.js'); k=sub(k,"'well', 'ravus'];","'well', 'ravus', 'dellynar', 'sonya'];"); k=sub(k,"BD_V = 'b6rav001'","BD_V = 'b8son001'")
for n,s in W.items(): assert '\r' not in s; wr(P+n+'.txt',s)
wr(R+'_worker.js',k)
