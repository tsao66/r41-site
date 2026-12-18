import re,os,json,shutil,collections
SRC='/mnt/project-files/guild-gear/site/'
OUT='/mnt/project-files/guild-gear/preview_tw/'
os.makedirs(OUT,exist_ok=True)
PROT=re.compile(r'(<script.*?</script>|<style.*?</style>|<a [^>]*href="https?://[^"]*"[^>]*>.*?</a>|data:image/[^"\')]+)',re.S)
log=collections.OrderedDict()
def note(page,label,n):
    if n: log.setdefault(label,collections.OrderedDict())[page]=log.get(label,{}).get(page,0)+n
def raw(page,s,a,b,label=None,need=True):
    n=s.count(a)
    if need and n==0: print('!! MISSING',page,repr(a))
    note(page,label or f'{a} → {b}',n)
    return s.replace(a,b)
def text(page,s,rules):
    parts=PROT.split(s)
    for i in range(0,len(parts),2):
        for a,b,label in rules:
            if isinstance(a,str):
                n=parts[i].count(a)
                if n: parts[i]=parts[i].replace(a,b); note(page,label or f'{a} → {b}',n)
            else:
                parts[i],n=a.subn(b,parts[i])
                note(page,label,n)
    return ''.join(parts)
def en(page,s,eng,keep=None):
    # drop or replace the English tag after a Chinese name
    for tag in ('<span class="en">%s</span>','<i>%s</i>'):
        t=tag%eng
        if t in s:
            if keep is None: 
                n=s.count(' '+t); s=s.replace(' '+t,''); n+=s.count(t); s=s.replace(t,'')
            else:
                n=s.count(t); s=s.replace(t,tag%keep)
            note(page,'英文標籤拿掉或換中文',n); return s
    print('!! EN MISSING',page,eng); return s

# ---------- wording (all pages) ----------
R=lambda p:re.compile(p)
WORD=[
 ('物等','裝等',None),('法術強度','法術傷害與治療',None),('血線','血量',None),('小弟','小怪',None),
 ('藍貼','藍帖',None),('原帖','原文',None),
 ('週常任務','每週任務','週常／周常 → 每週任務'),('週常','每週任務','週常／周常 → 每週任務'),('周常','每週任務','週常／周常 → 每週任務'),
 ('練級','練等',None),('滿級','滿等',None),('性價比','CP 值',None),
 ('合劑圖紙','精煉藥劑配方','圖紙 → 配方／設計圖'),('新圖紙','新配方','圖紙 → 配方／設計圖'),('鍛造圖紙','鍛造設計圖','圖紙 → 配方／設計圖'),('專業圖紙','專業配方','圖紙 → 配方／設計圖'),
 ('合劑','精煉藥劑',None),('拍賣行','拍賣場',None),('進本須知','進場須知',None),('聊天框','聊天視窗',None),
 ('奶德','補德',None),('T 奶','坦補',None),('菌菇','蘑菇',None),
 ('秘法水晶（奧術水晶）','秘法水晶','奧術水晶 → 秘法水晶'),('奧術水晶','秘法水晶','奧術水晶 → 秘法水晶'),
 ('削弱前的數據','削弱前的數字','數據 → 數字／資料'),('難度數據','難度資料','數據 → 數字／資料'),('官方數據','官方數字','數據 → 數字／資料'),('外服數據','外服資料','數據 → 數字／資料'),
 ('魔獸世界 Forever','魔獸世界：永恆',None),('海加爾峰','海加爾山之巔',None),('減速','緩速',None),
 (R(r'熱修(?!正)'),'熱修正','熱修 → 熱修正'),
 # role noun 治療 → 補師 (only where it is clearly the role)
 (R(r'(<dt>)治療(</dt>)'),r'\1補師\2','治療（職責）→ 補師'),(R(r'(class="heal">)治療(<)'),r'\1補師\2','治療（職責）→ 補師'),
 (R(r'(?<=[和、與跟])治療(?=[站要都的，。、和與]|也|會|先|在)'),'補師','治療（職責）→ 補師'),
 (R(r'治療(?=和[坦遠近輸])'),'補師','治療（職責）→ 補師'),
 (R(r'(?<=[名位個])治療(?![法術量效])'),'補師','治療（職責）→ 補師'),
 (R(r'(?<![的到受])治療(?=要|喊|無法驅散|站|跟著|優先|壓力)'),'補師','治療（職責）→ 補師'),
 (R(r'(\d ?)治療(?=[、，。）<])'),r'\1補師','治療（職責）→ 補師'),
]
GOLD=[('暴擊','致命一擊',None)]
NAMES_HY=[('班達拉爾','邦達拉爾','海加爾首領改成遊戲內名稱'),('老暮暗潛伏者','老幽潛者','海加爾首領改成遊戲內名稱'),('老暮潛伏者','老幽潛者','海加爾首領改成遊戲內名稱'),('暮暗潛伏者','老幽潛者','海加爾首領改成遊戲內名稱'),
 ('深淵者加拉里斯','『深淵』嘉拉利斯','海加爾首領改成遊戲內名稱'),('加拉里斯','嘉拉利斯','海加爾首領改成遊戲內名稱'),
 ('鬼影纏身的卡斯里斯','陰森的卡思莉絲','海加爾首領改成遊戲內名稱'),('卡斯里斯','卡思莉絲','海加爾首領改成遊戲內名稱'),
 ('迷時軍團','時光流逝軍團','海加爾首領改成遊戲內名稱'),('希爾維斯翠絲·暮歌','席兒維絲翠','海加爾首領改成遊戲內名稱'),('希爾維斯翠絲','席兒維絲翠','海加爾首領改成遊戲內名稱'),
 ('風暴怨靈（Stormwraith）','暴風怨靈','海加爾首領改成遊戲內名稱'),('風暴怨靈','暴風怨靈','海加爾首領改成遊戲內名稱')]
