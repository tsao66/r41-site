# Build the homepage data + xlsx from the Blizzard API pull (Worker r41-armory, modes hroster+home). Item levels BY ITEM ID.
# usage: build9.py <outdir> <home_pull.json> <live index.html> <YYYY-MM-DD> <HH:MM～HH:MM>
#   home_pull.json = {"roster":[[slug,name,surname,level,class,race,cid]...],"jobs":[{"k","state","data","err","upd"}...]}
#   live index.html = the page now online: 天地 無用 (KEEP) and Lv60s the API answers 404 for keep their entry from it.
import json, re, glob, sys, datetime
from collections import Counter, defaultdict
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter
G='/mnt/project-files/guild-gear/'; D=sys.argv[1].rstrip('/')+'/'; DAY=sys.argv[4]; WHEN=sys.argv[5]
KEEP={'天地 無用':'2026-12-29 00:08'}  # Jimmy 12-29: 「保留昨晚這套」, until he asks to change it
SLOTS=['head','neck','shoulder','back','chest','shirt','tabard','wrist','hands','waist','legs','feet','ring1','ring2','trinket1','trinket2','mainhand','offhand','ranged']
ZH=dict(zip(SLOTS,['頭','頸','肩','背','胸','襯衣','外袍','手腕','手','腰','腿','腳','戒指1','戒指2','飾品1','飾品2','主手','副手','遠程/聖物']))
GEAR=[s for s in SLOTS if s not in ('shirt','tabard')]
ENCH=['head','shoulder','back','chest','wrist','hands','legs','feet','mainhand']
QZH={'legendary':'傳說','epic':'史詩','rare':'精良','uncommon':'優秀','common':'普通','poor':'粗糙'}
QORD=['legendary','epic','rare','uncommon','common','poor']
QSC={'legendary':5,'epic':4,'rare':3,'uncommon':2,'common':1,'poor':0}
QCOL={'legendary':'FF8000','epic':'A335EE','rare':'0070DD','uncommon':'1EAA00','common':'555555','poor':'9D9D9D'}
CL={1:'戰士',2:'聖騎士',3:'獵人',4:'盜賊',5:'牧師',7:'薩滿',8:'法師',9:'術士',11:'德魯伊'}
RC={1:'人類',3:'矮人',4:'夜精靈',7:'地精',95:'高天盟天裔精靈'}
API='HEAD NECK SHOULDER BACK CHEST SHIRT TABARD WRIST HANDS WAIST LEGS FEET FINGER_1 FINGER_2 TRINKET_1 TRINKET_2 MAIN_HAND OFF_HAND RANGED'.split()
P=json.load(open(sys.argv[2],encoding='utf-8')); J={j['k']:j for j in P['jobs']}
h=open(sys.argv[3],encoding='utf-8',newline='').read(); i=h.index('>',h.index('<script id="data"'))+1; LIVE=json.loads(h[i:h.index('</script>',i)])
OLD={m['n']:m for m in LIVE['members']}
byid={}; byname=defaultdict(set)
for f in sorted(glob.glob(G+'sources/fc_items/list*.tsv'))+sorted(glob.glob(G+'sources/ilvl_extra_*.tsv')):
    for l in open(f,encoding='utf-8'):
        p=l.rstrip('\n').split('\t')
        if len(p)>=2 and p[0].strip().isdigit() and p[1].strip().isdigit():
            byid[int(p[0])]=int(p[1])
            if len(p)>2: byname[p[2].strip()].add(int(p[1]))
for v in json.load(open(G+'sources/item_levels.json',encoding='utf-8'))['items'].values():
    if v.get('id') and v.get('ilvl') is not None: byid.setdefault(v['id'],v['ilvl'])
for f in ('top100/ilvl_api_extra.json','sources/item_levels_by_id.json'):
    try: byid.update({int(k):v for k,v in json.load(open(G+f)).items()})
    except FileNotFoundError: pass
