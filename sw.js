// Network first, saved copy when offline
var C='v3',F=['./','app.html','manifest.webmanifest','icon-192.png','fonts/plex-arabic-400.woff2','fonts/plex-latin-400.woff2','fonts/plex-arabic-600.woff2','fonts/plex-latin-600.woff2'];
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(C).then(function(c){return c.addAll(F)}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.map(function(x){return x===C?0:caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||/\.apk$/.test(u.pathname))return;
e.respondWith(fetch(e.request).then(function(r){if(r.ok){var k=r.clone();caches.open(C).then(function(c){c.put(e.request,k)})}return r}).catch(function(){return caches.match(e.request,{ignoreSearch:true})}))});
