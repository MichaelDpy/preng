'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process');
const t=require('./tool.cjs');
const row=(overrides={})=>({id:'anon-1',bahasa:'id',kelompok:'group-1',penulis:'author-1',sumber:'source-1',izin:'permit-1',ide:'Sampel sintetis unik untuk menguji komponen',label_a:'Umum',label_b:'Umum',label_akhir:'Umum',bagian:'uji',...overrides});
test('validasi field, label, identitas field dan ID',()=>{const r=t.validate([row(),row({id:'anon-1',bahasa:'en',label_a:'palsu',izin:'',nama:'rahasia'})],[]);assert(r.errors.some(x=>x.includes('ID duplikat')));assert(r.errors.some(x=>x.includes('bahasa')));assert(r.errors.some(x=>x.includes('label_a')));assert(r.errors.some(x=>x.includes('izin')));assert(r.errors.some(x=>x.includes('field tidak dikenal')))});
test('normalisasi, kemiripan, data lama dan kebocoran',()=>{const r=t.validate([row(),row({id:'2',ide:'SAMPEL sintetis unik untuk menguji komponen!',bagian:'pengembangan'}),row({id:'3',kelompok:'g3',penulis:'p3',ide:'sampel sintetis unik untuk menguji komponen tambahan'})],[{file:'lama',text:'Sampel sintetis unik untuk menguji komponen'}]);assert(r.errors.some(x=>x.includes('duplikat normalisasi')));assert(r.errors.some(x=>x.includes('duplikat dengan lama')));assert(r.errors.some(x=>x.includes('kebocoran kelompok')));assert(r.errors.some(x=>x.includes('kebocoran penulis')));assert(r.warnings.length)});
test('akurasi, confusion matrix dan macro F1 sepuluh kelas',()=>{const rows=[row(),row({id:'2',label_akhir:'Menulis',ide:'berbeda'})];const o=t.evaluate(rows,()=>({winner:'Umum'}));assert.equal(o.akurasi,.5);assert.equal(o.confusion_matrix.Menulis.Umum,1);assert.equal(o.kelas.Koding.tanpa_data,true);assert.equal(o.contoh_salah.length,1);assert(Math.abs(o.macro_f1-1/15)<1e-12);assert.equal(t.evaluate([],()=>{}).akurasi,null)});
test('pembekuan mendahului prediksi dan mendeteksi perubahan',()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'preng-eval-test-')),data=path.join(dir,'data.jsonl'),manifest=path.join(dir,'manifest.json'),tool=path.join(__dirname,'tool.cjs');fs.writeFileSync(data,'');const run=(...args)=>spawnSync(process.execPath,[tool,...args],{encoding:'utf8'});assert.equal(run('evaluate',data,manifest).status,1);assert.equal(run('freeze',data,manifest).status,0);assert.equal(run('freeze',data,manifest).status,1);const a=run('evaluate',data,manifest),b=run('evaluate',data,manifest);assert.equal(a.status,0,a.stderr);assert.equal(a.stdout,b.stdout);assert.equal(JSON.parse(a.stdout).status,'TERTUNDA');fs.writeFileSync(data,JSON.stringify(row())+'\n');assert.equal(run('evaluate',data,manifest).status,1)});
test('set lama memuat aksi, varian dan evaluasi historis',()=>{const old=t.oldData();for(const f of ['training/actions.tsv','training/examples.jsonl','evaluation/benchmark.jsonl','evaluation/separate.json','evaluation/grouped.json','tests/check-separate.json'])assert(old.some(x=>x.file===f),f)});

test('CLI membedakan kemiripan yang sah, peringatan, dan kebocoran',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'preng-similarity-')),tool=path.join(__dirname,'tool.cjs');
 const run=(...args)=>spawnSync(process.execPath,[tool,...args],{encoding:'utf8'});
 const base=row({ide:'zirkon nebula kuarsa orion vektor prisma foton magnet'});
 const similar='zirkon nebula kuarsa orion vektor prisma foton magnet tambahan';
 function check(name,rows,allowed,warning,reason){
  const data=path.join(dir,name+'.jsonl'),manifest=path.join(dir,name+'.json');fs.writeFileSync(data,rows.map(JSON.stringify).join('\n')+'\n');
  const freeze=run('freeze',data,manifest);assert.equal(freeze.status,allowed?0:1,freeze.stderr);
  if(warning)assert.match(freeze.stderr,/antar kelompok dalam bagian yang sama/);
  if(reason)assert.match(freeze.stderr,reason);
  if(allowed){const result=run('evaluate',data,manifest);assert.equal(result.status,0,result.stderr);if(warning)assert.match(result.stderr,/antar kelompok dalam bagian yang sama/)}
  else {const result=run('evaluate',data,manifest);assert.equal(result.status,1);if(reason)assert.match(result.stderr,reason)}
 }
 check('same-group',[base,row({id:'2',ide:similar})],true,false);
 check('different-group',[base,row({id:'2',kelompok:'g2',penulis:'p2',ide:similar})],true,true);
 check('different-split',[base,row({id:'2',kelompok:'g2',penulis:'p2',ide:similar,bagian:'pengembangan'})],false,false,/antar bagian/);
 check('duplicate',[base,row({id:'2',kelompok:'g2',penulis:'p2',ide:base.ide.toUpperCase()+'!'})],false,false,/duplikat normalisasi/);
 const old=t.oldData().find(x=>x.file==='training/actions.tsv'&&x.text.split(/\s+/).length>=4).text;
 check('old-similar',[row({ide:old+' tambahan'})],false,false,/kemiripan tinggi dengan training\/actions.tsv/);
});
