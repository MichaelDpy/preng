function features(text){
 const words=text.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];
 const v=new Map();
 words.forEach((w,i)=>{
  const weight=i<5?1:.65;
  v.set('w:'+w,weight);
  if(i)v.set('p:'+words[i-1]+' '+w,1.4*weight);
  if(w.length>5)v.set('r:'+w.slice(0,5),.42*weight);
 });
 return v;
}
function predict(text){
 const scores=classes.map(()=>0);let hits=0;
 for(const [term,w] of features(text.slice(0,2500))){
  if(!weights[term])continue;
  hits++;
  for(const [k,n] of weights[term])scores[k]+=w*n/100;
 }
 const rank=classes.map((k,i)=>[k,+scores[i].toFixed(2)]).sort((a,b)=>b[1]-a[1]);
 const margin=+(rank[0][1]-rank[1][1]).toFixed(2);
 return {top:hits?rank[0][0]:'Umum',margin,hits,rank:rank.slice(0,3)};
}
