# Build 2026-12-17 (02:00 reread) guild page data + xlsx: roster_0217 (563), gear_0217 only (no 12-16 fallback), no rank shown,
# item levels from ForeverChanges (sources/fc_items/*.tsv + sources/ilvl_extra_*.tsv), cached in sources/item_levels.json.
import json, re, glob, sys
from collections import Counter, defaultdict
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter
G='/mnt/project-files/guild-gear/'; D=G+'2026-12-28/'
SLOTS=['head','neck','shoulder','back','chest','shirt','tabard','wrist','hands','waist','legs','feet','ring1','ring2','trinket1','trinket2','mainhand','offhand','ranged']
ZH=dict(zip(SLOTS,['頭','頸','肩','背','胸','襯衣','外袍','手腕','手','腰','腿','腳','戒指1','戒指2','飾品1','飾品2','主手','副手','遠程/聖物']))
GEAR=[s for s in SLOTS if s not in ('shirt','tabard')]
ENCH=['head','shoulder','back','chest','wrist','hands','legs','feet','mainhand']
QZH={'legendary':'傳說','epic':'史詩','rare':'精良','uncommon':'優秀','common':'普通','poor':'粗糙'}
QORD=['legendary','epic','rare','uncommon','common','poor']
QSC={'legendary':5,'epic':4,'rare':3,'uncommon':2,'common':1,'poor':0}
QCOL={'legendary':'FF8000','epic':'A335EE','rare':'0070DD','uncommon':'1EAA00','common':'555555','poor':'9D9D9D'}
roster=[json.loads(l) for l in open(D+'roster_1228.jsonl',encoding='utf-8') if l.strip()]
old={}
new={}
try: new={json.loads(l)['name']:json.loads(l) for l in open(D+'gear_1228.jsonl',encoding='utf-8') if l.strip()}
except FileNotFoundError: pass
rk={r['name']:r for r in roster}
L=[]; nnew=0
for r in roster:
    if r['level']!=60: continue
    g=new.get(r['name'])
    if g and 'error' not in g: nnew+=1
    else: g=old.get(r['name'])
    if not g or 'error' in g: continue
    g=json.loads(json.dumps(g)); g['rank']=r['rank']; g['level']=60; g['race']=r['race']; g['class']=r['class']
    L.append(g)
missing=[r['name'] for r in roster if r['level']==60 and r['name'] not in {x['name'] for x in L}]
# ---- item levels
fc={}; byname=defaultdict(set)
for f in sorted(glob.glob(G+'sources/fc_items/list*.tsv')):
    for l in open(f,encoding='utf-8'):
        p=l.rstrip('\n').split('\t')
        if len(p)>=3 and p[0].isdigit() and p[1].isdigit():
            fc[int(p[0])]=int(p[1]); byname[p[2].strip()].add((int(p[0]),int(p[1])))
for f in sorted(glob.glob(G+'sources/ilvl_extra_*.tsv')):
    for l in open(f,encoding='utf-8'):
        p=l.rstrip('\n').split('\t')
        if len(p)>=2 and p[0].strip().isdigit() and p[1].strip().isdigit(): fc[int(p[0])]=int(p[1])
src=json.load(open(G+'sources/item_sources.json',encoding='utf-8'))['items']
def ilvl_of(n):
    s=src.get(n)
    if s and s[3] and s[3] in fc: return fc[s[3]],s[3],'id'
    for cand in (n, n.split('之',1)[1] if '之' in n else None):
        if cand and cand in byname:
            lv={x[1] for x in byname[cand]}
            if len(lv)==1: x=sorted(byname[cand])[0]; return x[1],x[0],'name'
    return None,None,None
# quality normalise by majority
qc=defaultdict(Counter)
for r in L:
    for e in r['items'].values():
        if e: qc[e[0]][e[1]]+=1
