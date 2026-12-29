# usage: mkidx9.py <live index.html> <out index.html> <out page-data.json>   (reads /home/user/work/data9.json; swaps only the data block)
import json,re,sys
d=json.load(open('/home/user/work/data9.json',encoding='utf-8'))
for m in d['members']+d['low']: m.pop('rk',None); m.pop('ro',None)
d['guild'].pop('ranks',None)
worn={e[0] for x in d['members'] for e in x['i'] if e}; d['src']={k:v for k,v in d['src'].items() if k in worn}
js=json.dumps(d,ensure_ascii=False,separators=(',',':')); assert '階級' not in js and '</script' not in js
h=open(sys.argv[1],newline='',encoding='utf-8').read(); assert 'class="nw' not in h and 'gear(m)+stat(m)' in h  # .nw = blinking NEW badge injected by _worker.js; stats strip stays at the bottom
i=h.index('>',h.index('<script id="data"'))+1; j=h.index('</script>',i); old=json.loads(h[i:j])
# the intro line above the raids has its own read date, outside the data block
time=re.search(r'（台灣 \d\d:\d\d～(\d\d:\d\d)）重讀',d['notes'][1]).group(1)
head,k=re.subn(r'(取自英雄榜，)\d{4}-\d\d-\d\d [^，]{1,8}讀取',lambda m:f"{m[1]}{d['guild']['read']} {time} 讀取",h[:i]); assert k==1
open(sys.argv[3],'w',encoding='utf-8').write(js); open(sys.argv[2],'w',newline='',encoding='utf-8').write(head+js+h[j:])
assert set(old)==set(d) and set(old['members'][0])-{'no'}<=set(d['members'][0]) and set(old['low'][0])==set(d['low'][0])
A={m['n']:m for m in old['members']};B={m['n']:m for m in d['members']};LA=set(A)|{m['n'] for m in old['low']};LB=set(B)|{m['n'] for m in d['low']}
print('members',len(LA),'->',len(LB),'joined',len(LB-LA),'left',len(LA-LB),'| lv60',len(A),'->',len(B),'new60',sorted(set(B)-set(A)),'gone60',sorted(set(A)-set(B)))
print('gear changed',sum(A[n]['i']!=B[n]['i'] for n in B if n in A))
av=lambda D,k:round(sum(m[k] or 0 for m in D.values())/len(D),2)
for k in('ai','e','en'): print(k,av(A,k),av(B,k))
same=lambda n:all(A[n][k]==B[n][k] for k in('i','hp','ai','t','pf','s'))
print('天地 same',same('天地 無用'),'bytes',len((head+js+h[j:]).encode())); print(sorted([(m['ai'],n) for n,m in B.items() if m['ai']])[:4],sorted([(m['ai'],n) for n,m in B.items() if m['ai']])[-4:]); print(d['notes'][:4])
