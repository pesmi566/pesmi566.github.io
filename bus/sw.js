const CACHE_NAME = 'luxbus-v2';
const LOCAL_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];
const CDN_ASSETS = [
  'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(LOCAL_ASSETS);
    // Die App bleibt auch ohne CDN installierbar; JSZip wird bei Bedarf nachgeladen.
    await Promise.allSettled(CDN_ASSETS.map((url) => cache.add(url)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isDynamic(url) {
  return url.hostname === 'data.public.lu' || url.hostname === 'download.data.public.lu';
}

function isCacheable(req, url) {
  if (req.method !== 'GET') return false;
  if (isDynamic(url)) return false;
  return url.origin === self.location.origin || url.hostname === 'cdnjs.cloudflare.com';
}

async function networkFirst(req) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(req);
    if (response && response.ok) cache.put(req, response.clone());
    return response;
  } catch (err) {
    return (await cache.match(req)) || Response.error();
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(req);
  if (cached) return cached;
  const response = await fetch(req);
  if (response && response.ok) cache.put(req, response.clone());
  return response;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);

  if (!isCacheable(req, url)) {
    event.respondWith(fetch(req));
    return;
  }

  const isPage = req.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('/index.html');
  event.respondWith(isPage ? networkFirst(req) : cacheFirst(req));
});
