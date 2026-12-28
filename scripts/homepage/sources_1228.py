# 2026-12-28: fill sources for epics first worn after 12-16. zh->EN by armory en-us/zh-tw same slot; id/boss/rate from ForeverChanges + Method.gg; vendors ForeverChanges/Wowhead.
# entry = [text, tag, note, id, site]; tag 'w' = web databases (ForeverChanges / Method.gg / Wowhead), 'm' = crafted, 'c' = classic-only
import json,collections
G='/mnt/project-files/guild-gear/'
F=G+'sources/item_sources.json'; J=json.load(open(F)); S=J['items']
new={}
def add(n,t,tag,i,site): assert n not in new,n; new[n]=[t,tag,'',i,site]
H,B,O='海加爾山之巔','地深獸穴','奧妮克希亞的巢穴'
FC,MG,WH='foreverchanges.pro','method.gg','wowhead.com'
raid='''H|邦達拉爾|巨鹿披肩 278212 14;林地行者足靴 278211 3.6;遠守者手甲 278205 3.6;破根者長靴 278214 14;許願戒指 278519 14;月醒腕環 278210 11;黑棘披氅 278215 14
H|腐朽古樹|孢子花護腕 278250 20;失落季節壁壘 278216 15;卡多雷反抗軍護腿 278511 15;枯皮鍊衫 278251 10;無理之種 278271 10;無縛思慮手套 279485 -;第七視界披巾 279484 5;衰朽者披氅 278270 10
H|時光流逝軍團|喚星者之索 279489 21;妖翼披肩 278263 7.1;怨靈獠牙飛刀 278260 7.1;月繕長褲 278520 14;殊死腿甲 278267 14;沉思 278218 7.1;維洛里安之攫 278264 7.1;縛靈腕甲 278257 -;軍團行者 278266 7.1;魅影指揮官披風 278259 -
H|席兒維絲翠|暴風怨靈之爪 278220 9.1;棲木守衛者面具 278273 -;滋補強風腰帶 278272 9.1;破誓背心甲 278275 -;羽毛風暴長弓 278219 18;舒和之風束腰 278295 9.1;震擊種子護符 278546 -
H|老幽潛者|失落之道肩甲 278421 10;幽影奔跑者戒指 278426 10;恐怖泥沼短斧 278227 5;潭織長手套 278413 -
H|『深淵』嘉拉利斯|悔恨長戟 278228 -;深淵行者巨錘 280206 18;獨石脛甲 278439 18;空無容器頭盔 278432 5.9;鹿語者束帶 279491 18
H|陰森的卡思莉絲|焦躁外套 278449 9.1;靈魂撕裂法杖 278229 27
H|阿娜拉·寒風|伊露恩之誓約 278538 -;塑星者法衣 278307 -;星殞護腿 278309 14;月步軟靴 278306 7.1;第一女祭司護肩 279487 14
H|長者敏德雷爾|冰凍肩墊 278312 14;活力罩氅 278317 -;熊爪護腕 278322 -;雪迅束腕 278321 14
H|追蹤者靜風|準確披風 278412 29;荒野編織束褲 278389 29
H|荊棘議會|寧靜裹足 278455 -;星棘匕首 278454 -;神聖林地之刀 278447 -;自然秩序護腕 278458 -
H|縛夢者尼蘇斯|夢縛軀殼 278429 -;痛悔頸圈 278475 -;苦澀職責手套 278464 -
H|荒野之王|黑暗神化璽戒 280213 -
H|小怪|嚎叫峰頭盔 279515 -;蔓生護腿 279516 -
B|寒嘯|冬皮繫腰 278616 7.9;深井臂甲 278657 18;空洞女王之冠 278615 18;雪行者 278656 5.3;深疤碎指者 278555 13
B|紫晶雷克斯|地層之刺 278614 15;寶石切割者之握 278918 15;紫羅蘭鑽石戒指 278921 3.8
B|卡利斯|恐懼之母面具 278936 6.9;懸掛絲線 278939 10;懼紡裹腿 278934 14;蛛網腰帶 278659 10
B|悲傷之井|悲傷倒影 278667 4.2;激流墜飾 278933 33;靜水行靴 278930 13
B|纏爪長者|巨熊腿甲 278958 11;野蠻領主戰爭腰帶 279497 7.1;黑喉之冠 278960 11;先祖之手 278947 7.1
B|德萊納‧歌木|倒轉碼錶 278975 -;爍步足靴 278937 -;視差 278671 -;無定之環 278945 -
B|拉弗斯和妲莉莎|妲莉莎之擁 278964 -
B|宋雅‧暗聖|夜之看守者束腕 278977 -;無盡守望護腕 278978 -;鐵鴉之爪 279503 -
B|小怪|獸穴堡壘 278992 -;遠古裁決 278991 -;野性之飢戒指 279512 -
O|奧妮克希亞|欺騙 228162 4.5;王國之鑰 228166 2.3;皇家權威護腕 278549 18;監護員的召喚 278551 6.8;艾斯卡達爾的項圈 18205 11;薩菲隆斗篷 17078 6.8'''
for l in raid.split('\n'):
    r,b,its=l.split('|'); r={'H':H,'B':B,'O':O}[r]
    for x in its.split(';'):
        n,i,p=x.split(' ')
        add(n,f'{r} - {b}'+(f' {float(p):.0f}%' if p!='-' else ''),'w',int(i),FC if p!='-' else MG)
