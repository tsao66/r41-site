#!/usr/bin/env python3
"""Append one character record. usage: add_char.py OUTFILE < json
json: {"name":..., "page_name":..., "level":60, "race":"..", "class":"..",
 "items":[19 entries in slot order; each null (empty slot) or [item_name, quality, enchant_or_null]],
 "stats":{label:value,...}, "talents":[[spec,points],...], "professions":[[name,skill],...]}
or {"name":..., "error":"why it could not be read"}"""
import sys, json, os, datetime
SLOTS = ['head','neck','shoulder','back','chest','shirt','tabard','wrist','hands','waist','legs','feet','ring1','ring2','trinket1','trinket2','mainhand','offhand','ranged']
Q = {'poor','common','uncommon','rare','epic','legendary'}
out = sys.argv[1]
try:
    r = json.loads(sys.stdin.read())
except Exception as e:
    print('INVALID JSON:', e); sys.exit(1)
if 'name' not in r: print('missing name'); sys.exit(1)
if 'error' not in r:
    it = r.get('items')
    if not isinstance(it, list) or len(it) != 19:
        print(f'items must be a list of exactly 19 entries in this order: {SLOTS}; got {len(it) if isinstance(it, list) else it}'); sys.exit(1)
    for s, e in zip(SLOTS, it):
        if e is None: continue
        if not (isinstance(e, list) and len(e) == 3 and isinstance(e[0], str) and e[0] and e[1] in Q and (e[2] is None or isinstance(e[2], str))):
            print(f'bad entry for {s}: {e}; need null or [name, one of {sorted(Q)}, enchant or null]'); sys.exit(1)
    r['items'] = {s: e for s, e in zip(SLOTS, it)}
    for k in ('level','class'):
        if k not in r: print('missing', k); sys.exit(1)
existing = []
if os.path.exists(out):
    existing = [json.loads(l) for l in open(out, encoding='utf-8') if l.strip()]
if any(e['name'] == r['name'] for e in existing):
    print('already saved:', r['name']); sys.exit(0)
r['read_at_utc'] = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
with open(out, 'a', encoding='utf-8') as f: f.write(json.dumps(r, ensure_ascii=False) + '\n')
print(f'saved {r["name"]}; {len(existing)+1} records in file')
