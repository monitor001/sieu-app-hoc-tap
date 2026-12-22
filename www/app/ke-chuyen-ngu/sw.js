/* Service Worker - Ke Chuyen Truoc Khi Ngu
 * Precache app shell + runtime-cache audio MP3 with bounded LRU eviction.
 * Scope: /app/ke-chuyen-ngu/
 */
const VERSION = 'kctkn-v1-20260517';
const SHELL_CACHE = `${VERSION}-shell`;
const AUDIO_CACHE = `${VERSION}-audio`;
const AUDIO_CACHE_MAX_ITEMS = 60; // ~60 mp3 pages (~2-3MB) keeps offline smooth without ballooning

const SHELL_ASSETS = [
  './',
  './index.html',
  './styles.css?v=2',
  './icon.svg',
  './manifest.webmanifest',
  './src/app.js?v=2',
  './src/audio.js',
  './src/stories.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await cache.addAll(SHELL_ASSETS);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((k) => k.startsWith('kctkn-') && k !== SHELL_CACHE && k !== AUDIO_CACHE)
      .map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function trimCache(cacheName, maxItems) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  const overflow = keys.length - maxItems;
  if (overflow <= 0) return;
  // Delete oldest entries first (Cache.keys() preserves insertion order).
  await Promise.all(keys.slice(0, overflow).map((req) => cache.delete(req)));
}

function isAudioRequest(url) {
  return url.origin === self.location.origin
    && url.pathname.includes('/assets/audio/')
    && url.pathname.endsWith('.mp3');
}

function isShellRequest(url) {
  if (url.origin !== self.location.origin) return false;
  const p = url.pathname;
  return p.endsWith('/ke-chuyen-ngu/')
    || p.endsWith('/ke-chuyen-ngu/index.html')
    || p.endsWith('/styles.css')
    || p.endsWith('/icon.svg')
    || p.endsWith('/manifest.webmanifest')
    || p.endsWith('/src/app.js')
    || p.endsWith('/src/audio.js')
    || p.endsWith('/src/stories.js');
}

async function cacheFirst(request, cacheName, { maxItems } = {}) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request, { ignoreSearch: true });
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok) {
    await cache.put(request, response.clone());
    if (maxItems) await trimCache(cacheName, maxItems);
  }
  return response;
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request, { ignoreSearch: true });
  const networkPromise = fetch(request).then(async (response) => {
    if (response && response.ok) {
      await cache.put(request, response.clone());
    }
    return response;
  }).catch(() => null);
  return cached || networkPromise || fetch(request);
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (isAudioRequest(url)) {
    event.respondWith(cacheFirst(req, AUDIO_CACHE, { maxItems: AUDIO_CACHE_MAX_ITEMS }));
    return;
  }

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const net = await fetch(req);
        const cache = await caches.open(SHELL_CACHE);
        if (net && net.ok) cache.put('./index.html', net.clone());
        return net;
      } catch {
        const cache = await caches.open(SHELL_CACHE);
        return (await cache.match('./index.html', { ignoreSearch: true }))
          || (await cache.match('./', { ignoreSearch: true }))
          || Response.error();
      }
    })());
    return;
  }

  if (isShellRequest(url)) {
    event.respondWith(staleWhileRevalidate(req, SHELL_CACHE));
  }
});
