const prefix = 'cineoteca-';
const version = 'cineoteca-v1';
const shell = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './hero.jpg', ...['interstellar','inception','matrix','dune','chihiro','walle'].map(name => './posters/' + name + '.jpg')];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    await cache.addAll(shell);
    await cache.addAll(/* APP_ASSETS */ []);
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== version) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(version);
    if (event.request.mode === 'navigate') {
      try { return await fetch(event.request); } catch { return cache.match('./index.html'); }
    }
    return await cache.match(event.request) ?? fetch(event.request);
  })());
});