fixq={k:v.most_common(1)[0][0] for k,v in qc.items() if len(v)>1 and v.most_common(2)[0][1]>v.most_common(2)[1][1]}
def ne(x):
    if not x: return None
    x=re.sub(r'^(附魔：)+','',x); return re.sub(r'\s+','',x)
IL={}
for r in L:
    for s,e in r['items'].items():
        if e:
            if e[0] in fixq: e[1]=fixq[e[0]]
            e[2]=ne(e[2])
            if e[0] not in IL: IL[e[0]]=ilvl_of(e[0])
json.dump({'generated':'2026-12-16','source':'foreverchanges.pro/zh-tw 物品清單與物品頁（Forever 1.60）','items':{k:{'ilvl':v[0],'id':v[1],'by':v[2]} for k,v in sorted(IL.items())}},open(G+'sources/item_levels.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
PZH={'Alchemy':'鍊金術','Blacksmithing':'鍛造','Enchanting':'附魔','Engineering':'工程學','Herbalism':'草藥學','Leatherworking':'製皮','Mining':'採礦','Skinning':'剝皮','Tailoring':'裁縫','Cooking':'烹飪','First Aid':'急救','Fishing':'釣魚'}
SECP=['Cooking','First Aid','Fishing']
def profs(r):
    p=[(a,b) for a,b in (r.get('professions') or [])]
    p.sort(key=lambda x:(x[0] in SECP, SECP.index(x[0]) if x[0] in SECP else -x[1]))
    return [[PZH.get(a,a),b,0 if a in SECP else 1] for a,b in p]
def mainspec(r):
    t=sorted(r.get('talents') or [],key=lambda x:-x[1]); return t[0][0] if t else ''
RANKS=['公會會長','階級 2','階級 3','階級 4','階級 5','階級 6','階級 7','階級 8','階級 9','階級 10']
def rord(x): return RANKS.index(x) if x in RANKS else 99
rows=[]
for r in L:
    it=r['items']; g=[it[s] for s in GEAR if it[s]]
    qn=Counter(e[1] for e in g)
    score=round(sum(QSC[e[1]] for e in g)/len(g),2) if g else 0
    enc=sum(1 for s in ENCH if it[s] and it[s][2])
    if it['offhand'] and it['offhand'][2]: enc+=1
    lv=[IL[e[0]][0] for e in g if IL[e[0]][0] is not None]
    ai=round(sum(lv)/len(lv),1) if lv else None
    rows.append(dict(r=r,qn=qn,score=score,enc=enc,spec=mainspec(r),ai=ai,nil=len(g)-len(lv),ng=len(g)))
# ---- xlsx
wb=Workbook(); hdr=Font(bold=True,color='FFFFFF'); hfill=PatternFill('solid',fgColor='333333')
def sheet(name,head,data,widths=None):
    ws=wb.create_sheet(name); ws.append(head)
    for c in ws[1]: c.font=hdr; c.fill=hfill; c.alignment=Alignment(horizontal='center')
    for d in data: ws.append(d)
    ws.freeze_panes='B2'
    for i,h in enumerate(head,1): ws.column_dimensions[get_column_letter(i)].width=(widths[i-1] if widths else max(8,min(28,len(str(h))*2+2)))
    return ws
wb.remove(wb.active)
head=['角色','種族','職業','主天賦','天賦點','專業','生命值','平均物品等級','史詩','精良','優秀','普通以下','品質分數','附魔件數']+[ZH[s] for s in SLOTS]
data=[];cols=[]
for x in sorted(rows,key=lambda x:(-(x['ai'] or 0))):
    r=x['r']; it=r['items']
    tal='/'.join(f"{a}{b}" for a,b in (r.get('talents') or []))
    row=[r['name'],r.get('race',''),r['class'],x['spec'],tal,'、'.join(f'{a} {b}' for a,b,_ in profs(r)),(r.get('stats') or {}).get('生命值'),x['ai'],x['qn']['epic']+x['qn']['legendary'],x['qn']['rare'],x['qn']['uncommon'],x['qn']['common']+x['qn']['poor'],x['score'],x['enc']]
    for s in SLOTS:
        e=it[s]
        if not e: row.append(''); continue
        lv=IL[e[0]][0]
        row.append(e[0]+(f"（{lv}）" if lv is not None else '')+(f"〔{e[2]}〕" if e[2] else ''))
    data.append(row); cols.append([None if not it[s] else it[s][1] for s in SLOTS])
ws=sheet('60級裝備',head,data,[18,10,8,10,16,40,8,10,6,6,6,8,8,8]+[24]*19)
for i,cq in enumerate(cols,2):
    for j,q in enumerate(cq):
        if q: ws.cell(i,15+j).font=Font(color=QCOL[q])
ws.auto_filter.ref=ws.dimensions
low=[r for r in roster if r['level']<60]
low.sort(key=lambda r:(-r['level'],rord(r['rank']),r['name']))
ws=sheet('1~59級名單',['角色','等級','種族','職業'],[[r['name'],r['level'],r['race'],r['class']] for r in low],[20,6,14,8]); ws.auto_filter.ref=ws.dimensions
by=defaultdict(list)
for x in rows: by[x['r']['class']].append(x)
def avg(v,d=2):
    v=[a for a in v if a is not None]; return round(sum(v)/len(v),d) if v else 0
data=[]
for c,xs in sorted(by.items(),key=lambda kv:-len(kv[1])):
    sp=Counter(x['spec'] for x in xs)
    data.append([c,len(xs),avg([x['ai'] for x in xs],1),avg([x['qn']['epic']+x['qn']['legendary'] for x in xs]),avg([x['qn']['rare'] for x in xs]),avg([x['qn']['uncommon'] for x in xs]),avg([x['score'] for x in xs]),avg([x['enc'] for x in xs]),'、'.join(f"{k or '未顯示'}{v}" for k,v in sp.most_common())])
data.append(['全體',len(rows),avg([x['ai'] for x in rows],1),avg([x['qn']['epic']+x['qn']['legendary'] for x in rows]),avg([x['qn']['rare'] for x in rows]),avg([x['qn']['uncommon'] for x in rows]),avg([x['score'] for x in rows]),avg([x['enc'] for x in rows]),''])
sheet('職業統計',['職業','60級人數','平均物品等級','平均史詩件','平均精良件','平均優秀件','平均品質分數','平均附魔件','主天賦分布'],data,[10,8,12,10,10,10,12,10,40])
# whole guild class distribution
cd=Counter(r['class'] for r in roster); c60=Counter(r['class'] for r in roster if r['level']==60)
sheet('全公會職業分布',['職業','全公會人數','佔比','60級','1~59級'],[[c,n,f"{round(100*n/len(roster),1)}%",c60[c],n-c60[c]] for c,n in cd.most_common()]+[['合計',len(roster),'100%',sum(c60.values()),len(roster)-sum(c60.values())]],[10,10,8,8,8])
rc=Counter(r['rank'] for r in roster)
data=[]
for s in SLOTS:
    c=Counter((x['r']['items'][s] or [None,'(空)'])[1] for x in rows); n=len(rows)
    data.append([ZH[s]]+[c[q] for q in QORD]+[c['(空)'],f"{round(100*(c['epic']+c['legendary'])/n)}%",f"{round(100*(c['epic']+c['legendary']+c['rare'])/n)}%"])
sheet('部位品質',['部位']+[QZH[q] for q in QORD]+['空','史詩以上比例','精良以上比例'],data,[10,6,6,6,6,6,6,6,12,12])
data=[]
for lab,ks in [(ZH[s],[s]) for s in GEAR if s not in('ring1','ring2','trinket1','trinket2')]+[('戒指',['ring1','ring2']),('飾品',['trinket1','trinket2'])]:
    c=Counter(); qq={}
    for x in rows:
        for k in ks:
            e=x['r']['items'][k]
            if e: c[e[0]]+=1; qq[e[0]]=e[1]
    for i,(k,v) in enumerate(c.most_common(10),1): data.append([lab,i,k,IL[k][0],QZH[qq[k]],v])
ws=sheet('熱門裝備',['部位','排名','裝備','物品等級','品質','人數'],data,[10,6,26,8,8,6])
for i,d in enumerate(data,2):
    q=[k for k,v in QZH.items() if v==d[4]][0]; ws.cell(i,3).font=Font(color=QCOL[q])
data=[]
for s in ENCH+['offhand']:
    has=[x['r']['items'][s] for x in rows if x['r']['items'][s]]
    en=Counter(e[2] for e in has if e[2])
    data.append([ZH[s],len(has),sum(en.values()),f"{round(100*sum(en.values())/len(has))}%" if has else '-','、'.join(f"{k}×{v}" for k,v in en.most_common(5))])
sheet('附魔覆蓋',['部位','有裝備人數','有附魔人數','附魔率','最常見附魔（前5）'],data,[10,10,10,8,80])
gi=[n for n,v in IL.items() if v[0] is not None]
nslots=sum(x['ng'] for x in rows); nslots_il=nslots-sum(x['nil'] for x in rows)
ws=wb.create_sheet('說明')
notes=[f'公會 羅斯福路四段一號｜{len(roster)} 人｜聯盟・PvP・建立於 2026｜資料來源：魔獸世界：永恆 台灣區英雄榜（軍械庫）',
 f'名單：2026-12-28 凌晨（台灣 03:01～04:58）重讀，{len(roster)} 人，60 級 {sum(1 for r in roster if r["level"]==60)} 人，1~59 級 {len(low)} 人。1~59 級只列名單，沒有讀裝備。',
 f'裝備統計只算 60 級 {len(rows)} 人，全部是 2026-12-28 凌晨（台灣 03:01～04:58）重讀的裝備，天地 無用在 2026-12-29 00:08 又重讀一次。英雄榜顯示的是角色上次登出時穿的裝備。'+(f'沒有裝備資料：{"、".join(missing)}。' if missing else ''),
 f'物品等級：查自 ForeverChanges（foreverchanges.pro）的永恆 1.60 物品資料，依物品編號對照，沒有編號的用名稱對照。60 級身上 {len(IL)} 種裝備（不含襯衣、外袍）有 {len(gi)} 種查到物品等級，佔全部裝備欄的 {round(100*nslots_il/nslots)}%。查不到的不顯示，也不算進平均。',
 '平均物品等級＝17 個裝備欄（不含襯衣、外袍）中查得到物品等級的裝備平均；空欄不算。釣竿、任務道具等低等物品照實計入。',
 '品質由頁面上裝備名稱的顏色判讀；少數沒有顯示名稱的副手是看圖示邊框顏色。'+(f'同一件裝備被讀成不同品質的 {len(fixq)} 件，已依多數統一。' if fixq else ''),
 '品質分數＝17 個裝備欄的平均：史詩4、精良3、優秀2、普通1、粗糙0。附魔件數計算 頭、肩、背、胸、手腕、手、腿、腳、主手、副手（盾）。',
 '全公會職業分布用名單全部成員計算，不只 60 級。']
for t in notes: ws.append([t])
ws.column_dimensions['A'].width=130
wb.move_sheet('說明',offset=-(len(wb.worksheets)-1))
out=D+'公會裝備統計_60級_2026-12-28.xlsx'; wb.save(out); print(out)
# ---- page data
QL=['poor','common','uncommon','rare','epic','legendary']
m60=[]
for x in rows:
    r=x['r']
    m60.append({'n':r['name'],'l':60,'r':r.get('race',''),'c':r['class'],'s':x['spec'],'rk':r['rank'],'ro':rord(r['rank']),
      't':'/'.join(f"{a}{b}" for a,b in (r.get('talents') or [])),'hp':(r.get('stats') or {}).get('生命值'),
      'e':x['qn']['epic']+x['qn']['legendary'],'b':x['qn']['rare'],'g':x['qn']['uncommon'],'w':x['qn']['common']+x['qn']['poor'],
      'sc':x['score'],'en':x['enc'],'ai':x['ai'],'ni':x['nil'],'pf':profs(r),
      'i':[None if not r['items'][s] else [r['items'][s][0],QL.index(r['items'][s][1]),r['items'][s][2],IL[r['items'][s][0]][0]] for s in SLOTS]})
mlow=[{'n':r['name'],'l':r['level'],'r':r['race'],'c':r['class'],'rk':r['rank'],'ro':rord(r['rank'])} for r in low]
tabs={w.title:[[c.value for c in row] for row in w.iter_rows()] for w in wb.worksheets if w.title in ('職業統計',)}
SRC={k:[v[0],v[1],v[3]] for k,v in src.items()}
# ---- items worn now without a source: say so on the page, and list them (2026-12-28: they used to stay blank silently)
gap={}
for x in rows:
    for s in GEAR:
        e=x['r']['items'][s]
        if e and (e[0] not in src or src[e[0]][1]=='n'):
            g=gap.setdefault(e[0],[QORD.index(e[1]),e[1],s,IL[e[0]][1],0,x['r']['name']]); g[4]+=1
for k,g in gap.items():
    if k not in SRC: SRC[k]=['出處待查','n',g[3] or 0]
import os
os.makedirs(D+'sources-gap',exist_ok=True)
with open(D+'sources-gap/missing_sources.tsv','w',encoding='utf-8') as f:
    f.write('quality\tslot\tname\tid\twearers\ta_wearer\n')
    for k,g in sorted(gap.items(),key=lambda kv:(kv[1][0],-kv[1][4],kv[0])): f.write('\t'.join(map(str,[g[1],g[2],k,g[3] or '',g[4],g[5]]))+'\n')
gc=Counter(g[1] for g in gap.values())
print('!! ITEMS WITHOUT SOURCE:',dict(gc),'-> '+D+'sources-gap/missing_sources.tsv ; look them up and add to sources/item_sources.json (method: tools/sources_1228.py header) before publishing')
print('!! EPIC/LEGENDARY without source:',[k for k,g in gap.items() if g[1] in('epic','legendary')])
nn=sum(1 for v in src.values() if v[1]=='n')
notes.append(f'裝備出處：查自阿莫比（wowamobi.com）物品資料庫，優先用阿莫比玩家在永恆實際記到的掉落、任務和商人；沒有玩家記錄的用經典版參考資料（標「經典版資料」）；阿莫比沒有的查 MetaForge；新團本、套裝和 PvP 紫裝查自 ForeverChanges、wowf.io、Method.gg 和 Wowhead。百分比是掉落機率。點出處可開 ForeverChanges 的物品頁。')
guild={'n':len(roster),'n60':len([r for r in roster if r['level']==60]),'faction':'聯盟','type':'PvP','founded':'2026',
       'classes':[[c,n,c60[c]] for c,n in cd.most_common()],'ranks':[[k,rc[k]] for k in sorted(rc,key=rord)],'read':'2026-12-28'}
json.dump({'slots':[ZH[s] for s in SLOTS],'members':m60,'low':mlow,'guild':guild,'tables':tabs,'notes':notes,'src':SRC},open('/home/user/work/data8.json','w',encoding='utf-8'),ensure_ascii=False)
print('lv60 rows',len(rows),'new',nnew,'missing',missing,'items',len(IL),'with ilvl',len(gi),'slot cover',nslots_il,nslots,'fixq',len(fixq))
print('ilvl range',min(x['ai'] for x in rows if x['ai']),max(x['ai'] for x in rows if x['ai']))
