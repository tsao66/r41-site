# 2026-12-29: sources for items new since 12-28. Raw reads: .task-notes/cmsg_01FeJsJ4AawvZ3F9Ct8aXZ2q8WFMtAdvehkiHBm7r7SNSQ/src1-2.tsv.
# usage: sources_1229.py <outdir>  -> fills item_sources.json for every name in <outdir>/sources-gap/missing_sources.tsv it knows; prints the rest.
import json,sys
G='/mnt/project-files/guild-gear/'; F=G+'sources/item_sources.json'; J=json.load(open(F,encoding='utf-8')); S=J['items']
gap=[l.rstrip('\n').split('\t') for l in open(sys.argv[1].rstrip('/')+'/sources-gap/missing_sources.tsv',encoding='utf-8')][1:]
W='wowf.io / foreverchanges.pro'; HJ='海加爾山之巔 - '; BD='地深獸穴 - '; VE='商人：莫克瓦（奧格瑪）'; V2='商人：德莉娜（鐵爐堡）；商人：莫克瓦（奧格瑪）'; T={}
for l in f'''278223|w|{HJ}長者敏德雷爾 14%
226792|w|{VE}
276403|w|斯坦索姆 - 紅衣鑄錘師 32%
226795|w|{VE}
226791|w|{V2}
279495|w|{BD}悲傷之井
5267|w|世界掉落
278497|w|{HJ}腐朽古樹
278323|w|{HJ}長者敏德雷爾
278268|w|{HJ}時光流逝軍團 14%
278410|w|{HJ}追蹤者靜風 14%
13399|c|斯坦索姆 - 石脊 34%
278914|w|{BD}紫晶雷克斯 8%
10210|w|世界掉落（多見於 通靈學院）
16719|w|斯坦索姆 - 瑞文戴爾男爵 8%
18309|c|厄運之槌 - 奧茲恩 19%
275974|w|商人：妮蘭娜·銳眼（看守者尊敬）
278919|w|{BD}紫晶雷克斯 15%
252469|m|製造：製皮
22271|c|黑石深淵 - 秩序競技場 19%
12464|c|沉沒的神廟：德姆塞卡爾 等 4 種怪物
18736|c|斯坦索姆 - 小怪 0.01%
278258|w|{HJ}時光流逝軍團 7%
278537|w|{HJ}席兒維絲翠
278315|w|{HJ}長者敏德雷爾
13398|c|通靈學院 - 黑暗院長加丁 13%
278669|w|{BD}纏爪長者 25%
9954|w|世界掉落（多見於 沉沒的神廟、辛特蘭）
278256|w|{HJ}時光流逝軍團 14%
270077|w|任務：「海潮的詛咒」（荊棘谷）
12013|w|世界掉落（多見於 黑石深淵、沉沒的神廟）
11975|w|世界掉落（多見於 沉沒的神廟、黑石深淵）
22404|c|斯坦索姆 - 砲手威利 11%
18392|c|厄運之槌 - 托塞德林王子 19%
226860|w|任務：「最後的獎賞」（鐵爐堡／奧格瑪）
226935|w|任務：「最後的獎賞」（鐵爐堡／奧格瑪）
226858|w|商人：德莉娜（鐵爐堡）
12554|c|黑石深淵 - 茉艾拉·銅鬚公主 23%
18523|c|厄運之槌 - 戈多克大王 24%
10783|c|沉沒的神廟 - 小怪 4%
13258|c|黑石塔 - 烏洛克 22%
18813|w|奧妮克希亞的巢穴 - 奧妮克希亞 9%
16622|w|任務：「艾露恩的梟獸」（冬泉谷）
18289|c|厄運之槌 - 小怪 2%
252522|m|製造：製皮
10184|w|世界掉落（多見於 黑石深淵、沉沒的神廟）
17721|m|製造：製皮
7483|w|世界掉落
275648|w|任務：「扭曲的工具」（海加爾山）
278607|w|{BD}寒嘯 3%
250583|m|製造：鍛造
279269|m|製造：裁縫
8215|m|製造：製皮
278302|w|{HJ}阿娜拉·寒風 7%
18405|m|製造：裁縫
18536|w|任務：「魔藤碎片」（月光林地）
12016|w|世界掉落
276456|w|斯坦索姆 - 黑衣守衛劍類鍛造師 30%
278409|w|{HJ}小怪 13%
280209|w|{HJ}荒野之王
278477|w|{HJ}荒野之王
278664|w|{BD}卡利斯 17%
15867|w|任務：「烏洛克」（黑石塔）
280009|w|塑造者殿堂 - 泰坦龍
278938|w|{BD}卡利斯 7%
279518|w|{HJ}小怪
278414|w|{HJ}老幽潛者 15%
278505|w|{HJ}陰森的卡思莉絲
278430|w|{HJ}『深淵』嘉拉利斯 12%
272398|w|商人：皮克斯‧希吉克斯（荊棘谷）
9372|w|合成：反擊者桑薩斯＋保護者迦薩斯
6440|w|祖爾法拉克 - 小怪
10796|c|沉沒的神廟：德姆塞卡爾 等 4 種怪物
15418|w|任務：「在夢中」（西瘟疫之地）
15282|w|世界掉落；寶箱：瑟銀寶箱'''.split('\n'):
    i,t,x=l.split('|'); T[int(i)]=[x,t,'',int(i),W]
for i in (274177,272677,273443,272706,274222): T[i]=['商人：戴格哈默中尉（暴風城）','w','',i,'wowf.io / conquestcapped.com']
SL={'wrist':8,'waist':8,'feet':9,'hands':10,'shoulder':12,'legs':12,'head':13,'chest':13}
sid={v[3]:v for v in S.values() if v[3] and v[1]!='n'}
done=0;left=[]
for q,slot,n,i,w,who in gap:
    i=int(i or 0)
    if n in S and S[n][1]!='n': continue
    if i in T: e=T[i]
    elif i in sid: e=list(sid[i])          # same item, other random suffix
    elif n.startswith('頂尖') and q=='epic' and slot in SL: e=[f'PvP 軍階 {SL[slot]} 級：用頂尖勇氣徽印升級精良版（商人：暴風城勇士大廳）','w','',i,'foreverchanges.pro / conquestcapped.com']
    else: left.append((i,n,q,slot,who)); continue
    S[n]=e; done+=1
J['updated']='2026-12-29'; json.dump(J,open(F,'w',encoding='utf-8'),ensure_ascii=False,indent=0)
print('filled',done,'left',left)
