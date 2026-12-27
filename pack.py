"""Convert the public o200k_base table into a compact self-hosted asset."""
import hashlib,base64
from pathlib import Path
f=Path('assets/o200k_base.tiktoken').read_bytes()
if hashlib.sha256(f).hexdigest()!='446a9538cb6c348e3516120d7c08b09f57c36495e2acfffe59a5bf8b0cfb1a2d':
    raise ValueError('Incorrect dictionary')
buf=bytearray()
for n,line in enumerate(f.splitlines()):
    val,k=line.split()
    if n!=int(k): raise ValueError(k)
    token=base64.b64decode(val)
    buf.append(len(token));buf.extend(token)
Path('dist/ranks.js').write_text('/* o200k_base · see TIKTOKEN-LICENSE.txt */\nconst PrengRanks="'+base64.b64encode(buf).decode()+'";\n')
