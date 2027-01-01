// Network first, so updates arrive at once; saved copy when offline or slow.
const CACHE = 'familycal-v6';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'shop.js', 'food.js', 'recipes.js', 'groceries.js', 'store.js', 'config.js', 'vendor/firebase.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('familycal-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const fresh = fetch(e.request.url, { cache: 'no-cache' }).then(async r => {
    if (r.ok) await (await caches.open(CACHE)).put(e.request.url, r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  e.respondWith(Promise.race([
    fresh.catch(async () => (await saved()) || Response.error()),
    new Promise(ok => setTimeout(async () => { const s = await saved(); if (s) ok(s); }, 3000)),
  ]));
});

self.addEventListener('push', e => {
  let m = {};
  try { m = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(m.title || 'Family Calendar', { body: m.body || '', icon: 'icons/icon-192.png', tag: m.tag }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(ws =>
    ws.find(w => w.url.startsWith(self.registration.scope))?.focus() ?? clients.openWindow(self.registration.scope)));
});
