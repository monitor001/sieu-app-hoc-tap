// Service worker: cache app shell trước, cache asset/audio khi phát (cache-first).
// Chạy hoàn toàn local: không gọi API ngoài, không thu dữ liệu người học.
const CACHE_NAME = 'be-mit-v5';
const CACHE = CACHE_NAME;
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './styles.css',
  './favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './assets/illustrations/cover.webp',
  './assets/illustrations/finish.webp',
  './assets/illustrations/sidewalk-school.webp',
  './assets/illustrations/sidewalk-works.webp',
  './assets/illustrations/sidewalk-motorbike.webp',
  './assets/illustrations/sidewalk-distraction.webp',
  './assets/illustrations/signal-red.webp',
  './assets/illustrations/crosswalk-overpass.webp',
  './assets/illustrations/road-no-crosswalk.webp',
  './assets/illustrations/bus-boarding.webp',
  './assets/illustrations/motorbike-helmet.webp',
  './assets/illustrations/traffic-signs.webp',
  './src/ui.js',
  './src/game.js',
  './src/curriculum.js',
  // DEAD/UNUSED: ./src/series.js (khong import runtime) - khong precache.
  './src/audio.js',
  './src/speech.js',
  './src/scene-art.js',
  './src/audio-clips.js',
  './src/situations/grade-1.js',
  './src/situations/grade-2.js',
  './src/situations/grade-3.js',
  './src/situations/grade-4.js',
  './src/situations/grade-5.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Best-effort: một file lỗi không chặn SW install.
    await Promise.allSettled(SHELL.map((url) => cache.add(url)));
    // Không skipWaiting tự động: để UI hiện banner và người dùng chọn lúc cập nhật.
  })());
});

self.addEventListener('message', (event) => {
  if (event?.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const isAsset = url.pathname.includes('/assets/') || url.pathname.includes('/icons/');
  const isAudio = url.pathname.includes('/assets/audio/');
  const rangeHeader = request.headers.get('range');

  // Range audio: để browser/media pipeline tự xử lý (tránh 200/full-body sai với Range).
  if (isAudio && rangeHeader) {
    event.respondWith(fetch(request));
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (isAsset) {
      const hit = await cache.match(request, { ignoreSearch: true });
      if (hit) return hit;
      try {
        const response = await fetch(request);
        if (response && response.ok) cache.put(request, response.clone());
        return response;
      } catch {
        if (isAudio) return new Response('', { status: 404, statusText: 'offline' });
        return Response.error();
      }
    }
    // Network-first cho HTML/CSS/JS để bản cập nhật mới hiện ngay khi có mạng.
    try {
      const response = await fetch(request, { cache: 'no-cache' });
      if (response && response.ok) cache.put(request, response.clone());
      return response;
    } catch {
      const hit = await cache.match(request, { ignoreSearch: true });
      if (hit) return hit;
      const fallback = await cache.match('./index.html', { ignoreSearch: true });
      return fallback ?? Response.error();
    }
  })());
});
