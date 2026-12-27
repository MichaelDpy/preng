'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const engine=require('../dist/engine.js');
const base={idea:'',kind:'Analisis data',audience:'',context:'',rules:'',tone:'Otomatis',format:'Otomatis',lang:'Ikuti ide'};
test('panduan lengkap tunduk pada batasan dan format untuk asumsi dan tambahan',()=>{
 for(const [idea,kind,expected] of [
  ['Analisis data dan susun jawaban sebagai JSON valid.','Analisis data',/sebut asumsi hanya jika diperlukan dan diizinkan batasan serta format pengguna/i],
  ['Analyze the data and return valid JSON.','Analisis data',/state assumptions only when needed and allowed by the user’s constraints and format/i],
  ['Ajarkan sejarah bahasa Indonesia.','Belajar',/sebut asumsi hanya jika diperlukan dan diizinkan batasan serta format pengguna/i]
 ])for(const target of engine.targets){
  const text=engine.produce({...base,idea,kind,target},2).text;
  assert.ok(text.includes(idea));assert.match(text,expected);
  assert.doesNotMatch(text,/tanpa teks atau Markdown di luarnya|without text or Markdown outside it/);
 }
});
test('penggunaan JSON sebagai topik tidak mengubah pilihan format',()=>{
 const v={...base,idea:'Jelaskan JSON dan berikan contoh JSON untuk pemula.',kind:'Belajar',format:'Paragraf'};
 assert.match(engine.produce(v,2).text,/Hasil: Paragraf/);
 assert.ok(!engine.audit(v).issues.some(x=>x.label==='Format bertentangan'));
});
test('data kurang tanpa klarifikasi dan data cukup memakai panduan aman bilingual di empat target',()=>{
 for(const [idea,kind,patterns] of [
  ['Analisis data yang tersedia; keluaran JSON valid.','Analisis data',[/Jika data penentu kurang/,/Jika klarifikasi tidak diizinkan, jangan mengarang/,/hanya bagian yang didukung data/,/ketidaktersediaan atau ketidakpastian jika memungkinkan sesuai batasan dan format/,/Jika data cukup, langsung kerjakan/,/asumsi hanya jika diperlukan dan diizinkan/]],
  ['Analyze the available data; return valid JSON.','Analisis data',[/If determining data is missing/,/If clarification is not allowed, do not invent information/,/only the parts supported by data/,/unavailability or uncertainty if possible within the constraints and format/,/If the data is sufficient, proceed directly/,/assumptions only when needed and allowed/]],
  ['Pelajari data yang tersedia dan berikan hasil.','Belajar',[/Jika data penentu kurang/,/jangan mengarang/,/Jika data cukup, langsung kerjakan/]],
  ['Explain the available data and give the result.','Belajar',[/If determining data is missing/,/do not invent information/,/If the data is sufficient, proceed directly/]]
 ])for(const target of engine.targets){
  const text=engine.produce({...base,idea,kind,target},2).text;
  for(const pattern of patterns)assert.match(text,pattern);
  assert.ok(text.includes(idea));
 }
});
