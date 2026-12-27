import json,gzip,hashlib,pathlib,re
root=pathlib.Path.home()/'.cache/preng-data'
M={'creative_writing':'Menulis','summarization':'Ringkasan','open_qa':'Umum','general_qa':'Umum'}
norm=lambda t:re.sub(r'\W+','',t.lower())
ide={r['id']:r['instruction'] for r in json.load(gzip.open(root/'bactrian-id.json.gz','rt'))}
by={}
for r in json.load(gzip.open(root/'r4/bactrian-en.json.gz','rt')):
    if r['id'].startswith('dolly') and r['id'] in ide: by.setdefault(norm(r['instruction']),ide[r['id']])
idn={i:by.get(norm(json.loads(l)['instruction'])) for i,l in enumerate(open(root/'dolly.jsonl'))}
out={'dev':[],'test':[]}
for i,line in enumerate(open(root/'dolly.jsonl')):
    r=json.loads(line)
    if r['category'] not in M: continue
    split='dev' if hashlib.sha256(r['instruction'].strip().lower().encode()).digest()[0]%2==0 else 'test'
    for lang,text in (('en',r['instruction']),('id',idn.get(i))):
        if text: out[split].append({'i':i,'lang':lang,'label':M[r['category']],'text':text})
for k,v in out.items():
    p=root/'r4'/f'{k}.jsonl'; p.write_text(''.join(json.dumps(x,ensure_ascii=False)+'\n' for x in v))
    import collections; print(k,len(v),collections.Counter((x['lang'],x['label']) for x in v),hashlib.sha256(p.read_bytes()).hexdigest()[:16])
