const V='prof-1d9980ae',N=["./", "index.html", "stile.css?v=1d9980ae", "prof.js?v=1d9980ae", "scena.js?v=1d9980ae", "pupazzo.js?v=1d9980ae", "font/archivo-latin-wdth-normal.woff2", "font/atkinson-hyperlegible-next-latin-wght-normal.woff2", "font/caveat-brush-latin-400-normal.woff2", "img/logo_prof.webp", "img/icona-192.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(N)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
if(r.mode==='navigate'){e.respondWith(fetch(r).then(n=>{const c=n.clone();caches.open(V).then(k=>k.put('./',c));return n}).catch(()=>caches.match('./')));return}
e.respondWith(caches.match(r).then(h=>h||fetch(r).then(n=>{if(n.ok&&n.status===200){const c=n.clone();caches.open(V).then(k=>k.put(r,c))}return n})))});
