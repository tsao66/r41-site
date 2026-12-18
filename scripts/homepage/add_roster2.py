#!/usr/bin/env python3
"""Append roster rows. stdin: one member per line: name|race|class|level|rank|href
(href = the character link's /url exactly as the snapshot shows it)
usage: add_roster2.py OUTFILE PAGE < rows"""
import sys, json, os
out, page = sys.argv[1], int(sys.argv[2])
rows = []
for ln in sys.stdin.read().splitlines():
    ln = ln.strip()
    if not ln: continue
    p = [x.strip() for x in ln.split('|')]
    if len(p) != 6 or not p[3].isdigit() or not p[5].startswith('/zh-tw/forever/tw/armory/character/'):
        print('BAD LINE (need name|race|class|level|rank|href):', ln); sys.exit(1)
    rows.append({'page': page, 'name': p[0], 'race': p[1], 'class': p[2], 'level': int(p[3]), 'rank': p[4],
                 'url': 'https://worldofwarcraft.blizzard.com' + p[5]})
existing = []
if os.path.exists(out):
    existing = [json.loads(l) for l in open(out, encoding='utf-8') if l.strip()]
if any(e['page'] == page for e in existing):
    print(f'page {page} already saved; nothing written'); sys.exit(1)
names = {e['name'] for e in existing}
dup = [r['name'] for r in rows if r['name'] in names]
with open(out, 'a', encoding='utf-8') as f:
    for r in rows: f.write(json.dumps(r, ensure_ascii=False) + '\n')
print(f'saved page {page}: {len(rows)} rows (expected 25 on a full page, 12 on page 23); total {len(existing)+len(rows)}' + (f'; DUPLICATE NAMES vs earlier pages: {dup}' if dup else ''))
