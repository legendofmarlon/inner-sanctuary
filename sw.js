// Inner Sanctuary Wellness Foundation — Progressive Web App Service Worker
// Version: 1.0.0 (Sanctuary in Your Pocket)

const CACHE_NAME = 'inner-sanctuary-cache-v278';
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './about.html',
  './our-work.html',
  './events.html',
  './voices-of-socal.html',
  './rooted-and-rising.html',
  './community-hub.html',
  './past-events.html',
  './members.html',
  './reset-kit.html',
  './breath.html',
  './breath-manifest.json',
  './images/sky-air-8k.jpg',
  './styles.css',
  './styles/modules/home-2027.css',
  './styles/modules/winter-frost.css',
  './styles/modules/sanctuary-editorial.css',
  './script.js',
  './manifest.json',
  './emblem.png',
  './images/nav-emblem-96.png',
  './images/events/rooted-and-rising-poster.jpg',
  './images/events/rooted-rising-breath-circle.jpg',
  './images/events/voices-of-socal-poster.jpg',
  './images/events/voices-call-for-talent.jpg',
  './emblem.jpg',
  './images/icon-192.png',
  './images/icon-512.png',
  './images/sanctuary-rest-is-revolutionary-banner.jpg',
  './images/founders-teshia-marlon.jpg',
  './images/teshia-campbell-flip.jpg',
  './images/marlon-smith-flip.jpg',
  './images/teshia-campbell-vibe.jpg',
  './images/marlon-smith-vibe.jpg',
  './images/openmic/community-sanctuary-family.jpg',
  './images/openmic/openmic-nov15-acoustic-duo-harmony.jpg',
  './images/openmic/openmic-nov15-clubhouse-pool-dusk.jpg',
  './images/openmic/openmic-nov15-spoken-word-circle.jpg',
  './images/openmic/openmic-nov15-storyteller-reflection.jpg',
  './images/openmic/openmic-acoustic-band.jpg',
  './images/openmic/openmic-performer-singing.jpg',
  './js/modules/adaptive-atmosphere.js',
  './js/modules/clubhouse-community-sync.js',
  './js/modules/community-hub-wings.js',
  './js/modules/community-popup.js',
  './js/modules/echo-spark.js',
  './js/modules/echo-upgrade.js',
  './js/modules/funder-dossier.js',
  './js/modules/members-portal.js',
  './js/modules/pause-booth.js',
  './js/modules/past-events-galaxy.js',
  './js/modules/past-events.js',
  './js/modules/promo-card-generator.js',
  './js/modules/pulse-constellation.js',
  './js/modules/raffle-wheel.js',
  './js/modules/run-of-show.js',
  './js/modules/sanctuary-cinema.js',
  './js/modules/sanctuary-journey.js',
  './js/modules/events-season.js',
  './js/modules/home-2027-aura.js',
  './js/modules/winter-frost.js',
  './js/modules/voices-lineup.js',
  './js/modules/sanctuary-os.js',
  './js/modules/telemetry-lens.js',
  './styles/modules/adaptive-atmosphere.css',
  './styles/modules/community-hub-wings.css',
  './styles/modules/community-popup.css',
  './styles/modules/echo-spark.css',
  './styles/modules/funder-dossier.css',
  './styles/modules/members-portal.css',
  './styles/modules/pause-booth.css',
  './styles/modules/past-events.css',
  './styles/modules/promo-card-generator.css',
  './styles/modules/pulse-constellation.css',
  './styles/modules/raffle-wheel.css',
  './styles/modules/run-of-show.css',
  './styles/modules/sanctuary-cinema.css',
  './styles/modules/sanctuary-journey.css',
  './styles/modules/events-season.css',
  './styles/modules/sanctuary-os.css'
];

// Install: Cache critical shell resources and skip waiting
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS).catch((err) => {
        console.warn('[Sanctuary SW] Precache warning:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

// Activate: Clean up stale caches & claim clients immediately
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((name) => {
          if (name !== CACHE_NAME) {
            return caches.delete(name);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch: Stale-While-Revalidate for fast offline & instant-on performance
self.addEventListener('fetch', (event) => {
  const req = event.request;

  // On local preview / dev, always fetch fresh from network to prevent stale cache
  if (self.location.hostname === 'localhost' || self.location.hostname === '127.0.0.1') {
    event.respondWith(fetch(req));
    return;
  }

  // Only handle GET requests and valid http/https schemes
  if (req.method !== 'GET' || !req.url.startsWith('http')) {
    return;
  }

  // Skip caching Netlify function calls, live Supabase REST/Auth/Upload APIs, and oversized animated GIFs
  if (
    req.url.includes('/.netlify/functions/') ||
    req.url.includes('.supabase.co/rest/') ||
    req.url.includes('.supabase.co/auth/') ||
    /\.gif(\?|$)/i.test(req.url)
  ) {
    return;
  }

  // Handle external analytics or third-party APIs (Zeffy, Google Fonts, etc.)
  if (!req.url.includes(self.location.origin)) {
    event.respondWith(
      caches.match(req).then((cachedResponse) => {
        if (cachedResponse) return cachedResponse;
        return fetch(req).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const resClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
          }
          return networkResponse;
        }).catch(() => cachedResponse);
      })
    );
    return;
  }

  // Same-origin assets: Stale-While-Revalidate
  event.respondWith(
    caches.match(req).then((cachedResponse) => {
      const fetchPromise = fetch(req).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const resClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
        }
        return networkResponse;
      }).catch((err) => {
        // If offline and request is HTML document, return cached index.html
        if (req.mode === 'navigate') {
          return caches.match('./index.html');
        }
        throw err;
      });

      return cachedResponse || fetchPromise;
    })
  );
});
