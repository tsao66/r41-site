# Render site/index.html and preview/index.html from tools/page.html + data2.json (made by build2.py).
import json,sys
G='/mnt/project-files/guild-gear/'
s=open(G+'tools/page.html',encoding='utf-8').read()
D=json.load(open(sys.argv[1] if len(sys.argv)>1 else '/home/user/work/data2.json',encoding='utf-8'))
js=json.dumps(D,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
out=s.replace('__DATA__',js); assert '__DATA__' not in out
open(G+'site/index.html','w',encoding='utf-8').write(out)
open(G+'preview/index.html','w',encoding='utf-8').write(out.replace('href="guides.html"','href="https://claude.ai/artifact/7skMh642i2K9e39iRPH7rg"'))
print('ok',len(out))
