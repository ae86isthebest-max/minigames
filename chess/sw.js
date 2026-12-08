// Offline cache for the chess board. Pages are fetched fresh when online (so updates arrive) and fall back
// to the cached copy when offline; the big engine file is served from the cache first.
const CACHE = 'chess-v2';
const FILES = ['./', 'index.html', 'openings.js', 'stockfish.asm.js', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(new Request(f, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('chess-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  const isPage = e.request.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/');
  e.respondWith(caches.open(CACHE).then(c => {
    const fresh = (isPage ? fetch(e.request.url, { cache: 'no-cache' }) : fetch(e.request))
      .then(res => { if (res.ok) c.put(e.request, res.clone()); return res; });
    if (isPage) return fresh.catch(() => c.match(e.request, { ignoreSearch: true }).then(hit => hit || c.match('index.html')));
    return c.match(e.request, { ignoreSearch: true }).then(hit => hit || fresh);
  }));
});
