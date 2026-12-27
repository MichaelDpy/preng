#!/usr/bin/env python3
"""Build candidate split from downloaded Aya dataset-server pages; no model inference."""
import glob, hashlib, json, pathlib, unicodedata
root = pathlib.Path.home()/'.cache/preng-data'
pages = sorted(glob.glob(str(root/'aya-pages/*.json')), key=lambda p: int(pathlib.Path(p).stem))
if len(pages) != 8: raise SystemExit('Expected all eight Aya Indonesian pages')
rows = [r for p in pages for r in json.load(open(p, encoding='utf-8'))['rows']]
assert len(rows) == 786 and len({r['row_idx'] for r in rows}) == 786
rows = [r for r in rows if r['row']['language_code'] == 'ind' and r['row']['annotation_type'] == 'original-annotations']
def norm(s):
    return ''.join(c for c in unicodedata.normalize('NFKC', s).casefold() if c.isalnum())
# Exclude duplicates across authors entirely, preventing leakage across the split.
groups = {}
for r in rows:
    key=norm(r['row']['inputs'])
    if key: groups.setdefault(key, []).append(r)
unique=[]
for group in groups.values():
    if len({r['row']['user_id'] for r in group}) == 1:
        unique.append(min(group, key=lambda r:r['row_idx']))
from collections import Counter
counts=Counter(r['row']['user_id'] for r in unique)
test_author=max(counts, key=lambda u:(counts[u],u))
for split in ('dev','test'):
    selected=[r for r in unique if (r['row']['user_id']==test_author)==(split=='test')]
    selected.sort(key=lambda r: hashlib.sha256(('preng-round2:'+str(r['row_idx'])).encode()).hexdigest())
    path=root/f'aya-round2-{split}-candidates.jsonl'
    with path.open('w',encoding='utf-8') as f:
        for r in selected:
            f.write(json.dumps({'id':str(r['row_idx']),'prompt':r['row']['inputs']},ensure_ascii=False)+'\n')
    print(split,len(selected),path)
print('original',len(rows),'unique retained',len(unique),'annotators',len(counts),'test authors 1')
