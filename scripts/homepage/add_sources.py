# Builds sources/item_sources.json from sources/amobi_raw.json (+ manual MetaForge notes)
# and injects item sources into site/index.html (D.src) with display under item names.
import json,re,sys
G='/mnt/project-files/guild-gear/'
raw=json.load(open(G+'sources/amobi_raw.json'))
MF={'惡毒根鬚':'掉落：Nightveiled Rotheap（等級 32 怪物）'}  # MetaForge 2026-12-16
def clean(s):
    def rep(m):
        its=re.findall(r'([^\s、，×（）]+) ×',m.group(1)); return '任務：交 '+'、'.join(its)+' 換取'
    s=re.sub(r'任務：交 ([^（；]*)',rep,s)
    return s
src={};st={'P':0,'C':0,'M':0,'MF':0,'N':0,'diff':0}
for n,v in raw.items():
    line=clean(v['src']); tag=v['tag']; ex=v.get('extra','')
    note=''
    if tag=='N':
        if n in MF: line=MF[n]; tag='MF'
        elif n.startswith('頂尖'): line='永恆新增的 PvP 軍階裝，出處未查到'
        else: line='出處未查到'
    elif ex and ('：' in ex or ' - ' in ex) and '任務：（' not in ex:
        qn=re.findall(r'「[^」]+」',ex)
        if not (qn and all(q in line for q in qn)) and ex!=line:
            note=clean(ex); st['diff']+=1
    st[tag]+=1
    src[n]=[line,{'P':'p','C':'c','M':'m','MF':'f','N':'n'}[tag],note,v['id']]
json.dump({'generated':'2026-12-16','sources':'wowamobi.com 物品資料庫（阿莫比玩家記錄＋經典版參考）, metaforge.app 補缺','legend':{'p':'阿莫比玩家在永恆實際記到','c':'只有經典版資料','m':'專業製作','f':'MetaForge','n':'出處未查到'},'items':src},open(G+'sources/item_sources.json','w'),ensure_ascii=False,indent=0)
print(st)

# ---- inject into page
P=G+'site/index.html'
s=open(P,encoding='utf-8').read()
a=s.find('<script id="data" type="application/json">')+len('<script id="data" type="application/json">'); b=s.find('</script>',a)
D=json.loads(s[a:b])
D['src']={k:[v[0],v[1],v[3]] for k,v in src.items()}
nn=sum(1 for v in src.values() if v[1]=='n')
note=f'裝備出處：查自阿莫比（wowamobi.com）物品資料庫，優先用阿莫比玩家在永恆實際記到的掉落、任務和商人；沒有玩家記錄的用經典版參考資料（標「經典版資料」）；阿莫比沒有的再查 MetaForge。百分比是掉落機率。1,432 件裡有 {nn} 件出處未查到。點出處可開 ForeverChanges 的物品頁。'
D['notes']=[x for x in D['notes'] if not x.startswith('裝備出處：')]+[note]
js=json.dumps(D,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
s=s[:a]+js+s[b:]
old_g="${e?`<span class=\"q${e[1]}\">${E(e[0])}</span>${e[2]?`<small>${E(e[2])}</small>`:''}`:'<span class=\"k\">—</span>'}"
new_g="${e?`<span class=\"q${e[1]}\">${E(e[0])}</span>${e[2]?`<small>${E(e[2])}</small>`:''}${SRC(e[0])}`:'<span class=\"k\">—</span>'}"
if old_g in s: s=s.replace(old_g,new_g)
else: assert new_g in s
old_i="<li><span class=\"q${o.q}\">${E(k)}</span> <span class=\"sub\">${o.n} 人</span></li>"
new_i="<li><span class=\"q${o.q}\">${E(k)}</span> <span class=\"sub\">${o.n} 人</span>${SRC(k)}</li>"
if old_i in s: s=s.replace(old_i,new_i)
else: assert new_i in s
helper="const SRC=n=>{const x=(D.src||{})[n];if(!x)return '';const t=x[0]+(x[1]=='c'?'・經典版資料':'');const c=x[1]=='n'?'src no':'src';return x[2]?`<a class=\"${c}\" href=\"https://foreverchanges.pro/zh-tw/item/${x[2]}\" target=\"_blank\" rel=\"noopener\">${E(t)}</a>`:`<small class=\"${c}\">${E(t)}</small>`};\n"
anchor="const $=id=>document.getElementById(id);\n"
if 'const SRC=' not in s: s=s.replace(anchor,anchor+helper,1)
css=".src{display:block;color:var(--mut);font-size:12.5px;line-height:1.35;text-decoration:none}a.src:hover{color:var(--gold);text-decoration:underline}.src.no{font-style:italic}\n"
if '.src{' not in s: s=s.replace('</style>',css+'</style>',1)
open(P,'w',encoding='utf-8').write(s)
print('page ok',len(s))
