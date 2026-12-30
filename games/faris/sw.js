// الصفحة من النت أول عشان توصل التحديثات، والملفات من الجهاز بعد أول مرة
const C = 'faris-a327496d', FILES = ['./', 'beast.js?v=a327496d', 'club.js?v=a327496d', 'data.js?v=a327496d', 'en.js?v=a327496d', 'ext.js?v=a327496d', 'ext3.js?v=a327496d', 'ext4.js?v=a327496d', 'fighter.js?v=a327496d', 'foe.js?v=a327496d', 'game.js?v=a327496d', 'gear.js?v=a327496d', 'gl.js?v=a327496d', 'levels.js?v=a327496d', 'net.js?v=a327496d', 'sfx.js?v=a327496d', 'snd.js?v=a327496d', 'three.core.min.js?v=a327496d', 'three.module.min.js?v=a327496d', 'world.js?v=a327496d', 'gear.jpg?v=a327496d', '../shared/lang.js?v=a327496d', '../shared/en.js?v=a327496d', 'manifest.webmanifest', 'img/icon-192.png', 'img/icon-512.png', 'img/icon-mask.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => /^faris-[0-9a-f]{8}$/.test(n) && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') e.respondWith(fetch(r).then(q => { if (q.ok) { const k = q.clone(); caches.open(C).then(c => c.put('./', k)); } return q; }, () => caches.match('./', { cacheName: C })));
  else e.respondWith(caches.match(r, { cacheName: C }).then(m => m || fetch(r)));
});
