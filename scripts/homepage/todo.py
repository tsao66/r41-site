#!/usr/bin/env python3
"""Print the characters of a batch still to read. usage: todo.py BATCHFILE OUTFILE"""
import sys, json, os
batch = [json.loads(l) for l in open(sys.argv[1], encoding='utf-8') if l.strip()]
done = set()
if os.path.exists(sys.argv[2]):
    done = {json.loads(l)['name'] for l in open(sys.argv[2], encoding='utf-8') if l.strip()}
left = [b for b in batch if b['name'] not in done]
print(f'{len(batch)-len(left)} done, {len(left)} left')
for b in left: print(b['name'], '|', b['url'])
