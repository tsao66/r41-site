import json, re, sys
from collections import Counter, defaultdict
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter
D='/mnt/project-files/guild-gear/2026-12-16/'
L=[json.loads(l) for l in open(D+'gear.jsonl',encoding='utf-8') if l.strip()]
SLOTS=['head','neck','shoulder','back','chest','shirt','tabard','wrist','hands','waist','legs','feet','ring1','ring2','trinket1','trinket2','mainhand','offhand','ranged']
ZH=dict(zip(SLOTS,['頭','頸','肩','背','胸','襯衣','外袍','手腕','手','腰','腿','腳','戒指1','戒指2','飾品1','飾品2','主手','副手','遠程/聖物']))
GEAR=[s for s in SLOTS if s not in ('shirt','tabard')]
ENCH=['head','shoulder','back','chest','wrist','hands','legs','feet','mainhand']
QZH={'legendary':'傳說','epic':'史詩','rare':'精良','uncommon':'優秀','common':'普通','poor':'粗糙'}
QORD=['legendary','epic','rare','uncommon','common','poor']
QSC={'legendary':5,'epic':4,'rare':3,'uncommon':2,'common':1,'poor':0}
QCOL={'legendary':'FF8000','epic':'A335EE','rare':'0070DD','uncommon':'1EAA00','common':'555555','poor':'9D9D9D'}
# normalise quality by majority per item name
qc=defaultdict(Counter)
for r in L:
    for e in r['items'].values():
        if e: qc[e[0]][e[1]]+=1
fixq={k:v.most_common(1)[0][0] for k,v in qc.items() if len(v)>1 and v.most_common(2)[0][1]>v.most_common(2)[1][1]}
def ne(x):
    if not x: return None
    x=re.sub(r'^(附魔：)+','',x); return re.sub(r'\s+','',x)
for r in L:
    for s,e in r['items'].items():
        if e:
            if e[0] in fixq: e[1]=fixq[e[0]]
            e[2]=ne(e[2])
def mainspec(r):
    t=sorted(r.get('talents') or [],key=lambda x:-x[1]); return t[0][0] if t else ''
rows=[]
for r in L:
    it=r['items']; g=[it[s] for s in GEAR if it[s]]
    qn=Counter(e[1] for e in g)
    score=round(sum(QSC[e[1]] for e in g)/len(g),2) if g else 0
    enc=sum(1 for s in ENCH if it[s] and it[s][2])
    encable=sum(1 for s in ENCH if it[s])
    if it['offhand'] and it['offhand'][2]: enc+=1
    rows.append(dict(r=r,qn=qn,score=score,enc=enc,spec=mainspec(r)))
wb=Workbook(); hdr=Font(bold=True,color='FFFFFF'); hfill=PatternFill('solid',fgColor='333333')
def sheet(name,head,data,widths=None):
    ws=wb.create_sheet(name); ws.append(head)
    for c in ws[1]: c.font=hdr; c.fill=hfill; c.alignment=Alignment(horizontal='center')
    for d in data: ws.append(d)
    ws.freeze_panes='B2'
    for i,h in enumerate(head,1): ws.column_dimensions[get_column_letter(i)].width=(widths[i-1] if widths else max(8,min(28,len(str(h))*2+2)))
    return ws
wb.remove(wb.active)
# 1 總表
head=['角色','等級','種族','職業','主天賦','天賦點','生命值','史詩','精良','優秀','普通以下','品質分數','附魔件數']+[ZH[s] for s in SLOTS]
data=[];cols=[]
for x in sorted(rows,key=lambda x:(-x['r']['level'],-x['score'])):
    r=x['r']; it=r['items']
    tal='/'.join(f"{a}{b}" for a,b in (r.get('talents') or []))
    row=[r['name'],r['level'],r.get('race',''),r['class'],x['spec'],tal,(r.get('stats') or {}).get('生命值'),x['qn']['epic']+x['qn']['legendary'],x['qn']['rare'],x['qn']['uncommon'],x['qn']['common']+x['qn']['poor'],x['score'],x['enc']]
    for s in SLOTS:
        e=it[s]; row.append('' if not e else e[0]+(f"〔{e[2]}〕" if e[2] else ''))
    data.append(row); cols.append([None if not it[s] else it[s][1] for s in SLOTS])
ws=sheet('總表',head,data,[18,6,10,8,10,16,8,6,6,6,8,8,8]+[22]*19)
for i,cq in enumerate(cols,2):
    for j,q in enumerate(cq):
        if q: ws.cell(i,14+j).font=Font(color=QCOL[q])
ws.auto_filter.ref=ws.dimensions
# 2 職業
by=defaultdict(list)
for x in rows: by[x['r']['class']].append(x)
data=[]
def avg(v): return round(sum(v)/len(v),2) if v else 0
for c,xs in sorted(by.items(),key=lambda kv:-len(kv[1])):
    sp=Counter(x['spec'] for x in xs)
    data.append([c,len(xs),sum(1 for x in xs if x['r']['level']==60),avg([x['qn']['epic']+x['qn']['legendary'] for x in xs]),avg([x['qn']['rare'] for x in xs]),avg([x['qn']['uncommon'] for x in xs]),avg([x['score'] for x in xs]),avg([x['enc'] for x in xs]),'、'.join(f"{k}{v}" for k,v in sp.most_common())])
