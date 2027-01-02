# يبني النسخة الإنجليزية من الموقع في en/ من الصفحات العربية نفسها + قاموس tools/en/*.json (نص عربي: نص إنجليزي).
# يشتغل لحاله آخر tools/build_site.py، أو: python tools/build_en.py   (والنصوص الناقصة: python tools/build_en.py --missing)
# الوسوم داخل الجملة تنكتب في القاموس أرقام: "حلقات <1>علي وليشو</1>". الصفحة اللي أكثر من خُمس نصوصها ناقص ما تنبني، ويبقى رابطها على العربي.
# الألعاب والنماذج التفاعلية تترجم وقت التشغيل (games/shared/lang.js و en.js حق كل وحدة)، فروابطها هنا ياخذ ?lang=en.
import json, pathlib, posixpath, re, sys, urllib.parse
from bs4 import BeautifulSoup, NavigableString, Comment, Tag

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://allawi951.github.io/leesho/'
AR = re.compile('[\u0621-\u064a]')
INLINE = {'a', 'b', 'strong', 'em', 'i', 'small', 'span', 'bdi', 'code', 'br', 'kbd', 's', 'u', 'mark', 'sup', 'sub', 'time', 'cite', 'q', 'abbr', 'wbr', 'img', 'button'}
ATTRS = ('alt', 'aria-label', 'title', 'placeholder', 'data-label', 'data-title')
FLIP = str.maketrans('←→‹›', '→←›‹')
JSF = ['ali/world.js', 'ali/v2/world.js', 'ali/v3/interaction.js', 'blog/blog.js']  # سكربتات فيها نصوص: لها نسخة إنجليزية من tools/en/js/inline.json
STATIC = ['', 'motion/', 'editing/', 'websites/', 'apps/', 'games/', 'ai/', 'hikayah/', 'episodes/', 'ali/', 'ali/v2/', 'ali/v3/', 'blog/']
RUNTIME = ('games/', 'apps/', 'demos/')
DATA = ROOT / 'tools' / 'en'

def norm(s): return ' '.join(s.split())
def pages(): return STATIC + sorted(p.parent.relative_to(ROOT).as_posix() + '/' for p in (ROOT / 'blog').glob('*/index.html'))

D, MISS, USED = {}, {}, set()
def load():
    D.clear()
    for f in sorted(DATA.glob('*.json')): D.update(json.loads(f.read_text(encoding='utf-8')))

class Ctx:
    def __init__(s, path): s.path, s.n, s.miss = path, 0, []
    def t(s, text):
        k = norm(text)
        if not AR.search(k): return text
        s.n += 1; USED.add(k)
        if k in D: return text[:len(text) - len(text.lstrip())] + D[k] + text[len(text.rstrip()):]
        s.miss.append(k); return text

def has(el): return bool(AR.search(el.get_text()))
def own(el): return any(type(c) is NavigableString and AR.search(c) for c in el.children)
def pack(el, tags):
    out = ''
    for c in el.children:
        if isinstance(c, Comment): continue
        if isinstance(c, NavigableString): out += str(c).replace('<', '&lt;')
        else:
            tags.append(c); n = len(tags); inner = pack(c, tags)
            out += f'<{n}>{inner}</{n}>' if c.contents else f'<{n}/>'
    return out
def unpack(el, text, tags):
    el.clear(); stack = [el]
    for m in re.finditer(r'<(/?)(\d+)(/?)>|([^<]+|<)', text):
        if m[4]: stack[-1].append(NavigableString(m[4].replace('&lt;', '<').replace('&amp;', '&'))); continue
        if m[1]: stack.pop(); continue
        t = tags[int(m[2]) - 1]; t.extract(); stack[-1].append(t)
        if not m[3]: t.clear(); stack.append(t)
def walk(el, c):
    for x in [el] if el.name not in ('script', 'style') else []:
        for a in ATTRS:
            if x.get(a) and AR.search(x[a]): x[a] = c.t(x[a])
    if el.name == 'pre' and has(el):  # برومت: النص كامل مع سطوره
        r = c.t(el.get_text())
        if r != el.get_text(): el.string = r.strip('\n'); el['dir'] = 'ltr'; el.attrs.pop('style', None)
        return
    if el.name in ('script', 'style', 'pre'): return
    kids = [k for k in el.find_all(True)]
    for k in el.find_all(string=re.compile('^\\s*[←→‹›]\\s*$'), recursive=False): k.replace_with(NavigableString(str(k).translate(FLIP)))  # الأسهم تنعكس مع الاتجاه
    if own(el) and all(k.name in INLINE for k in kids):
        for k in kids:
            for a in ATTRS:
                if k.get(a) and AR.search(k[a]): k[a] = c.t(k[a])
        tags = []; src = pack(el, tags); r = c.t(src)
        if r is not src and r != src: unpack(el, r, tags)
        return
    for k in list(el.children):
        if isinstance(k, Comment): continue
        if isinstance(k, NavigableString):
            if AR.search(k): k.replace_with(NavigableString(c.t(str(k))))
        else: walk(k, c)

