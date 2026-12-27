'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=p=>fs.readFileSync(p,'utf8').trim();
const src=read('training/predict.cjs');
const features=vm.runInNewContext(src+';features');
const aug={id:['','Tolong {x} untuk pemula.','Bisa bantu {x} dengan bahasa sederhana?','{x} dalam 200 kata.','Saya ingin kamu {x} sesuai contoh berikut.'],en:['','Please {x} for beginners.','Can you {x} in plain language?','{x} in 200 words.','I need you to {x} following my example.']};
const rows=[],seen=new Set(),groups=[];
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const reserved=new Set([...Object.values(require('./tests/check-separate.json')).flat(),...read('evaluation/benchmark.jsonl').split('\n').map(s=>JSON.parse(s).inp.idea)].map(norm));
for(const line of read('training/actions.tsv').split(/\r?\n/)){
 const [label,lang,list]=line.split('\t');assert(aug[lang]);assert.equal(list.split('|').length,12);
 list.split('|').forEach((text,i)=>{
  const group=groups.length;groups.push({text,label,lang,fold:i%4});
  for(const pattern of aug[lang]){
   const input=pattern?pattern.replace('{x}',text[0].toLowerCase()+text.slice(1)):text;
   const key=norm(input);assert(key.length>=8&&!seen.has(key)&&!reserved.has(key),input);
   seen.add(key);rows.push({input,label,lang,group});
  }
 });
}
const classes=[...new Set(rows.map(r=>r.label))];assert.equal(classes.length,10);
for(const c of classes)for(const l of ['id','en'])assert.equal(rows.filter(r=>r.label===c&&r.lang===l).length,120);
function train(data){
 const df=new Map();
 for(const {input,label} of data)for(const [term] of features(input)){
  if(!df.has(term))df.set(term,classes.map(()=>0));
  df.get(term)[classes.indexOf(label)]++;
 }
 const weights={};
 for(const [term,f] of df){
  const total=f.reduce((a,b)=>a+b),entries=[];
  f.forEach((n,i)=>{
   const lift=Math.log((n+1)/(1+total/classes.length));
   if(lift>.5)entries.push([i,Math.round(100*lift*Math.min(1,n/4))]);
  });
  if(entries.length)weights[term]=entries;
 }
 return 'const PrengModel=(()=>{const classes='+JSON.stringify(classes)+',weights='+JSON.stringify(weights)+';\n'+src+'\nreturn {predict};})();\nif(typeof module!=="undefined")module.exports=PrengModel;\n';
}
const predictions=[];
for(let fold=0;fold<4;fold++){
 const model=vm.runInNewContext(train(rows.filter(r=>groups[r.group].fold!==fold))+';PrengModel');
 for(const row of groups.filter(r=>r.fold===fold))predictions.push({...row,output:model.predict(row.text).top});
}
fs.writeFileSync('training/examples.jsonl',rows.map(x=>JSON.stringify(x)).join('\n')+'\n');
fs.writeFileSync('evaluation/grouped.json',JSON.stringify(predictions,null,1)+'\n');
fs.writeFileSync('dist/trained.js',train(rows));
console.log('Grouped CV',predictions.filter(x=>x.output===x.label).length,groups.length,rows.length);
