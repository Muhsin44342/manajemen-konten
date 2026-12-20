// Service worker Manajemen Konten NH PWA
// Cache hanya kulit aplikasi (HTML/manifest/ikon). Data live TIDAK dicache:
// antrean, statistik, dan persetujuan selalu diambil dari backend.
const CACHE = 'nh-konten-shell-v7';
const SHELL = ['./index.html', './manifest.webmanifest', './icon.svg', './icon-192.svg', './icon-512.svg', './icon-maskable-192.svg', './icon-maskable-512.svg', './apple-touch-icon.svg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  // Permintaan API/backend: selalu jaringan, tidak pernah cache.
  if (url.pathname.includes('/rest/v1/') || url.pathname.includes('/auth/v1/') || url.pathname.includes('/realtime/')) return;
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
