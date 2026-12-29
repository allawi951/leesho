// الصفحة من النت أول عشان توصل التحديثات، والملفات من الجهاز بعد أول مرة
const C = 'ltw-26a6d20f', FILES = ['./', 'fonts.css?v=26a6d20f', 'img/icon-192.png', 'img/icon-512.png', 'img/icon-mask.png', 'img/leesho-studio-logo-02.png', 'img/logo.png', 'img/rider.webp?v=26a6d20f', 'img/wordmark.png', 'js/air.js?v=26a6d20f', 'js/body.bin?v=26a6d20f', 'js/cars.js?v=26a6d20f', 'js/flora.js?v=26a6d20f', 'js/game.js?v=26a6d20f', 'js/gl.js?v=26a6d20f', 'js/net.js?v=26a6d20f', 'js/rider.js?v=26a6d20f', 'js/road.js?v=26a6d20f', 'js/sfx.js?v=26a6d20f', 'js/sky.js?v=26a6d20f', 'js/things.js?v=26a6d20f', 'js/three.js?v=26a6d20f', 'js/town.js?v=26a6d20f', 'js/zones.js?v=26a6d20f', 'manifest.webmanifest?v=2', 'style.css?v=26a6d20f', '../shared/catalog.js?v=26a6d20f', '../shared/club.js?v=26a6d20f'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => /^ltw-[0-9a-f]{8}$/.test(n) && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/ads.html')) return;
  if (r.mode === 'navigate') e.respondWith(fetch(r).then(q => { if (q.ok) { const k = q.clone(); caches.open(C).then(c => c.put('./', k)); } return q; }, () => caches.match('./', { cacheName: C })));
  else e.respondWith(caches.match(r, { cacheName: C }).then(m => m || fetch(r)));
});