allx=rows
data.append(['全體',len(allx),sum(1 for x in allx if x['r']['level']==60),avg([x['qn']['epic']+x['qn']['legendary'] for x in allx]),avg([x['qn']['rare'] for x in allx]),avg([x['qn']['uncommon'] for x in allx]),avg([x['score'] for x in allx]),avg([x['enc'] for x in allx]),''])
sheet('職業統計',['職業','人數','60級','平均史詩件','平均精良件','平均優秀件','平均品質分數','平均附魔件','主天賦分布'],data,[10,6,6,10,10,10,12,10,40])
# 3 部位品質
data=[]
for s in SLOTS:
    c=Counter((x['r']['items'][s] or [None,'(空)'])[1] for x in rows)
    n=len(rows)
    data.append([ZH[s]]+[c[q] for q in QORD]+[c['(空)'],f"{round(100*(c['epic']+c['legendary'])/n)}%",f"{round(100*(c['epic']+c['legendary']+c['rare'])/n)}%"])
sheet('部位品質',['部位']+[QZH[q] for q in QORD]+['空','史詩以上比例','精良以上比例'],data,[10,6,6,6,6,6,6,6,12,12])
# 4 熱門裝備
data=[]
for s in GEAR:
    c=Counter(); qq={}
    for x in rows:
        e=x['r']['items'][s]
        if e: c[e[0]]+=1; qq[e[0]]=e[1]
    if s=='ring1': continue
    if s=='ring2':
        c=Counter();qq={}
        for x in rows:
            for k in ('ring1','ring2'):
                e=x['r']['items'][k]
                if e: c[e[0]]+=1; qq[e[0]]=e[1]
        lab='戒指'
    elif s=='trinket1': continue
    elif s=='trinket2':
        c=Counter();qq={}
        for x in rows:
            for k in ('trinket1','trinket2'):
                e=x['r']['items'][k]
                if e: c[e[0]]+=1; qq[e[0]]=e[1]
        lab='飾品'
    else: lab=ZH[s]
    for i,(k,v) in enumerate(c.most_common(10),1): data.append([lab,i,k,QZH[qq[k]],v])
ws=sheet('熱門裝備',['部位','排名','裝備','品質','人數'],data,[10,6,26,8,6])
for i,d in enumerate(data,2):
    q=[k for k,v in QZH.items() if v==d[3]][0]; ws.cell(i,3).font=Font(color=QCOL[q])
# 5 附魔
data=[]
for s in ENCH+['offhand']:
    has=[x['r']['items'][s] for x in rows if x['r']['items'][s]]
    en=Counter(e[2] for e in has if e[2])
    data.append([ZH[s],len(has),sum(en.values()),f"{round(100*sum(en.values())/len(has))}%" if has else '-','、'.join(f"{k}×{v}" for k,v in en.most_common(5))])
sheet('附魔覆蓋',['部位','有裝備人數','有附魔人數','附魔率','最常見附魔（前5）'],data,[10,10,10,8,80])
# 6 說明
ws=wb.create_sheet('說明')
for t in ['公會 羅斯福路四段一號｜55 級以上 285 人｜資料來源：魔獸世界：永恆 台灣區英雄榜（軍械庫）',
 '讀取時間：2026-12-16 05:20–07:55 UTC（台灣 13:20–15:55）。英雄榜顯示的是角色上次登出時穿的裝備。',
 '品質由頁面上裝備名稱的顏色判讀；少數沒有顯示名稱的副手是看圖示邊框顏色。',
 f'同一件裝備被讀成不同品質的 {len(fixq)} 件，已依多數統一：'+'、'.join(f"{k}→{QZH[v]}" for k,v in fixq.items()),
 '品質分數＝17 個裝備欄（不含襯衣、外袍）的平均：史詩4、精良3、優秀2、普通1、粗糙0。',
 '附魔件數計算 頭、肩、背、胸、手腕、手、腿、腳、主手、副手（盾）。',
 '3 位角色頁面沒有屬性區塊，生命值空白：'+'、'.join(x['r']['name'] for x in rows if not x['r'].get('stats')),
 '等級以讀取當下頁面為準，有幾位比名冊時升了一級。']:
    ws.append([t])
ws.column_dimensions['A'].width=120
wb.move_sheet('說明',offset=-5)
out=D+'公會55級以上裝備統計_2026-12-16.xlsx'; wb.save(out); print(out)
# summary for report
print('fixq',fixq)
print(data)
# ---- data for web page
QL=['poor','common','uncommon','rare','epic','legendary']
members=[]
for x in rows:
    r=x['r']
    members.append({'n':r['name'],'l':r['level'],'r':r.get('race',''),'c':r['class'],'s':x['spec'],
      't':'/'.join(f"{a}{b}" for a,b in (r.get('talents') or [])),'hp':(r.get('stats') or {}).get('生命值'),
      'e':x['qn']['epic']+x['qn']['legendary'],'b':x['qn']['rare'],'g':x['qn']['uncommon'],'w':x['qn']['common']+x['qn']['poor'],
      'sc':x['score'],'en':x['enc'],
      'i':[None if not r['items'][s] else [r['items'][s][0],QL.index(r['items'][s][1]),r['items'][s][2]] for s in SLOTS]})
wbs={ws.title:[[c.value for c in row] for row in ws.iter_rows()] for ws in wb.worksheets if ws.title not in ('總表','說明')}
notes=[row[0].value for row in wb['說明'].iter_rows()]
json.dump({'slots':[ZH[s] for s in SLOTS],'members':members,'tables':wbs,'notes':notes},open('/home/user/work/data.json','w'),ensure_ascii=False)
