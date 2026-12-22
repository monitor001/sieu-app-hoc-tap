// Bác Gấu Lời Hay - Service Worker
// Nguồn version/cache name duy nhất cho SW. Giữ khớp với OFFLINE_CACHE_NAME trong src/ui.js.
const APP_VERSION = 'v4-4ebb372a';
const CACHE_NAME = `be-gau-loi-hay-${APP_VERSION}`;

// App shell tối thiểu: KHÔNG precache ảnh/audio nặng. Media được cache runtime khi dùng.
const SHELL = Object.freeze([
  './',
  './index.html',
  './manifest.webmanifest',
  './styles.css',
  './favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './src/ui.js',
  './src/game.js',
  './src/curriculum.js',
  './src/audio.js',
  './src/speech.js',
  './src/art.js',
  './src/audio-clips.js',
  './content/approved/xa-hoi-luot.js',
  './content/approved/loi-hay.js',
  './content/approved/cam-xuc.js',
  './content/approved/nha-gon.js',
]);

function isMediaRequest(url) {
  return url.pathname.includes('/assets/audio/')
    || url.pathname.includes('/assets/art/')
    || url.pathname.includes('/icons/');
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(SHELL);
    // Không skipWaiting tự động: chờ client gửi SKIP_WAITING để tránh giật phiên đang học.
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
      .filter((key) => key.startsWith('be-gau-loi-hay-') && key !== CACHE_NAME)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const isAudio = url.pathname.includes('/assets/audio/');
  const isMedia = isMediaRequest(url);
  const isNavigation = request.mode === 'navigate'
    || (request.headers.get('accept') || '').includes('text/html');

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);

    // Media (ảnh/audio/icon): cache-first runtime, không precache nặng.
    if (isMedia) {
      const cached = await cache.match(request, { ignoreSearch: true });
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      } catch {
        if (isAudio) return new Response('', { status: 504, statusText: 'offline-audio-missing' });
        const fallback = await cache.match(request, { ignoreSearch: true });
        return fallback || Response.error();
      }
    }

    // App shell/navigate: network-first để nhận bản mới, fallback cache cho offline.
    try {
      const response = await fetch(request);
      if (response && response.ok) {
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
