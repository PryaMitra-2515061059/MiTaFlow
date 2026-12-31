/* MiTaFlow PWA Service Worker
 * HTML: network-first
 * CSS & JavaScript: network-first with cache fallback
 * Images/icons: cache-first
 */
const CACHE_PREFIX = 'mitaflow-pwa-';
const CACHE_VERSION = 'v4-network-first';
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/data.js',
  './js/shared.js',
  './js/pages/home.js',
  './js/pages/transaksi.js',
  './js/pages/budget.js',
  './js/pages/tabungan.js',
  './js/pages/rekening.js',
  './js/pages/hutang.js',
  './js/pages/tagihan.js',
  './js/pages/report.js',
  './js/pages/pengaturan.js',
  './js/app.js',
  './js/pwa.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/favicon.png',
  './icons/mitaflow-logo.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

async function cacheSuccessfulResponse(request, response) {
  if (!response || !response.ok) return response;
  const copy = response.clone();
  const cache = await caches.open(CACHE_NAME);
  await cache.put(request, copy);
  return response;
}

async function networkFirst(request, fallbackUrl) {
  try {
    const response = await fetch(request);
    return await cacheSuccessfulResponse(request, response);
  } catch (error) {
    const cached = await caches.match(request);
    if (cached) return cached;

    if (fallbackUrl) {
      const fallback = await caches.match(fallbackUrl);
      if (fallback) return fallback;
    }

    return new Response('MiTaFlow sedang offline dan file ini belum tersedia di cache.', {
      status: 503,
      statusText: 'Service Unavailable',
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    return await cacheSuccessfulResponse(request, response);
  } catch (error) {
    return new Response('', { status: 504, statusText: 'Gateway Timeout' });
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // HTML navigation: always try the latest deployed page first.
  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, './index.html'));
    return;
  }

  // CSS and JavaScript: prefer the deployed version, use cache when offline.
  if (request.destination === 'style' || request.destination === 'script') {
    event.respondWith(networkFirst(request));
    return;
  }

  // Icons and other images: use cache first for faster display and offline support.
  if (request.destination === 'image' || /\.(png|jpg|jpeg|gif|svg|webp|ico)(\?.*)?$/i.test(url.pathname)) {
    event.respondWith(cacheFirst(request));
    return;
  }

  // Other same-origin GET resources: network first with cached fallback.
  event.respondWith(networkFirst(request));
});
