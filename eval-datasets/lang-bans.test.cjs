'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),E=require('../dist/engine.js');
const base={context:'',rules:'',audience:'',lang:'Ikuti ide',format:'Otomatis',tone:'Otomatis',kind:'Umum',target:'Universal'};
const ID=/\b(?:Tugas|Jelaskan|Patuhi|Bertindaklah|Cakup|Jika|Jangan berpura)\b/;
const run=(o,m)=>E.produce({...base,...o},m).text;
const kinds=[{kind:'Otomatis'},{kind:'Umum',manualKind:true},{kind:'Belajar',manualKind:true}];
// Bug A: ide Inggris / campuran / kode tidak mendapat teks Indonesia
for(const idea of ['quantum mechanics','photosynthesis','machine learning basics','buat logo for my coffee shop','def add(a,b): return a+b','const x = 1;','Budi Santoso'])
 for(const k of kinds)for(const m of [0,1,2])test(`tanpa teks Indonesia: ${idea} ${k.kind} m${m}`,()=>{
  const t=run({idea,...k},m);
  if(/buat logo|def add|const x|Budi/.test(idea))assert.equal(t,idea);
  else assert.doesNotMatch(t,ID);
  assert.ok(t.includes(idea));
 });
for(const idea of ['quantum mechanics','photosynthesis'])for(const m of [0,1,2])test(`topik pendek tetap apa adanya ${idea} m${m}`,()=>assert.equal(run({idea,kind:'Belajar',manualKind:true},m),idea));
test('ide Indonesia jelas tetap mendapat petunjuk Indonesia',()=>{for(const m of [1,2])assert.match(run({idea:'Jelaskan gravitasi untuk pemula',manualKind:true},m),/Tugas:/)});
test('ide Inggris jelas memakai petunjuk Inggris',()=>{for(const m of [1,2])assert.match(run({idea:'Explain how vaccines work in simple terms',manualKind:true},m),/Task:/)});
// Bug B: larangan menghapus petunjuk contoh/latihan di semua mode & jenis
const bans=[['Explain gravity without examples.',/examples?|exercises?/i],['Jelaskan gravitasi tanpa contoh',/contoh|latihan/i],['Teach fractions; no exercises and no examples.',/examples?|exercises?/i],['Jelaskan pecahan, jangan beri latihan dan contoh.',/contoh|latihan/i]];
for(const [idea,re] of bans)for(const k of [...kinds,{kind:'Koding',manualKind:true},{kind:'Presentasi',manualKind:true}])for(const m of [0,1,2])test(`larangan dipatuhi: ${idea} ${k.kind} m${m}`,()=>{
 const t=run({idea,...k},m);assert.ok(t.includes(idea));assert.doesNotMatch(t.slice(t.indexOf(idea)+idea.length),re);assert.doesNotMatch(t,/concrete examples|contoh konkret/i);
});