# T1 head = quest + Onyxia token; chest = Wild King token
T={'先驅者':'惡魔之心顱帽 280887;招魂師頭冠 280957;榮耀巨盔 280910','哨兵':'正義巨盔 280937;信念頭冠 280924;恐怖縫線面具 280877','守望者':'野地潛獵者頭盔 280898'}
for t,its in T.items():
    for x in its.split(';'):
        n,i=x.split(' '); add(n,f'任務：「黑石塔之眼」（海加爾山），交 {t}腐化頭盔（奧妮克希亞掉落）換取','w',int(i),'timesaver.gg / conquestcapped.com')
add('野地潛獵者胸甲','任務：交 守望者腐化胸鎧（荒野之王掉落）換取（海加爾山）','w',280896,'timesaver.gg')
for p,its in {'裁縫':'法力火花手套 273905;法力火花長靴 273907;法力火花披肩 273906;惡魔之心肩甲 273942','製皮':'恐怖縫線肩甲 273930;招魂師肩甲 273934;招魂師之握 273933;野地潛獵者肩甲 273902;野地潛獵者護脛 273903;移形披風 18511','鍛造':'正義肩鎧 273918;正義腿甲 273916;榮耀腿甲 273948;綠錘 279261','附魔':'堅定聖契 279247;聖光火炬 279246;迅捷塑像 279250;雙熊塑像 279251'}.items():
    for x in its.split(';'):
        n,i=x.split(' '); add(n,f'製造：{p}','m',int(i),FC)
M,D='商人：莫克瓦（奧格瑪）','商人：德莉娜（鐵爐堡）'
for x in '野獸之心外衣 226776 M;野獸之心高筒靴 226774 MD;野獸之心之擁 226783 M;野獸之心便鞋 226781 MD;野獸之心頭飾 226786 M;野獸之心面甲 226801 M;野獸之心護甲 226804 M;野獸之心足靴 226803 MD;野獸之心步靴 226794 MD;野獸之心風帽 226773 M;野獸之心拳甲 226793 MD;魂鑄脛甲 226991 M;五雷護手 227006 MD'.split(';'):
    n,i,v=x.split(' '); add(n,'；'.join([D]*('D' in v)+[M]*('M' in v)),'w',int(i),FC)
for x in '闇影軟帽 226829;魂鑄面甲 226989;魂鑄護胸 226992;五雷之面 227021;五雷鍊甲 227024'.split(';'):
    n,i=x.split(' '); add(n,'商人：鐵爐堡／奧格瑪','w',int(i),WH)
add('月神礦之索','商人：皮克斯‧希吉克斯（荊棘谷）','w',272401,WH)
AV='商人：塔薩迪斯·雪光（奧特蘭克山脈）；商人：耶克里·弗蘭迪（奧特蘭克山脈）'
add('生命花環',AV,'w',19312,FC); add('火焰魔法寶典',AV,'w',19311,FC)
add('奧妮克希亞龍牙墜飾','任務：「英雄慶典」（暴風城），交 奧妮克希亞的頭顱','w',18404,FC+' / '+WH)
add('奎爾塞拉','任務：「鑄造奎爾塞拉」（厄運之槌）','w',18348,FC+' / '+WH)
add('鐵敵之錘','黑石深淵 - 達格蘭‧索瑞森大帝 0.6%','c',11684,FC)
add('龍之召喚','沉沒的神廟 - 伊蘭尼庫斯之影 0.2%','c',10847,FC)
for x in '生命徽章 833;憐憫 14553;納爾維之盔 2245;麥耶的墜飾 14558;颶風 2824;影刃 2163;地獄指環 1980'.split(';'):
    n,i=x.split(' '); add(n,'世界掉落','w',int(i),FC+' / '+WH)
# epic PvP: rare piece + seal, rank by slot
R={'wrist':8,'waist':8,'feet':9,'hands':10,'shoulder':12,'legs':12,'head':13,'chest':13}
il=json.load(open(G+'sources/originals/item_levels_before_1228.json'))['items']
worn=collections.OrderedDict()
for l in open(G+'2026-12-28/gear_1228.jsonl'):
    for s,v in json.loads(l)['items'].items():
        if v and s not in('shirt','tabard'): worn[v[0]]=(v[1],s)
for n,(q,s) in worn.items():
    if q=='epic' and n.startswith('頂尖') and (n not in S or S[n][1]=='n'):
        add(n,f'PvP 軍階 {R[s]} 級：用頂尖勇氣徽印升級精良版（商人：暴風城勇士大廳）','w',(il[n]['id'] or S.get(n,[0]*4)[3]),FC+' / conquestcapped.com')
bad=[n for n in new if n not in worn]; assert not bad,bad
bad=[n for n in new if n in S and S[n][1]!='n']; assert not bad,bad
for n in('五雷之面','五雷鍊甲'): new[n][3]=0   # ForeverChanges has no page for 227021/227024, so no link
S.update(new)
J['legend']['w']='ForeverChanges／Method／Wowhead 的永恆資料'; J['updated']='2026-12-28'
J['sources']+='；2026-12-28 補：foreverchanges.pro、method.gg、wowhead.com、timesaver.gg、conquestcapped.com（各筆第 5 欄是網站）'
json.dump(J,open(F,'w'),ensure_ascii=False,indent=0)
ep=[n for n,(q,s) in worn.items() if q=='epic']; left=[n for n in ep if n not in S or S[n][1]=='n']
print('new',len(new),'epics worn',len(ep),'left',left,collections.Counter(v[1] for v in new.values()))
# id sanity: EN name from fc tsv
import glob
fc={}
for f in glob.glob(G+'sources/fc_items/*.tsv'):
    for l in open(f):
        p=l.rstrip('\n').split('\t'); fc[p[0]]=p[2]
print([(n,v[3],fc.get(str(v[3]))) for n,v in new.items()])
