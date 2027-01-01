/* TUGASIN! Service Worker — Versioned Caching & Offline-First Strategy */
const CACHE_VERSION = 'tugasin-v1.0.0';
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const RUNTIME_CACHE = `${CACHE_VERSION}-runtime`;

const PRECACHE_URLS = [
  '/',
  '/Tugasin-/index.html',
  '/Tugasin-/offline.html',
  '/Tugasin-/manifest.json',
  '/Tugasin-/logo/tugasin-logo-square.png',
  '/Tugasin-/icons/icon-192x192.png',
  '/Tugasin-/icons/icon-512x512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => !key.startsWith(CACHE_VERSION))
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Jangan cache request sensitif: API proxy AI, Supabase auth/REST, atau non-http(s)
  if (!url.protocol.startsWith('http')) return;
  if (
    url.pathname.startsWith('/api/') ||
    url.hostname.includes('supabase.co') ||
    url.hostname.includes('router.bangunweb.com') ||
    request.headers.has('authorization')
  ) {
    return;
  }

  // Navigasi SPA: Network first, fallback ke cached index.html / offline.html
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(async () => {
          const cached = await caches.match('/Tugasin-/index.html');
          return cached || caches.match('/Tugasin-/offline.html');
        })
    );
    return;
  }

  // Aset statis same-origin: Stale-While-Revalidate
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const fetchPromise = fetch(request)
          .then((response) => {
            if (response && response.status === 200 && response.type === 'basic') {
              const copy = response.clone();
              caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);
        return cached || fetchPromise;
      })
    );
  }
});

// Mendengarkan pesan SKIP_WAITING untuk update aplikasi
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Background Sync (berjalan bila browser mendukung Background Sync API)
self.addEventListener('sync', (event) => {
  if (event.tag === 'tugasin-sync-queue') {
    event.waitUntil(
      self.clients.matchAll({ includeUncontrolled: true }).then((clients) => {
        clients.forEach((client) => client.postMessage({ type: 'TRIGGER_SYNC' }));
      })
    );
  }
});
