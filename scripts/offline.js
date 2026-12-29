self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const files = FILES.filter(
        (f) => !f.endsWith('.wasm') && !f.endsWith('/share.png') && !f.startsWith('/google'),
      );
      for (let i = 0; i < files.length; i += 6) await cache.addAll(files.slice(i, i + 6));
    })(),
  );
});
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith('portfolio-') && key !== CACHE) await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('fetch', (event) => {
  const request = event.request,
    url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/'))
    return;
  const key = url.pathname === '/' ? '/index.html' : url.pathname;
  if (!FILES.includes(key) && !key.endsWith('.wasm')) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(request);
        if (response.ok && !response.redirected && !url.search) await cache.put(key, response.clone());
        return response;
      } catch {
        return (await cache.match(key)) || Response.error();
      }
    })(),
  );
});
