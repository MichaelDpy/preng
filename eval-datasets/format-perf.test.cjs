const test=require('node:test'),assert=require('node:assert');
const E=require('../dist/engine.js');
const base={context:'',rules:'',audience:'',lang:'Ikuti ide',format:'Otomatis',tone:'Otomatis',kind:'Umum',target:'Universal'};
const has=(idea,rules,format)=>{const r=E.audit({...base,idea,rules,format});const l=Array.isArray(r)?r:(r.issues||[]);return l.some(i=>i.label==='Format bertentangan');};
const NO=[['Explain JSON only objects','','Tabel'],['Explain JSON only objects','','Poin-poin'],['Jelaskan JSON only','','Tabel'],['Jelaskan JSON only','','Poin-poin'],['Show me tables in Excel, not JSON only','','Tabel'],['Explain the table of contents','no table of contents','Tabel']];
const YES=[['Jelaskan REST','Jangan gunakan format tabel','Tabel'],['Jelaskan REST','tidak pakai tabel','Tabel'],['Explain REST','without using tables','Tabel'],['Jelaskan REST','Jangan dalam bentuk tabel','Tabel'],['Jelaskan REST','keluaran JSON saja','Tabel'],['Jelaskan REST','keluaran JSON saja','Poin-poin'],['Explain REST','Use only JSON','Tabel'],['Explain REST','Use only JSON','Poin-poin']];
test('tidak konflik',()=>{for(const c of NO)assert.equal(has(...c),false,c.join('|'));});
test('konflik',()=>{for(const c of YES)assert.equal(has(...c),true,c.join('|'));});
test('100k karakter cepat',()=>{
 for(const p of ['“','‘','"',"'",'a(',')','(','<','a','x y ','“a ','‘a ','a(b ']){
  const t=p.repeat(Math.ceil(100000/p.length)).slice(0,100000);
  for(const fn of [()=>E.audit({...base,idea:t,format:'Tabel'}),()=>E.produce({...base,idea:t,format:'Tabel'},2)]){
   const a=Date.now();fn();assert.ok(Date.now()-a<500,'lambat '+JSON.stringify(p)+' '+(Date.now()-a));
  }}
});
