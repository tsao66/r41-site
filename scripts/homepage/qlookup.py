#!/usr/bin/env python3
"""Look up item quality from characters already saved. usage: qlookup.py GEARFILE name1 [name2 ...]
Prints: name -> quality (or UNKNOWN)."""
import sys, json
from collections import Counter, defaultdict
seen = defaultdict(Counter)
for l in open(sys.argv[1], encoding='utf-8'):
    if not l.strip(): continue
    r = json.loads(l)
    for e in (r.get('items') or {}).values():
        if e: seen[e[0]][e[1]] += 1
for n in sys.argv[2:]:
    c = seen.get(n)
    print(n, '->', c.most_common(1)[0][0] if c else 'UNKNOWN')
