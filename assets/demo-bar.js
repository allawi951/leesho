// شريط «نموذج من علي وليشو» يظهر أسفل كل ديمو (لعبة، تطبيق، موقع نموذج).
// الاستخدام: <script src="../../assets/demo-bar.js" data-service="لعبة" data-back="../" data-what="لعبة مثلها لمطعمك" defer></script>
// data-service لازم يطابق اسم خدمة في app/src/site-requests.js (SITE_SERVICES.label) عشان ضياء تتعرف عليها.
(function () {
  var s = document.currentScript;
  var d = (s && s.dataset) || {}, src = (s && s.src) || location.href;
  // اللغة: اللعبة والتطبيق يتبدل نصهم من games/shared/lang.js، والشريط يكتب لغته بنفسه
  var L = typeof LANG === 'undefined' ? null : LANG;
  function isEn() { if (L) return L.en; return document.documentElement.lang === 'en'; }
  var EN = { 'لعبة مثلها لمطعمك': 'a game like this', 'تطبيق مثله لشغلك': 'an app like this', 'صفحة هبوط لمنتجك': 'a landing page like this', 'متجر مثله لعلامتك': 'a store like this', 'واحد مثله لشغلك': 'one like this' };
  var service = d.service || 'طلب خاص', what = d.what || 'واحد مثله لشغلك', demo = d.demo || document.title;
  var css = '.lw-bar{position:fixed;inset-inline:0;bottom:0;z-index:2147483000;display:flex;gap:8px;align-items:center;justify-content:space-between;' +
    'padding:8px 12px calc(8px + env(safe-area-inset-bottom));background:rgba(29,31,36,.94);backdrop-filter:blur(8px);color:#f6ead7;' +
    'font:700 13px/1.4 Cairo,Tajawal,system-ui,sans-serif;direction:rtl;border-top:1px solid #353943}' +
    '.lw-bar a{color:inherit;text-decoration:none}.lw-bar .lw-tag{opacity:.85;margin-inline-end:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.lw-bar .lw-tag b{color:#ff7a1a}.lw-bar .lw-go{flex:none;background:#25d366;color:#0b2914;padding:8px 14px;border-radius:999px;font-weight:900}' +
    '.lw-bar .lw-x{flex:none;background:none;border:0;color:#a9a49b;font:inherit;cursor:pointer;padding:4px 6px}.lw-bar .lw-l{color:#f6ead7;text-decoration:underline}' +
    'body{padding-bottom:58px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var bar = document.createElement('div'); bar.className = 'lw-bar'; bar.setAttribute('role', 'complementary');
  function draw() {
    var en = isEn(), back = new URL(d.back || '../', location.href), root = new URL('../', src);
    // السطر العربي يبقى أول عشان ضياء تتعرف على الخدمة
    var text = 'السلام عليكم ضياء 👋\nأبي أطلب خدمة: ' + service + '\n(شفت نموذج «' + demo + '» من موقع علي وليشو)' + (en ? '\n\nHi, I saw this demo on the website and I want ' + (EN[what] || 'one like this') + '.' : '');
    var wa = 'https://wa.me/966505573933?text=' + encodeURIComponent(text);
    if (en && back.href.indexOf(root.href) === 0) back = new URL('en/' + back.href.slice(root.href.length), root);
    bar.style.direction = en ? 'ltr' : 'rtl';
    bar.innerHTML = '<a class="lw-tag" href="' + back.href + '">' + (en ? 'Demo by <b>Ali &amp; Leesho</b> ↩' : 'نموذج من <b>علي وليشو</b> ↩') + '</a>' +
      (L && !document.querySelector('button[data-lang-sw]:not(.lw-l)') ? '<button class="lw-x lw-l" data-lang-sw lang="' + (en ? 'ar' : 'en') + '">' + L.other + '</button>' : '') +
      '<a class="lw-go" target="_blank" rel="noopener" href="' + wa + '">' + (en ? 'I want ' + (EN[what] || 'one like this') : 'أبي ' + what.replace(/</g, '&lt;')) + '</a>' +
      '<button class="lw-x lw-c" aria-label="' + (en ? 'Hide this bar' : 'إخفاء الشريط') + '">✕</button>';
    bar.querySelector('.lw-c').onclick = function () { bar.remove(); document.body.style.paddingBottom = '0'; };
  }
  draw(); document.addEventListener('lp:lang', draw);
  function add() { document.body.appendChild(bar); }
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
