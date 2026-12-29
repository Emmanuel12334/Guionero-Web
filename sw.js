// Siempre pide la versión nueva; la copia guardada solo se usa sin conexión.
const CACHE = 'guionero-web-v6';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('guionero-web-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  event.respondWith(fetch(req).then(res => {
    if (res.ok && res.status === 200) { const copy = res.clone(); event.waitUntil(caches.open(CACHE).then(c => c.put(req, copy))); }
    return res;
  }).catch(async () => (await caches.match(req)) || (req.mode === 'navigate' ? await caches.match(self.registration.scope) : undefined) || Response.error()));
});
