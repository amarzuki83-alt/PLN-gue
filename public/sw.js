const CACHE_NAME = 'plngue-cache-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(urlsToCache);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Handle share target POST or GET
  if (event.request.method === 'POST') {
    event.respondWith(async function () {
      const formData = await event.request.formData();
      const imageFile = formData.get('image');
      
      // Store image in cache or IndexedDB to be retrieved by client
      const cache = await caches.open('plngue-share-target');
      await cache.put('/shared-image', new Response(imageFile));

      return Response.redirect('/?shared=true', 303);
    }());
    return;
  }

  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request).catch(() => {
        if (event.request.mode === 'navigate') {
          return caches.match('/index.html');
        }
      });
    })
  );
});
