const CACHE='preng-shell-21datasets-category10-fca789ef4f804d6f';
const FILES=['./index.html','./engine.js','./connect.js','./trained.js','./small.js','./small10.js','./extract.js','./lab.js','./tokens.js','./ranks.js','./app.js','./style.css','./400Regular.woff','./700Bold.woff','./flight.svg','./mark.svg','./magic.svg','./icon180.png','./icon192.png','./icon512.png','./app.webmanifest'];
const absolute=path=>new URL(path,self.registration.scope).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await Promise.all(FILES.map(async f=>{
 const req=new Request(absolute(f),{cache:'reload',credentials:'same-origin'});
 const res=await fetch(req);
 if(!res.ok||res.redirected||(f!=='./index.html'&&res.headers.get('content-type')?.includes('text/html')))throw Error('Cache gagal: '+f);
 await cache.put(req,res);
 }));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('preng-shell-')&&name!==CACHE)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==self.location.origin)return;
 const home=e.request.mode==='navigate'&&[absolute('./'),absolute('./index.html')].includes(url.origin+url.pathname);
 const key=home?absolute('./index.html'):e.request.url;
 if(!FILES.some(f=>absolute(f)===key))return;
 e.respondWith(caches.open(CACHE).then(c=>c.match(key)).then(r=>r||fetch(e.request)));
});
