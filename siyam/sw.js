// Keeps the whole book on the phone. Raise V with every change to the files.
const P='siyam-',V=P+'4',F=['./','style.css','book.js','card.js','app.js','manifest.webmanifest','book-192.png','f/a400.woff2','f/a700.woff2','f/l400.woff2','f/l700.woff2','f/u400.woff2','f/u500.woff2','f/u600.woff2','f/s400.woff2','f/s700.woff2','f/n400.woff2','f/n700.woff2'];
const fill=async()=>{const c=await caches.open(V);await Promise.all(F.map(async f=>{if(!await c.match(f)){const r=await fetch(f,{cache:'no-cache'});if(!r.ok)throw Error(f);await c.put(f,r);}}));};
self.addEventListener('install',e=>e.waitUntil(fill().then(()=>self.skipWaiting())));
// other apps share this address, so only this app's own old copies are removed
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(P)&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const nav=e.request.mode==='navigate'&&!/\.\w+$/.test(u.pathname);
  e.respondWith(caches.open(V).then(c=>c.match(nav?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));
  if(nav)e.waitUntil(fill().catch(()=>{}));
});
