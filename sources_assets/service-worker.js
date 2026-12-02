/* Service Worker pour Accueil 2008 GT - v7.96 */
const CACHE_VERSION = 'accueil2008-v7.96';
const CACHE_ASSETS = `${CACHE_VERSION}-assets`;
const CACHE_DATA = `${CACHE_VERSION}-data`;

const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/lib/leaflet.css',
  '/lib/maplibre-gl.css',
  '/lib/suncalc-1.9.0.js',
  '/lib/qrcode-generator.js'
];

// Installation
self.addEventListener('install', (event) => {
  console.log('[SW] Installing Service Worker');
  event.waitUntil(
    caches.open(CACHE_ASSETS).then((cache) => {
      console.log('[SW] Caching assets');
      return cache.addAll(ASSETS_TO_CACHE).catch((err) => {
        console.warn('[SW] Failed to cache some assets:', err);
      });
    })
  );
  self.skipWaiting();
});

// Activation
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating Service Worker');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_ASSETS && name !== CACHE_DATA && name.startsWith('accueil2008'))
          .map((name) => {
            console.log('[SW] Deleting old cache:', name);
            return caches.delete(name);
          })
      );
    })
  );
  self.clients.claim();
});

// Fetch strategy: Network first, fallback to cache
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // API calls: network first, cache fallback
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            caches.open(CACHE_DATA).then((cache) => cache.put(request, response.clone()));
          }
          return response;
        })
        .catch(() => {
          return caches.match(request).then((cached) => cached || offlineFallback());
        })
    );
    return;
  }

  // Static assets: cache first, network fallback
  if (request.destination === 'style' || request.destination === 'script') {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request))
    );
    return;
  }

  // Everything else: network first
  event.respondWith(
    fetch(request)
      .then((response) => response)
      .catch(() => caches.match(request) || offlineFallback())
  );
});

function offlineFallback() {
  return new Response(
    '<!DOCTYPE html><html><body><h1>Mode Offline</h1><p>Accueil 2008 GT en mode hors ligne. Vérifiez votre connexion.</p></body></html>',
    {
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
      status: 503,
      statusText: 'Service Unavailable'
    }
  );
}

// Message handling for cache updates
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

console.log('[SW] Service Worker registered');
