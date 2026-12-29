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
