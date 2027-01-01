// كل شي من النت أول عشان توصل التحديثات، وإذا انقطع النت نرجع لآخر نسخة محفوظة على الجهاز
const C = 'sniper-girl-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return;
  const key = r.mode === 'navigate' ? './' : r;
  e.respondWith(fetch(r).then(q => { if (q.status === 200) { const k = q.clone(); e.waitUntil(caches.open(C).then(c => c.put(key, k)).catch(() => 0)); } return q; }, async err => { const m = await caches.match(key, { cacheName: C }); if (m) return m; throw err; }));
});
