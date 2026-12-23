// Hält die App selbst auf dem Handy bereit, damit sie auch im Funkloch startet.
const NAME = 'wegmann-3';
const DATEIEN = ['./', 'index.html', 'config.js', 'polygon-clipping.js', 'manifest.webmanifest', 'icon-192.png', 'icon-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(NAME);
    try {
      const ab = new AbortController(), t = setTimeout(() => ab.abort(), 5000);
      const r = await fetch(e.request, { signal: ab.signal, cache: 'no-cache' });
      clearTimeout(t);
      if (r.ok) c.put(e.request, r.clone());
      return r;
    } catch (err) {
      return await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' ? c.match('index.html') : Response.error());
    }
  })());
});
