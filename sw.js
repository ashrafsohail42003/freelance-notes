// The whole app is kept on the device. Raise V with every change.
const P='fn-',V=P+'5.1',F=['app.html','app.css?v=5','app.js?v=4','data.js?v=4','manifest.webmanifest','logo.svg','logo-mono.svg','logo-on-dark.svg','favicon.svg','favicon-maskable.svg','favicon.ico','favicon-32.png','icon-180.png','icon-192.png','icon-512.png','icon-192-maskable.png','icon-512-maskable.png','privacy.html','fonts/plex-arabic-400.woff2','fonts/plex-latin-400.woff2','fonts/plex-arabic-600.woff2','fonts/plex-latin-600.woff2'];
const fill=async()=>{const c=await caches.open(V);await Promise.all(F.map(async f=>{if(!await c.match(f)){const r=await fetch(f,{cache:'no-cache'});if(!r.ok)throw Error(f);await c.put(f,r);}}));};
self.addEventListener('install',e=>e.waitUntil(fill().then(()=>self.skipWaiting())));
// other apps share this address: only this app's own old copies are removed (v1, v2, v3 are its earlier names)
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&(x.startsWith(P)||/^v\d+$/.test(x))).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||/\/siyam(\/|$)|\.apk$/.test(u.pathname))return;
  const app=/\/app\.html$/.test(u.pathname),net=/\/(index\.html)?$/.test(u.pathname);
  if(net)return e.respondWith(fetch(e.request).catch(()=>caches.open(V).then(c=>c.match('app.html'))));
  e.respondWith(caches.open(V).then(c=>c.match(app?'app.html':e.request,{ignoreSearch:app})).then(r=>r||fetch(e.request)));
  if(app)e.waitUntil(fill().catch(()=>{}));
});
