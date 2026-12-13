// Sonic Lore Studio — Service Worker v1
const CACHE_NAME = 'sonic-lore-v15.2';
const ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
  'https://cdn.tailwindcss.com',
  'https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/build/mp4-muxer.min.js',
  'https://fonts.googleapis.com/css2?family=Anton&family=Bebas+Neue&family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=Inter:wght@400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Space+Mono:wght@400;700&family=Special+Elite&display=swap'
];

self.addEventListener('install',(e)=>{
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache=>{
      return Promise.allSettled(ASSETS.map(url=>cache.add(url).catch(err=>console.warn('Cache fail:',url))));
    }).then(()=>self.skipWaiting())
  );
});

self.addEventListener('activate',(e)=>{
  e.waitUntil(
    caches.keys().then(keys=>Promise.all(
      keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k))
    )).then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',(e)=>{
  // Skip non-GET
  if(e.request.method!=='GET')return;
  // Skip API search (Openverse/Unsplash) — jangan di-cache
  if(e.request.url.includes('api.openverse.org')||e.request.url.includes('api.unsplash.com'))return;
  
  e.respondWith(
    caches.match(e.request).then(cached=>{
      if(cached)return cached;
      return fetch(e.request).then(resp=>{
        // Cache same-origin + CDN responses
        if(resp.ok && (e.request.url.startsWith(self.location.origin) || e.request.url.includes('cdn.'))){
          const clone=resp.clone();
          caches.open(CACHE_NAME).then(cache=>cache.put(e.request,clone));
        }
        return resp;
      }).catch(()=>{
        // Fallback ke index.html kalau offline & navigation
        if(e.request.mode==='navigate')return caches.match('/index.html');
      });
    })
  );
});
