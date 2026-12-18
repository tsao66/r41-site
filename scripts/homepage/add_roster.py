#!/usr/bin/env python3
"""Append roster rows. stdin: one member per line: name|race|class|level|rank
usage: add_roster.py OUTFILE PAGE < rows"""
import sys, json, os
out, page = sys.argv[1], int(sys.argv[2])
rows = []
for ln in sys.stdin.read().splitlines():
    ln = ln.strip()
    if not ln: continue
    p = [x.strip() for x in ln.split('|')]
    if len(p) != 5 or not p[3].isdigit():
        print('BAD LINE (need name|race|class|level|rank):', ln); sys.exit(1)
    rows.append({'page': page, 'name': p[0], 'race': p[1], 'class': p[2], 'level': int(p[3]), 'rank': p[4]})
existing = []
if os.path.exists(out):
    existing = [json.loads(l) for l in open(out, encoding='utf-8') if l.strip()]
if any(e['page'] == page for e in existing):
    print(f'page {page} already saved; nothing written'); sys.exit(1)
names = {e['name'] for e in existing}
dup = [r['name'] for r in rows if r['name'] in names]
with open(out, 'a', encoding='utf-8') as f:
    for r in rows: f.write(json.dumps(r, ensure_ascii=False) + '\n')
print(f'saved page {page}: {len(rows)} rows (expected 25 on a full page); total {len(existing)+len(rows)}; levels {min(r["level"] for r in rows)}-{max(r["level"] for r in rows)}' + (f'; DUPLICATE NAMES vs earlier pages: {dup}' if dup else ''))
