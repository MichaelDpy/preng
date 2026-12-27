export default {async fetch(req,env){
 const path=new URL(req.url).pathname;
 if(path.startsWith('/api/'))return handle(req,env,{Engine,Extract});
 const a=assets[path==='/'?'/index.html':path];
 if(!a||!['GET','HEAD'].includes(req.method))return new Response('Tidak ditemukan',{status:404});
 const [type,data,binary]=a;
 return new Response(req.method==='HEAD'?null:binary?Uint8Array.from(atob(data),x=>x.charCodeAt(0)):data,{headers:{
  'content-type':type,'cache-control':'private, no-cache','x-content-type-options':'nosniff','referrer-policy':'no-referrer',
  'content-security-policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https://api.crossref.org; object-src 'none'; base-uri 'self'"
 }});
}};
