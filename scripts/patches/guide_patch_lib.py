import re,json,difflib
B='/mnt/project-files/guild-gear/board/base/'
def get_patch(wsrc):
    m=re.search(r'^const PATCH = (.*);$',wsrc,re.M); return json.loads(m.group(1))
def set_patch(wsrc,P):
    lit=json.dumps(P,ensure_ascii=False,separators=(',',':'))
    w2,c=re.subn(r'^const PATCH = .*;$',lambda m:'const PATCH = '+lit+';',wsrc,count=1,flags=re.M); assert c==1; return w2
def apply(u,spec):
    if spec['m'] in u[:32768]: return u
    out=[];pos=0
    for a,t,m in spec['o']:
        i=u.find(a,pos)
        if i==-1: continue
        cut=i+len(a) if m=='a' else i
        out+=[u[pos:cut],t]; pos=i if m=='b' else i+len(a)
    out.append(u[pos:]); return ''.join(out)
def tk(x):
    r=[]
    for i,part in enumerate(re.split(r'(data:image/[^"\')]+)',x)):
        if i%2: r.append(part)
        else: r+=re.findall(r'<[^>]*>|<[^>]*$|[^<]+',part)
    return r
def hunks(a,b):
    A=tk(a); B_=tk(b); assert ''.join(A)==a and ''.join(B_)==b
    offA=[0]
    for t in A: offA.append(offA[-1]+len(t))
    sm=difflib.SequenceMatcher(None,A,B_,autojunk=False); out=[]
    for tag,i1,i2,j1,j2 in sm.get_opcodes():
        if tag=='equal': continue
        x=''.join(A[i1:i2]); y=''.join(B_[j1:j2]); base=offA[i1]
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
    m=[]
    for h in out:
        if m and h[0]-m[-1][1]<6: m[-1]=[m[-1][0],h[1],m[-1][2]+a[m[-1][1]:h[0]]+h[2]]
        else: m.append(h)
    return m
def ops(a,hs):
    o=[];pos=0
    for s,e,t in hs:
        l,r=s,e
        while True:
            anc=a[l:r]
            if anc and a.find(anc,pos)==l: break
            if l>pos and (r-e)>=(s-l): l-=1
            elif r<len(a): r+=1
            elif l>pos: l-=1
            else: raise Exception('cannot anchor')
            if l>pos and a.find(a[l:r],pos)!=l and r<len(a) and (r-e)<(s-l): r+=1
        o.append([a[l:r],a[l:s]+t+a[e:r],'r']); pos=r
    return o
def make_spec(base,target,marker):
    o=ops(base,hunks(base,target)); spec={'m':marker,'o':o}
    assert apply(base,spec)==target; assert marker not in base[:32768] and marker in target[:32768]
    return spec
def base(p): return open(B+p+'.html',encoding='utf-8',newline='').read()