# رابط واتساب: سطر ضياء العربي يبقى مثل ما هو عشان تتعرف على الخدمة، وتحته سطر إنجليزي
def wa_link(u, c):
    b, q = u.split('?text=', 1); t = urllib.parse.unquote(q); m = re.search(r'خدمة: (.+)', t); s = m[1].strip() if m else ''
    return b + '?text=' + urllib.parse.quote(t + f'\n\nHi, I would like to order: {c.t(s)} (from the English website)')

def relink(u, path, en):
    if not u or re.match(r'[a-z][a-z0-9+.-]*:|#|//|data:|\?', u, re.I): return u
    p, frag = (u.split('#', 1) + [''])[:2]; p, q = (p.split('?', 1) + [''])[:2]; frag = '#' + frag if '#' in u else ''; q = '?' + q if q else ''
    full = posixpath.normpath(posixpath.join('/' + path, p or '.')).lstrip('/'); d = p == '' or p.endswith('/') or p in ('.', '..')
    page = (full + '/' if full else '') if d or full == '' else full
    if page in en or full in JSF: return u
    if page.startswith(RUNTIME) and d and not q: q = '?lang=en'
    return posixpath.relpath('/' + page, '/en/' + path) + ('/' if d else '') + q + frag

def ld(o, c, k=''):
    if isinstance(o, dict): return {a: ld(b, c, a) for a, b in o.items()}
    if isinstance(o, list): return [ld(x, c, k) for x in o]
    if k == 'inLanguage': return 'en'
    if isinstance(o, str):
        if o.startswith(SITE) and o[len(SITE):].split('#')[0].split('?')[0] in LIVE and '#business' not in o: return SITE + 'en/' + o[len(SITE):]
        return c.t(o)
    return o
LIVE, DIG = set(), str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789')

def swap(t):
    for a, b in sorted(JS.items(), key=lambda z: -len(z[0])): t = t.replace(a, re.sub(r"(?<=[a-z])'(?=[a-z])", '’', b))  # ’ عشان ما يقفل نص الجافاسكربت
    return t
def scripts(en):
    for f in JSF:
        d = posixpath.dirname(f) + '/'
        if d not in en: continue
        t = swap((ROOT / f).read_text(encoding='utf-8')); to = posixpath.relpath('/' + d, '/en/' + d)
        t = re.sub(r"(['\"])((?:\.\.?/)+)(?=[\w])", lambda m: m[1] + posixpath.normpath(posixpath.join(to, m[2])) + '/', t)
        o = ROOT / 'en' / f; o.parent.mkdir(parents=True, exist_ok=True); o.write_text('// مولّد من ' + f + ' (tools/build_en.py)\n' + t, encoding='utf-8', newline='\n')

def convert(path):
    c = Ctx(path); raw = (ROOT / path / 'index.html').read_text(encoding='utf-8'); s = BeautifulSoup(raw, 'html.parser')
    for x in s.find_all('link', rel='alternate', hreflang=True): x.decompose()
    for x in s.find_all(attrs={'data-ar-only': True}): x.decompose()
    h = s.html; h['lang'] = 'en'; h['dir'] = 'ltr'
    if s.title: s.title.string = c.t(s.title.get_text())
    for m in s.find_all('meta', content=True):
        if AR.search(m['content']): m['content'] = c.t(m['content'])
        if m.get('property') == 'og:locale': m['content'] = 'en_US'
    for x in s.find_all('script'):
        if x.get('type') == 'application/ld+json': x.string = json.dumps(ld(json.loads(x.string), c), ensure_ascii=False)
        elif x.string and AR.search(x.string):
            x.string = swap(x.string)
    walk(s.body, c)
    for k in s.body.find_all(string=re.compile('[٠-٩]')):
        if k.parent.name not in ('script', 'style'): k.replace_with(NavigableString(str(k).translate(DIG)))
    for x in s.find_all(attrs={'data-lang-to': True}):
        x.string = 'العربية'; x['lang'] = 'ar'; x['data-lang-to'] = 'ar'; x['aria-label'] = 'العربية'; x['href'] = '@@AR@@'
        x['onclick'] = "try{localStorage.setItem('leesho-lang','ar')}catch(e){}"
    return c, s

JS = {}
def finish(path, c, s, en):
    for x in s.find_all(True):
        for a in ('href', 'src', 'poster', 'data-src', 'data-back'):
            v = x.get(a)
            if not v: continue
            if v == '@@AR@@': x[a] = posixpath.relpath('/' + path, '/en/' + path) + '/'
            elif a == 'href' and v.startswith('https://wa.me/') and '?text=' in v: x[a] = wa_link(v, c)
            else: x[a] = relink(v, path, en)
        if x.get('srcset'): x['srcset'] = ', '.join(' '.join([relink(p.split()[0], path, en)] + p.split()[1:]) for p in x['srcset'].split(','))
        if x.get('style') and 'url(' in x['style']: x['style'] = re.sub(r'url\((["\']?)([^)"\']+)\1\)', lambda m: f'url({m[1]}{relink(m[2], path, en)}{m[1]})', x['style'])
    s.head.append(s.new_tag('link', rel='stylesheet', href=posixpath.relpath('/assets/en.css', '/en/' + path) + '?v=1'))
    can = s.find('link', rel='canonical')
    for x in [can] if can else []:
        x['href'] = SITE + 'en/' + path
        for l, u in (('ar', path), ('en', 'en/' + path), ('x-default', path)):
            n = s.new_tag('link', rel='alternate', hreflang=l, href=SITE + u); x.insert_after(n)
    o = s.find('meta', property='og:url')
    if o: o['content'] = SITE + 'en/' + path
    if path == '':
        for x in s.find_all('script', src=True):
            if 'search-index' in x['src']: x['src'] = 'search-index.js'
            if x['src'].endswith('episodes.js'): n = s.new_tag('script', src='episodes-en.js'); x.insert_after(n)
    f = ROOT / 'en' / path / 'index.html'; f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(str(s), encoding='utf-8', newline='\n')

