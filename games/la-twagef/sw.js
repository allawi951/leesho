// الصفحة من النت أول عشان توصل التحديثات، والملفات من الجهاز بعد أول مرة
const C = 'ltw-1010e4ae', FILES = ['./', 'fonts.css?v=1010e4ae', 'img/icon-192.png', 'img/icon-512.png', 'img/icon-mask.png', 'img/leesho-studio-logo-02.png', 'img/logo.png', 'img/rider.webp?v=1010e4ae', 'img/wordmark.png', 'js/body.bin?v=1010e4ae', 'js/flora.js?v=1010e4ae', 'js/game.js?v=1010e4ae', 'js/gl.js?v=1010e4ae', 'js/net.js?v=1010e4ae', 'js/rider.js?v=1010e4ae', 'js/road.js?v=1010e4ae', 'js/sfx.js?v=1010e4ae', 'js/sky.js?v=1010e4ae', 'js/things.js?v=1010e4ae', 'js/three.js?v=1010e4ae', 'manifest.webmanifest', 'style.css?v=1010e4ae'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => /^ltw-[0-9a-f]{8}$/.test(n) && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/ads.html')) return;
  if (r.mode === 'navigate') e.respondWith(fetch(r).then(q => { if (q.ok) { const k = q.clone(); caches.open(C).then(c => c.put('./', k)); } return q; }, () => caches.match('./', { cacheName: C })));
  else e.respondWith(caches.match(r, { cacheName: C }).then(m => m || fetch(r)));
});