PZH={'Alchemy':'鍊金術','Blacksmithing':'鍛造','Enchanting':'附魔','Engineering':'工程學','Herbalism':'草藥學','Leatherworking':'製皮','Mining':'採礦','Skinning':'剝皮','Tailoring':'裁縫','Cooking':'烹飪','First Aid':'急救','Fishing':'釣魚'}
PID={171:'鍊金術',164:'鍛造',333:'附魔',202:'工程學',182:'草藥學',165:'製皮',186:'採礦',393:'剝皮',197:'裁縫',185:'烹飪',129:'急救',356:'釣魚'}
SECP=['烹飪','急救','釣魚']
QLO=['poor','common','uncommon','rare','epic','legendary']
def level(x):   # by id; only an id we don't know falls back to the name, and only when every item of that name has one level
    if x['id'] in byid: return byid[x['id']]
    for c in (x['n'], x['n'].split('之',1)[1] if '之' in x['n'] else None):
        if c and len(byname.get(c,()))==1: viname[x['id']]=x['n']; return next(iter(byname[c]))
viname={}
def ne(x): return re.sub(r'\s+','',re.sub(r'^(附魔：)+','',x)) if x else None
def frozen(m):
    it={s:(None if not e else [e[0],QLO[e[1]],e[2],e[3],None]) for s,e in zip(SLOTS,m['i'])}
    tal=[[a,int(b)] for a,b in re.findall(r'([^\d/]+)(\d+)',m['t'])]
    return dict(items=it,talents=tal,stats={'生命值':m['hp']},pf=m['pf'],ll=m.get('ll',''),st=m.get('st'))   # numbers of the same record travel with it
TW=datetime.timezone(datetime.timedelta(hours=8)); clock=lambda ms: datetime.datetime.fromtimestamp(ms/1000,TW).strftime('%Y-%m-%d %H:%M')
def numbers(s):   # [armor,[melee,ranged,spell hit %],[melee,ranged,spell crit %],healing,[fire,frost,nature,shadow,arcane],shifted?]
    if not s or s.get('ar') is None: return None
    r=lambda a:[None if x is None else round(x,1) for x in a]
    return [s['ar'],r(s['hit']),r(s['cr']),s['heal'],s['res'],0 if s.get('pt')=='法力' else 1]
READ=clock(max([P['at']]+[j['upd'] for j in P['jobs'] if j.get('upd')])); nostat=[]
roster=[];L=[];kept=[];missing=[];noprof=[];oldprof=[];unk={};odd=Counter()
for slug,n,sn,lvl,c,ra,cid in P['roster']:
    j=J.get(slug); d=json.loads(j['data']) if j and j.get('data') else None
    name=(d or {}).get('n') or ' '.join(x for x in (n,sn) if x)
    if ra not in RC or c not in CL: odd[(ra,c)]+=1
    r=dict(name=name,level=lvl,race=RC.get(ra,''),**{'class':CL.get(c,'')},rank=''); roster.append(r)
    if lvl!=60: continue
    if name in KEEP: L.append({**r,**frozen(OLD[name]),'no':f"裝備和生命是 {KEEP[name]} 的紀錄，那時沒有讀其他數值和上線時間，所以先空著。"}); continue
    if not d or d['lvl']!=60:
        if name in OLD: o=frozen(OLD[name]); L.append({**r,**o,'no':'官方這次查不到這個角色，沿用上次讀到的資料'+('。' if o['st'] else '，沒有的數值先空著。')}); kept.append(name)
        else: missing.append(name)
        continue
    it={s:None for s in SLOTS}
    for x in d['items']:
        if x['s'] not in API: continue
        l=level(x)
        if l is None and x['s'] not in('SHIRT','TABARD'): unk.setdefault(x['id'],[x['n'],x['q'],0,name])[2]+=1
        it[SLOTS[API.index(x['s'])]]=[x['n'],x['q'].lower() if x['q'].lower() in QLO else 'common','、'.join(ne(e[1]) for e in x['e'] if e[0]=='PERMANENT' and e[1]) or None,l,x['id']]
    pf=[[PID.get(p[0]) or PZH.get(p[1],p[1]),p[2]] for p in (d.get('prof') or []) if p[2] is not None]
    if pf: pf=[[a,b,0 if a in SECP else 1] for a,b in sorted(pf,key=lambda x:(x[0] in SECP,SECP.index(x[0]) if x[0] in SECP else -x[1]))]
    elif OLD.get(name,{}).get('pf'): pf=OLD[name]['pf']; oldprof.append(name)
    else: noprof.append(name)
    L.append({**r,'items':it,'talents':[[a,b] for a,b,act in (d['spec'] or []) if act is not False and b],'stats':{'生命值':(d.get('st') or {}).get('hp')},'pf':pf,'ll':clock(d['seen']) if d.get('seen') else '','st':numbers(d.get('st'))})
    if not L[-1]['st'] or not L[-1]['ll']: nostat.append(name)
