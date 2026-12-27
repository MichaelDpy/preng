'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const join=require('node:path').join;
const dir=process.argv[2]||'evaldata',frozen=require('./tests/engine-v2.cjs'),current=require('./dist/engine.js'),{count}=require('./tests/load-tokens.cjs');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const lines=s=>s.trim().split(/\r?\n/).map(x=>JSON.parse(x));
const src=require('./evaluation/provenance.json');
function read(id){
 const bytes=fs.readFileSync(join(dir,id));assert.equal(hash(bytes),src[id].sha256,'Versi sumber berubah '+id);return bytes.toString('utf8');
}
const trained=new Set(lines(fs.readFileSync('training/examples.jsonl','utf8')).map(x=>norm(x.input)));
const bench=lines(fs.readFileSync('evaluation/benchmark.jsonl','utf8')).filter(x=>x.variant===1).map(x=>[x.expected,x.inp.idea]);
const cases=Object.entries(require('./tests/check-separate.json')).flatMap(([l,ps])=>ps.map(p=>[l,p]));
const external=lines(read('question.jsonl')).filter(x=>['coding','writing'].includes(x.category)).map(x=>[x.category==='coding'?'Koding':'Menulis',x.turns[0],x.question_id]);assert.equal(external.length,20);
function measure(rows){
 assert.equal(new Set(rows.map(x=>norm(x[1]))).size,rows.length);
 const all=rows.map(([label,text,id],i)=>{
  assert(!trained.has(norm(text)));const x=current.classify(text);return {id:id??i+1,label,before:frozen.classify(text).winner,model:x.vote.top,after:x.winner,method:x.method};
 });
 const byClass={};
 for(const label of new Set(rows.map(r=>r[0]))){
  const group=all.filter(x=>x.label===label);byClass[label]=[group.filter(x=>x.after===label).length,group.length];
 }
 return {n:all.length,...Object.fromEntries(['before','model','after'].map(k=>[k,all.filter(r=>r[k]===r.label).length])),byClass,errors:all.filter(r=>r.label!==r.after),all};
}
const models=['gpt4','claude-2','llama-2-70b-chat-hf'],map={},size={};
for(const k of models){
 const data=JSON.parse(read(k));size[k]=data.length;
 const grouped=new Map();for(const x of data){
  assert.equal(x.generator,k);
  if(grouped.has(x.instruction))grouped.set(x.instruction,null);else grouped.set(x.instruction,x.output);
 }map[k]=grouped;
}
const keys=Array.from(map.gpt4.keys()).filter(i=>models.every(k=>typeof map[k].get(i)==='string'));
const base=JSON.parse(read('gpt4'));
// Zero-based source indexes; the join always uses the entire original instruction.
const criteria={
 7:[/\bgoogle\b/i,/found/i],34:[/siegel/i,/shuster/i],
 70:['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune'].map(x=>new RegExp('\\b'+x+'\\b','i')),
 168:[/\b(?:two|2) horses\b/i],332:[/pacific/i],333:[/\bmike\b/i],370:[/canberra/i],
 792:[/(?:^|[^\d.\-])39(?:\.0+)?(?!\d)/],793:[/(?:^|[^\d.\-])10(?:\.0+)?(?!\d)/],794:[/(?:^|[^\d.\-])10(?:\.0+)?(?!\d)/]
};
const archive={};
for(const k of models){
 const lens=keys.map(i=>count(map[k].get(i))).sort((a,b)=>a-b);
 const checks=Object.entries(criteria).map(([index,rules])=>{
  const key=base[index].instruction;assert(keys.includes(key));
  const answer=map[k].get(key);return {index:+index,match:rules.every(r=>r.test(answer))};
 });
 archive[k]={rows:size[k],nonempty:keys.filter(i=>map[k].get(i).trim()).length,median:(lens[Math.floor((lens.length-1)/2)]+lens[Math.floor(lens.length/2)])/2,matches:checks.filter(x=>x.match).length,checks};
}
const cv=require('./evaluation/grouped.json');
const out={digests:Object.fromEntries(['dist/trained.js','dist/engine.js','training/examples.jsonl','tests/check-separate.json'].map(n=>[n,hash(fs.readFileSync(n))])),regression:measure(cases),calibration:measure(bench),external:measure(external),cv:{total:cv.length,correct:cv.filter(x=>x.output===x.label).length},common:keys.length,archive};
fs.writeFileSync('evaluation/v21.json',JSON.stringify(out,null,2)+'\n');
console.log(JSON.stringify(out,(k,v)=>k==='all'?undefined:v));
