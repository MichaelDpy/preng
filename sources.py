"""Fetch only the four external public benchmark files in the release manifest."""
from urllib.request import urlopen
from pathlib import Path
from hashlib import sha256
import json
target=Path('evaldata')
target.mkdir(exist_ok=True)
for name,entry in json.loads(Path('evaluation/provenance.json').read_text()).items():
    f=target/name
    if f.exists() and sha256(f.read_bytes()).hexdigest()==entry['sha256']:
        continue
    with urlopen(entry['url'],timeout=60) as inp:
        data=inp.read(5000000)
    if sha256(data).hexdigest()!=entry['sha256']:
        raise ValueError('Versi sumber berubah. Periksa Git blob '+entry['blob'])
    f.write_bytes(data)
