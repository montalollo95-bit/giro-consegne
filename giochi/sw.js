// Rende i giochi disponibili senza rete.
// Se si modifica un file, aumentare il numero di versione.
const CACHE = 'giochi-v4';
const FILES = ['./', 'index.html', 'three.min.js', 'scene3d.js', 'golf.js', 'bullone3d.js', 'bullone.js', 'elica3d.js', 'flipper.js', 'aereo.js', 'mattoni3d.js', 'cover-bullone.jpg', 'cover-elica.jpg', 'cover-golf.jpg', 'cover-aereo.jpg', 'cover-flipper.jpg', 'cover-mattoni.jpg', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // Le cache sono condivise da tutto il dominio: si toccano solo quelle dei giochi.
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('giochi-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async c =>
    (await c.match(e.request, { ignoreSearch: true })) ||
    (e.request.mode === 'navigate' && await c.match('index.html')) ||
    fetch(e.request)));
});
