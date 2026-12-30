// Keeps a copy of the game on the device. Opens from the copy at once, and refreshes it in the
// background when online, so uploaded changes show up the next time the game is opened.
const CACHE = 'sa-game-v1';
const FILES = ['./', 'index.html', 'style.css', 'art.js', 'game.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'grandstander-latin-600-normal.woff2', 'grandstander-latin-800-normal.woff2'];

self.addEventListener('install', ev => {
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', ev => {
  ev.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sa-game-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', ev => {
  if (ev.request.method !== 'GET' || new URL(ev.request.url).origin !== location.origin) return;
  ev.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(ev.request, { ignoreSearch: true });
    const fresh = fetch(ev.request.url, { cache: 'no-cache' }).then(async r => { if (r.ok) await c.put(ev.request.url.split('?')[0], r.clone()); return r; });
    if (hit) { ev.waitUntil(fresh.catch(() => {})); return hit; }
    return fresh;
  })());
});
