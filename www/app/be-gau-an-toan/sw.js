/* Bác Gấu An Toàn - Service Worker
 * Precache shell only. Runtime-cache same-origin assets (art/audio) after first view.
 * Never precache the full 344MB asset pack.
 */
const VERSION = 'bga-v1-20260326';
const SHELL_CACHE = `shell-${VERSION}`;
const RUNTIME_CACHE = `runtime-${VERSION}`;

const SHELL_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './favicon.svg',
  './manifest.webmanifest',
  './src/ui.mjs',
  './src/ui.mjs?v=mam-non-track-1',
  './src/art.mjs',
  './src/audio.mjs',
  './src/audio-clips.mjs',
  './src/curriculum.mjs',
  './src/game.mjs',
  './src/scene-art.mjs',
  './src/speech.mjs',
  './content/approved/nuoc.mjs',
  './content/approved/dien-g12.mjs',
  './content/approved/dien-g35.mjs',
  './content/approved/khac-ab.mjs',
  './content/approved/khac-cd.mjs',
  './content/approved/atgt-dao-pho.mjs',
  './content/approved/dao-mam.mjs',
  './content/approved/khac-lac.mjs',
  './content/approved/khac-hoc.mjs',
  './content/approved/khac-choi.mjs',
  './content/approved/khac-than.mjs'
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
      .filter((k) => k !== SHELL_CACHE && k !== RUNTIME_CACHE)
      .map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

function isRuntimeAsset(pathname) {
  return pathname.includes('/assets/');
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok) {
    const cache = await caches.open(RUNTIME_CACHE);
    cache.put(request, response.clone());
  }
  return response;
}

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      const cache = await caches.open(SHELL_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;
    if (request.mode === 'navigate') {
      const fallback = await caches.match('./index.html');
      if (fallback) return fallback;
    }
    throw new Error('offline');
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (isRuntimeAsset(url.pathname)) {
    event.respondWith(cacheFirst(request));
    return;
  }

  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith(networkFirst(request));
    return;
  }

  // Shell/static: stale-while-revalidate-ish (cache first, then refresh)
  event.respondWith((async () => {
    const cached = await caches.match(request);
    const fetchPromise = fetch(request).then(async (response) => {
      if (response && response.ok) {
        const cache = await caches.open(SHELL_CACHE);
        cache.put(request, response.clone());
      }
      return response;
    }).catch(() => null);
    return cached || (await fetchPromise) || new Response('', { status: 504 });
  })());
});
