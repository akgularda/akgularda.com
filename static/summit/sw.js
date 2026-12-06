const CACHE_NAME = 'summitted-2027-v18';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './campus3d.css',
  './summitted-core.js',
  './app.js',
  './egitim/',
  './egitim/index.html',
  './egitim/egitim.js',
  './kayit/',
  './kayit/index.html',
  './kayit/kayit.js',
  './admin/',
  './admin/index.html',
  './admin/admin.js',
  './staff/',
  './staff/index.html',
  './staff/staff.js',
  './kurumsal/',
  './kurumsal/index.html',
  './kurumsal/kurumsal.js',
  './led/',
  './led/index.html',
  './assets/submitted-mark.svg',
  './assets/submitted-logo-ted-white.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
