// Service worker: the cache carries the build number, and every request goes to the network first.
// A phone that opens the app once after a release lands on the new build; the cache is only an offline fallback.
const BUILD='67';
const CACHE='dar-workshop-v'+BUILD;
const SHELL=['./index.html','./styles.css','./app.js','./config.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./hero.jpg','./band.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>Promise.all(SHELL.map(u=>fetch(new Request(u,{cache:'reload'})).then(r=>r&&r.ok?c.put(u,r):null).catch(()=>null)))).catch(()=>{}));});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{const ks=await caches.keys();await Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim();})());});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(u.origin!==location.origin)return;
  e.respondWith((async()=>{
    try{
      const r=await fetch(req,{cache:'no-store'});
      if(r&&r.ok){const c=await caches.open(CACHE);c.put(req,r.clone()).catch(()=>{});}
      return r;
    }catch(_){
      const c=await caches.open(CACHE);
      const hit=await c.match(req,{ignoreSearch:true});
      if(hit)return hit;
      if(req.mode==='navigate'){const s=await c.match('./index.html');if(s)return s;}
      return Response.error();
    }
  })());
});
