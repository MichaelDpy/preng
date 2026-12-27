'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const labels=['Umum','Menulis','Koding','Riset','Belajar','Bisnis','Analisis data','Presentasi','Ringkasan','Visual'];
const fields=['id','bahasa','kelompok','penulis','sumber','izin','ide','label_a','label_b','label_akhir','bagian'];
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=f=>fs.readFileSync(f);
const parse=f=>{const text=read(f).toString('utf8');return text.split(/\r?\n/).filter(x=>x.trim()).map((x,i)=>{try{return JSON.parse(x)}catch(e){throw Error(`${f}:${i+1}: JSON tidak sah`)}})};
function similarity(a,b){const x=new Set(norm(a).split(' ')),y=new Set(norm(b).split(' '));let n=0;for(const t of x)if(y.has(t))n++;return n/(x.size+y.size-n)}
function oldData(){
 const out=[];const add=(file,text)=>{if(typeof text==='string'&&text.trim())out.push({file,text})};
 for(const line of read(path.join(root,'training/actions.tsv')).toString().trim().split(/\r?\n/)){const p=line.split('\t');for(const text of (p[2]||'').split('|'))add('training/actions.tsv',text)}
 for(const r of parse(path.join(root,'training/examples.jsonl')))add('training/examples.jsonl',r.input);
 for(const r of parse(path.join(root,'evaluation/benchmark.jsonl')))add('evaluation/benchmark.jsonl',r.inp?.idea);
 for(const name of ['evaluation/separate.json','evaluation/grouped.json'])for(const r of JSON.parse(read(path.join(root,name))))add(name,r.idea||r.text);
 for(const arr of Object.values(JSON.parse(read(path.join(root,'tests/check-separate.json')))))for(const text of arr)add('tests/check-separate.json',text);
 return out;
}
function validate(rows,old=oldData()){
 const errors=[],warnings=[],ids=new Set(),seen=new Map(),groups=new Map(),authors=new Map();
 for(let i=0;i<rows.length;i++){
  const r=rows[i],where=`baris ${i+1}`;if(!r||typeof r!=='object'||Array.isArray(r)){errors.push(`${where}: objek diperlukan`);continue}
  for(const k of fields)if(typeof r[k]!=='string'||!r[k].trim())errors.push(`${where}: ${k} wajib berupa teks tidak kosong`);
  for(const k of Object.keys(r))if(!fields.includes(k))errors.push(`${where}: field tidak dikenal ${k}`);
  if(r.bahasa!=='id')errors.push(`${where}: bahasa harus id`);
  if(!['pengembangan','uji'].includes(r.bagian))errors.push(`${where}: bagian harus pengembangan atau uji`);
  for(const k of ['label_a','label_b','label_akhir'])if(!labels.includes(r[k]))errors.push(`${where}: ${k} tidak sah`);
  if(typeof r.id==='string'){if(ids.has(r.id))errors.push(`${where}: ID duplikat ${r.id}`);ids.add(r.id)}
  for(const [key,map] of [['kelompok',groups],['penulis',authors]])if(typeof r[key]==='string'&&typeof r.bagian==='string'){const v=map.get(r[key]);if(v&&v!==r.bagian)errors.push(`${where}: kebocoran ${key} ${r[key]} antar bagian`);else map.set(r[key],r.bagian)}
  if(typeof r.ide!=='string'||!norm(r.ide)) {errors.push(`${where}: ide harus mengandung huruf atau angka`);continue}
  const n=norm(r.ide);if(seen.has(n))errors.push(`${where}: duplikat normalisasi dengan ${seen.get(n)}`);else seen.set(n,where);
  for(let j=0;j<i;j++){const q=rows[j];if(q&&typeof q.ide==='string'&&norm(q.ide)&&norm(q.ide)!==n){const score=similarity(r.ide,q.ide);if(score>=0.8){const message=`${where}: kemiripan ${score.toFixed(3)} dengan baris ${j+1}`;if(r.bagian!==q.bagian)errors.push(message+' antar bagian');else if(r.kelompok!==q.kelompok)warnings.push(message+' antar kelompok dalam bagian yang sama')}}}
  for(const o of old){const on=norm(o.text);if(on===n)errors.push(`${where}: duplikat dengan ${o.file}`);else if(similarity(r.ide,o.text)>=0.8)errors.push(`${where}: kemiripan tinggi dengan ${o.file}: ${o.text}`)}
 }
 return {errors:[...new Set(errors)],warnings:[...new Set(warnings)]};
}
const frozenFiles=['dist/engine.js','dist/trained.js','eval-id/tool.cjs','eval-id/rubrik.md','eval-id/skema.json'];
function manifest(data){return {format:1,sha256:Object.fromEntries([...frozenFiles.map(f=>[f,hash(read(path.join(root,f)))]),['kumpulan_uji',hash(data)]]),labels,metode:'classify(ide).winner; akurasi; macro-F1 sepuluh kelas dengan F1 kelas tanpa dukungan = 0'};}
function evaluate(rows,classify){const test=rows.filter(r=>r.bagian==='uji'),matrix=Object.fromEntries(labels.map(a=>[a,Object.fromEntries(labels.map(b=>[b,0]))])),errors=[];let correct=0;
 for(const r of test){const prediction=classify(r.ide).winner;if(!labels.includes(prediction))throw Error('Prediksi di luar label: '+prediction);matrix[r.label_akhir][prediction]++;if(prediction===r.label_akhir)correct++;else errors.push({id:r.id,ide:r.ide,aktual:r.label_akhir,prediksi:prediction})}
 const classes=Object.fromEntries(labels.map(l=>{const support=labels.reduce((s,p)=>s+matrix[l][p],0),tp=matrix[l][l],fp=labels.reduce((s,a)=>s+matrix[a][l],0)-tp,fn=support-tp;return [l,{jumlah:support,f1:2*tp+fp+fn?2*tp/(2*tp+fp+fn):0,tanpa_data:support===0}]}));
 return {status:test.length?'HASIL TERSEDIA; independensi dan izin perlu verifikasi manusia':'TERTUNDA',jumlah:test.length,akurasi:test.length?correct/test.length:null,macro_f1:test.length?labels.reduce((s,l)=>s+classes[l].f1,0)/labels.length:null,kelas:classes,confusion_matrix:matrix,contoh_salah:errors};}
