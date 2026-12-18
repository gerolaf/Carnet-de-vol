const CACHE = 'carnet-de-vol-v47';
const SHELL = [
  './',
  './index.html',
  './app.js?v=47',
  './style.css?v=47',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
  'https://unpkg.com/leaflet.heat@0.2.0/dist/leaflet-heat.js',
];
const NETWORK_ONLY = [
  'api.adsbdb.com',
  'api.adsb.lol',
  'adsb.fi',
  'airplanes.live',
  'davidmegginson.github.io',
  'tile.openstreetmap.org',
  'server.arcgisonline.com',
];
const NETWORK_FIRST = [/app\.js/, /style\.css/, /manifest\.json/];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.allSettled(SHELL.map((u) => cache.add(u)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.indexOf('netlify') >= 0) return;
  if (NETWORK_ONLY.includes(url.hostname)) return;
  const mustBeFresh = req.mode === 'navigate' || (url.origin === location.origin && NETWORK_FIRST.some((re) => re.test(url.pathname)));
  if (mustBeFresh) {
    e.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        }
      } catch (err) { /* hors ligne : on sert le cache */ }
      const cached = await caches.match(req);
      return cached || Response.error();
    })());
    return;
  }
  e.respondWith((async () => {
    const cached = await caches.match(req);
    const fetched = fetch(req)
      .then((res) => {
        if (res && res.ok && (url.origin === location.origin || url.hostname === 'unpkg.com')) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => cached);
    return cached || fetched;
  })());
});
