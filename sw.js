const C='kotodama-v5';const F=['./','index.html','content.js','mascots.js','core.js','core2.js','world.js','talk.js','app.js','manifest.json','icon-512.png','img/capi.png','img/oka.png','img/kitsu.png','img/wombi.png','img/baku.png','img/tanu.png','img/ryu.png','img/koma.png','img/kappa.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request)))});
