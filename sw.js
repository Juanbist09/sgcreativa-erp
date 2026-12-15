// Service worker del ERP: primero la red (así cada publicación llega al instante) y, sin conexión, lo último guardado.
const CACHE = "sgerp-v1";
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x != CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method != "GET" || new URL(r.url).origin != location.origin) return;
  e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(CACHE).then(k => k.put(r, c)); return res; })
    .catch(() => caches.match(r, { ignoreSearch: false }).then(m => m || caches.match("./"))));
});
