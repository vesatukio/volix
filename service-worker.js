const CACHE='volix-static-v20';
const ROOT='/';
const ASSETS=['/','/index.html','/finance','/finance/','/finance/index.html','/finance.html','/finance.webmanifest','/style.css','/cost-modal.js','/icon-192.png','/icon-512.png'];

self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).catch(()=>{}).then(()=>self.skipWaiting()));
});

self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith('volix-static-')&&key!==CACHE).map(key=>caches.delete(key)));
  await self.clients.claim();
 })());
});

self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.origin!==self.location.origin)return;

 if(req.mode==='navigate'){
  event.respondWith((async()=>{
   try{
    const response=await fetch(req,{cache:'no-store'});
    if(response.ok){
     const copy=response.clone();
     event.waitUntil(caches.open(CACHE).then(cache=>cache.put(req,copy)).catch(()=>{}));
    }
    return response;
   }catch(error){
    // Never substitute the Finance app for the public store homepage.
    const path=url.pathname.replace(/\\/+$/,'')||ROOT;
    const fallback=path===ROOT?['/index.html','/']:path==='/finance'?['/finance/index.html','/finance.html']: [path];
    for(const candidate of fallback){
     const cached=await caches.match(candidate);
     if(cached)return cached;
    }
    return new Response('Halaman belum tersedia saat offline. Periksa koneksi internet.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
   }
  })());
  return;
 }

 event.respondWith(caches.match(req).then(cached=>cached||fetch(req).then(response=>{
  if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(req,copy)).catch(()=>{}));}
  return response;
 })));
});
