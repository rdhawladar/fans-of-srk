// Offline reading: network first; the last pages a reader opened are kept, up to a limit.
const CACHE = 'fans-of-srk-v3', LIMIT = 60;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
async function keep(req, res) {
  const c = await caches.open(CACHE); await c.put(req, res);
  const keys = await c.keys(); await Promise.all(keys.slice(0, Math.max(0, keys.length - LIMIT)).map((k) => c.delete(k)));
}
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(fetch(req).then((res) => { if (res.ok && res.status === 200) e.waitUntil(keep(req, res.clone())); return res; })
    .catch(async () => (await caches.match(req)) || (req.mode === 'navigate' && (await caches.match('/'))) || Response.error()));
});
