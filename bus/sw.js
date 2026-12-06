const CACHE_NAME = 'luxbus-v22';
const TILE_CACHE = 'luxbus-map-tiles-v1';
const LOCAL_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];
const CDN_ASSETS = [
  'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js'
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
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME && k !== TILE_CACHE && k !== 'luxbus-gtfs-zip-v1').map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isDynamic(url) {
  return url.hostname === 'data.public.lu' || url.hostname === 'download.data.public.lu';
}

function isTile(url) {
  return url.hostname === 'tile.openstreetmap.org' || url.hostname.endsWith('.tile.openstreetmap.org');
}

function isCacheable(req, url) {
  if (req.method !== 'GET') return false;
  if (isDynamic(url) || isTile(url)) return false;
  return url.origin === self.location.origin
    || url.hostname === 'cdnjs.cloudflare.com'
    || url.hostname === 'unpkg.com';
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

async function cacheFirst(req, cacheName = CACHE_NAME) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(req);
  if (cached) return cached;
  const response = await fetch(req);
  if (response && (response.ok || response.type === 'opaque')) cache.put(req, response.clone());
  return response;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);

  if (isTile(url)) {
    event.respondWith(cacheFirst(req, TILE_CACHE));
    return;
  }

  if (!isCacheable(req, url)) {
    event.respondWith(fetch(req));
    return;
  }

  const isPage = req.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('/index.html');
  event.respondWith(isPage ? networkFirst(req) : cacheFirst(req));
});
