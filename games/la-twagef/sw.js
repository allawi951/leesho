// الصفحة من النت أول عشان توصل التحديثات، والملفات من الجهاز بعد أول مرة
const C = 'ltw-1e74e0e4', FILES = ['./', 'fonts.css?v=1e74e0e4', 'img/icon-192.png', 'img/icon-512.png', 'img/icon-mask.png', 'img/leesho-studio-logo-02.png', 'img/logo.png', 'img/rider.webp?v=1e74e0e4', 'img/wordmark.png', 'js/air.js?v=1e74e0e4', 'js/body.bin?v=1e74e0e4', 'js/cars.js?v=1e74e0e4', 'js/flora.js?v=1e74e0e4', 'js/game.js?v=1e74e0e4', 'js/gl.js?v=1e74e0e4', 'js/net.js?v=1e74e0e4', 'js/race.js?v=1e74e0e4', 'js/rider.js?v=1e74e0e4', 'js/road.js?v=1e74e0e4', 'js/sfx.js?v=1e74e0e4', 'js/sky.js?v=1e74e0e4', 'js/things.js?v=1e74e0e4', 'js/three.js?v=1e74e0e4', 'js/town.js?v=1e74e0e4', 'js/zones.js?v=1e74e0e4', 'manifest.webmanifest?v=2', 'style.css?v=1e74e0e4', '../shared/catalog.js?v=1e74e0e4', '../shared/club.js?v=1e74e0e4'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => /^ltw-[0-9a-f]{8}$/.test(n) && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/ads.html')) return;
  if (r.mode === 'navigate') e.respondWith(fetch(r).then(q => { if (q.ok) { const k = q.clone(); caches.open(C).then(c => c.put('./', k)); } return q; }, () => caches.match('./', { cacheName: C })));
  else e.respondWith(caches.match(r, { cacheName: C }).then(m => m || fetch(r)));
});
