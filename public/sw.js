/*
 * monsalaire service worker: makes the site installable as an app and keeps the pages already opened readable
 * offline. Network first, always: a new deploy shows at once, and the copy in the cache is only used when the
 * network fails. Accounts, the contact form (/api/) and Vercel's analytics (/_vercel/) are never cached.
 */
const CACHE = 'monsalaire-v1';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/') || url.pathname.startsWith('/_vercel/')) return;
  const page = request.mode === 'navigate';
  if (!page && !url.pathname.startsWith('/_astro/') && !/\.(png|svg|webp|jpg|ico|webmanifest)$/.test(url.pathname)) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(async () => (await caches.match(request, { ignoreSearch: page })) || (page && (await caches.match('/'))) || Response.error()),
  );
});
