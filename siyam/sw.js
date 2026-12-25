// The book moved to https://almuyassar.github.io/siyam/. This removes the old copy from the phone, then opens the new address.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('siyam-'))await caches.delete(k);
  await self.clients.claim();
  for(const c of await self.clients.matchAll({type:'window'})){const u=new URL(c.url);u.search='?moved';await c.navigate(u.href).catch(()=>{});}
  await self.registration.unregister();
})()));
