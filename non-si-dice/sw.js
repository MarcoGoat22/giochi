// Tiene tutto il gioco nel telefono. La versione cambia da sola a ogni crea.py: la nuova si scarica in sottofondo e vale dalla volta dopo.
const V = 'non-si-dice-e86931a5d2', TUTTO = ["./", "app.css", "app.js", "app.webmanifest", "carte.js", "comune.css", "comune.js", "gioco.js", "img/icona-180.png", "img/icona-192.png", "img/icona-512.png", "img/overpass-500.woff2", "img/overpass-700.woff2", "img/overpass-900.woff2", "img/r1.webp", "img/r2.webp", "img/r3.webp", "motore.js", "segnali.js", "stile.css"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(TUTTO.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('non-si-dice-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(V).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request))); });
