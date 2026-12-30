'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),E=require('../dist/engine.js');
const base={context:'',rules:'',audience:'',lang:'Ikuti ide',format:'Otomatis',tone:'Otomatis',kind:'Umum',target:'Universal'};
const english=['Write a short apology to Maya mentioning the delayed package.','Explain photosynthesis briefly, mentioning sunlight and plants; no exercises.','Summarize: The red bridge opens on Friday at noon after repairs. Preserve day and color.','Describe a blue poster featuring the words SAVE WATER.'];
for(const idea of english)for(const mode of [0,1,2])test(`English ${mode}: ${idea}`,()=>{const text=E.produce({...base,idea},mode).text;assert.doesNotMatch(text,/\b(?:Tugas|Patuhi|Jelaskan|Sertakan|Bahasa|Bertindaklah|latihan|contoh)\b/);if(/no exercises/i.test(idea))assert.doesNotMatch(text.slice(text.indexOf(idea)+idea.length),/\bexercise\b/i)});
for(const mode of [0,1,2])test(`larangan latihan ${mode}`,()=>{const idea='Jelaskan penguapan dengan contoh air menjadi uap; jangan berikan latihan atau soal.';const text=E.produce({...base,idea},mode).text;assert.doesNotMatch(text.slice(text.indexOf(idea)+idea.length),/\b(?:latihan|soal)\b/i)});
for(const idea of ['quantum mechanics','quantum mechanics.','mekanika kuantum'])for(const mode of [0,1,2])test(`topik pendek tanpa petunjuk bahasa ${mode}: ${idea}`,()=>{
 const result=E.produce({...base,idea,manualKind:true},mode);assert.equal(result.text,idea);
});
for(const target of ['Universal','ChatGPT','Claude','Gemini'])for(const format of ['Tabel','JSON','Poin-poin'])for(const mode of [0,1,2])test(`topik ambigu mempertahankan format ${target} ${format} ${mode}`,()=>{
 const result=E.produce({...base,idea:'quantum mechanics',manualKind:true,target,format},mode);
 assert.equal(result.text,'quantum mechanics\nFormat: '+format);
});
for(const mode of [0,1,2])test(`topik ambigu dengan kategori otomatis ${mode}`,()=>{
 const result=E.produce({...base,idea:'machine learning',kind:'Otomatis',format:'Tabel'},mode);
 assert.equal(result.text,'machine learning\nFormat: Tabel');
});
for(const [idea,rules,forbidden] of [
 ['Explain gravity without examples.','',/\bexamples?\b/i],
 ['Jelaskan gravitasi tanpa contoh.','',/\bcontoh\b/i],
 ['Explain gravity.','Do not include examples.',/\bexamples?\b/i],
 ['Jelaskan gravitasi.','Jangan sertakan contoh.',/\bcontoh\b/i]
])test(`larangan contoh pada Umum manual: ${idea} ${rules}`,()=>{
 const text=E.produce({...base,idea,rules,manualKind:true},2).text;
 assert.ok(text.includes(idea));if(rules)assert.ok(text.includes(rules));
 const after=text.slice(text.indexOf(rules||idea)+(rules||idea).length);assert.doesNotMatch(after,forbidden);
});
test('topik bahasa Indonesia yang jelas tetap diproses',()=>{assert.match(E.produce({...base,idea:'belajar gravitasi',manualKind:true},2).text,/Tugas:/)});
test('syarat Inggris memberi petunjuk bahasa untuk topik ambigu',()=>{const v={...base,idea:'quantum mechanics',rules:'Explain in two sentences.',manualKind:true};const text=E.produce(v,2).text;assert.ok(text.includes(v.idea));assert.ok(text.includes(v.rules));assert.match(text,/Task: Explain quantum mechanics/);assert.doesNotMatch(text,/\b(?:Tugas|Jelaskan|Syarat)\b/);});
test('ide Indonesia yang jelas tetap mengikuti ide ketika syarat Inggris',()=>{const text=E.produce({...base,idea:'Jelaskan gravitasi',rules:'No examples',manualKind:true},2).text;assert.match(text,/Tugas:/);assert.doesNotMatch(text,/contoh konkret/);});
for(const verb of ['omit','exclude'])test(`larangan ${verb} examples dipatuhi dalam Belajar`,()=>{
 const idea=`Teach fractions; ${verb} examples.`,text=E.produce({...base,idea,kind:'Belajar'},2).text;
 assert.ok(text.includes(idea));assert.doesNotMatch(text.slice(text.indexOf(idea)+idea.length),/\b(?:contoh|examples?)\b/i);
});
for(const idea of ['Answer only with JSON.','Explain gravity. Do not use tables.','Explain gravity without tables.'])for(const mode of [0,1,2])test(`konflik format diperingatkan dan tidak ditambahkan ${mode}: ${idea}`,()=>{
 const v={...base,idea,format:'Tabel',manualKind:true};
 assert.ok(E.audit(v).issues.some(x=>x.label==='Format bertentangan'));
 const text=E.produce(v,mode).text;assert.ok(text.includes(idea));assert.doesNotMatch(text,/(?:Output|Hasil): Tabel/);
});
test('not only JSON bukan larangan format lain',()=>{
 const v={...base,idea:'Give not only JSON but also prose.',format:'Tabel',manualKind:true};
 assert.ok(!E.audit(v).issues.some(x=>x.label==='Format bertentangan'));
 assert.match(E.produce(v,1).text,/(?:Output|Hasil): Tabel/);
});
for(const idea of ['Explain gravity. Do not use any tables.','Explain gravity. Tables are not allowed.'])for(const mode of [0,1,2])test(`larangan tabel variasi QA ${mode}: ${idea}`,()=>{
 const v={...base,idea,format:'Tabel',manualKind:true};assert.ok(E.audit(v).issues.some(x=>x.label==='Format bertentangan'));assert.doesNotMatch(E.produce(v,mode).text,/(?:Output|Hasil): Tabel/);
});
test('not only JSON pada kalimat lain tidak membatalkan JSON only',()=>{
 const v={...base,idea:'Return JSON only.',rules:'Not only JSON is supported by the system.',format:'Tabel',manualKind:true};assert.ok(E.audit(v).issues.some(x=>x.label==='Format bertentangan'));assert.doesNotMatch(E.produce(v,2).text,/(?:Output|Hasil): Tabel/);
});
test('do not use only JSON bukan JSON only',()=>{
 const v={...base,idea:'Do not use only JSON; use a table.',format:'Tabel',manualKind:true};assert.ok(!E.audit(v).issues.some(x=>x.label==='Format bertentangan'));assert.match(E.produce(v,2).text,/(?:Output|Hasil): Tabel/);
});
test('teach sebagai petunjuk bahasa Inggris',()=>{const text=E.produce({...base,idea:'Teach fractions; omit examples.',kind:'Belajar'},2).text;assert.match(text,/Task:/);assert.doesNotMatch(text,/Bertindaklah|contoh/);});
for(const idea of ['Do not use a table.','Jangan gunakan tabel.','Hindari tabel.','Answer only in JSON.','Return only valid JSON.','Return JSON format only.'])for(const mode of [0,1,2])test(`konflik format lanjutan ${mode}: ${idea}`,()=>{
 const v={...base,idea,format:'Tabel',manualKind:true};assert.ok(E.audit(v).issues.some(x=>x.label==='Format bertentangan'));assert.doesNotMatch(E.produce(v,mode).text,/(?:Output|Hasil|Format): Tabel/);
});
for(const idea of ['Explain the phrase "JSON only" in a table.','Explain why tables are not allowed in this database; use a table.','Do not say no tables; use a table.'])test(`format diizinkan pada konteks topik: ${idea}`,()=>{
 const v={...base,idea,format:'Tabel',manualKind:true};assert.ok(!E.audit(v).issues.some(x=>x.label==='Format bertentangan'));assert.match(E.produce(v,2).text,/(?:Output|Hasil): Tabel/);
});
for(const idea of ["Don't use examples. Don't use tables.",'Explain gravity in JSON.'])test(`konflik QA putaran ketiga: ${idea}`,()=>{
 const v={...base,idea,format:'Tabel',manualKind:true};assert.ok(E.audit(v).issues.some(x=>x.label==='Format bertentangan'));assert.doesNotMatch(E.produce(v,2).text,/(?:Output|Hasil): Tabel/);
});
for(const idea of ['Discuss the rule no tables in SQL databases; use a table.','Explain ‘no tables’ in a table.'])test(`aturan sebagai topik tidak melarang tabel: ${idea}`,()=>{
 const v={...base,idea,format:'Tabel',manualKind:true};assert.ok(!E.audit(v).issues.some(x=>x.label==='Format bertentangan'));assert.match(E.produce(v,2).text,/(?:Output|Hasil): Tabel/);
});
for(const idea of ['Do not summarize','No examples'])for(const mode of [0,1,2])test(`larangan singkat tidak diubah menjadi penjelasan ${mode}: ${idea}`,()=>{
 const text=E.produce({...base,idea,manualKind:true},mode).text;assert.ok(text.includes(idea));assert.doesNotMatch(text,/(?:Explain|Jelaskan) (?:Do not summarize|No examples)/);
});
for(const idea of ['Teach quantum physics','Return valid JSON'])for(const mode of [0,1,2])test(`kata kerja Inggris dipertahankan ${mode}: ${idea}`,()=>{
 const text=E.produce({...base,idea,manualKind:true},mode).text;assert.ok(text.includes(idea));assert.doesNotMatch(text,/(?:Explain|Jelaskan) (?:Teach quantum physics|Return valid JSON)/);
});
for(const idea of ['Explain why gravity matters; no tables.','Explain gravity in JSON, please.','Don’t use tables.'])test(`konflik QA lanjutan: ${idea}`,()=>{
 const v={...base,idea,format:'Tabel',manualKind:true};assert.ok(E.audit(v).issues.some(x=>x.label==='Format bertentangan'));assert.doesNotMatch(E.produce(v,2).text,/(?:Output|Hasil): Tabel/);
});
test('pertanyaan tentang dukungan JSON tidak melarang tabel',()=>{
 const v={...base,idea:'Explain why only JSON is supported; use a table.',format:'Tabel',manualKind:true};assert.ok(!E.audit(v).issues.some(x=>x.label==='Format bertentangan'));assert.match(E.produce(v,2).text,/(?:Output|Hasil): Tabel/);
});
test('without tables tetap larangan bukan topik penjelasan',()=>{
 const v={...base,idea:'Without tables',format:'Tabel',manualKind:true};assert.ok(E.audit(v).issues.some(x=>x.label==='Format bertentangan'));assert.doesNotMatch(E.produce(v,2).text,/Explain Without tables/);
});
test('topik arti no tables tidak melarang format tabel',()=>{
 const v={...base,idea:'Explain what no tables means in SQL databases; use a table.',format:'Tabel',manualKind:true};assert.ok(!E.audit(v).issues.some(x=>x.label==='Format bertentangan'));assert.match(E.produce(v,2).text,/(?:Output|Hasil): Tabel/);
});
for(const [idea,rules] of [['Explain why gravity matters','No tables.'],['Explain why gravity matters, no tables.','']])test(`larangan pada klausa atau kolom berbeda: ${idea}`,()=>{
 const v={...base,idea,rules,format:'Tabel',manualKind:true};assert.ok(E.audit(v).issues.some(x=>x.label==='Format bertentangan'));assert.doesNotMatch(E.produce(v,2).text,/(?:Output|Hasil): Tabel/);
});
for(const idea of ['Explain what, in SQL, no tables means; use a table.','Explain what only JSON means; use a table.','Jelaskan apa arti tanpa tabel dalam basis data; gunakan tabel.'])test(`istilah sebagai topik tetap memakai format terpilih: ${idea}`,()=>{
 const v={...base,idea,format:'Tabel',manualKind:true};assert.ok(!E.audit(v).issues.some(x=>x.label==='Format bertentangan'));assert.match(E.produce(v,2).text,/(?:Output|Hasil): Tabel/);
});
test('JSON only sebagai instruksi sesudah koma tetap konflik',()=>{
 const v={...base,idea:'Explain why gravity matters, only JSON.',format:'Tabel',manualKind:true};assert.ok(E.audit(v).issues.some(x=>x.label==='Format bertentangan'));assert.doesNotMatch(E.produce(v,2).text,/(?:Output|Hasil): Tabel/);
});
for(const idea of ['Jelaskan apa arti SQL, tanpa tabel.','Jelaskan apa arti SQL, hanya JSON.'])test(`instruksi Indonesia setelah koma tetap konflik: ${idea}`,()=>{
 const v={...base,idea,format:'Tabel',manualKind:true};assert.ok(E.audit(v).issues.some(x=>x.label==='Format bertentangan'));assert.doesNotMatch(E.produce(v,2).text,/(?:Output|Hasil): Tabel/);
});
for(const idea of ['Explain the meaning of no tables; use a table.','Jelaskan makna tanpa tabel; gunakan tabel.'])test(`parafrasa istilah tidak melarang tabel: ${idea}`,()=>{
 const v={...base,idea,format:'Tabel',manualKind:true};assert.ok(!E.audit(v).issues.some(x=>x.label==='Format bertentangan'));assert.match(E.produce(v,2).text,/(?:Output|Hasil): Tabel/);
});