BACK='<a href="guides.html">← 團本攻略</a>'
def addback(page,s):
    m=re.search(r'(<nav aria-label="[^"]*"><div>)',s)
    if m and BACK not in s:
        s=s[:m.end()]+BACK+s[m.end():]; note(page,'導覽列加「← 團本攻略」',1)
    return s
IMGNOTE='圖片是英文影片的截圖，畫面上的英文是影片原有的字，每張圖下面都有中文說明。'

def load(p): return open(SRC+p+'.html',encoding='utf-8').read()
def save(p,s): open(OUT+p+'.html','w',encoding='utf-8').write(s)

# ---------- hyjal ----------
p='hyjal'; s=load(p)
s=text(p,s,WORD+NAMES_HY)
for e in ['Bandalar','Old Gloomlurker','Gharalis the Abyssal','Kathris the Haunted','Ancient of Decay','Time-Lost Battalion','Sylvestris Dusksong','Entangling Roots','Multi-Shot','Druid of the Claw','Seed of Eternity','Seed of Unreason']:
    s=en(p,s,e)
s=en(p,s,'Cyclone / Moonfire','颶風術／月火術'); s=en(p,s,'Baelin · Hurricane','Baelin'); s=en(p,s,'Chain Lightning','閃電鏈')
s=raw(p,s,'夢境穿刺者 <i>Dreampiercer</i>','夢境破除者','裝備改成遊戲內名稱')
s=raw(p,s,'背水一戰腿甲 <i>Legguards of the Last Stand</i>','殊死腿甲','裝備改成遊戲內名稱')
s=raw(p,s,'Hyjal Summit · 20 人','20 人','副標的英文副本名拿掉')
s=raw(p,s,'點圖片可以放大。','點圖片可以放大。'+IMGNOTE,'圖片說明加一句',need=False)
s=addback(p,s); save(p,s)

