// الصفحة من النت أول عشان توصل التحديثات، والملفات من الجهاز بعد أول مرة
const C = 'ltw-ac7995fc', FILES = ['./', 'fonts.css?v=ac7995fc', 'img/icon-192.png', 'img/icon-512.png', 'img/icon-mask.png', 'img/leesho-studio-logo-02.png', 'img/logo.png', 'img/rider.webp?v=ac7995fc', 'img/wordmark.png', 'js/body.bin?v=ac7995fc', 'js/flora.js?v=ac7995fc', 'js/game.js?v=ac7995fc', 'js/gl.js?v=ac7995fc', 'js/net.js?v=ac7995fc', 'js/rider.js?v=ac7995fc', 'js/road.js?v=ac7995fc', 'js/sfx.js?v=ac7995fc', 'js/sky.js?v=ac7995fc', 'js/things.js?v=ac7995fc', 'js/three.js?v=ac7995fc', 'manifest.webmanifest', 'style.css?v=ac7995fc'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => /^ltw-[0-9a-f]{8}$/.test(n) && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/ads.html')) return;
  if (r.mode === 'navigate') e.respondWith(fetch(r).then(q => { if (q.ok) { const k = q.clone(); caches.open(C).then(c => c.put('./', k)); } return q; }, () => caches.match('./', { cacheName: C })));
  else e.respondWith(caches.match(r, { cacheName: C }).then(m => m || fetch(r)));
});
