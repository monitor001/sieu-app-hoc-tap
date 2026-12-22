/* UNICEF app PWA service worker - versioned shell/asset cache */
const CACHE_VERSION = 'unicef-pwa-v1';
const SHELL_CACHE = `shell-${CACHE_VERSION}`;
const RUNTIME_CACHE = `runtime-${CACHE_VERSION}`;

const SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './favicon.svg',
  './assets/index-BFBt2h-j.css',
  './assets/index-NRh9fcHp.js',
  './illustrations/hero-family.svg',
  './illustrations/lesson-01-u-oa.svg',
  './illustrations/lesson-02-tui-kham-pha.svg',
  './illustrations/lesson-03-doc-sach.svg',
  './illustrations/lesson-04-do-choi-tu-lam.svg',
  './illustrations/lesson-05-vuon-cam-xuc.svg',
  './illustrations/lesson-06-thoi-bong-bong.svg',
  './illustrations/lesson-07-ban-tay-diu-dang.svg',
  './illustrations/lesson-08-hai-lua-chon.svg',
  './illustrations/lesson-09-com-cau-vong.svg',
  './illustrations/lesson-10-rua-tay-rang-xinh.svg',
  './illustrations/lesson-11-tham-tu-an-toan.svg',
  './illustrations/lesson-12-bao-ve-ban-than.svg',
  './audio/story/bai-1-cai-om-u-oa.mp3',
  './audio/story/bai-2-chiec-tui-ky-dieu.mp3',
  './audio/story/bai-3-khu-rung-cau-chuyen.mp3',
  './audio/story/bai-4-xuong-do-choi-tu-lam.mp3',
  './audio/story/bai-5-khu-vuon-cam-xuc.mp3',
  './audio/story/bai-6-thoi-bong-bong-ha-gian.mp3',
  './audio/story/bai-7-ban-tay-diu-dang.mp3',
  './audio/story/bai-8-chon-hai-dieu-hay.mp3',
  './audio/story/bai-9-dia-com-cau-vong.mp3',
  './audio/story/bai-10-sieu-nhan-rua-tay.mp3',
  './audio/story/bai-11-tham-tu-an-toan.mp3',
  './audio/story/bai-12-ba-buoc-bao-ve.mp3'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('shell-') || key.startsWith('runtime-'))
          .filter((key) => key !== SHELL_CACHE && key !== RUNTIME_CACHE)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

function isCacheableAsset(requestUrl) {
  if (requestUrl.origin !== self.location.origin) return false;
  const p = requestUrl.pathname;
  return (
    p.endsWith('.html') ||
    p.endsWith('.css') ||
    p.endsWith('.js') ||
    p.endsWith('.svg') ||
    p.endsWith('.webmanifest') ||
    p.endsWith('.mp3') ||
    p.endsWith('.png') ||
    p.endsWith('.jpg') ||
    p.endsWith('.jpeg') ||
    p.endsWith('.webp') ||
    p.endsWith('.woff2') ||
    p.endsWith('.json')
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Bypass range requests (audio/video seeking) to avoid partial-response issues.
  if (request.headers.has('range')) return;

  // Navigation: network-first, fallback to cached shell index.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(SHELL_CACHE).then((cache) => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  // Static assets/audio/svg: cache-first, then network and stash.
  if (isCacheableAsset(url)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }
          const copy = response.clone();
          caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
          return response;
        }).catch(() => caches.match('./index.html'));
      })
    );
  }
});
