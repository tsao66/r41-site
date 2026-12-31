# 2026-12-29: sources for items new since 12-29 (weekly run 12-31). Raw reads: .task-notes/cmsg_01FeJsJ4AawvZ3F9Ct8aXZ2q8WFMtAdvehkiHBm7r7SNSQ/src1231_1-3.tsv.
# usage: sources_1231.py <outdir>  -> fills item_sources.json for every name in <outdir>/sources-gap/missing_sources.tsv it knows; prints the rest.
import json,sys
G='/mnt/project-files/guild-gear/'; F=G+'sources/item_sources.json'; J=json.load(open(F,encoding='utf-8')); S=J['items']
gap=[l.rstrip('\n').split('\t') for l in open(sys.argv[1].rstrip('/')+'/sources-gap/missing_sources.tsv',encoding='utf-8')][1:]
W='wowf.io / foreverchanges.pro'; HJ='海加爾山之巔 - '; BD='地深獸穴 - '; VE='商人：莫克瓦（奧格瑪）'; V2='商人：德莉娜（鐵爐堡）；商人：莫克瓦（奧格瑪）'; T={}
for l in f'''942|w|世界掉落
8207|m|製造：製皮
10021|m|製造：裁縫
10169|w|世界掉落（多見於 通靈學院、黑石深淵）
12017|w|世界掉落
13029|w|世界掉落
14290|w|世界掉落（多見於 艾薩拉、費伍德森林）
14961|w|世界掉落（多見於 艾薩拉、安戈洛環形山）
15671|w|世界掉落（多見於 艾薩拉、冬泉谷）
18762|w|任務：「克羅蘇斯的惡魔之核」（費伍德森林）
22333|w|通靈學院 - 科爾莫克 16%
226984|w|任務：「最後的獎賞」（鐵爐堡／奧格瑪）
226981|w|任務：「最後的獎賞」（鐵爐堡／奧格瑪）
226869|w|任務：「最後的獎賞」（鐵爐堡／奧格瑪）
270096|w|任務：「麥佐斯」（荊棘谷）
273904|m|製造：裁縫
276073|w|通靈學院 - 維克圖斯 3%
278476|w|{HJ}『夢縛者』奈瑟斯
278661|w|{BD}悲傷之井 20%
278668|w|{BD}纏爪長者 7%
278940|w|{BD}德萊納‧歌木
279878|w|任務：「魔法之網」（達拉然）
7553|w|世界掉落
9413|w|奧達曼 - 阿札達斯 14%
10100|w|世界掉落（多見於 通靈學院、黑石深淵）
11802|c|黑石深淵 - 貝爾加 36%
12036|w|世界掉落（多見於 通靈學院）
13139|w|世界掉落
14674|w|世界掉落（多見於 冬泉谷、艾薩拉）
15173|w|世界掉落（多見於 瑪拉頓、塔納利斯）
17067|w|奧妮克希亞的巢穴 - 奧妮克希亞 16%
19126|w|任務：「該死的手指頭！」（灼熱峽谷）
250563|m|製造：鍛造
273039|w|達拉然城 - 魔化古樹 33%
273926|m|製造：裁縫
278304|w|{HJ}阿娜拉·寒風 3%
278478|w|{HJ}荒野之王
278663|w|{BD}紫晶雷克斯 9%
278920|w|{BD}紫晶雷克斯 4%
278965|w|{BD}拉弗斯和妲莉莎
279892|w|任務：「雙子熊神」（黑喉要塞）
8190|w|世界掉落
9910|w|世界掉落（多見於 祖爾法拉克）
10159|w|世界掉落（多見於 通靈學院）
11929|c|黑石深淵 - 七賢 50%
12639|m|製造：鍛造
13538|c|斯坦索姆 - 安娜絲塔麗男爵夫人 10%
14911|w|世界掉落（多見於 祖爾法拉克）
15295|w|世界掉落（多見於 黑石深淵）
18507|c|厄運之槌 - 克羅卡斯 23%
22330|w|黑石深淵 - 瑟爾倫
260217|w|任務：「黑喉反擊」（黑喉要塞）
273806|w|暴風城監獄 - 可怕的塔高爾 32%
275729|w|任務：「加壓內容物」（海加爾山）
278420|w|{HJ}老幽潛者 18%
278481|w|{HJ}荒野之王
278665|w|{BD}德萊納‧歌木
278927|w|{BD}悲傷之井 10%
278981|w|{BD}宋雅‧暗聖
280207|w|{HJ}荒野之王'''.split('\n'):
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
    elif n.startswith('頂尖') and q=='rare': e=['商人：戴格哈默中尉（暴風城）','w','',i,'wowf.io / conquestcapped.com']
    else: left.append((i,n,q,slot,who)); continue
    S[n]=e; done+=1
J['updated']='2026-12-31'; json.dump(J,open(F,'w',encoding='utf-8'),ensure_ascii=False,indent=0)
print('filled',done,'left',left)