function main(){const [command,dataFile,freezeFile]=process.argv.slice(2);if(!['validate','freeze','evaluate'].includes(command)||!dataFile||((command==='freeze'||command==='evaluate')&&!freezeFile))throw Error('Gunakan: node eval-id/tool.cjs validate DATA.jsonl | freeze DATA.jsonl MANIFEST.json | evaluate DATA.jsonl MANIFEST.json');
 const data=read(dataFile),rows=parse(dataFile),check=validate(rows);console.error(JSON.stringify(check,null,2));if(check.errors.length)throw Error('Validasi gagal: selesaikan seluruh kesalahan sebelum pembekuan/evaluasi.');
 if(command==='validate')return;
 const m=manifest(data);if(command==='freeze'){fs.writeFileSync(freezeFile,JSON.stringify(m,null,2)+'\n',{flag:'wx'});console.log('Manifest dibekukan sebelum prediksi: '+freezeFile);return}
 const existing=JSON.parse(read(freezeFile));if(JSON.stringify(existing)!==JSON.stringify(m))throw Error('Manifest tidak cocok: mesin, aturan, rubrik, skema, metode atau data berubah.');
 const engine=require('../dist/engine.js');if(JSON.stringify(Object.keys(engine.kinds))!==JSON.stringify(labels))throw Error('Pemetaan label mesin berubah');console.log(JSON.stringify({pembekuan:existing,...evaluate(rows,engine.classify)},null,2));
}
if(require.main===module){try{main()}catch(e){console.error(e.message);process.exitCode=1}}
module.exports={labels,norm,similarity,validate,manifest,evaluate,oldData};