assert len({r['name'] for r in roster})==len(roster),'duplicate names'
src=json.load(open(G+'sources/item_sources.json',encoding='utf-8'))['items']
IL={}   # by name, for the popular-items sheet: the level most wearers have
_c=defaultdict(Counter);_i={}
for r in L:
    for s,e in r['items'].items():
        if e: _c[e[0]][e[3]]+=1; _i[e[0]]=e[4] or _i.get(e[0])
for k,c in _c.items(): IL[k]=(c.most_common(1)[0][0],_i[k],'id')
def profs(r): return r['pf']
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
    lv=[e[3] for e in g if e[3] is not None]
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
head=['角色','種族','職業','主天賦','天賦點','專業','最後上線','生命值','護甲','近戰命中%','遠程命中%','法術命中%','近戰爆擊%','遠程爆擊%','法術爆擊%','治療加成','火焰抗性','冰霜抗性','自然抗性','暗影抗性','秘法抗性','平均物品等級','史詩','精良','優秀','普通以下','品質分數','附魔件數']+[ZH[s] for s in SLOTS]
data=[];cols=[]
flat=lambda t:[t[0],*t[1],*t[2],t[3],*t[4]] if t else [None]*13
for x in sorted(rows,key=lambda x:(-(x['ai'] or 0))):
    r=x['r']; it=r['items']
    tal='/'.join(f"{a}{b}" for a,b in (r.get('talents') or []))
    row=[r['name'],r.get('race',''),r['class'],x['spec'],tal,'、'.join(f'{a} {b}' for a,b,_ in profs(r)),r.get('ll') or None,(r.get('stats') or {}).get('生命值'),*flat(r.get('st')),x['ai'],x['qn']['epic']+x['qn']['legendary'],x['qn']['rare'],x['qn']['uncommon'],x['qn']['common']+x['qn']['poor'],x['score'],x['enc']]
    for s in SLOTS:
        e=it[s]
        if not e: row.append(''); continue
        lv=e[3]
        row.append(e[0]+(f"（{lv}）" if lv is not None else '')+(f"〔{e[2]}〕" if e[2] else ''))
    data.append(row); cols.append([None if not it[s] else it[s][1] for s in SLOTS])
ws=sheet('60級裝備',head,data,[18,10,8,10,16,40,17,8]+[10]*13+[10,6,6,6,8,8,8]+[24]*19)
for i,cq in enumerate(cols,2):
    for j,q in enumerate(cq):
        if q: ws.cell(i,29+j).font=Font(color=QCOL[q])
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
NUM=f'數值讀取時間：{DAY} {WHEN}（台灣）。最後上線、生命、護甲、命中、爆擊、治療加成和抗性是角色上次登出時的數字，會跟著當時的裝備和天賦變動。德魯伊是沒變身時的數字，護甲不含熊形態。'
notes=[f'公會 羅斯福路四段一號｜{len(roster)} 人｜聯盟・PvP・建立於 2026｜資料來源：暴雪官方（魔獸世界：永恆 台灣區）',
 f'名單：{DAY}（台灣 {WHEN}）重讀，{len(roster)} 人，60 級 {sum(1 for r in roster if r["level"]==60)} 人，1~59 級 {len(low)} 人。1~59 級只列名單，沒有讀裝備。',
 f'裝備統計只算 60 級 {len(rows)} 人，是 {DAY}（台灣 {WHEN}）重讀的裝備'+'，'.join(['']+[f'{k} 是 {v} 的裝備' for k,v in KEEP.items()])+(f'，另有 {len(kept)} 人官方這次查不到，保留上次讀到的裝備' if kept else '')+'。顯示的是角色上次登出時穿的裝備。'+(f'沒有裝備資料：{"、".join(missing)}。' if missing else ''),
 f'物品等級：查自 ForeverChanges（foreverchanges.pro）的永恆 1.60 物品資料，依物品編號對照，同名但等級不同的裝備會分開算。佔全部裝備欄的 {round(100*nslots_il/nslots)}% 查到物品等級。查不到的不顯示，也不算進平均。',
 NUM,
 '平均物品等級＝17 個裝備欄（不含襯衣、外袍）中查得到物品等級的裝備平均；空欄不算。釣竿、任務道具等低等物品照實計入。',
 '品質分數＝17 個裝備欄的平均：史詩4、精良3、優秀2、普通1、粗糙0。附魔件數計算 頭、肩、背、胸、手腕、手、腿、腳、主手、副手（盾）。',
 '全公會職業分布用名單全部成員計算，不只 60 級。']
