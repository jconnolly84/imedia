/* iMedia Genius service worker: makes the site installable and keeps visited pages available offline.
   Pages and data: network first (always fresh when online), cached copy when offline.
   CSS/JS/images/fonts: served from cache, refreshed in the background.
   Audio/video, range requests and other sites (YouTube etc.) are never cached. */
const VERSION = 'ig-v1';
const PAGES = VERSION + '-pages';
const ASSETS = VERSION + '-assets';
const PRECACHE = [
  '/offline.html',
  '/assets/css/studio.css',
  '/assets/js/studio.js',
  '/assets/img/brand/imedia-genius-mark.svg',
  '/assets/img/brand/icon-192.png',
];
const MAX_PAGES = 80;
const MAX_ASSETS = 250;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(ASSETS).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function trim(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

async function networkFirst(request) {
  const cache = await caches.open(PAGES);
  try {
    const response = await fetch(request);
    if (response.ok && response.type === 'basic') {
      cache.put(request, response.clone()).then(() => trim(PAGES, MAX_PAGES));
    }
    return response;
  } catch (err) {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    if (request.mode === 'navigate') return (await caches.match('/offline.html')) || Response.error();
    throw err;
  }
}

async function staleWhileRevalidate(request, event) {
  const cache = await caches.open(ASSETS);
  const cached = await cache.match(request);
  const update = fetch(request).then((response) => {
    if (response.ok && response.type === 'basic') {
      cache.put(request, response.clone()).then(() => trim(ASSETS, MAX_ASSETS));
    }
    return response;
  }).catch(() => cached);
  if (cached) { event.waitUntil(update); return cached; }
  return update;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (/\.(mp3|mp4|m4a|wav|webm|mov|pdf|zip|apk)$/i.test(url.pathname)) return;
  if (url.pathname === '/sw.js') return;

  const isPage = request.mode === 'navigate' || (request.headers.get('accept') || '').includes('text/html');
  if (isPage || /\.json$/i.test(url.pathname)) {
    event.respondWith(networkFirst(request));
  } else if (/\.(css|js|png|jpe?g|gif|svg|webp|avif|ico|woff2?|ttf)$/i.test(url.pathname)) {
    event.respondWith(staleWhileRevalidate(request, event));
  }
});
