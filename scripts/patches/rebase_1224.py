# Rebase onto deploy 0820cdb7. run from /home/user/rb (repo/ = fresh copy of r41-site, W = work dir with *_new.html and mk2 helpers)
import re,json,subprocess,hashlib,shutil,os
W='/home/user/w/'; R='repo/'
s=open(W+'barrow-deeps_new.html',encoding='utf-8',newline='').read()
def one(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
one('副本裡不能用 DBM 的 /range 看距離，要靠事先排好位置：','距離要靠事先排好位置：')
s,n=re.subn(r'<li class="step"><figure><button class="shot" type="button" aria-label="放大圖片：貼著外牆繞大圈[\s\S]*?</figure>',lambda m:'<li class="step noimg">',s); assert n==1
one('不要回頭踩舊水晶，也不要從中間穿過去。</p></div>','不要回頭踩舊水晶，也不要從中間穿過去。走法看上面的動畫，兩個方向都可以切換。</p></div>')
A=R+'scripts/animations/'; src='source/barrow-deeps_2026-12-24_merged.html'
open(A+src,'w',encoding='utf-8',newline='').write(s)
print(subprocess.run(['node','pages.mjs',src,'--plain'],cwd=A,capture_output=True,text=True,check=True).stdout)
print(subprocess.run(['node','templates.mjs'],cwd=A,capture_output=True,text=True,check=True).stdout)
wp=R+'public/_worker.js'; w=open(wp,encoding='utf-8',newline='').read()
m=re.search(r'^const PATCH = (\{.*\});?\r?$',w,re.M); P=json.loads(m[1])
new=json.loads(re.search(r'^const PATCH = (.*);\r?$',open(W+'worker_new.js',encoding='utf-8',newline='').read(),re.M)[1])
assert '/barrow-deeps' not in P; print(list(P),list(new))
for k in ['/hyjal','/onyxia','/guides','/lv60','/brd']: P[k]=new[k]
w=w[:m.start(1)]+json.dumps(P,ensure_ascii=False,separators=(',',':'))+w[m.end(1):]
assert w.count("const PV = 'p12';")==1; w=w.replace("const PV = 'p12';","const PV = 'p13';")
open(wp,'w',encoding='utf-8',newline='').write(w); print('worker',len(w.encode()),hashlib.sha256(w.encode()).hexdigest())
