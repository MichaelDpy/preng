const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const js=['ranks','tokens'].map(f=>fs.readFileSync(path.join(__dirname,'../dist/'+f+'.js'),'utf8')).join('\n');
module.exports=vm.runInNewContext(js+'\nTokens',{atob,TextEncoder});
