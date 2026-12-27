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
