// الصفحة من النت أول عشان توصل التحديثات، والملفات من الجهاز بعد أول مرة
const C = 'ltw-94cfa0af', FILES = ['./', 'fonts.css?v=94cfa0af', 'img/icon-192.png', 'img/icon-512.png', 'img/icon-mask.png', 'img/leesho-studio-logo-02.png', 'img/logo.png', 'img/rider.webp?v=94cfa0af', 'img/wordmark.png', 'js/body.bin?v=94cfa0af', 'js/cars.js?v=94cfa0af', 'js/flora.js?v=94cfa0af', 'js/game.js?v=94cfa0af', 'js/gl.js?v=94cfa0af', 'js/net.js?v=94cfa0af', 'js/rider.js?v=94cfa0af', 'js/road.js?v=94cfa0af', 'js/sfx.js?v=94cfa0af', 'js/sky.js?v=94cfa0af', 'js/things.js?v=94cfa0af', 'js/three.js?v=94cfa0af', 'manifest.webmanifest?v=2', 'style.css?v=94cfa0af', '../shared/catalog.js?v=94cfa0af', '../shared/club.js?v=94cfa0af'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => /^ltw-[0-9a-f]{8}$/.test(n) && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/ads.html')) return;
  if (r.mode === 'navigate') e.respondWith(fetch(r).then(q => { if (q.ok) { const k = q.clone(); caches.open(C).then(c => c.put('./', k)); } return q; }, () => caches.match('./', { cacheName: C })));
  else e.respondWith(caches.match(r, { cacheName: C }).then(m => m || fetch(r)));
});
