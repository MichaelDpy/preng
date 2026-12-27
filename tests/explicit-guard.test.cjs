'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const engine=require('../dist/engine.js');
const base={kind:'Analisis data',audience:'',context:'',rules:'',tone:'Otomatis',format:'JSON',lang:'Ikuti ide'};
test('guard data bersyarat pada keluaran eksplisit Lengkap untuk semua target',()=>{
 for(const [idea,guard] of [
  ['Hitung hanya median dari data terlampir.',/Jika data penentu kurang[\s\S]*jika diizinkan batasan dan format pengguna[\s\S]*jangan mengarang[\s\S]*hanya bagian yang didukung data[\s\S]*Jika data cukup, langsung kerjakan/],
  ['Please calculate only the median from the supplied data.',/If determining data is missing[\s\S]*if allowed by the user’s constraints and format[\s\S]*do not invent information[\s\S]*only the parts supported by data[\s\S]*If the data is sufficient, proceed directly/]
 ])for(const target of engine.targets){
  const v={...base,idea,target};
  const full=engine.produce(v,2).text;
  assert.ok(full.includes(idea));assert.match(full,guard);
  for(const mode of [0,1])assert.doesNotMatch(engine.produce(v,mode).text,guard);
 }
});
test('syarat eksplisit memicu guard, bukan tambahan format atau placeholder wajib',()=>{
 const text=engine.produce({...base,idea:'Hitung median data.',rules:'Keluarkan hanya angka.',target:'Universal'},2).text;
 assert.match(text,/Jika data penentu kurang/);assert.match(text,/jika memungkinkan sesuai batasan dan format/);
});
test('hint keluaran eksplisit mengikuti deteksi bahasa ide yang ada',()=>{
 const id='Pastikan hasil hanya memuat yang diminta.';
 const en='Ensure the output contains only what was requested.';
 for(const [idea,expected,other] of [
  ['Hitung hanya median data.',id,en],
  ['Please calculate only the median.',en,id],
  ['Please calculate only the median untuk saya.',id,en]
 ])for(const target of engine.targets){
  const v={...base,idea,target};
  const full=engine.produce(v,2).text;
  assert.ok(full.includes(expected));assert.ok(!full.includes(other));
  for(const mode of [0,1]){
   const text=engine.produce(v,mode).text;
   assert.ok(!text.includes(id));assert.ok(!text.includes(en));
  }
 }
});
