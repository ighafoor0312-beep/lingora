// The app moved to /tilbridge/. This replaces the old offline worker: it removes itself and sends open pages to the new address.
// Cache Storage is shared by every app on this domain (the new /tilbridge/ app uses the same cache names), so only entries
// saved for /lingora/ addresses are deleted; nothing of /tilbridge/ is touched.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys()){const c=await caches.open(k);for(const r of await c.keys())if(new URL(r.url).pathname.startsWith('/lingora/'))await c.delete(r)}
 await self.registration.unregister();
 for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url.replace('/lingora/','/tilbridge/'))})()));
