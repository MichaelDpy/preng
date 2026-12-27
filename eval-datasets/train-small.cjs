// Latih Naive Bayes 3 kelas dari split dev, tulis dist/small.js (hanya hitungan fitur, tanpa teks data).
const fs=require('fs');const {rows,P}=require(process.env.HOME+'/.cache/preng-data/r4/ev.cjs');
const dev=rows('dev'),C=['Menulis','Ringkasan','Umum'];
const feat=t=>{const w=t.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];return [...new Set([...w,...w.slice(1).map((x,i)=>w[i]+'_'+x),'^'+w[0],'^^'+w.slice(0,2).join('_'),'len'+Math.min(9,w.length>>2)])]};
const n={},tot=[0,0,0];for(const r of dev){const c=C.indexOf(r.label);for(const f of feat(r.text)){(n[f]??=[0,0,0])[c]++;tot[c]++}}
const V=Object.keys(n).length,keep=Object.fromEntries(Object.entries(n).filter(([,v])=>v[0]+v[1]+v[2]>=3));
const head=`'use strict';
// Dibuat oleh eval-datasets/train-small.cjs. Data latih: Dolly 15k (CC BY-SA 3.0) dan Bactrian-X id (CC BY-NC 4.0, non-komersial).
const PrengSmall=(()=>{
const classes=${JSON.stringify(C)},total=${JSON.stringify(tot)},size=${V},a=0.3,n=Object.assign(Object.create(null),${JSON.stringify(keep)});
const feat=${feat.toString()};
function predict(text){const s=[0,0,0];for(const f of feat(text)){const v=n[f];if(v)for(let c=0;c<3;c++)s[c]+=Math.log((v[c]+a)/(total[c]+a*size))}
 const top=Math.max(...s),i=s.indexOf(top);return {top:classes[i],margin:top-Math.max(...s.filter((_,c)=>c!==i))};}
return {predict};
})();
if(typeof module!=='undefined')module.exports=PrengSmall;
`;
fs.writeFileSync(P+'/dist/small.js',head);console.log('fitur',Object.keys(keep).length,'KB',(head.length/1024|0))
