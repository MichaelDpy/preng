"""Build a portable offline HTML document and source distribution."""
from pathlib import Path
from base64 import b64encode
from zipfile import ZipFile, ZIP_DEFLATED
import re
import hashlib
root=Path(__file__).resolve().parent
dist=root/'dist'
out=root/'output'
out.mkdir(exist_ok=True)
def url(name,mime):
    return 'data:'+mime+';base64,'+b64encode((dist/name).read_bytes()).decode()
def read(name):
    return (dist/name).read_text(encoding='utf-8')
# Derive the shell version from every cached asset before packaging.
sw=read('sw.js')
assets=re.search(r"const FILES=\[(.*?)\];",sw).group(1)
names=re.findall(r"'\./([^']+)'",assets)
version=hashlib.sha256(b''.join(hashlib.sha256((dist/name).read_bytes()).digest() for name in names)).hexdigest()[:16]
sw=re.sub(r"(const CACHE='preng-shell-21datasets-category10-)[^']+",lambda m:m.group(1)+version,sw)
(dist/'sw.js').write_text(sw,encoding='utf-8')
doc=read('index.html')
doc=re.sub(r'<link rel="(manifest|apple-touch-icon)"[^>]*>', '', doc)
for name in ('mark.svg','magic.svg','flight.svg'):
    doc=doc.replace('"'+name+'"','"'+url(name,'image/svg+xml')+'"')
css=read('style.css')
for font in ('400Regular.woff','700Bold.woff'):
    css=css.replace(font,url(font,'font/woff'))
doc=doc.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
doc=re.sub(r'<script defer src="[^"]+"></script>','',doc)
app=read('app.js').split("if('serviceWorker' in navigator")[0]
preview=(root/'preview.html').read_text(encoding='utf-8')
doc=doc.replace('<body>', '<body>'+preview+'<div id="activeEditor" hidden>')
start=app.index("function connection(){")
end=app.index("$('status').onclick=connection;",start)
app=app[:start]+"""function connection(){
 modal('Versi lokal',para('Editor dan template ada di berkas ini. Tidak perlu internet untuk membuat prompt. Jika penyimpanan browser dibatasi, unduh hasil penting sebelum menutup tab.'),para('Gunakan versi web untuk pemasangan di layar utama.'));
}
"""+app[end:]
app=app.replace("navigator.onLine?'Online':'Offline'","'Lokal'").replace("offlineOK?'Siap offline':'Periksa pemasangan'","'Versi mandiri'")
app=app.replace("load((keep&&read('draft',null))||{...initial,...read('prefs',{})});","""try { load((keep&&read('draft',null))||{...initial,...read('prefs',{})}); }
catch (err) { saved=[]; keep=false; load(initial); }
$('activeEditor').hidden=false;
$('previewHelp').hidden=true;""")
bundle='\n'.join(read(f) for f in ('ranks.js','tokens.js','lab.js','trained.js','small.js','small10.js','extract.js','connect.js','engine.js'))
bundle=bundle.replace("const web=location.protocol!=='file:';", "const web=false;")
doc=doc.replace('</body>', '</div><script>\n(function(){\n' +bundle+'\n'+app+'\n})();\n</script></body>')
doc=doc.replace('</head>','<!--'+read('TIKTOKEN-LICENSE.txt')+read('OFL.txt').replace('--','—')+(root/'NOTICE-DATA.md').read_text(encoding='utf-8').replace('--','—')+'--></head>')
(out/'preng-2.1-offline.html').write_text(doc,encoding='utf-8')
(root/'preng-2.1-offline.html').write_text(doc,encoding='utf-8')
import hashlib
MANIFEST='RELEASE-MANIFEST-2.1-active.sha256'
files=[folder+'/'+f.name for folder in ['assets','tests','evaluation','training'] for f in sorted((root/folder).glob('*')) if f.is_file()]
files+=['dist/'+f.name for f in sorted(dist.iterdir()) if f.is_file()]
files+=['sources.py','qa-train.cjs','qa-run.cjs','api.cjs','bundle.cjs','run-llms.cjs','next.test.cjs','validate.cjs','train.cjs','worker.mjs','report21.py','pack.py','report.py','evaluate.cjs','serve.cjs','v2.test.cjs','checks.cjs','build.py','README.md','preview.html','verify-offline.cjs','verify-release.cjs','NOTICE-DATA.md']
# every packaged file except the manifest itself; verify-release.cjs checks it plus pinned historical hashes
(root/MANIFEST).write_text('# preng 2.1 rilis aktif: semua berkas paket. Cek: node verify-release.cjs\n'+''.join(hashlib.sha256((root/f).read_bytes()).hexdigest()+'  '+f+'\n' for f in files+['preng-2.1-offline.html']))
with ZipFile(out/'preng-2.1.zip','w',ZIP_DEFLATED) as z:
    for f in files+[MANIFEST]:
        z.write(root/f,'preng/'+f)
    z.write(out/'preng-2.1-offline.html','preng/preng-2.1-offline.html')
