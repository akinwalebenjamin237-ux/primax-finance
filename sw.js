const CACHE_NAME="primax-finance-shell-v4";
const SHELL=["/","/manifest.webmanifest","/icons/primax-finance-48.png?v=4","/icons/primax-finance-180.png?v=4","/icons/primax-finance-192.png?v=4","/icons/primax-finance-512.png?v=4"];
self.addEventListener("install",event=>{
  event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("primax-finance-shell-")&&key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET")return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;
  // Never cache API, authentication, student, finance, storage or payment data.
  if(request.mode==="navigate"){
    if(url.pathname!=="/")return;
    event.respondWith(fetch(request).then(response=>{
      if(response&&response.ok)caches.open(CACHE_NAME).then(cache=>cache.put("/",response.clone())).catch(()=>{});
      return response;
    }).catch(async()=> (await caches.match("/")) || new Response("Primax Finance is offline. Reconnect to the internet and try again.",{status:503,headers:{"Content-Type":"text/plain;charset=utf-8"}})));
  } else if(url.pathname==="/manifest.webmanifest"||url.pathname.startsWith("/icons/primax-finance-")){
    event.respondWith(caches.match(request).then(cached=>cached||fetch(request)));
  }
});