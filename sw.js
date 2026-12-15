// Legacy Scan/Kasir worker: clear its cache and retire itself.
const OLD_PREFIXES=["volix-kasir-"];
self.addEventListener("install",event=>event.waitUntil(self.skipWaiting()));
self.addEventListener("activate",event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>OLD_PREFIXES.some(p=>k.startsWith(p))).map(k=>caches.delete(k)));
  const clients=await self.clients.matchAll({type:"window",includeUncontrolled:true});
  for(const client of clients){
   try{
    const u=new URL(client.url);
    if(/\\/(scan|kasir)(\\/|\\.html)?$/.test(u.pathname)||u.pathname.endsWith("/katalog.html")){
     await client.navigate(new URL("./finance.html",self.registration.scope).href);
    }
   }catch(_){}
  }
  await self.registration.unregister();
 })());
});
self.addEventListener("fetch",event=>{
 const u=new URL(event.request.url);
 if(event.request.mode==="navigate"&&(/\\/(scan|kasir)(\\/|\\.html)?$/.test(u.pathname)||u.pathname.endsWith("/katalog.html"))){
  event.respondWith(Response.redirect(new URL("./finance.html",self.registration.scope).href,302));
 }
});