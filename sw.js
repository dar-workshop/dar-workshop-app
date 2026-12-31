// Service worker: the cache carries the build number, and every request goes to the network first.
// A phone that opens the app once after a release lands on the new build; the cache is only an offline fallback.
const BUILD='70';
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

// ===== الإشعارات: push فاضي بيصحّي الـ worker، وهو بيسأل السيرفر عن إشعار واحد =====
const API='https://script.google.com/macros/s/AKfycbzrYKx_bIqQ7LVhKuy0SOgO4HL5xOTkpz9PpuyvL6uVfkJ8KDf69wGe8-kZdOki7jMt/exec';
self.addEventListener('push',e=>{
  e.waitUntil((async()=>{
    let n={title:'ورشة الصيانة',body:'في جديد على لوحة الورشة.',tag:'dar-workshop-board'};
    try{
      const sub=await self.registration.pushManager.getSubscription();
      if(sub&&sub.endpoint){
        const url=API+'?callback=cb&fn=apiPushNotice&args='+encodeURIComponent(JSON.stringify([sub.endpoint]));
        const r=await fetch(url,{cache:'no-store'});
        const t=await r.text();
        const m=t.match(/^[^(]*\(([\s\S]*)\)\s*;?$/);
        if(m){const o=JSON.parse(m[1]);const res=o&&o.result;if(!res||res.none)return;n={title:res.title||n.title,body:res.body||n.body,tag:res.tag||n.tag};}
      }
    }catch(_){}
    await self.registration.showNotification(n.title,{body:n.body,tag:n.tag,icon:'./icon-192.png',badge:'./icon-192.png',dir:'rtl',lang:'ar',data:{url:'./'}});
  })());
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil((async()=>{const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});for(const c of cs){if('focus' in c)return c.focus();}return self.clients.openWindow('./');})());
});
