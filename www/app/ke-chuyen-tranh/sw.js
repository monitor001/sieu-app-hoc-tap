const SHELL_CACHE = 'kct-shell-v1';
const AUDIO_CACHE = 'kct-audio-v1';
const SHELL_ASSETS = [
  './',
  './index.html',
  './styles.css?v=3',
  './src/app.js?v=3',
  './src/audio.js?v=3',
  './src/stories.js?v=3',
  './src/illustrations.js?v=3',
  './src/hotspot-audio.js?v=3',
  './manifest.webmanifest',
  './icon.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_ASSETS)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys
        .filter((key) => key !== SHELL_CACHE && key !== AUDIO_CACHE)
        .map((key) => caches.delete(key)),
    )).then(() => self.clients.claim()),
  );
});

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok) {
    cache.put(request, response.clone());
  }
  return response;
}

async function networkFirstPage(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    return cache.match('./index.html');
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(SHELL_CACHE);
  const cached = await cache.match(request, { ignoreSearch: true });
  const network = fetch(request)
    .then((response) => {
      if (response && response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => null);
  return cached || network || fetch(request);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstPage(request));
    return;
  }

  if (url.pathname.includes('/assets/audio/') && url.pathname.endsWith('.mp3')) {
    event.respondWith(cacheFirst(request, AUDIO_CACHE));
    return;
  }

  if (
    request.destination === 'style'
    || request.destination === 'script'
    || request.destination === 'manifest'
    || request.destination === 'image'
    || url.pathname.endsWith('.webmanifest')
    || url.pathname.endsWith('.svg')
  ) {
    event.respondWith(staleWhileRevalidate(request));
  }
});
