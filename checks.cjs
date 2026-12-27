const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const engine=require('./dist/engine.js');
const base={idea:'Susun materi belajar Python',rules:'Tiap sesi 20 menit',audience:'Pemula',lang:'Bahasa Indonesia',format:'Tabel',tone:'Ramah',kind:'Umum',context:'Baris A\nBaris B'};
for(const t of engine.templates)test(t[1],()=>{
 const data={...base,kind:t[0],idea:t[2],rules:t[4],format:t[3]};
 const outputs=[0,1,2].map(i=>engine.produce(data,i).text);
 for(const text of outputs)for(const key of ['idea','rules','context','audience','lang'])assert.ok(text.includes(data[key]));
 const [low,mid,high]=outputs.map(engine.estimate);assert.ok(low<mid&&mid<high);
});
test('otomatis mendeteksi tugas',()=>{
 for(const [input,result] of [['Belajar Python','Belajar'],['Perbaiki kode ini','Koding'],['Susun slide','Presentasi'],['Ringkas artikel','Ringkasan'],['Cari jurnal','Riset'],['Analisis data CSV','Analisis data']])
 assert.equal(engine.produce({...base,idea:input},1).kind,result)
});
test('ide kosong',()=>assert.equal(engine.produce({...base,idea:'   '},0).text,''));
test('tidak memotong teks atau kode',()=>{
 const context='function run(){\n    return "é";\n}\n'.repeat(120);
 assert.ok(engine.produce({...base,context,budget:20},0).text.endsWith(context.trim()));
});
test('tidak mengulang konteks identik',()=>assert.equal(engine.produce({...base,context:base.idea},1).text.split(base.idea).length,2));
test('manifest dan dimensi ikon',()=>{
 const manifest=JSON.parse(fs.readFileSync('dist/app.webmanifest'));
 for(const icon of manifest.icons){const png=fs.readFileSync('dist/'+icon.src);assert.equal(png.readUInt32BE(16)+'x'+png.readUInt32BE(20),icon.sizes)}
});
test('simulasi pemuatan seluruh aset tanpa jaringan',async()=>{
 const scope='https://local.invalid/',listeners={},resources=new Map();
 const self={registration:{scope},location:new URL(scope),addEventListener:(k,fn)=>listeners[k]=fn,skipWaiting(){},clients:{claim(){}}};
 const cache={put:(req,res)=>resources.set(req.url,res),match:key=>resources.get(key)};
 const ctx={self,caches:{open:async()=>cache,keys:async()=>[]},URL,Request,fetch:async req=>new Response(fs.readFileSync('dist'+new URL(req.url).pathname))};
 vm.runInNewContext(fs.readFileSync('dist/sw.js','utf8'),ctx);
 let promise;for(const event of ['install','activate']){listeners[event]({waitUntil:p=>promise=p});await promise}
 ctx.fetch=()=>{throw Error('Jaringan mati')};
 for(const name of ['','index.html','style.css','app.js','engine.js','trained.js','extract.js','connect.js','lab.js','ranks.js','tokens.js','app.webmanifest','mark.svg','magic.svg','flight.svg','400Regular.woff','700Bold.woff','icon180.png','icon192.png','icon512.png']){
 let response;listeners.fetch({request:{url:scope+name,mode:name?'same-origin':'navigate',method:'GET'},respondWith:p=>response=p});assert.ok((await response)?.ok,name);
 }
});
test('ide berupa topik menjadi instruksi',()=>assert.match(engine.produce({...base,idea:'Fotosintesis'},1).text,/Jelaskan Fotosintesis/));
test('Hemat memadatkan permintaan tanpa mengubah bahan',()=>assert.ok(engine.produce({...base,idea:'Tolong buatkan saya laporan pengujian'},0).text.startsWith('Buat laporan pengujian')));
test('bahasa yang diminta tidak ditimpa nilai awal',()=>assert.ok(!engine.produce({...base,idea:'Tulis artikel dalam bahasa Inggris'},2).text.includes('Bahasa Indonesia')));
