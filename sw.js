const CACHE='dar-workshop-v55';
const SHELL=['./index.html','./styles.css','./app.js','./config.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./hero.jpg','./band.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>Promise.all(SHELL.map(u=>fetch(new Request(u,{cache:'reload'})).then(r=>r&&r.ok?c.put(u,r):null).catch(()=>null)))).catch(()=>{}));});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{const ks=await caches.keys();await Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim();})());});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(u.origin!==location.origin)return;
  if(req.mode==='navigate'){
    e.respondWith((async()=>{try{const r=await fetch(req,{cache:'no-store'});const c=await caches.open(CACHE);c.put('./index.html',r.clone());return r;}catch(_){const c=await caches.open(CACHE);return (await c.match('./index.html'))||(await c.match(req))||Response.error();}})());
    return;
  }
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>hit||fetch(req).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c));}return r;}).catch(()=>Response.error())));
});
