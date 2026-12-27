const fs=require('node:fs'),Engine=require('./dist/engine.js'),Extract=require('./dist/extract.js');
const cases=require('./tests/qa.json'),rows=[];
for(const [i,[idea,context,gold]] of cases.entries()){
 const v={idea,context,kind:'Umum',target:'Universal',rules:'',budget:'',audience:'',lang:'Ikuti ide',format:'Otomatis',tone:'Otomatis'};
 for(const mode of [0,1,2]){
  const prompt=Engine.produce(v,mode).text;
  for(const x of Extract.run(prompt))rows.push({id:i+1,mode,prompt,...x,gold,pass:gold===x.answer});
 }
}
fs.writeFileSync('evaluation/qa-results.json',JSON.stringify(rows,null,1)+'\n');
for(const m of new Set(rows.map(x=>x.model)))console.log(m,[0,1,2].map(i=>rows.filter(r=>r.model===m&&r.mode===i&&r.pass).length));
