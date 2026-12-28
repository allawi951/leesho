// الصفحة من النت أول عشان توصل التحديثات، والملفات من الجهاز بعد أول مرة
const C = 'ltw-ef3d250e', FILES = ['./', 'fonts.css?v=ef3d250e', 'img/icon-192.png', 'img/icon-512.png', 'img/icon-mask.png', 'img/leesho-studio-logo-02.png', 'img/logo.png', 'img/rider.webp?v=ef3d250e', 'img/wordmark.png', 'js/body.bin?v=ef3d250e', 'js/cars.js?v=ef3d250e', 'js/flora.js?v=ef3d250e', 'js/game.js?v=ef3d250e', 'js/gl.js?v=ef3d250e', 'js/net.js?v=ef3d250e', 'js/rider.js?v=ef3d250e', 'js/road.js?v=ef3d250e', 'js/sfx.js?v=ef3d250e', 'js/sky.js?v=ef3d250e', 'js/things.js?v=ef3d250e', 'js/three.js?v=ef3d250e', 'manifest.webmanifest', 'style.css?v=ef3d250e'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => /^ltw-[0-9a-f]{8}$/.test(n) && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/ads.html')) return;
  if (r.mode === 'navigate') e.respondWith(fetch(r).then(q => { if (q.ok) { const k = q.clone(); caches.open(C).then(c => c.put('./', k)); } return q; }, () => caches.match('./', { cacheName: C })));
  else e.respondWith(caches.match(r, { cacheName: C }).then(m => m || fetch(r)));
});
