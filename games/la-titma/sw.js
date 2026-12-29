// كل شي من النت أول عشان توصل التحديثات، والنسخة المحفوظة للي بدون نت. قائمة الملفات تنقرا من الصفحة نفسها
const C = 'titma-1';
self.addEventListener('install', e => { e.waitUntil((async () => { const c = await caches.open(C), q = await fetch('./', { cache: 'no-cache' }), h = await q.clone().text(); await c.put('./', q); await c.addAll([...new Set([...h.matchAll(/(?:src|href)="([^"#:]+)"/g)].map(m => m[1]))]); await self.skipWaiting(); })()); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => /^titma-/.test(n) && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return; const nav = r.mode === 'navigate', k = nav ? './' : r;
  e.respondWith(fetch(r).then(q => { if (q.status === 200) { const d = q.clone(); e.waitUntil(caches.open(C).then(c => c.put(k, d))); } return q; }, async x => await caches.match(k, { cacheName: C }) || Promise.reject(x)));
});
