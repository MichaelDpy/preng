'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const Engine=require('./dist/engine.js'),Extract=require('./dist/extract.js');
const {handle,modelsFor}=require('./api.cjs'),root='https://test.invalid';
const req=(path,body,origin=root,auth=true)=>new Request(root+'/api/'+path,{headers:{origin,'content-type':'application/json',...(auth?{'oai-authenticated-user-id':'local-test'}:{})},...(body!==undefined?{method:'POST',body:JSON.stringify(body)}:{})});
const api=(r,env={},opts={})=>handle(r,env,{Engine,Extract,...opts});
const cfg={OPENAI_API_KEY:'simulated',PRENG_MODEL:'A',PRENG_MODEL_2:'B'};
test('50 kasus regresi',()=>{
 let n=0;for(const [label,items] of Object.entries(require('./tests/check-separate.json')))for(const text of items){assert.equal(Engine.classify(text).winner,label);n++}
 assert.equal(n,50);
});
test('100 tugas kalibrasi',()=>{
 const rows=fs.readFileSync('evaluation/benchmark.jsonl','utf8').trim().split('\n').map(x=>JSON.parse(x)).filter(x=>x.variant===1);
 assert.equal(rows.length,100);for(const r of rows)assert.equal(Engine.classify(r.inp.idea).winner,r.expected);
});
test('model statistik mengambil keputusan pada masukan baru',()=>{
 const m=Engine.classify('Gather academic citations on biodiversity');assert.equal(m.winner,'Riset');assert.equal(m.vote.top,'Riset');
});
test('integritas data dan versi evaluasi',()=>{
 for(const [p,v] of Object.entries(require('./evaluation/v21.json').digests))assert.equal(crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'),v);
});
test('keseimbangan kelas dan bahasa',()=>{
 const rows=fs.readFileSync('training/examples.jsonl','utf8').trim().split('\n').map(x=>JSON.parse(x));
 assert.equal(new Set(rows.map(r=>r.input)).size,2400);assert.equal(new Set(rows.map(r=>r.group)).size,480);
 for(const k of Object.keys(Engine.kinds))for(const lang of ['id','en'])assert.equal(rows.filter(x=>x.lang===lang&&x.label===k).length,120);
});
test('96 hasil kecil dapat dihitung ulang',()=>{
 const rows=require('./evaluation/qa-results.json');assert.equal(rows.length,96);
 for(const row of rows)assert.equal(Extract.run(row.prompt).find(m=>m.model===row.model).answer,row.answer);
});
test('kolom kosong',()=>assert(Extract.run('hello').every(x=>x.answer==='')));
test('status tidak membuka kunci',async()=>{
 const r=await api(req('status'),cfg);assert.equal(r.headers.get('cache-control'),'private, no-store');assert(!JSON.stringify(await r.json()).includes(cfg.OPENAI_API_KEY));
});
test('pribadi dan asal sama',async()=>{
 assert.equal((await api(req('status',undefined,root,false))).status,403);
 assert.equal((await api(req('analyze',{text:'Halo'},'https://foreign.invalid'))).status,403);
});
test('batas payload',async()=>{
 for(const x of ['',42,null,'x'.repeat(6001)])assert.equal((await api(req('analyze',{text:x}))).status,400);
 assert.equal((await api(req('extract',{text:'x'.repeat(105001)}))).status,413);
});
test('ML tidak memerlukan kunci',async()=>{
 const r=await api(req('analyze',{text:'Hitung persentil gaji'}));assert.equal((await r.json()).category,'Analisis data');
 const t=await api(req('extract',{text:'Balas hanya kota.\nBahan: desa = A; kota = Medan'}));assert.deepEqual((await t.json()).rows.map(x=>x.answer),['Medan','Medan']);
});
test('tanpa model berbayar',async()=>assert.equal((await api(req('review',{text:'tes'}))).status,503));
test('tanpa konfirmasi tidak memanggil LLM',async()=>assert.equal((await api(req('compare',{text:'tes'}),cfg)).status,409));
test('perbandingan tetap menampilkan hasil parsial',async()=>{
 const x=await api(req('compare',{text:'tes',models:modelsFor(cfg),confirm:true}),cfg,{send:async(u,p)=>JSON.parse(p.body).model==='A'?Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'satu'}]}]}):new Response('',{status:429})});
 const {rows}=await x.json();assert.equal(rows[0].answer,'satu');assert.equal(rows[1].error,true);
});
test('Ollama hanya loopback dan tanpa kunci',async()=>{
 const env={PRENG_OLLAMA:'contoh-a,contoh-b'};assert.equal(modelsFor(env,false).length,0);
 const r=await api(req('compare',{text:'contoh',models:modelsFor(env,true),confirm:true}),env,{local:true,send:async(u,p)=>{
  assert.equal(u,'http://127.0.0.1:11434/api/generate');assert.equal(p.headers.authorization,undefined);
  return Response.json({done:true,response:'ok'});
 }});assert.equal((await r.json()).rows.filter(r=>r.answer==='ok').length,2);
});
test('Worker ESM melayani editor, aset dan API',async()=>{
 const source=require('./bundle.cjs')();
 const {default:w}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
 const home=await w.fetch(new Request(root+'/'),{});assert.match(await home.text(),/preng 2.1/);
 for(const file of ['icon192.png','engine.js','trained.js','extract.js','connect.js','ranks.js','sw.js']){
  const r=await w.fetch(new Request(root+'/'+file),{});assert.deepEqual(Buffer.from(await r.arrayBuffer()),fs.readFileSync('dist/'+file));
 }
 assert.equal((await w.fetch(new Request(root+'/server/index.js'),{})).status,404);
 const res=await w.fetch(req('analyze',{text:'Tulis surat baru'}),{});assert.equal((await res.json()).category,'Menulis');
});
