self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil((async()=>{   const keys=await caches.keys();   await Promise.all(keys.filter(k=>k!=="utg-media-v3").map(k=>caches.delete(k)));   await clients.claim(); })()));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const url=new URL(e.request.url);
  if(url.pathname.includes("/storage/v1/object/public/")){
    e.respondWith(
      caches.open("utg-media-v3").then(async cache=>{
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
    e.respondWith(fetch(e.request,{cache:(e.request.mode==="navigate"||url.pathname.endsWith("index.html")||url.pathname.endsWith("/"))?"no-cache":"default"}).catch(()=>caches.match(e.request)));  }
}});
self.addEventListener("push",e=>{
  let d={};
  try{d=e.data.json();}catch(_){d={title:"UTG Connect",body:e.data?e.data.text():"You have a new message"};}
  e.waitUntil(self.registration.showNotification(d.title||"UTG Connect",{
    body:d.body||"You have a new message",
    icon:"./icon-192.png",
    badge:"./icon-192.png",
    tag:d.tag||"utg-message",
    renotify:true,
    data:{url:d.url||"./"}  }));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(list=>{
    for(const c of list){if("focus" in c)return c.focus();}
    return clients.openWindow(e.notification.data.url||"./");
  }));
});
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data.json(); } catch (_) {}
  const title = d.title || 'UTG Connect';
  const options = {
    body: d.body || 'You have a new notification',
    data: { url: d.url || './' }
  };
  e.waitUntil((async () => {
    try { await self.navigator.setAppBadge(1); } catch (_) {}
    await self.registration.showNotification(title, options);
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil((async () => {
    try { await self.navigator.clearAppBadge(); } catch (_) {}
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of list) {
      if ('focus' in c) return c.focus();
    }
    if (self.clients.openWindow) return self.clients.openWindow(url);
  })());
});
