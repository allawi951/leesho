# يختم كل الملفات برقم نسخة واحد ويكتب sw.js
# التشغيل بعد أي تعديل: python3 tools/version.py
import re,hashlib,pathlib
g=pathlib.Path(__file__).resolve().parent.parent; J=sorted(p.name for p in g.glob('*.js') if p.name!='sw.js')
def strip(t): return re.sub(r'\?v=[0-9a-f]{8}','',t)
src={n:strip((g/n).read_text('utf8')) for n in J+['index.html']}
h=hashlib.sha256(); [h.update(src[n].encode()) for n in sorted(src)]; h.update((g/'gear.jpg').read_bytes()); [h.update((g/'../shared'/n).read_bytes()) for n in ('lang.js','en.js')]; v=h.hexdigest()[:8]
for n,t in src.items():
    if n.endswith('.html'): t=re.sub(r'(src="\.\./shared/lang\.js|data-en="en\.js|import\(\'\./game\.js|gear\.jpg)',lambda m:m[1]+('' if 'en.js' in m[1] else '?v='+v),t)
    else: t=re.sub(r"((?:from|import)\s*\(?\s*['\"]\./[\w.]+\.js)(['\"])",r'\1?v='+v+r'\2',t)
    (g/n).write_text(t,'utf8')
F=['./']+[f'{n}?v={v}' for n in J]+[f'gear.jpg?v={v}',f'../shared/lang.js?v={v}',f'../shared/en.js?v={v}','manifest.webmanifest','img/icon-192.png','img/icon-512.png','img/icon-mask.png']
(g/'sw.js').write_text(f"""// الصفحة من النت أول عشان توصل التحديثات، والملفات من الجهاز بعد أول مرة
const C = 'faris-{v}', FILES = {F!r};
self.addEventListener('install', e => {{ e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); }});
self.addEventListener('activate', e => {{ e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => /^faris-[0-9a-f]{{8}}$/.test(n) && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())); }});
self.addEventListener('fetch', e => {{
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') e.respondWith(fetch(r).then(q => {{ if (q.ok) {{ const k = q.clone(); caches.open(C).then(c => c.put('./', k)); }} return q; }}, () => caches.match('./', {{ cacheName: C }})));
  else e.respondWith(caches.match(r, {{ cacheName: C }}).then(m => m || fetch(r)));
}});
""",'utf8'); print(v)
