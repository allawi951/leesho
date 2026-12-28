// الصفحة من النت أول عشان توصل التحديثات، والملفات المرقّمة من الجهاز
const C = 'hajwala-e2135e6e';
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.add('./')).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('hajwala-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  const put = q => { if (q.ok) { const k = q.clone(); caches.open(C).then(c => c.put(r.mode === 'navigate' ? './' : r, k)); } return q; };
  if (r.mode === 'navigate') e.respondWith(fetch(r).then(put, () => caches.match('./')));
  else if (u.searchParams.has('v')) e.respondWith(caches.match(r).then(m => m || fetch(r).then(put)));
});
