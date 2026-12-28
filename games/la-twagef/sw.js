// الصفحة من النت أول عشان توصل التحديثات، والملفات من الجهاز بعد أول مرة
const C = 'ltw-c09028f4', FILES = ['./', 'fonts.css?v=c09028f4', 'img/icon-192.png', 'img/icon-512.png', 'img/icon-mask.png', 'img/leesho-studio-logo-02.png', 'img/logo.png', 'img/rider.webp?v=c09028f4', 'img/wordmark.png', 'js/body.bin?v=c09028f4', 'js/cars.js?v=c09028f4', 'js/flora.js?v=c09028f4', 'js/game.js?v=c09028f4', 'js/gl.js?v=c09028f4', 'js/net.js?v=c09028f4', 'js/rider.js?v=c09028f4', 'js/road.js?v=c09028f4', 'js/sfx.js?v=c09028f4', 'js/sky.js?v=c09028f4', 'js/things.js?v=c09028f4', 'js/three.js?v=c09028f4', 'manifest.webmanifest', 'style.css?v=c09028f4'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => /^ltw-[0-9a-f]{8}$/.test(n) && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/ads.html')) return;
  if (r.mode === 'navigate') e.respondWith(fetch(r).then(q => { if (q.ok) { const k = q.clone(); caches.open(C).then(c => c.put('./', k)); } return q; }, () => caches.match('./', { cacheName: C })));
  else e.respondWith(caches.match(r, { cacheName: C }).then(m => m || fetch(r)));
});
