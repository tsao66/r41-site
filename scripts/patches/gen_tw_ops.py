# 由 base（線上靜態檔）和目標版（preview_tw）自動算出 worker 用的修補清單 patches.json。
import re,json,difflib,sys,os,shutil
G='/mnt/project-files/guild-gear/'
PAGES=['hyjal','barrow-deeps','onyxia','guides','gold','lv60','winterveil','addon']
TOK=re.compile(r'data:image/[^"\')]+|<[^>]*>|[^<]+')
def hunks(a,b):
    def tk(x):
        r=[]
        for i,part in enumerate(re.split(r'(data:image/[^"\')]+)',x)):
            if i%2: r.append(part)
            else: r+=re.findall(r'<[^>]*>|<[^>]*$|[^<]+',part)
        return r
    A=tk(a); B=tk(b)
    assert ''.join(A)==a and ''.join(B)==b
    offA=[0]
    for t in A: offA.append(offA[-1]+len(t))
    sm=difflib.SequenceMatcher(None,A,B,autojunk=False)
    out=[]
    for tag,i1,i2,j1,j2 in sm.get_opcodes():
        if tag=='equal': continue
        x=''.join(A[i1:i2]); y=''.join(B[j1:j2]); base=offA[i1]
        pre=0
        while pre<min(len(x),len(y)) and x[pre]==y[pre]: pre+=1
        suf=0
        while suf<min(len(x),len(y))-pre and x[len(x)-1-suf]==y[len(y)-1-suf]: suf+=1
        x2=x[pre:len(x)-suf]; y2=y[pre:len(y)-suf]; base+=pre
        if len(x2)<4000 and len(y2)<4000 and x2 and y2:
            s2=difflib.SequenceMatcher(None,x2,y2,autojunk=False)
            for t2,a1,a2,b1,b2 in s2.get_opcodes():
                if t2!='equal': out.append([base+a1,base+a2,y2[b1:b2]])
        else: out.append([base,base+len(x2),y2])
    # merge hunks closer than 6 chars
    m=[]
    for h in out:
        if m and h[0]-m[-1][1]<6:
            m[-1]=[m[-1][0],h[1],m[-1][2]+a[m[-1][1]:h[0]]+h[2]]
        else: m.append(h)
    return m
def ops(a,hs):
    o=[];pos=0
    for s,e,t in hs:
        l,r=s,e
        while True:
            anc=a[l:r]
            if anc and a.find(anc,pos)==l: break
            if l>pos and (r-e)>=(s-l) : l-=1
            elif r<len(a): r+=1
            elif l>pos: l-=1
            else: raise Exception('cannot anchor')
            if l>pos and a.find(a[l:r],pos)!=l and r<len(a) and (r-e)<(s-l): r+=1
        o.append([a[l:r],a[l:s]+t+a[e:r],'r']); pos=r
    return o
def apply(u,o):
    out=[];pos=0
    for a,t,m in o:
        i=u.find(a,pos); assert i!=-1,a[:40]
        out+=[u[pos:i],t]; pos=i+len(a)
    out.append(u[pos:]); return ''.join(out)
P={}; rev=open('/home/user/pv/review.txt','w')
old=json.load(open(G+'board/patches.json',encoding='utf-8'))
for p in PAGES:
    bf=G+'board/base/%s.html'%p
    if not os.path.exists(bf): shutil.copy(G+'site/%s.html'%p,bf)
    a=open(bf,encoding='utf-8').read(); b=open(G+'preview_tw/%s.html'%p,encoding='utf-8').read()
    site=open(G+'site/%s.html'%p,encoding='utf-8').read()
    hs=hunks(a,b); o=ops(a,hs)
    assert apply(a,o)==b, p
    mk=old['/'+p]['m'] if '/'+p in old else None
    if mk is None and '<!--tw1-->' in b: mk='<!--tw1-->'
    elif mk is None:
        mk='<!--tw1-->'; i=a.find('</head>'); assert 0<i<30000
        # put marker op in page order
        k=0
        while k<len(o) and a.find(o[k][0])<i: k+=1
        o.insert(k,['</head>','<!--tw1--></head>','r']); 
        b2=apply(a,o); assert b2==b.replace('</head>','<!--tw1--></head>',1); open(G+'preview_tw/%s.html'%p,'w',encoding='utf-8').write(b2); b=b2
    assert mk not in a and mk in b[:20000], (p,mk)
    P['/'+p]={'m':mk,'o':o}
    print(p,'ops',len(o),'json',len(json.dumps(o,ensure_ascii=False)))
    # review: only wording hunks vs current site file
    for s,e,t in hunks(site,b):
        rev.write(f'[{p}] …{site[max(0,s-14):s]}【{site[s:e]}→{t[:60]}】{site[e:e+14]}…\n'.replace('\n',' ')+'\n')
json.dump(P,open('/home/user/pv/patches_new.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print('total json',os.path.getsize('/home/user/pv/patches_new.json'))
