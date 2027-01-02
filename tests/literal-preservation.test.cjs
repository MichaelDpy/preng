'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const engine=require('../dist/engine.js');
const base={kind:'Menulis',audience:'',context:'Kode: A-42; kutipan: "Stay gold".',rules:'',tone:'Otomatis',format:'Otomatis',lang:'Inggris'};
const id='Pilihan bahasa tidak mengubah nilai data atau kutipan yang diminta disalin persis, kecuali jika tugas secara eksplisit meminta perubahan atau terjemahan.';
const en='The language selection does not change data values or quotations requested to be copied exactly, unless the task explicitly requests changes or translation.';
for(const target of engine.targets)for(const mode of [0,1,2]){
 test(`literal dan terjemahan eksplisit ${target} mode ${mode}`,()=>{
  for(const [idea,guard] of [
   ['Tulis pesan dan salin persis kode serta kutipan dari bahan.',id],
   ['Tulis pesan dan terjemahkan kutipan dari bahan secara eksplisit.',id],
   ['Write a message and copy the code and quotation exactly from the source.',en],
   ['Write a message and explicitly translate the quotation from the source.',en]
  ]){
   const v={...base,idea,target};const text=engine.produce(v,mode).text;
   assert.ok(text.includes(idea));assert.ok(text.includes(v.context));assert.ok(text.includes(guard));
  }
 });
 test(`tanpa pilihan bahasa ${target} mode ${mode}`,()=>{
  const text=engine.produce({...base,idea:'Tulis pesan dan salin persis kode dari bahan.',lang:'Ikuti ide',target},mode).text;
  assert.ok(!text.includes(id));assert.ok(!text.includes(en));
 });
}
test('bahasa eksplisit pada tugas tidak ditimpa pilihan',()=>{
 const text=engine.produce({...base,idea:'Tulis pesan dalam bahasa Indonesia dan salin persis kode.',target:'Universal'},1).text;
 assert.ok(!text.includes(id));assert.ok(!text.includes(en));
});
