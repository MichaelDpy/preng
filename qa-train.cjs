const fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('training/extract.cjs','utf8');
const {parseTask}=vm.runInNewContext(src+';({parseTask})');
const groups=[['nama','nama akun','nama lengkap','umur','kota asal'],['saldo','saldo awal','pajak','total biaya','biaya'],['jam','jam mulai','lokasi','judul','nama acara'],['panjang','lebar','lebar jalan','kota','panjang jalan'],['warna','jumlah barang','warna kain','kode','kode pos'],['berat','berat bersih','berat kotor','ukuran','harga']];
const rows=[];
for(const fields of groups)for(const key of fields)for(const ask of ['Berikan hanya nilai '+key+'.','Apa '+key+' yang dicatat?','Ambil '+key+' dari tabel.','Balas hanya '+key+'.']){
 const s=ask+'\nBahan: '+fields.map((k,i)=>k+' = '+(i+1)).join('; ');
 for(const c of parseTask(s))rows.push([c.v,+(key===c.key)]);
}
const n=rows[0][0].length;
const logit=Array(n).fill(0);let bias=0;
for(let epoch=0;epoch<200;epoch++)for(const [v,y] of rows){
 const p=1/(1+Math.exp(-v.reduce((s,x,i)=>s+x*logit[i],bias)));
 bias+=.02*(y-p);v.forEach((x,i)=>logit[i]+=.02*((y-p)*x-.0003*logit[i]));
}
const odds=(i,y)=>{const part=rows.filter(r=>r[1]===y),on=part.filter(r=>r[0][i]).length;return Math.log((1+on)/(1+part.length-on))};
const bayes=logit.map((_,i)=>odds(i,1)-odds(i,0));
const models={'Logistik':logit,'Bernoulli NB':bayes};
fs.writeFileSync('dist/extract.js','const Extract=(()=>{\n'+src+'\nconst models='+JSON.stringify(models)+';return {run:s=>Object.entries(models).map(([model,w])=>({model,answer:answer(s,w)}))};})();\nif(typeof module!=="undefined")module.exports=Extract;\n');
console.log('QA training',rows.length);