# الصفحة العربية: رابط hreflang وزر English
def mark_ar(path, ok):
    f = ROOT / path / 'index.html'; s = f.read_text(encoding='utf-8'); o = s
    s = re.sub(r'<link rel="alternate" hreflang="[^>]*>\n?', '', s)
    if ok: s = re.sub(r'(<link rel="canonical"[^>]*>\n?)', lambda m: m[1] + ''.join(f'<link rel="alternate" hreflang="{l}" href="{SITE}{u}">\n' for l, u in (('ar', path), ('en', 'en/' + path), ('x-default', path))), s, count=1)
    to = posixpath.relpath('/en/' + path, '/' + path) + '/' if ok else '../' * path.count('/') + 'en/'
    s = re.sub(r'(<a [^>]*data-lang-to="en"[^>]*?) href="[^"]*"', lambda m: f'{m[1]} href="{to}"', s)
    if s != o: f.write_text(s, encoding='utf-8', newline='\n')

def search_index(c):
    src = (ROOT / 'assets' / 'search-index.js').read_text(encoding='utf-8'); idx = json.loads(src[src.index('['):src.rindex(']') + 1])
    for x in idx:
        full = x['u']; en = x['u'].split('#')[0] in LIVE
        x['k'] = ' '.join([x['t'], x['k']]); x['t'], x['d'], x['g'] = c.t(x['t']), c.t(x['d']), c.t(x['g'])
        x['u'] = full if en else '../' + full + ('?lang=en' if full.startswith(RUNTIME) else '')
    (ROOT / 'en' / 'search-index.js').write_text('// مولّد من tools/build_en.py\nwindow.SEARCH_INDEX = ' + json.dumps(idx, ensure_ascii=False, indent=0) + ';\n', encoding='utf-8', newline='\n')

def build():
    load(); P = pages(); LIVE.clear(); LIVE.update(P); JS.clear(); js = DATA / 'js' / 'inline.json'
    if js.exists(): JS.update(json.loads(js.read_text(encoding='utf-8')))
    R = {p: convert(p) for p in P}
    bad = {p for p, (c, _) in R.items() if len(c.miss) > c.n / 5}; LIVE.difference_update(bad)
    if bad: R = {p: convert(p) for p in LIVE}
    for p, (c, s) in R.items(): finish(p, c, s, LIVE)
    for p in P: mark_ar(p, p in LIVE)
    c = Ctx('search'); search_index(c); R['search'] = (c, None)
    # قسم الروابط بالرئيسية: كل نص عربي في episodes.js له ترجمة في القاموس، والحلقة الجديدة اللي ما انترجمت تبقى عربي
    ep = norm((ROOT / 'episodes.js').read_text(encoding='utf-8').replace('\\n', ' ').replace('\\"', '"')); m = {k: v for k, v in D.items() if len(k) > 3 and AR.search(k) and k in ep}
    (ROOT / 'en' / 'episodes-en.js').write_text('// مولّد من tools/en/*.json\n(m => { const t = s => s && (m[s.replace(/\\s+/g, " ").trim()] || s); (window.EPISODES || []).forEach(e => { e.keywords = [...(e.keywords || []), e.title]; e.title = t(e.title); e.date = t(e.date); (e.items || []).forEach(i => { i.title = t(i.title); i.note = t(i.note); i.text = t(i.text); }); }); })(' + json.dumps(m, ensure_ascii=False, indent=0) + ');\n', encoding='utf-8', newline='\n')
    scripts(LIVE)
    miss = {p: c.miss for p, (c, _) in R.items() if c.miss}
    print('en:', len(LIVE), 'pages;', sum(map(len, miss.values())), 'missing;', 'skipped:', sorted(bad) or 'none')
    return sorted(LIVE), miss

if __name__ == '__main__':
    if '--dump' in sys.argv:
        load(); LIVE.update(pages()); seen = set()
        for p in pages():
            c, _ = convert(p); new = [k for k in dict.fromkeys(c.miss) if k not in seen]; seen |= set(new); print('\n##', p or '(home)'); print('\n'.join(new))
    else:
        _, m = build()
        if '--missing' in sys.argv: print(json.dumps(m, ensure_ascii=False, indent=1))