for t in notes: ws.append([t])
ws.column_dimensions['A'].width=130
wb.move_sheet('說明',offset=-(len(wb.worksheets)-1))
out=D+f'公會裝備統計_60級_{DAY}.xlsx'; wb.save(out); print(out)
# ---- page data
QL=['poor','common','uncommon','rare','epic','legendary']
m60=[]
for x in rows:
    r=x['r']
    m60.append({'n':r['name'],'l':60,'r':r.get('race',''),'c':r['class'],'s':x['spec'],'rk':r['rank'],'ro':rord(r['rank']),
      't':'/'.join(f"{a}{b}" for a,b in (r.get('talents') or [])),'hp':(r.get('stats') or {}).get('生命值'),
      'e':x['qn']['epic']+x['qn']['legendary'],'b':x['qn']['rare'],'g':x['qn']['uncommon'],'w':x['qn']['common']+x['qn']['poor'],
      'sc':x['score'],'en':x['enc'],'ai':x['ai'],'ni':x['nil'],'pf':profs(r),'ll':r.get('ll') or '','st':r.get('st'),**({'no':r['no']} if r.get('no') else {}),
      'i':[None if not r['items'][s] else [r['items'][s][0],QL.index(r['items'][s][1]),r['items'][s][2],r['items'][s][3]] for s in SLOTS]})
mlow=[{'n':r['name'],'l':r['level'],'r':r['race'],'c':r['class'],'rk':r['rank'],'ro':rord(r['rank'])} for r in low]
tabs={w.title:[[c.value for c in row] for row in w.iter_rows()] for w in wb.worksheets if w.title in ('職業統計',)}
SRC={k:[v[0],v[1],v[3]] for k,v in src.items()}
# ---- items worn now without a source: say so on the page, and list them (2026-12-28: they used to stay blank silently)
gap={}
for x in rows:
    for s in GEAR:
        e=x['r']['items'][s]
        if e and (e[0] not in src or src[e[0]][1]=='n'):
            g=gap.setdefault(e[0],[QORD.index(e[1]),e[1],s,e[4] or IL[e[0]][1],0,x['r']['name']]); g[4]+=1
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
       'classes':[[c,n,c60[c]] for c,n in cd.most_common()],'ranks':[[k,rc[k]] for k in sorted(rc,key=rord)],'read':DAY,'at':READ}
json.dump({'slots':[ZH[s] for s in SLOTS],'members':m60,'low':mlow,'guild':guild,'tables':tabs,'notes':notes,'src':SRC},open('/home/user/work/data9.json','w',encoding='utf-8'),ensure_ascii=False)
json.dump(unk,open(D+'unknown_levels.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
print('roster',len(roster),'lv60',sum(r['level']==60 for r in roster),'rows',len(rows),'kept from live (404)',kept,'missing',missing,'odd',dict(odd))
print('professions: kept old',oldprof,'none',noprof); print('without numbers or last login (besides kept/pinned):',nostat); print('unknown item levels',len(unk),sum(v[2] for v in unk.values()),'slot cover',nslots_il,nslots)
print('levels taken by name',len(viname),viname)
print('names worn in 2 levels',{k:dict(c) for k,c in _c.items() if len([x for x in c if x])>1})
print('ilvl range',min(x['ai'] for x in rows if x['ai']),max(x['ai'] for x in rows if x['ai']),[(x['r']['name'],x['ai']) for x in rows if x['r']['name'] in KEEP])
