/* Star Catch PWA service worker
 * - Precache: app shell + shared TTS bridge/manifest (small, versioned).
 * - Runtime cache (bounded):
 *   - navigation/game html: network-first, cache fallback.
 *   - shared audio mp3: cache-first with LRU-style trim (max entries).
 *   - other same-origin static assets: stale-while-revalidate.
 * No precache of the full audio library (553 mp3) to keep install light.
 */
const VERSION = 'star-catch-v1-2026-05-08';
const SHELL_CACHE = `shell-${VERSION}`;
const RUNTIME_CACHE = `runtime-${VERSION}`;
const AUDIO_CACHE = `audio-${VERSION}`;

// Small shell only. Game pages/audio are cached on demand at runtime.
const SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  './shared/tts-bridge.js',
  './shared/tts-manifest.json'
];

const AUDIO_MAX_ENTRIES = 80; // ~bounded runtime cache; LRU-ish by last use (re-put on hit)
const RUNTIME_MAX_ENTRIES = 120;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await cache.addAll(SHELL_ASSETS);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keep = new Set([SHELL_CACHE, RUNTIME_CACHE, AUDIO_CACHE]);
    const names = await caches.keys();
    await Promise.all(names.map((name) => keep.has(name) ? Promise.resolve() : caches.delete(name)));
    await self.clients.claim();
  })());
});

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  const overflow = keys.length - maxEntries;
  if (overflow > 0) {
    await Promise.all(keys.slice(0, overflow).map((req) => cache.delete(req)));
  }
}

async function cacheFirst(request, cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) {
    // Refresh key order for simple LRU-ish eviction.
    eventWaitPut(cache, request, cached.clone());
    return cached;
  }
  const response = await fetch(request);
  if (response && response.ok) {
    await cache.put(request, response.clone());
    if (maxEntries) await trimCache(cacheName, maxEntries);
  }
  return response;
}

function eventWaitPut(cache, request, response) {
  // Best-effort touch; no await in caller hot path.
  cache.put(request, response).catch(() => {});
}

async function networkFirst(request, cacheName, fallbackUrl) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      cache.put(request, response.clone()).catch(() => {});
      if (cacheName === RUNTIME_CACHE) trimCache(cacheName, RUNTIME_MAX_ENTRIES).catch(() => {});
    }
    return response;
  } catch (err) {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    if (fallbackUrl) {
      const fallback = await cache.match(fallbackUrl, { ignoreSearch: true });
      if (fallback) return fallback;
    }
    throw err;
  }
}

async function staleWhileRevalidate(request, cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const fetchPromise = fetch(request).then(async (response) => {
    if (response && response.ok) {
      await cache.put(request, response.clone());
      if (maxEntries) await trimCache(cacheName, maxEntries);
    }
    return response;
  }).catch(() => null);
  return cached || fetchPromise || fetch(request);
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Only handle star-catch scope.
  const scopePath = new URL(self.registration.scope).pathname;
  if (!url.pathname.startsWith(scopePath)) return;

  const isNavigation = req.mode === 'navigate' ||
    (req.headers.get('accept') || '').includes('text/html');
  const isAudio = url.pathname.includes('/shared/audio/') && url.pathname.endsWith('.mp3');
  const isManifest = url.pathname.endsWith('/shared/tts-manifest.json');
  const isSharedJs = url.pathname.endsWith('/shared/tts-bridge.js');

  if (isNavigation) {
    event.respondWith(networkFirst(req, RUNTIME_CACHE, './index.html'));
    return;
  }

  if (isAudio) {
    event.respondWith(cacheFirst(req, AUDIO_CACHE, AUDIO_MAX_ENTRIES));
    return;
  }

  if (isManifest || isSharedJs) {
    event.respondWith(staleWhileRevalidate(req, SHELL_CACHE));
    return;
  }

  // Other same-origin static assets (css/js/images inside games): SWR, bounded.
  event.respondWith(staleWhileRevalidate(req, RUNTIME_CACHE, RUNTIME_MAX_ENTRIES));
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
