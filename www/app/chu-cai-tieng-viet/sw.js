// Ch? C?i Ti?ng Vi?t - Service Worker
// Precache shell; cache mp3 runtime khi nghe (kh?ng precache to?n b? audio).
const APP_VERSION = 'v2-20261223';
const CACHE_NAME = `chu-cai-tieng-viet-${APP_VERSION}`;

const SHELL = Object.freeze([
  './',
  './index.html',
  './manifest.webmanifest',
  './styles.css',
  './icon.svg',
  './src/app.js',
  './src/data.js',
]);

function isAudioRequest(url) {
  return url.pathname.includes('/assets/audio/') && url.pathname.toLowerCase().endsWith('.mp3');
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(SHELL);
    // Kh?ng skipWaiting t? ??ng: ch? client g?i SKIP_WAITING ?? tr?nh gi?t phi?n ?ang h?c.
  })());
});

self.addEventListener('message', (event) => {
  const data = event?.data;
  if (!data) return;
  if (data.type === 'SKIP_WAITING' || data === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (data.type === 'GET_VERSION') {
    event.source?.postMessage?.({ type: 'SW_VERSION', version: APP_VERSION, cache: CACHE_NAME });
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith('chu-cai-tieng-viet-') && key !== CACHE_NAME)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const isAudio = isAudioRequest(url);
  const isNavigation = request.mode === 'navigate'
    || (request.headers.get('accept') || '').includes('text/html');

  // Audio mp3: cache-first runtime (kh?ng precache). L?u l?i sau l?n nghe ??u.
  if (isAudio) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request, { ignoreSearch: true });
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      } catch {
        return new Response('', { status: 504, statusText: 'offline-audio-missing' });
      }
    })());
    return;
  }

  // App shell / navigate / asset t?nh: network-first ?? nh?n b?n m?i, fallback cache cho offline.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(request);
      if (response && response.ok && (response.type === 'basic' || response.type === 'default')) {
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    } catch {
      const cached = await cache.match(request, { ignoreSearch: true });
      if (cached) return cached;
      if (isNavigation) {
        const fallback = await cache.match('./index.html', { ignoreSearch: true });
        if (fallback) return fallback;
      }
      return Response.error();
    }
  })());
});
