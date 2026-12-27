'use strict';
function modelsFor(env,local){
 const result=[];
 if(local)for(const id of (env.PRENG_OLLAMA||'').split(',').map(x=>x.trim()).filter(Boolean).slice(0,3)){
  if(/^[a-z0-9:._/-]{1,100}$/i.test(id))result.push({type:'ollama',id});
 }
 if(env.OPENAI_API_KEY)for(const id of [env.PRENG_MODEL,env.PRENG_MODEL_2,env.PRENG_MODEL_3]){
  if(id&&/^[a-z0-9._:-]{1,96}$/i.test(id))result.push({type:'openai',id});
 }
 return [...new Map(result.map(x=>[x.type+'/'+x.id,x])).values()].slice(0,3);
}
async function ask(model,env,text,review,send=fetch){
 const rules=review?'Sunting prompt tanpa mengerjakan tugasnya. Pertahankan bahasa, angka, larangan, format, tujuan, dan kutipan. Beri hanya versi ringkas atau pertanyaan klarifikasi bila ada konflik.':'';
 const headers={'content-type':'application/json'},ollama=model.type==='ollama';
 if(!ollama)headers.authorization='Bearer '+env.OPENAI_API_KEY;
 const body=ollama?{model:model.id,prompt:text,system:rules,stream:false,options:{temperature:0,num_predict:review?2048:160}}:
 {model:model.id,store:false,input:text,...(rules?{instructions:rules}:{}),max_output_tokens:review?2048:1024};
 const response=await send(ollama?'http://127.0.0.1:11434/api/generate':'https://api.openai.com/v1/responses',
 {method:'POST',redirect:'error',headers,body:JSON.stringify(body),signal:AbortSignal.timeout(60000)});
 if(!response.ok)throw Error('provider');
 const data=await response.json();
 if(ollama?(!data.done||data.done_reason==='length'):data.status!=='completed')throw Error('incomplete');
 const result=ollama?data.response:data.output?.filter(x=>x.type==='message').flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('\n');
 if(!result?.trim())throw Error('empty');
 return result;
}
async function revise(text,key,id,send){
 if(!key||!id)throw Error('unconfigured');
 return ask({type:'openai',id},{OPENAI_API_KEY:key},text,true,send);
}
async function handle(req,env,{Engine,Extract,local=false,send=fetch}){
 const u=new URL(req.url),path=u.pathname;
 const json=(obj,status=200)=>Response.json(obj,{status,headers:{'cache-control':'private, no-store','x-content-type-options':'nosniff'}});
 if(!local&&!req.headers.get('oai-authenticated-user-id'))return json({},403);
 const models=modelsFor(env,local);
 if(path==='/api/status'&&req.method==='GET')return json({version:'2.1',models});
 if(req.method!=='POST'||req.headers.get('origin')!==u.origin||req.headers.get('content-type')?.split(';')[0]!=='application/json')return json({},403);
 if(!['/api/review','/api/compare','/api/analyze','/api/extract'].includes(path))return json({},404);
 let x;
 try{
  if(+req.headers.get('content-length')>105000)return json({},413);
  const reader=req.body.getReader();const dec=new TextDecoder();let size=0,s='';
  while(true){const {done,value}=await reader.read();if(done)break;
   size+=value.length;if(size>105000){await reader.cancel();return json({},413)}s+=dec.decode(value,{stream:true});}
  x=JSON.parse(s+dec.decode());
 }catch{return json({},400)}
 const raw=x?.text;
 if(typeof raw!=='string'||!raw.trim()||raw.length>(path==='/api/analyze'?6000:26000))return json({},400);
 if(path==='/api/analyze'){
  const r=Engine.classify(raw);
  return json({category:r.winner,model:r.vote.top,uncertain:r.vote.margin<2.1||r.vote.top!==r.winner,method:r.method});
 }
 if(path==='/api/extract')return json({rows:Extract.run(raw)});
 if(!models.length||path==='/api/compare'&&models.length<2)return json({},503);
 if(x.confirm!==true||JSON.stringify(x.models)!==JSON.stringify(models))return json({},409);
 if(path==='/api/review'){
  try{return json({text:await ask(models[0],env,raw,true,send)})}catch{return json({},502)}
 }
 const rows=await Promise.all(models.map(async m=>{
  try{return {model:m.type+'/'+m.id,answer:await ask(m,env,raw,false,send)}}catch{return {model:m.type+'/'+m.id,error:true}}
 }));
 return json({rows});
}
if(typeof module!=='undefined')module.exports={handle,modelsFor,revise,ask};
