const Extract=(()=>{
// Candidate ranking uses only the question and field names, never the gold answer.
function parseTask(s){
 const q=s.split(/\n(?:Bahan:|## Bahan\n|<Bahan>)/)[0].toLowerCase();
 const words=s=>s.toLowerCase().match(/[\p{L}\d]+/gu)||[];
 const candidates=[];
 for(const segment of s.split(/\n|;|<Bahan>|Bahan: /)){
  const m=segment.trim().match(/^([\p{L} ]{1,38})\s*=\s*([^<>;]+)(?:<\/Bahan>)?$/u);
  if(!m)continue;
  const key=m[1].trim().toLowerCase(),kw=words(key);
  const same=kw.filter(w=>words(q).includes(w)).length;
  const exact=q.includes(key);
  const v=[+exact,+(same===kw.length),+(same>0),+(same===0),+(kw.length>1),+(kw.length===1),+(same===1&&kw.length>1),+(same>1),+(q.includes(' '+key+' ')),+(q.includes(' '+key+'.'))];
  candidates.push({key,value:m[2].trim(),v});
 }
 return candidates;
}
function answer(prompt,weights){
 const c=parseTask(prompt);
 if(!c.length)return '';
 return c.map(x=>[x.value,x.v.reduce((s,f,i)=>s+f*weights[i],0)]).sort((a,b)=>b[1]-a[1])[0][0];
}

const models={"Logistik":[2.35783131303011,2.35783131303011,0.463507980676982,-2.4713042023013534,-0.3877863187959123,-1.620009902828484,-1.8943233323531194,2.9682374933921434,-0.23423640298269813,2.592067716012807],"Bernoulli NB":[7.069061250922012,7.069061250922012,5.979199370924928,-5.979199370924928,0.0016396806297127031,-0.0016396806297127309,-3.006449457232968,6.044531268044674,2.323299297381609,5.073088308742806]};return {run:s=>Object.entries(models).map(([model,w])=>({model,answer:answer(s,w)}))};})();
if(typeof module!=="undefined")module.exports=Extract;