# ---------- barrow ----------
p='barrow-deeps'; s=load(p)
s=text(p,s,WORD+[('嚴寒疾風','寒冽狂風','技能改用阿莫比的名稱'),('水晶破壞者','水晶破碎者','技能改用阿莫比的名稱'),('驚懼穿刺','恐怖穿刺','技能改用阿莫比的名稱'),
  ('鎖定：被追就','盯人：被追就','技能改用阿莫比的名稱'),('沃達納爾監獄','沃達納爾牢獄','地名改成遊戲內名稱'),
  ("Lake Kel'Theril",'凱斯利爾湖','地名改成遊戲內名稱'),('Tainted Foothills','污化丘陵','地名改成遊戲內名稱'),
  ('狂怒潰擊（Furious Smash）','狂怒潰擊','英文標籤拿掉或換中文'),('猛烈湧浪（Violent Swell）','猛烈湧浪','英文標籤拿掉或換中文'),
  ('Unstable Amethyst 的持續傷害','大紫水晶（Unstable Amethyst）的持續傷害','補上中文名')])
for e in ['Chillhowl','Amethrax','Elder Tangleclaw','Well of Sorrow','Stalagmite','Snowball','Rime Slam / Bitter Cold','Chain Lightning','Power Overwhelming','Merciless Flood','Hydraulic Press',"Eskhandar's Pelt"]:
    s=en(p,s,e)
s=en(p,s,'Khalith the Dreadspinner &amp; Broodweaver Arrax','Broodweaver Arrax'); s=en(p,s,'Flame Nova','烈焰新星')
for a,b in [('Crystalstring Hornbow','晶弦角弓'),('Crystalline Rampart','結晶壁壘'),('Blackmaw Chopper','黑喉砍斧'),("Broodweaver's Sabatons",'育織者脛甲')]:
    s=raw(p,s,'<b>%s</b>'%a,'<b>%s</b>'%b,'裝備改成遊戲內名稱')
s=raw(p,s,'Barrow Deeps · 10 人','10 人','副標的英文副本名拿掉')
s=raw(p,s,'點圖片可以放大。','點圖片可以放大。'+IMGNOTE,'圖片說明加一句',need=False)
s=addback(p,s); save(p,s)

# ---------- onyxia ----------
p='onyxia'; s=load(p)
s=text(p,s,WORD+[('火焰吐息','火息術','黑龍技能改成台版名稱'),('龍翼打擊','羽翼攻擊','黑龍技能改成台版名稱'),('龍尾掃擊','尾部掃擊','黑龍技能改成台版名稱'),
  ('恐龍沼澤（Wyrmbog）','巨龍沼澤','地名改成遊戲內名稱')])
for e in ['Phase 1','Phase 2','Phase 3','Fireball','Bellowing Roar','Tail Sweep']: s=en(p,s,e)
s=en(p,s,'Flame Breath / Cleave / Wing Buffet','火息術／順劈斬／羽翼攻擊'); s=en(p,s,'Eruption','爆發')
for a,b in [('Corrupted Helm of the Warden','守望者腐化頭盔'),('Corrupted Helm of the Sentinel','哨兵腐化頭盔'),('Corrupted Helm of the Harbinger','先驅者腐化頭盔'),("Matron's Call",'監護員的召喚'),('>Deceit<','>欺騙<')]:
    s=raw(p,s,a,b,'裝備改成遊戲內名稱')
s=addback(p,s); save(p,s)

# ---------- guides ----------
p='guides'; s=load(p)
s=text(p,s,WORD+NAMES_HY+[('龍之眼（The Dragon\'s Eye）','巨龍之眼','任務、人名改成遊戲內名稱'),('哈雷（Haleh）','哈爾琳','任務、人名改成遊戲內名稱'),('龍火護符（Drakefire Amulet）','龍火護符','任務、人名改成遊戲內名稱'),
  ('後 4 隻在門後','後 3 隻在門後','修正：門後是 3 隻'),('而且可以被嘲諷。','黑龍能不能嘲諷，各家說法不同。','修正：黑龍嘲諷的說法和黑龍攻略對齊')])
save(p,s)

# ---------- others ----------
for p in ['gold','lv60','winterveil','board','addon']:
    s=load(p); s=text(p,s,WORD+(GOLD if p=='gold' else [])); save(p,s)
p='index'; s=load(p); s=raw(p,s,'海加爾峰','海加爾山之巔'); save(p,s)

json.dump(log,open('/home/user/pv/log.json','w'),ensure_ascii=False,indent=1)
for k,v in log.items(): print(k,'|',' '.join(f'{a}:{b}' for a,b in v.items()))
