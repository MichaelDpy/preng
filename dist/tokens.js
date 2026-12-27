// Plain-text o200k_base tokenizer. Special-token spellings remain ordinary text.
// The ranks and pre-tokenization pattern derive from OpenAI tiktoken (MIT).
const Tokens=(()=>{
 const rx=/[^\r\n\p{L}\p{N}]?[\p{Lu}\p{Lt}\p{Lm}\p{Lo}\p{M}]*[\p{Ll}\p{Lm}\p{Lo}\p{M}]+(?:'[sStTmMdD]|'[rR][eE]|'[vV][eE]|'[lL][lL])?|[^\r\n\p{L}\p{N}]?[\p{Lu}\p{Lt}\p{Lm}\p{Lo}\p{M}]+[\p{Ll}\p{Lm}\p{Lo}\p{M}]*(?:'[sStTmMdD]|'[rR][eE]|'[vV][eE]|'[lL][lL])?|\p{N}{1,3}| ?[^\s\p{L}\p{N}]+[\r\n/]*|\s*[\r\n]+|\s+(?!\S)|\s+/gu;
 let data,idx,offset;
 const encoder=new TextEncoder(),cache=new Map();
 function hash(source,a,b){
  let h=2166136261;
  for(let i=a;i<b;i++)h=Math.imul(h^source.charCodeAt(i),16777619);
  return (h^(h>>>16))&524287;
 }
 function init(){
  if(data)return;
  const str=atob(PrengRanks);
  idx=new Uint32Array(524288);offset=new Uint32Array(199998);
  let rank=0;
  for(let i=0;i<str.length;){
   const end=i+1+str.charCodeAt(i);
   let slot=hash(str,i+1,end);
   while(idx[slot])slot=(slot+1)&524287;
   offset[rank]=i;idx[slot]=++rank;i=end;
  }
  if(rank!==199998)throw Error('Kamus token tidak lengkap');
  data=str;
 }
 function lookup(s,a,b){
  if(b-a>128)return -1;
  let k=hash(s,a,b);
  while(idx[k]){
   const n=idx[k]-1,i=offset[n];
   if(data.charCodeAt(i)===b-a && data.startsWith(s.slice(a,b),i+1))return n;
   k=(k+1)&524287;
  }
  return -1;
 }
 function piece(raw){
  if(raw.length===1&&raw.charCodeAt(0)<128)return 1;
  if(cache.has(raw))return cache.get(raw);
  let s=raw;
  if(/[^\x00-\x7f]/.test(raw)){
   const bytes=encoder.encode(raw);s='';
   for(let start=0;start<bytes.length;start+=4096)s+=String.fromCharCode(...bytes.subarray(start,start+4096));
  }
  let size=s.length;
  if(lookup(s,0,size)>=0)size=1;
  else{
   // Min heap keyed by pair rank and position, with lazy invalidation.
   const heap=[],next=new Int32Array(size+1),prev=new Int32Array(size+1);
   function queue(i){
    if(i<0||next[i]>=s.length)return;
    const j=next[i],end=next[j],r=lookup(s,i,end);
    if(r<0)return;
    const x=[r*(s.length+1)+i,i,j,end];
    let p=heap.length;heap.push(x);
    while(p){const par=(p-1)>>1;if(heap[par][0]<=x[0])break;heap[p]=heap[par];p=par}heap[p]=x;
   }
   for(let i=0;i<=size;i++){next[i]=i+1;prev[i]=i-1}
   for(let i=0;i<size-1;i++)queue(i);
   while(heap.length){
    const [,a,b,end]=heap[0],last=heap.pop();
    if(heap.length){
     let i=0,j=1;
     while(j<heap.length){if(j+1<heap.length&&heap[j+1][0]<heap[j][0])j++;
      if(last[0]<=heap[j][0])break;heap[i]=heap[j];i=j;j=i*2+1}
     heap[i]=last;
    }
    if(next[a]!==b||next[b]!==end)continue;
    next[a]=end;prev[end]=a;next[b]=-1;size--;queue(prev[a]);queue(a);
   }
  }
  if(raw.length<128){if(cache.size>=2000)cache.clear();cache.set(raw,size)}
  return size;
 }
 function count(s){if(!s)return 0;init();let n=0;for(const m of s.matchAll(rx))n+=piece(m[0]);return n}
 return {count};
})();
