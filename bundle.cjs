'use strict';
const fs=require('node:fs'),path=require('node:path');
function build(){
 const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.woff':'font/woff','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.txt':'text/plain'};
 const assets={};
 for(const file of fs.readdirSync('dist')){
  const ext=path.extname(file);
  if(!types[ext])continue;
  const binary=ext==='.woff'||ext==='.png';
  assets['/'+file]=[types[ext],fs.readFileSync('dist/'+file,binary?'base64':'utf8'),binary];
 }
 const source=['dist/trained.js','dist/small.js','dist/small10.js','dist/engine.js','dist/extract.js','api.cjs'].map(x=>fs.readFileSync(x,'utf8')).join('\n');
 return source+'\nconst assets='+JSON.stringify(assets)+';\n'+fs.readFileSync('worker.mjs','utf8');
}
if(require.main===module){
 fs.mkdirSync('dist/server',{recursive:true});fs.mkdirSync('dist/.openai',{recursive:true});
 fs.writeFileSync('dist/server/index.js',build());
 if(fs.existsSync('.openai/hosting.json'))fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
}
module.exports=build;
