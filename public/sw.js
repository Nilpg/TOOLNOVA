const CACHE_NAME = 'toolnova-v1';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
];

const CACHE_STRATEGIES = {
  static: 'cache-first',
  api: 'network-first',
  fonts: 'cache-first',
  images: 'cache-first',
};

async function installSW() {
  const cache = await caches.open(CACHE_NAME);
  await cache.addAll(STATIC_ASSETS);
  return self.skipWaiting();
}

async function activateSW() {
  const cacheNames = await caches.keys();
  await Promise.all(
    cacheNames
      .filter(name => name !== CACHE_NAME)
      .map(name => caches.delete(name))
  );
  return self.clients.claim();
}

async function fetchWithCache(request) {
  const url = new URL(request.url);

  if (url.origin !== location.origin) {
    return fetch(request);
  }

  if (request.method !== 'GET') {
    return fetch(request);
  }

  const pathname = url.pathname;

  if (pathname.startsWith('/api/') || pathname.startsWith('/search')) {
    return networkFirst(request);
  }

  if (pathname.match(/\.(woff2?|ttf|eot)$/)) {
    return cacheFirst(request, 'fonts');
  }

  if (pathname.match(/\.(png|jpg|jpeg|webp|avif|svg|gif|ico)$/)) {
    return cacheFirst(request, 'images');
  }

  if (pathname === '/' || pathname.endsWith('.html')) {
    return networkFirst(request);
  }

  return cacheFirst(request);
}

async function cacheFirst(request, cacheName = CACHE_NAME) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  if (cached) {
    fetch(request).then(response => {
      if (response.ok) cache.put(request, response.clone());
    }).catch(() => {});
    return cached;
  }

  try {
    const response = await fetch(request);
    if (response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    return new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
  }
}

async function networkFirst(request, cacheName = CACHE_NAME) {
  const cache = await caches.open(cacheName);

  try {
    const response = await fetch(request);
    if (response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;

    if (request.mode === 'navigate') {
      const offlinePage = await cache.match('/');
      if (offlinePage) return offlinePage;
    }

    return new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
  }
}

self.addEventListener('install', event => {
  event.waitUntil(installSW());
});

self.addEventListener('activate', event => {
  event.waitUntil(activateSW());
});

self.addEventListener('fetch', event => {
  event.respondWith(fetchWithCache(event.request));
});

self.addEventListener('message', event => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
  }
});

console.log('[SW] Service Worker registered');