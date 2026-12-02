const CACHE='nexora-v3-accounts-ai';
const CORE=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
// sql.js is precached so AI Search (SQL + local mode) keeps working offline.
const CDN_PRECACHE=['https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/sql-wasm.js','https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/sql-wasm.wasm'];
const CDN_HOSTS=['cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com'];

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(CORE);
    await Promise.allSettled(CDN_PRECACHE.map(u=>cache.add(u)));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  const sameOrigin=url.origin===location.origin;
  // Never touch requests to the user's AI server or anything else third-party.
  if(!sameOrigin&&!CDN_HOSTS.includes(url.hostname))return;
  const store=res=>{if(res&&(res.ok||res.type==='opaque')){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy))}return res};
  if(req.mode==='navigate'){
    // Network-first for pages so updates arrive; fall back to the cached shell offline.
    event.respondWith(fetch(req).then(store).catch(()=>caches.match(req).then(r=>r||caches.match('./index.html'))));
    return;
  }
  // Stale-while-revalidate for everything else.
  event.respondWith(caches.match(req).then(cached=>{
    const network=fetch(req).then(store).catch(()=>cached);
    return cached||network;
  }));
});
