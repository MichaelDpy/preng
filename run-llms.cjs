'use strict';
// Explicit local runner. Only supplied synthetic tasks, no user prompts.
const fs=require('node:fs'),{modelsFor,ask}=require('./api.cjs'),qa=require('./evaluation/qa-results.json');
const models=modelsFor(process.env,true),data=qa.filter(x=>x.model==='Logistik'&&x.mode===1);
if(models.length<2||!process.argv.includes('--run')||models.some(m=>m.type==='openai')&&!process.argv.includes('--paid')){
 console.log('Model tersedia',models,'· Jumlah panggilan',models.length*data.length,'· Perlu dua model dan --run. Untuk API berbayar tambahkan --paid.');process.exit(0);
}
(async()=>{
 fs.mkdirSync('output',{recursive:true});
 const file='output/llm-'+Date.now()+'.jsonl';let failures=0;
 for(const m of models)for(const row of data){
  const {id,prompt,gold}=row;let result={model:m,id,prompt,gold,at:new Date().toISOString()};
  try{const answer=await ask(m,process.env,prompt,false);result={...result,answer,pass:answer.trim()===gold}}
  catch{result.error='unavailable';failures++}
  fs.appendFileSync(file,JSON.stringify(result)+'\n');console.log(m.id,id,result.error||result.pass);
 }
 console.log(file,'gagal',failures);if(failures)process.exitCode=1;
})();
