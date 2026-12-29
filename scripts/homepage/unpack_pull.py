# usage: unpack_pull.py <saved execute result .txt> <home_pull.json>  -> prints counts and the HH:MM～HH:MM range for build9
import json,sys,datetime
t=open(sys.argv[1],encoding='utf-8').read(); s=t[t.index('@@PULL')+6:t.rindex('PULL@@')]
try: d=json.loads(s)
except Exception: d=json.loads(json.loads('"'+s+'"'))
json.dump(d,open(sys.argv[2],'w',encoding='utf-8'),ensure_ascii=False)
f=lambda x:datetime.datetime.fromtimestamp(x/1000,datetime.timezone(datetime.timedelta(hours=8))).strftime('%H:%M')
print('roster',len(d['roster']),'jobs',len(d['jobs']),'triggers left',d.get('triggers'),'WHEN',f(d['at'])+'～'+f(max(j['upd'] for j in d['jobs'])))
