const prefix = 'receipts:' + self.registration.scope + ':';
const cacheName = prefix + '2';
const shell = ['./', './index.html', './style.css', './app.js', './manifest.json',
  './icon-180.png', './icon-192.png', './icon-512.png'];

// Leave updates waiting until the last open window closes.
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(shell.map(path => new Request(new URL(path, self.location), { cache: 'reload' })))));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const response = await cache.match(request, { ignoreSearch: true });
    return response || Response.error();
  })());
});