for(const idea of ['quantum return','quantum return.'])for(const mode of [0,1,2])for(const target of ['Universal','ChatGPT','Claude','Gemini'])test(`topik return ambigu tetap utuh ${mode} ${target}: ${idea}`,()=>{
 assert.equal(E.produce({...base,idea,manualKind:true,target},mode).text,idea);
});
for(const idea of ['Return valid JSON','Teach quantum physics'])for(const mode of [0,1,2])for(const target of ['Universal','ChatGPT','Claude','Gemini'])test(`perintah Inggris bukan shortcut topik ${mode} ${target}: ${idea}`,()=>{
 const text=E.produce({...base,idea,manualKind:true,target},mode).text;assert.ok(text.includes(idea));assert.notEqual(text,idea);assert.doesNotMatch(text,/Explain (?:Return|Teach)/);
});
for(const target of ['Universal','ChatGPT','Claude','Gemini'])test(`JSON valid mode lengkap tidak menambah alasan atau contoh ${target}`,()=>{
 const text=E.produce({...base,idea:'Return valid JSON',manualKind:true,target},2).text;assert.match(text,/Return valid JSON/);assert.doesNotMatch(text,/\b(?:reasons?|examples?|alasan|contoh)\b/i);assert.match(text,/constraints and format/i);
});
test('petunjuk bahasa Inggris di syarat tetap memproses topik return',()=>{
 const text=E.produce({...base,idea:'quantum return',rules:'Explain in two sentences.',manualKind:true},2).text;assert.match(text,/Task: Explain quantum return/);assert.match(text,/Explain in two sentences\./);
});
