import json,re,hashlib,subprocess
W='/mnt/project-files/guild-gear/board/_worker.js'; s=open(W,encoding='utf-8',newline='').read(); assert hashlib.sha256(s.encode()).hexdigest().startswith('36879d4e')
m=re.search(r'^const PATCH = (\{.*\});?\r?$',s,re.M); P=json.loads(m[1]); o=P['/onyxia']['o']
SEC='''<section class="boss" id="anim"><header><p class="where">有旁白和字幕</p><h2>3D 動畫：三個階段怎麼打</h2><p class="lead">全程約 3 分鐘，從拉龍、起飛到落地各示範一遍。可以跳到想看的段落，也可以左右拖曳換角度看。</p></header>
<div id="o3" style="margin-top:24px"><p>動畫載入中…</p></div><p class="vsrc">示意動畫，時間、人物和房間都不是實際比例。旁白用你裝置內建的中文語音，沒有的話看字幕。</p>
<script type="module">const b=document.getElementById('o3'),i=new IntersectionObserver(e=>{if(!e.at(-1).isIntersecting)return;i.disconnect();import('https://cdn.jsdelivr.net/gh/tsao66/r41-site@e11958b17369b334dac4eb24f547d3e63fcb48f0/scripts/onyxia-3d/site/app.js').then(m=>{b.textContent='';m.mount(b)}).catch(()=>{b.textContent='動畫載入失敗，請重新整理再試一次。'})},{rootMargin:'400px'});i.observe(b)</script></section>

'''
SEC=SEC.replace('ZZZ',hashlib.sha256(open('/mnt/project-files/guild-gear/onyxia-3d/site/app.js','rb').read()).hexdigest()[:8])
o.insert(0,['druid tank and healer notes, ','','r'])
i=next(k for k,x in enumerate(o) if x[0].startswith('</a><a href="#druid">'))
nav=['<a href="#video">','<a href="#anim">3D 動畫</a>','b']
o.insert(i,nav)
k=next(k for k,x in enumerate(o) if x[0].startswith('12/16 熱修正 −33%')); o.insert(k,['<section class="boss" id="video">',SEC,'b'])
s=s[:m.start(1)]+json.dumps(P,ensure_ascii=False,separators=(',',':'))+s[m.end(1):]
assert s.count("const PV = 'p14';")==1; s=s.replace("const PV = 'p14';","const PV = 'p16';"); open('_worker.js','w',encoding='utf-8',newline='').write(s); print(len(s.encode()),hashlib.sha256(s.encode()).hexdigest())
subprocess.run(['node','sim.mjs','_worker.js','new.html'],check=True)
a=open('live.html').read(); b=open('new.html').read()
t=a.replace('druid tank and healer notes, ','').replace('<a href="#video">','<a href="#anim">3D 動畫</a><a href="#video">',1).replace('<section class="boss" id="video">',SEC+'<section class="boss" id="video">',1)
print('target match',t==b)

import os
json.dump(P,open('patches.json','w'),ensure_ascii=False)
