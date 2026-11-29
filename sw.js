const VERSION='0.3.5',CACHE='cyber-pinball-'+VERSION,FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./parts.png','./floor.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('cyber-pinball-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;e.respondWith(caches.match(e.request).then(c=>c||fetch(e.request).catch(err=>{if(e.request.mode==='navigate')return caches.match('./index.html');throw err}))) });
