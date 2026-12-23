# 產生攻略頁修補：讀 patches.json，(1) 套到 base/*.html 寫出 site/*.html，(2) 把清單塞進 _worker.js 的 PATCH。
import json,re,sys,os
B=os.path.dirname(os.path.abspath(__file__))
P=json.load(open(B+'/patches.json',encoding='utf-8'))
def apply(u,spec,name):
    assert spec['m'].encode() not in u, name+' base already has marker'
    out=[];pos=0
    for k,(a,t,m) in enumerate(spec['o']):
        ab=a.encode();i=u.find(ab,pos)
        assert i!=-1, '%s op %d anchor not found in order: %s'%(name,k,a[:40])
        cut=i+len(ab) if m=='a' else i
        out+= [u[pos:cut],t.encode()]
        pos=i if m=='b' else i+len(ab)
    out.append(u[pos:])
    r=b''.join(out)
    if name!='brd': assert spec['m'].encode() in r[:32768], name+' marker not in first 32k of result'
    return r
for path,spec in P.items():
    n=path[1:]
    u=open(B+'/base/%s.html'%n,'rb').read()
    r=apply(u,spec,n)
    open(B+'/../site/%s.html'%n,'wb').write(r)
    print(n,len(u),'->',len(r),'ops',len(spec['o']))
w=open(B+'/_worker.js',encoding='utf-8').read()
lit=json.dumps(P,ensure_ascii=False,separators=(',',':'))
w2,c=re.subn(r'^const PATCH = .*;$',lambda m:'const PATCH = '+lit+';',w,count=1,flags=re.M)
assert c==1
open(B+'/_worker.js','w',encoding='utf-8').write(w2)
print('worker bytes',len(w2.encode()))
