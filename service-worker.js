const CACHE='volix-static-v14';
const ASSETS=['./','./index.html','./finance.html','./finance.webmanifest','./style.css','./app.js','./cost-modal.js','./products.json','./manifest.json','./volix-icon.svg','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('volix-static-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.origin!==self.location.origin)return;
 if(req.mode==='navigate'){
  event.respondWith(fetch(req).then(response=>{
   if(response.ok)event.waitUntil(caches.open(CACHE).then(cache=>cache.put(req,response.clone())));
   return response;
  }).catch(async()=>{
   const cached=await caches.match(req);
   return cached||caches.match('./finance.html')||caches.match('./index.html');
  }));
  return;
 }
 if(url.pathname.endsWith('/products.json')){
  event.respondWith(fetch(req).then(response=>{
   if(response.ok)event.waitUntil(caches.open(CACHE).then(cache=>cache.put(req,response.clone())));
   return response;
  }).catch(()=>caches.match(req)));
  return;
 }
 event.respondWith(caches.match(req).then(cached=>cached||fetch(req).then(response=>{
  if(response.ok)event.waitUntil(caches.open(CACHE).then(cache=>cache.put(req,response.clone())));
  return response;
 })));
});