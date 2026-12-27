'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const Engine=require('./dist/engine.js'),Extract=require('./dist/extract.js'),{handle,revise}=require('./api.cjs');
const addr='127.0.0.1:8789',folder=path.join(__dirname,'dist');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.woff':'font/woff','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.txt':'text/plain'};
function server(){
 let busy=false;
 return http.createServer(async(req,res)=>{
 const end=code=>{res.writeHead(code);res.end()};
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');
 if(req.headers.host!==addr)return end(403);
 if(req.url.startsWith('/api/')){
  const slow=['/api/compare','/api/review'].includes(req.url.split('?')[0]);
  if(slow&&busy)return end(429);
  if(slow)busy=true;
  try{
   const r=await handle(new Request('http://'+addr+req.url,{method:req.method,headers:req.headers,...(req.method==='POST'?{body:req,duplex:'half'}:{})}),process.env,{Engine,Extract,local:true});
   res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));return;
  }catch{return end(500)}finally{if(slow)busy=false}
 }
 const name=req.url==='/'?'index.html':req.url.slice(1).split('?')[0];
 if(req.method!=='GET'||!/^[-.a-zA-Z0-9_]+$/.test(name)||!types[path.extname(name)]||!fs.existsSync(path.join(folder,name)))return end(404);
 res.writeHead(200,{'Content-Type':types[path.extname(name)]});fs.createReadStream(path.join(folder,name)).pipe(res);
 });
}
if(require.main===module)server().listen(8789,'127.0.0.1',()=>console.log('preng · http://'+addr));
module.exports={revise,server};
