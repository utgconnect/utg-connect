self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const url=new URL(e.request.url);
  if(url.pathname.includes("/storage/v1/object/public/")){
    e.respondWith(
      caches.open("utg-media-v1").then(async cache=>{
        const hit=await cache.match(e.request);
        if(hit)return hit;
        const res=await fetch(e.request);
        if(res.ok)cache.put(e.request,res.clone());
        return res;
      })
    );
    return;
  }
  if(url.origin===location.origin){
    e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)));
  }
});
