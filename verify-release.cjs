'use strict';
// Verifikasi rilis AKTIF, fail-closed. Dari root repo atau preng/ hasil ekstrak ZIP:
//   node /path/tepercaya/verify-release.cjs --expect-manifest <sha256> | --no-anchor  [--historical-engine <path engine 2.1 asli>]
// Self-check only: an edited verifier can lie. Trust comes from the anchor hash and a verifier obtained independently.
const fs=require('node:fs'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process');
const ACTIVE='fe55238ee64a4d5d4223822caa635e070adb2f65b9cb23d4939d3b98e3f11901';
const HIST='d9f91a4b9b1b609d662d63762a19ccc8cf18ad8a99d94b06f163930f64ab66fe';
// pinned here, not in the manifest, so a rebuilt manifest cannot launder edited historical records
const PIN={'evaluation/v21.json':'6314166561754820babb069379cc01ded8ae6340b3e55498cb856ee879f4d8d6','evaluation/frozen.sha256':'a58a954028553b0b38205f5e7d39919c703eba15ff5269080d2ded86b1ff46b2'};
const V21_KEYS=['dist/trained.js','dist/engine.js','training/examples.jsonl','tests/check-separate.json'];
let bad=0;const say=(ok,m)=>{console.log((ok?'OK   ':'FAIL ')+m);if(!ok)bad++;return ok};
const path=require('node:path'),ROOT=fs.realpathSync('.');
const PKG_DIRS=['assets','tests','evaluation','training','dist']; // build.py ships every file in these
// relative, no ./.. segments, a regular file whose real path is exactly ROOT/p (no symlink anywhere)
const safe=p=>{if(!/^[A-Za-z0-9_][\w.-]*(\/[A-Za-z0-9_][\w.-]*)*$/.test(p)||p.split('/').some(x=>x==='.'||x==='..'))return false;
  try{return fs.lstatSync(p).isFile()&&fs.realpathSync(p)===path.join(ROOT,p)}catch{return false}};
const sha=p=>{try{return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')}catch{return 'missing'}};
const guard=(m,f)=>{try{f()}catch(e){say(false,m+': '+e.message)}};
// 1. aktif: seluruh paket
guard('manifest',()=>{say(safe('RELEASE-MANIFEST-2.1-active.sha256'),'manifest berkas biasa (bukan symlink)');const lines=fs.readFileSync('RELEASE-MANIFEST-2.1-active.sha256','utf8').split('\n').filter(l=>l&&!l.startsWith('#'));
  const seen=new Set();let n=0;
  for(const l of lines){const m=l.match(/^([0-9a-f]{64})  ([\w./-]+)$/);if(!say(!!m,'baris manifest valid'+(m?'':': '+l)))continue;
    if(!say(!seen.has(m[2]),'tanpa duplikat '+m[2]))continue;if(!say(safe(m[2]),'path aman (relatif, tanpa ../, bukan symlink) '+m[2]))continue;seen.add(m[2]);if(sha(m[2])!==m[1])say(false,'sha256 '+m[2]);else n++}
  for(const f of new Set(['dist/engine.js','preng-2.1-offline.html','next.test.cjs','verify-release.cjs',...Object.keys(PIN),...V21_KEYS]))say(seen.has(f),'manifest memuat '+f);
  for(const d of PKG_DIRS){if(!say(fs.lstatSync(d).isDirectory()&&fs.realpathSync(d)===path.join(ROOT,d),'folder paket bukan symlink '+d))continue;
    for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=d+'/'+e.name;say(e.isFile()&&seen.has(f),'berkas di folder paket tercatat di manifest '+f)}}
  say(sha('dist/engine.js')===ACTIVE,'engine aktif '+ACTIVE.slice(0,8));console.log('INFO '+n+'/'+lines.length+' berkas cocok manifest')});
if(fs.existsSync('output/preng-2.1-offline.html'))say(sha('output/preng-2.1-offline.html')===sha('preng-2.1-offline.html'),'HTML root == output');
guard('notice',()=>say(fs.readFileSync('preng-2.1-offline.html','utf8').includes('CC BY-NC 4.0'),'NOTICE data ada di HTML'));
// 2. historis: independen
for(const [p,h] of Object.entries(PIN))say(sha(p)===h,'historis terpin '+p);
guard('v21.json',()=>{const d=JSON.parse(fs.readFileSync('evaluation/v21.json','utf8')).digests;
  say(d&&JSON.stringify(Object.keys(d))===JSON.stringify(V21_KEYS),'v21.digests kunci persis');
  for(const k of V21_KEYS){const got=sha(k);
    if(k==='dist/engine.js')say(d[k]===HIST&&got===ACTIVE,'v21 '+k+': historis '+HIST.slice(0,8)+' vs aktif '+ACTIVE.slice(0,8)+' (satu-satunya mismatch yang diterima)');
    else say(d[k]===got,'v21 '+k+' cocok')}});
guard('frozen.sha256',()=>{const ls=fs.readFileSync('evaluation/frozen.sha256','utf8').trim().split('\n').map(l=>l.split(/\s+/));
  say(ls.length===2,'frozen.sha256 2 entri');for(const[h,p]of ls)say(p==='dist/engine.js'?h===HIST:h===sha(p),'frozen '+p)});
// self-hashed manifest cannot stop a consistent rewrite; anchor it with a hash published out of band
const ms=sha('RELEASE-MANIFEST-2.1-active.sha256'),em=process.argv.indexOf('--expect-manifest'),noAnchor=process.argv.includes('--no-anchor');
console.log('INFO sha256 manifest '+ms);
if(em>0&&noAnchor)say(false,'--expect-manifest dan --no-anchor tidak boleh bersamaan');
else if(em>0)say(/^[0-9a-f]{64}$/.test(process.argv[em+1]||'')&&ms===process.argv[em+1],'manifest = hash dari kanal independen');
else if(noAnchor)console.log('WARN --no-anchor: pemeriksaan LOKAL saja. Berkas yang diubah bersama manifest TIDAK terdeteksi. Bukan bukti autentisitas.');
else say(false,'anchor wajib: --expect-manifest <sha256> (dari kanal independen), atau --no-anchor untuk cek lokal tanpa klaim autentisitas');
const he=process.argv.indexOf('--historical-engine');
if(he>0)say(sha(process.argv[he+1])===HIST,'byte engine historis terbukti = '+HIST.slice(0,8));
else console.log('INFO byte engine historis tidak ada di paket; mismatch engine dicek dari hash tercatat saja');
// 3. tes: package code runs ONLY with a matching anchor; --no-anchor is hash/structure only
// node resolves package.json/node_modules from ROOT upward; any of them could change how package code loads
for(let d=ROOT;;d=path.dirname(d)){for(const x of['package.json','node_modules'])say(!fs.existsSync(path.join(d,x)),'tidak ada '+path.join(d,x)+' (mengubah runtime)');if(d===path.dirname(d))break}
if(noAnchor)console.log('SKIP tes: --no-anchor tidak menjalankan kode paket (verify-offline, tes aktif, next.test.cjs)');
else if(bad)console.log('SKIP tes: verifikasi berkas/anchor gagal, kode tidak dijalankan');else{
const env={...process.env};for(const k of['NODE_OPTIONS','NODE_PATH','NODE_TEST_CONTEXT'])delete env[k];
const run=a=>spawnSync(process.execPath,a,{encoding:'utf8',timeout:600000,env});
const v=run(['verify-offline.cjs']);say(v.status===0,'verify-offline.cjs'+(v.status?'\n'+String(v.stderr).slice(-600):''));
guard('tes aktif',()=>{const t=['checks.cjs','v2.test.cjs',...fs.readdirSync('tests').filter(f=>f.endsWith('.test.cjs')).map(f=>'tests/'+f)];
  const a=run(['--test','--test-reporter=tap',...t]);say(a.status===0&&/^# fail 0$/m.test(a.stdout),'tes aktif '+t.join(' ')+' '+(a.stdout.match(/^# (pass|fail) \d+/gm)||[]).join(', '))});
const h=run(['--test','--test-reporter=tap','next.test.cjs']);
const fails=[...h.stdout.matchAll(/^not ok \d+ - (.+)$/gm)].map(x=>x[1]);
const blk=(h.stdout.split(/^not ok \d+ - integritas data dan versi evaluasi$/m)[1]||'').split(/^(?:ok|not ok) \d+ /m)[0];
const exact=fails.length===1&&fails[0]==='integritas data dan versi evaluasi'&&blk.includes(`expected: '${HIST}'`)&&blk.includes(`actual: '${ACTIVE}'`)&&/^# pass 15$/m.test(h.stdout);
console.log('HIST next.test.cjs GAGAL: '+fails.length+' fail ['+fails.join('; ')+'], '+((h.stdout.match(/^# pass \d+/m)||['# pass ?'])[0]));
say(exact,'kegagalan historis persis mismatch engine aktif vs v21 (bukan lulus)');}
console.log(bad?'RELEASE CHECK FAILED ('+bad+')':(noAnchor?'LOCAL HASH/STRUKTUR OK (TANPA ANCHOR, BUKAN BUKTI AUTENTISITAS; TES TIDAK DIJALANKAN).':'RELEASE CHECK OK (aktif, anchor cocok). HISTORIS: next.test.cjs tetap GAGAL 1, terjelaskan mismatch engine.'));
process.exit(bad?1:0);
