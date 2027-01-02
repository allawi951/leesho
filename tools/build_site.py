# يبني صفحات موقع «علي وليشو»: الرئيسية (بحث فوق + الخدمات + روابط الحلقات) + صفحة لكل خدمة + sitemap.
# التشغيل:  python tools/build_site.py   (من جذر المستودع). يعيد كتابة: index.html, <خدمة>/index.html, sitemap.xml, assets/search-index.js
# episodes.js ما يلمسه (تحدّثه مهام نشر الحلقات) — الرئيسية تقراه وقت التشغيل.
# blog/posts.json (إن وجد) يدخل في البحث وفي sitemap وفي «آخر المقالات».
import json, html, urllib.parse, pathlib, datetime, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://allawi951.github.io/leesho/'
WA = '966505573933'  # الخط التجاري (ضياء) — لا رقم علي الشخصي أبدًا
TODAY = datetime.date.today().isoformat()
e = html.escape

def wa(label, extra=''):
    text = f'السلام عليكم ضياء 👋\nأبي أطلب خدمة: {label}\n(من موقع علي وليشو{extra})'
    return f'https://wa.me/{WA}?text=' + urllib.parse.quote(text)

def load_posts():
    p = ROOT / 'blog' / 'posts.json'
    if not p.exists(): return []
    try:
        posts = json.loads(p.read_text(encoding='utf-8'))
        return sorted(posts, key=lambda x: x.get('date', ''), reverse=True)
    except Exception as ex:
        print('posts.json unreadable:', ex); return []

POSTS = load_posts()

MOTION_PRICES = [('إعلان عام 15 ثانية (موشن + شعارك)', '99', '250'),
                 ('إعلان مخصص من صورك، لمطعمك أو أي مشروع ثاني (15 ثانية لين دقيقتين)', '199', '450'),
                 ('الباقة الشهرية: 6 إعلانات مخصصة', '999 / شهر', '2,700')]
PRICE_NOTE = 'تعديلين · التسليم خلال 3 أيام من استلام الصور'
OFFER_BANNER = '🔥 أسعار التأسيس لعدد محدد من العملاء بس، لا تفوّت العرض'

def video(src, title, note=''):
    return (f'<figure class="vid"><video controls preload="none" playsinline poster="../media/{src}.jpg">'
            f'<source src="../media/{src}.mp4" type="video/mp4"></video>'
            f'<figcaption><b>{e(title)}</b>{(" — " + e(note)) if note else ""}</figcaption></figure>')

def yt(vid, title):
    return (f'<a class="yt" href="https://youtu.be/{vid}" target="_blank" rel="noopener">'
            f'<img loading="lazy" src="https://i.ytimg.com/vi/{vid}/hqdefault.jpg" alt="{e(title)}" width="480" height="360">'
            f'<span class="play" aria-hidden="true">▶</span><b>{e(title)}</b></a>')

def demo(href, icon, title, desc, cta='جرّبه'):
    ext = href.startswith('http')
    tgt = ' target="_blank" rel="noopener"' if ext else ''
    return (f'<a class="demo" href="{e(href)}"{tgt}><span class="di" aria-hidden="true">{icon}</span>'
            f'<b>{e(title)}</b><span>{e(desc)}</span><em>{e(cta)} ←</em></a>')

# ---------- قصص «حكاية» (الكتب نفسها في hikayah/<slug>/، والأغلفة المصغّرة في media/hikayah-<slug>.jpg) ----------
HIKAYAH_LABEL = 'قصة حكاية مخصصة لطفل'
HIKAYAH_STORIES = [
  # (slug, الرابط, العنوان, اللغة, الوصف)
  ('noor', 'noor/', 'نور والبذرة الصغيرة', 'ثنائية: عربي + إنجليزي',
   'نفس القصة بالعربي ومعها كلمات وجمل إنجليزية بسيطة يتعلمها الطفل، عن الصبر والعناية.'),
  ('jana', 'jana/', 'جنى ومصباح الحكايات', 'عربي',
   'الشجاعة مو إن الخوف يختفي، الشجاعة إن جنى تسأل وتتعلم وتطلب المساعدة.'),
  ('ayaan-rayyan', 'ayaan-rayyan/', 'Ayaan and Rayyan: The Everyday Champions', 'إنجليزي',
   'قصة لأخوين أبطالها الاثنين: وقت للعب والتعلم والراحة، والاستمرار خطوة خطوة.'),
  ('rayan', 'https://rayan6.netlify.app', 'ريان وفكرته الخاصة', 'عربي',
   'الثقة بالنفس وتقبّل الاختلاف: لكل واحد طريقته المميزة في الابتكار.'),
]

def story_card(slug, href, title, lang, desc):
    ext = href.startswith('http')
    tgt = ' target="_blank" rel="noopener"' if ext else ''
    order = e(wa(HIKAYAH_LABEL, f' — مثل قصة {title}'))
    return (f'<article class="story"><a class="sc" href="{e(href)}"{tgt}>'
            f'<img loading="lazy" src="../media/hikayah-{slug}.jpg" alt="غلاف قصة {e(title)}" width="520" height="520">'
            f'<span class="lang">{e(lang)}</span></a>'
            f'<div class="sb"><h3 dir="auto">{e(title)}</h3><p>{e(desc)}</p>'
            f'<div class="sa"><a class="btn ghost" href="{e(href)}"{tgt}>📖 افتح القصة</a>'
            f'<a class="btn wa" href="{order}" target="_blank" rel="noopener">اطلب قصة مثلها</a></div></div></article>')

# ---------- الخدمات ----------
# label لازم يطابق SITE_SERVICES في D:\Projects\Dhiaa\app\src\site-requests.js
SERVICES = [
  dict(slug='motion', icon='🎬', label='موشن جرافيك', title='تصميم فيديو موشن جرافيك للإعلانات في السعودية',
       h1='إعلانات موشن جرافيك بالعربي لنشاطك',
       short='فيديو موشن بالعربي لنشاطك: إعلان، تعريف، شرح منتج، ومحتوى للسوشال. نحرّك صورك وشعارك، لمطعمك أو أي مشروع ثاني.',
       meta='إعلانات موشن جرافيك بالعربي للمطاعم والكافيهات والعقار والمتاجر في السعودية. إعلان 15 ثانية من 99 ريال، إعلان مخصص 199، وباقة شهرية 6 إعلانات 999 ريال.',
       examples_title='إعلانات سويناها',
       examples=lambda: '<div class="vids">' + ''.join([
           video('seven-ads', '7 إعلانات في دقيقة', 'تحدي: مطعم، كافيه، عطور، عقار، شرح، تراث، وأرقام'),
           video('nuwaiser-spy', 'إعلان «الجاسوس»', 'قصة تمثيلية كوميدية لمطعم برجر'),
           video('burger-leesho', 'برجر ليشو', 'إعلان منتج قصير 15 ثانية'),
       ]) + '</div><p class="muted">كل الإعلانات هنا نماذج سويناها لقناتنا، مو لعملاء حقيقيين.</p>',
       prices=True,
       bullets=['إعلان قصير للسوشال (ريلز، تيك توك، سناب، ستوري)', 'إعلان من صورك الحقيقية، لمطعم أو أي مشروع ثاني، نحسّنها بدون ما نغيّر شكل المنتج',
                'فيديو تعريف بالنشاط أو شرح خدمة', 'باقة شهرية تنزّل فيها محتوى ثابت طول الشهر'],
       faq=[('كم سعر الإعلان؟', 'الإعلان العام 15 ثانية بـ99 ريال بدل 250، والمخصص من صورك بـ199 بدل 450 (من 15 ثانية لين دقيقتين)، والباقة الشهرية 6 إعلانات بـ999 بدل 2,700. عرض تأسيس لعدد محدود.'),
            ('كم ياخذ وقت؟', 'التسليم خلال 3 أيام من استلام الصور والمنيو، ومعك تعديلين.'),
            ('وش أحتاج أرسل؟', 'شعارك وصور منتجاتك أو المنيو، وفكرة بسيطة عن اللي تبي توصله. وإذا ما عندك فكرة نقترح عليك.')]),
  dict(slug='editing', icon='✂️', label='مونتاج فيديو', title='مونتاج فيديو',
       h1='مونتاج فيديو احترافي ليوتيوب والريلز والإعلانات',
       short='مونتاج ليوتيوب والريلز والتيك توك والإعلانات والمناسبات: إيقاع، كابشن عربي متحرك، تنقلات، صوت وموسيقى.',
       meta='مونتاج فيديو بالعربي: يوتيوب، ريلز، تيك توك، إعلانات ومناسبات. كابشن عربي متحرك وتنقلات وإيقاع. اطلب عبر واتساب.',
       examples_title='من مونتاج قنواتنا',
       examples=lambda: '<div class="yts">' + ''.join([
           yt('Hh-gWmV9zPE', 'ليشو يدوّر وظيفة: وظيفة وهمية ولا شركة حقيقية؟'),
           yt('XmqbQn11xx8', 'الرجل اللي باع برج إيفل… مرتين!'),
           yt('yjqbaIiUgdQ', 'الماتريكس… ما فهمناه صح!'),
           yt('MkR3foa3pzU', 'عالم ليشو: يوم صحيت في جسم واحد ثاني'),
       ]) + '</div><p class="muted">من قناتي «علي وليشو» و«عالم ليشو»، والمونتاج كله من شغلنا. ونقدر نسوي أي أسلوب تبيه.</p>'
          '<p><a class="btn ghost" href="../episodes/">شوف كل الحلقات</a></p>',
       bullets=['قص وترتيب وإيقاع يمسك المشاهد', 'كابشن عربي متحرك بخط واضح', 'تنقلات ومؤثرات وصوت وموسيقى',
                'تقطيع الفيديو الطويل لمقاطع قصيرة (شورتس وريلز)', 'مقاسات كل المنصات: عمودي ومربع وعرضي'],
       faq=[('كم سعر المونتاج؟', 'يعتمد على عدد المقاطع ومدتها والأسلوب. ضياء تجمع تفاصيلك وعلي يرسل لك العرض.'),
            ('عندي تصوير خام، تقدرون تشتغلون عليه؟', 'إيه، ترسل لنا التصوير ونرتبه ونطلعه بالشكل اللي تبيه.'),
            ('تسوون مونتاج لقناة يوتيوب بشكل مستمر؟', 'إيه، نتفق على عدد الحلقات بالشهر وأسلوب ثابت لقناتك.')]),
  dict(slug='websites', icon='🌐', label='إنشاء موقع', title='تصميم مواقع ومتاجر إلكترونية في السعودية',
       h1='مواقع ومتاجر وصفحات هبوط سريعة وجذابة',
       short='موقع تعريفي، متجر، صفحة هبوط لمنتج، أو مدونة. سريع على الجوال ومجهّز لمحركات البحث.',
       meta='تصميم مواقع ومتاجر وصفحات هبوط ومدونات بالعربي، سريعة على الجوال ومجهزة لمحركات البحث. شوف نماذجنا واطلب عبر واتساب.',
       examples_title='نماذج تقدر تفتحها وتجربها',
       examples=lambda: '<div class="demos">' + ''.join([
           demo('../demos/perfume/', '🧴', 'متجر «عطورات ليشو»', 'متجر عطور فاخر بحركة وسلة ودفع شكلي، عربي وإنجليزي.'),
           demo('../demos/landing/', '☕', 'صفحة هبوط «بُن ليشو»', 'صفحة منتج واحد: مزايا، باقات، أسئلة، وزر طلب ثابت.'),
           demo('../blog/', '📰', 'مدونة «علي وليشو»', 'مدونة حقيقية بمقالات من حلقاتنا، مجهزة لقوقل.', 'اقرأها'),
           demo('https://rayan6.netlify.app', '📖', 'كتاب «حكاية» التفاعلي', 'قصة أطفال تتصفحها وتسمعها من الجوال.', 'افتحه'),
           demo('../', '🏠', 'هالموقع نفسه', 'خدمات وأمثلة وطلب مباشر على الواتساب.', 'الرئيسية'),
       ]) + '</div><p class="muted">العلامات والمنتجات في النماذج خيالية.</p>',
       bullets=['موقع تعريفي لنشاطك أو شركتك', 'متجر إلكتروني أو ثيم لمتجرك على سلة', 'صفحة هبوط لحملة أو منتج',
                'مدونة أو صفحة روابط', 'تجهيز لمحركات البحث وأدوات الذكاء الاصطناعي، وربط الواتساب'],
       faq=[('كم سعر الموقع؟', 'حسب نوعه وعدد صفحاته. ضياء تسألك عن نشاطك واللي تبيه، وعلي يرسل لك العرض.'),
            ('ما عندي دومين ولا استضافة، عادي؟', 'عادي، نرتب لك الدومين والاستضافة أو ننشره لك على استضافة مجانية إذا يناسب.'),
            ('يطلع موقعي في قوقل؟', 'نجهّزه لمحركات البحث من البداية (العناوين والوصف والبيانات المنظمة وخريطة الموقع)، لكن الظهور والترتيب يعتمدون على قوقل والمنافسة، وما نضمن ترتيب محدد.')]),
  dict(slug='apps', icon='📱', label='برنامج أو تطبيق', title='برمجة تطبيقات ويب للشركات والأنشطة',
       h1='برامج وتطبيقات على مقاس شغلك',
       short='منيو رقمي بطلب واتساب، حجوزات، بطاقة ولاء، لوحة مبيعات ومصروفات. كلها تنفصّل على احتياجك.',
       meta='برامج وتطبيقات ويب مخصصة: لوحة مبيعات ومصروفات، منيو QR بطلب واتساب، نظام حجز مواعيد، بطاقة ولاء رقمية. جرّب النماذج واطلب نسختك.',
       examples_title='جرّب النماذج (تشتغل فعليًا)',
       examples=lambda: '<div class="demos">' + ''.join([
           demo('../apps/dashboard/', '📊', 'لوحة المبيعات والمصروفات', 'إيرادات ومصروفات يومية بالأصناف، تقويم لكل يوم، فلاتر ورسوم.'),
           demo('../apps/menu/', '🍔', 'منيو QR بطلب واتساب', 'الزبون يختار ويضيف للسلة، والطلب يوصل واتساب المطعم.'),
           demo('../apps/booking/', '📅', 'حجز مواعيد', 'يختار الخدمة واليوم والوقت، والحجز يوصل لك.'),
           demo('../apps/loyalty/', '⭐', 'بطاقة ولاء رقمية', 'اشترِ 6 والسابع علينا، بدون بطاقات ورق.'),
       ]) + '<p class="muted">النماذج محدودة وببيانات تجريبية. الفكرة: نسوي لك تطبيق مثلها، مفصّل على طلبك واحتياجك.</p>',
       bullets=['أداة داخلية لشغلك تختصر الورق والإكسل', 'تطبيق ويب يشتغل من الجوال بدون تحميل من المتجر',
                'ربط مع الواتساب', 'لوحات متابعة وتقارير'],
       faq=[('أقدر أطلب تطبيق مختلف عن النماذج؟', 'أكيد، النماذج أمثلة بس. قل لضياء وش المشكلة اللي تبي تحلها ونفصّل لك الحل.'),
            ('يشتغل على الآيفون والأندرويد؟', 'تطبيقات الويب تشتغل على أي جوال أو كمبيوتر من المتصفح، وتقدر تضيفها للشاشة الرئيسية مثل التطبيق.'),
            ('كم السعر؟', 'حسب المزايا. ضياء تجمع طلبك وعلي يرسل لك العرض.')]),
  dict(slug='games', icon='🎮', label='لعبة', title='ألعاب للمطاعم والأنشطة',
       h1='ألعاب تسلّي زباينك وتجمعهم على طاولة وحدة',
       short='ألعاب انتظار وألعاب جماعية للمطاعم والكافيهات، بشعار محلك وعرضك، أو لعبتك الخاصة من الصفر.',
       meta='ألعاب HTML للمطاعم والكافيهات: ألعاب جماعية للطاولة وألعاب انتظار بشعار المحل. العب النماذج الحين واطلب لعبة لمحلك عبر واتساب.',
       examples_title='العبها الحين من جوالك',
       examples=lambda: '<div class="demos">' + ''.join([
           demo('../games/order-rush/', '🍔', 'ركّب الطلب', 'الزباين يطلبون من المنيو وأنت تجهّز، واللي يتأخر يعصّب!', 'العب'),
           demo('../games/table-talk/', '💬', 'سوالف الطاولة', 'بطاقات سوالف للطاولة كلها على جوال واحد، بدل ما كل واحد على جواله.', 'العب'),
           demo('../games/forbidden-word/', '🤐', 'الكلمة الممنوعة', 'فريقين: وصّف الكلمة بدون ما تقول الكلمات الممنوعة.', 'العب'),
       ]) + '<p class="muted">نحط شعار مطعمك وألوانه والمنيو، ونقدر نضيف خصم للي يجيب أعلى نتيجة.</p>',
       bullets=['ألعاب انتظار لين يوصل الطلب', 'ألعاب جماعية تجمع العائلة والشلة', 'شعارك والمنيو داخل اللعبة',
                'كود QR على الطاولة يفتحها على طول', 'ألعاب تعليمية للأطفال'],
       faq=[('الزبون يحتاج يحمّل شي؟', 'لا، يمسح QR على الطاولة وتفتح اللعبة في المتصفح على طول.'),
            ('تقدرون تسوون لعبة بفكرتي؟', 'إيه، اكتب فكرتك لضياء وعلي يدرسها ويرسل لك العرض.'),
            ('كم السعر؟', 'حسب اللعبة والتخصيص. ضياء تجمع طلبك وعلي يرسل لك العرض.')]),
  dict(slug='ai', icon='🤖', label='حلول ذكاء اصطناعي', title='حلول الذكاء الاصطناعي',
       h1='نختصر شغلك بأدوات الذكاء الاصطناعي',
       short='رد آلي على عملائك في الواتساب، أتمتة المهام المتكررة، صور وفيديو بالذكاء الاصطناعي، وتحليل بياناتك.',
       meta='حلول ذكاء اصطناعي للأنشطة: رد آلي على العملاء في واتساب، أتمتة المهام، صور وفيديو بالذكاء الاصطناعي، وتحليل البيانات. اطلب عبر واتساب.',
       examples_title='أمثلة من شغلنا',
       examples=lambda: '<div class="demos">' + ''.join([
           demo('../motion/', '🎥', 'إعلانات بالذكاء الاصطناعي', 'إعلانات منتجات سويناها بأدوات الذكاء الاصطناعي، شوفها بصفحة الموشن.', 'شوفها'),
           demo('../apps/dashboard/', '📊', 'لوحة بيانات', 'مثال لأداة تجمع أرقامك وتطلع لك الصورة كاملة.'),
           demo('../blog/', '🧠', 'شروحات أدوات الذكاء الاصطناعي', 'مقالات من حلقاتنا عن أدوات تقدر تستخدمها اليوم.', 'اقرأ'),
       ]) + '</div>',
       bullets=['رد آلي على عملائك في الواتساب يرد بأسلوبك ويحوّل لك اللي يحتاجك', 'أتمتة المهام المتكررة (تقارير، متابعات، تذكيرات)',
                'صور وفيديو إعلانية بالذكاء الاصطناعي', 'تحليل بياناتك ومبيعاتك', 'تدريبك وفريقك على الأدوات'],
       faq=[('وش أقدر أسوي بالذكاء الاصطناعي في شغلي؟', 'قل لضياء وش أكثر شي ياخذ وقتك، وعلي يقترح عليك الحل المناسب.'),
            ('أحتاج خبرة تقنية؟', 'لا، نجهّز لك كل شي ونعلمك عليه.'),
            ('كم السعر؟', 'حسب الحل. ضياء تجمع طلبك وعلي يرسل لك العرض.')]),
  dict(slug='hikayah', icon='📚', label='قصة حكاية مخصصة لطفل', title='قصص أطفال مخصصة بالاسم للأهالي والروضات | حكاية',
       h1='«حكاية»: قصة مصوّرة يكون فيها الطفل هو البطل',
       short='قصة أطفال مصوّرة يكون فيها الطفل البطل باسمه. للأهالي والروضات والمدارس، مع خيار صوتي أو تخصيص شكل الشخصية حسب الطلب.',
       meta='قصص أطفال مخصصة بالاسم من حكاية، للأهالي والروضات والمدارس. شاهد نموذج قصة بالعربي والإنجليزي، مع PDF قابل للطباعة وخيار الاستماع.',
       examples_title='قصص «حكاية» كاملة: افتحها واسمعها',
       examples=lambda: '<p class="h2sub">كل قصة تتصفحها من الجوال، وكل صفحة فيها زر «استمع» يقرا القصة للطفل.</p>'
          '<div class="stories">' + ''.join(story_card(*x) for x in HIKAYAH_STORIES) + '</div>',
       bullets=['قصة باسم الطفل؛ تخصيص شكل الشخصية خيار منفصل حسب الطلب', 'هدية لطفل واحد أو قصص لكل أطفال الروضة والمدرسة', 'قيمة تربوية: النظام، المشاركة، الصدق، الثقة بالنفس، أول يوم بالروضة أو المدرسة',
                'نسخة تتصفحها وتسمعها من الجوال', 'ملف جاهز للطباعة'],
       faq=[('لمين الخدمة؟', 'للأهالي اللي يبون قصة لطفلهم، وللروضات والحضانات والمدارس اللي تبي قصة لكل طفل في الفصل.'),
             ('وش نرسل لو نبي قصص لروضة أو مدرسة؟', 'ابدؤوا بعدد الأطفال، العمر التقريبي، الفكرة اللي تبونها وتاريخ المناسبة. ما نحتاج أسماء أو صور الأطفال عشان نجهز عرض السعر.'),
             ('هل تتوفر قصة بالعربي والإنجليزي؟', 'إيه، شوفوا نموذج نور والبذرة الصغيرة. وفيه خيار نسخة صوتية تشتغل من الجوال.'),
            ('كم السعر؟', 'ضياء تعطيك الأسعار كاملة على الواتساب.')]),
]

OTHER_LABEL = 'طلب خاص'

FAQ_HOME = [
  ('كيف أطلب خدمة؟', 'اضغط زر الخدمة اللي تبيها، ويفتح لك الواتساب برسالة جاهزة لضياء، مساعدة علي. أرسلها، وضياء تسألك عن التفاصيل وتوصل طلبك لعلي.'),
  ('كم سعر إعلان الموشن جرافيك؟', 'بعرض التأسيس: الإعلان العام 15 ثانية بـ99 ريال بدل 250، والإعلان المخصص من صورك بـ199 ريال بدل 450، والباقة الشهرية 6 إعلانات مخصصة بـ999 ريال بدل 2,700.'),
  ('كم سعر المونتاج أو الموقع أو التطبيق أو اللعبة؟', 'يختلف حسب الطلب. ضياء تجمع تفاصيل طلبك على الواتساب، وعلي يرسل لك عرض السعر بنفسه.'),
  ('هل تشتغلون مع أي مدينة؟', 'إيه، الشغل كله أونلاين ونخدم كل مدن السعودية والخليج.'),
]

# ---------- قطع مشتركة ----------
def head(title, desc, path, extra_ld=(), depth=0):
    up = '../' * depth
    url = SITE + path
    lds = '\n'.join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in extra_ld)
    return f'''<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#1d1f24">
<meta property="og:type" content="website">
<meta property="og:locale" content="ar_SA">
<meta property="og:site_name" content="علي وليشو">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}assets/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{up}assets/logo.png">
<link rel="apple-touch-icon" href="{up}assets/logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{up}assets/site.css">
{lds}
</head>
<body>
'''

def topbar(depth, current=''):
    up = '../' * depth
    names = {'motion': 'موشن', 'editing': 'مونتاج', 'websites': 'مواقع', 'apps': 'تطبيقات', 'games': 'ألعاب', 'ai': 'ذكاء اصطناعي', 'hikayah': 'حكاية'}
    cur = ' aria-current="page"'
    links = ''.join(f'<a href="{up}{s["slug"]}/"{cur if s["slug"] == current else ""}>{names[s["slug"]]}</a>' for s in SERVICES)
    return (f'<header class="top"><a class="brand" href="{up}"><img src="{up}assets/logo.png" alt="" width="36" height="36"><b>علي وليشو</b></a>'
            f'<nav class="menu" aria-label="الخدمات">{links}<a href="{up}episodes/"{cur if current == 'episodes' else ''}>الحلقات</a><a href="{up}blog/">المدونة</a><a href="{up}#links">روابط الحلقات</a></nav></header>')

def footer(depth):
    up = '../' * depth
    return (f'<footer class="foot"><nav class="social" aria-label="حساباتنا">'
            '<a href="https://www.youtube.com/@ali.wa.leesho" target="_blank" rel="noopener">يوتيوب</a>'
            '<a href="https://www.tiktok.com/@ali.wa.leesho" target="_blank" rel="noopener">تيك توك</a>'
            '<a href="https://www.instagram.com/ali.wa.leesho" target="_blank" rel="noopener">إنستقرام</a></nav>'
            f'<p><a href="{up}">علي وليشو</a> · <bdi dir="ltr">@ali.wa.leesho</bdi> · الطلب عبر واتساب ضياء <bdi dir="ltr">+966 50 557 3933</bdi></p></footer>'
            f'<a class="fab" href="{e(wa(OTHER_LABEL))}" target="_blank" rel="noopener" aria-label="كلّم ضياء على الواتساب">💬 كلّم ضياء</a>')

def prices_html():
    rows = ''.join(f'<li><span>{e(n)}</span><b>{e(p)} ريال</b> <s>{e(w)}</s></li>' for n, p, w in MOTION_PRICES)
    return f'<p class="offer">{e(OFFER_BANNER)}</p><ul class="prices">{rows}</ul><p class="pn">{e(PRICE_NOTE)}</p>'

def faq_html(items):
    return '\n'.join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in items)

def faq_ld(items):
    return {'@context': 'https://schema.org', '@type': 'FAQPage',
            'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in items]}

BUSINESS = {
  '@context': 'https://schema.org', '@type': 'ProfessionalService', '@id': SITE + '#business',
  'name': 'علي وليشو', 'alternateName': 'Ali Wa Leesho', 'url': SITE,
  'logo': SITE + 'assets/logo.png', 'image': SITE + 'assets/og.jpg',
  'description': 'موشن جرافيك ومونتاج فيديو وإنشاء مواقع وبرامج وألعاب وحلول ذكاء اصطناعي، بالعربي، والطلب عبر واتساب.',
  'telephone': '+' + WA, 'areaServed': [{'@type': 'Country', 'name': 'Saudi Arabia'}, {'@type': 'Place', 'name': 'الخليج'}],
  'availableLanguage': ['ar', 'en'], 'priceRange': '99-2700 SAR',
  'contactPoint': {'@type': 'ContactPoint', 'contactType': 'sales', 'telephone': '+' + WA, 'url': 'https://wa.me/' + WA, 'availableLanguage': ['ar', 'en']},
  'sameAs': ['https://www.youtube.com/@ali.wa.leesho', 'https://www.tiktok.com/@ali.wa.leesho', 'https://www.instagram.com/ali.wa.leesho'],
  'hasOfferCatalog': {'@type': 'OfferCatalog', 'name': 'الخدمات', 'itemListElement': [
      {'@type': 'Offer', 'url': SITE + s['slug'] + '/', 'itemOffered': {'@type': 'Service', 'name': s['title'], 'description': s['short']},
       **({'price': '99', 'priceCurrency': 'SAR'} if s.get('prices') else {})} for s in SERVICES]},
}

# ---------- هوية الاستوديو المشتركة ----------
def studio_header(depth=0, area='home', inquiry=None):
    up = '../' * depth
    links = ([(up + '#try', 'الأعمال', False), (up + '#services', 'الخدمات', False),
              (up + 'games/', 'ألعاب', False), (up + 'hikayah/', 'حكاية', False), (up + '#about', 'عنّا', False), (up + '#search', 'بحث', False)]
              if area == 'home' else
             [(up + '#try', 'الأعمال', False), (up + '#services', 'الخدمات', False), (up + 'games/', 'ألعاب', True),
              (up + 'blog/', 'المدونة', False), (up + 'episodes/', 'الحلقات', False)]
              if area == 'games' else
             [(up + '#try', 'الأعمال', False), (up + '#services', 'الخدمات', area == 'service'),
              (up + 'blog/', 'المدونة', area == 'blog'), (up + 'episodes/', 'الحلقات', area == 'episodes')])
    nav = '<nav aria-label="استكشف الاستوديو">' + ''.join(
        f'<a href="{e(url)}"{" aria-current=page" if current else ""}>{e(name)}</a>'
        for url, name, current in links) + '</nav>'
    tpl = (ROOT / 'tools' / 'studio-header.html').read_text(encoding='utf-8')
    return tpl.replace('{{up}}', up or './').replace('{{nav}}', nav).replace('{{general}}', e(inquiry or wa(OTHER_LABEL)))

def studio_footer(depth=0):
    tpl = (ROOT / 'tools' / 'studio-footer.html').read_text(encoding='utf-8')
    return tpl.replace('{{up}}', '../' * depth or './').replace('{{general}}', e(wa(OTHER_LABEL)))

def studio_chrome(h, depth=0, mode=''):
    up = '../' * depth
    h = h.replace('content="#1d1f24"', 'content="#F7F5F0"')
    h = h.replace('property="og:site_name" content="علي وليشو"', 'property="og:site_name" content="استوديو ليشو"')
    h = h.replace('assets/og.jpg', 'assets/leesho-studio-og.jpg')
    h = h.replace('<link rel="icon" href="' + up + 'assets/logo.png">', '<link rel="icon" type="image/png" href="' + up + 'assets/leesho-studio-logo-02.png">')
    h = h.replace('<link rel="apple-touch-icon" href="' + up + 'assets/logo.png">', '')
    h = h.replace('<meta property="og:image:width"', '<meta property="og:image:alt" content="استوديو ليشو: موشن ومواقع وتطبيقات">\n<meta property="og:image:width"')
    more = f'<link rel="stylesheet" href="{up}assets/studio-sections.css">\n' if mode else ''
    return h.replace('</head>\n<body>', f'<link rel="stylesheet" href="{up}assets/studio.css?v=20270102-en">\n{more}</head>\n<body class="studio{mode}">', 1)

def studio_blog_pages():
    # Blog/post bodies are authored HTML. Retheme only the shared chrome, once per old page.
    for path in sorted((ROOT / 'blog').rglob('index.html')):
        d = len(path.relative_to(ROOT).parts) - 1
        page = path.read_text(encoding='utf-8')
        if '<body class="studio studio-inner studio-blog">' in page:
            # Refresh the shared nav/footer so authored posts follow future brand updates.
            page = re.sub(r'<header class="studio-header">.*?</header>', lambda _: studio_header(d, 'blog').rstrip(), page, count=1, flags=re.S)
            page = re.sub(r'<footer class="studio-footer">.*?</footer>', lambda _: studio_footer(d).rstrip(), page, count=1, flags=re.S)
        elif '<body>' in page and '<header class="site-head">' in page:
            page = studio_chrome(page, d, ' studio-inner studio-blog')
            page = re.sub(r'<header class="site-head">.*?</header>', lambda _: studio_header(d, 'blog').rstrip(), page, count=1, flags=re.S)
            page = re.sub(r'<footer class="site-foot">.*?</footer>', lambda _: studio_footer(d).rstrip(), page, count=1, flags=re.S)
        else:
            continue
        path.write_text(page, encoding='utf-8', newline='\n')

# ---------- ألعاب الاستوديو (فوق في صفحة games/) ----------
# لعبة جديدة: زد سطر هنا، وحط لقطة 960×540 في media/، ثم شغّل البناء. الترتيب هنا هو ترتيب العرض.
ARCADE = [
  dict(u='games/sniper-girl/', t='Sniper Girl', img='media/game-sniper-girl.jpg', alt='قناصة بشعر فضي وهودي أبيض ماسكة سلاح قنص فوق سطح وقت الغروب',
       d='قنص فوق أسطح المدينة: 10 فصول، ومتجر أسلحة تخصصه على كيفك، وتحديات كل يوم، ومواجهة قناصين أونلاين. ولعبك يزيد قطعك.',
       tags=['10 فصول', 'مواجهة أونلاين', 'جوال وكمبيوتر'], k='لعبة سنايبر قيرل قناصة قنص قناص Sniper Girl سلاح أسلحة أنمي مهمات أونلاين'),
  dict(u='games/faris/', t='فارس الظلال', img='media/game-faris.jpg', alt='فارس ظله أسود يهجم بسيفه على ذيب ضخم في غابة ضبابية',
       d='عالم كله ظلال تحت القمر: سيف وألغاز وزعماء في مئة مرحلة. والدوري الأسبوعي وتحدي الأصحاب يخلونك ترجع كل يوم.',
       tags=['مئة مرحلة', 'دوري وتحديات', 'جوال وكمبيوتر'], k='لعبة فارس الظلال ظل ظلال سيف نينجا ألغاز زعماء مراحل قمر ليل منصات مغامرة'),
  dict(u='games/la-titma/', t='لا تطمع', img='media/game-la-titma.jpg', alt='صينية حمراء فيها أعمدة خانات من 2 إلى 12 وكور زجاج ملونة',
       d='ارمِ النرد وامشِ في الأعمدة، وكل رمية تسأل نفسك: أكمّل ولا أوقف؟ غرف عامة وخاصة، وتقدر تتفرج أو تلعب ضد بوتات.',
       tags=['أونلاين لين 4 لاعبين', 'ضد بوتات', 'جوال وكمبيوتر'], k='لعبة لا تطمع لاتطمع نرد زهر حظ جرأة لوحية طاولة أونلاين غرف بوتات'),
  dict(u='games/hajwala/', t='هجولة وطعوس', img='media/game-hajwala.jpg', alt='وانيت أحمر يفحّط في ساحة ووراه دخان الكفرات',
       d='فحّط في الساحة، اطلع طعس الجبّار، واهرب من الدوريات. وتنلعب أونلاين مع أربعة من أخوياك في نفس الديرة.',
       tags=['ثلاثية الأبعاد', 'أونلاين لين 5 لاعبين', 'جوال وكمبيوتر'], k='لعبة هجولة تفحيط تطعيس طعوس سيارات أونلاين سباق درفت'),
  dict(u='games/la-twagef/', t='لا توقّف', img='media/game-la-twagef.jpg', alt='لاعب يقفز بالسكيت فوق طريق ساحلي والسيارات قدامه',
       d='طريق ساحلي ما ينتهي: سيكل وسكيت وجزم سكيتي وطائرة ورقية. عندك 3 محاولات بس، فوصّل أبعد من غيرك.',
       tags=['أسلوب أنمي', 'متصدرين', 'جوال وكمبيوتر'], k='لعبة لا توقف لاتوقف سكيت سيكل جزم سكيتي طائرة ورقية أنمي بقاء سكور'),
  dict(u='games/elevator/', t='المصعد', img='media/game-elevator.jpg', alt='شخصيتين داخل المصعد ماسكين شنطة الفلوس',
       d='جيبوا الشنطة مع بعض، وبعدها كل واحد يقرر بالسر: يقسّم أو يسرق.',
       tags=['لحالك مع بوتات أو فريق لين 4', 'على شاشة وحدة'], k='لعبة المصعد تعاون خيانة شنطة فريق جماعية بوت'),
]
ARCADE_CSS = '''<style>
.arcade{display:grid;gap:18px}
.game{display:grid;grid-template-columns:1.35fr 1fr;overflow:hidden;background:var(--card);border:1px solid var(--line);border-radius:12px;color:inherit;text-decoration:none;transition:border-color .2s}
.game:hover{border-color:var(--teal)}.game:focus-visible{outline:3px solid var(--teal);outline-offset:3px}
.game img{display:block;width:100%;height:100%;aspect-ratio:16/9;object-fit:cover}
.game>span{display:flex;flex-direction:column;justify-content:center;align-items:start;gap:12px;padding:26px}
.game b{font-size:clamp(24px,2.8vw,36px);line-height:1.25;font-weight:900}
.game small{font-size:14px;color:var(--muted)}
.game .btn{margin:4px 0 0}
#restaurants{scroll-margin-top:16px}#restaurants h3{margin:26px 0 12px;font-size:20px}
@media(max-width:760px){.game{grid-template-columns:1fr}.game>span{padding:18px}.game .btn{width:100%;text-align:center}}
</style>
'''

def game_card(g):
    return (f'<a class="game" href="../{g["u"]}"><img src="../{g["img"]}" width="960" height="540" alt="{e(g["alt"])}">'
            f'<span><b>{e(g["t"])}</b><span>{e(g["d"])}</span><small>{e(" · ".join(g["tags"]))}</small><span class="btn wa">العب الحين</span></span></a>')

# ---------- صفحة خدمة ----------
def service_page(s):
    url = SITE + s['slug'] + '/'
    ld = [{'@context': 'https://schema.org', '@type': 'Service', 'name': s['title'], 'description': s['meta'], 'url': url,
           'serviceType': s['title'], 'areaServed': {'@type': 'Country', 'name': 'Saudi Arabia'},
           'provider': {'@id': SITE + '#business', '@type': 'ProfessionalService', 'name': 'استوديو ليشو', 'url': SITE},
           **({'offers': [{'@type': 'Offer', 'name': n, 'price': p.split(' ')[0].replace(',', ''), 'priceCurrency': 'SAR'} for n, p, _ in MOTION_PRICES]} if s.get('prices') else {})},
          {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
              {'@type': 'ListItem', 'position': 1, 'name': 'استوديو ليشو', 'item': SITE},
              {'@type': 'ListItem', 'position': 2, 'name': s['title'], 'item': url}]},
          faq_ld(s['faq'])]
    order = e(wa(s['label']))
    arcade = ARCADE if s['slug'] == 'games' else []
    others = ''.join(f'<a href="../{o["slug"]}/{"#restaurants" if o["slug"] == "games" else ""}">{o["icon"]} {e(o["title"])}</a>' for o in SERVICES if o is not s)
    crumb, top = s['title'], f'''<section class="hero">
    <span class="studio-kicker">خدمات الاستوديو</span>
    <h1>{e(s['h1'])}</h1>
    <p class="sub">{e(s['short'])}</p>
    <a class="btn wa" href="{order}" target="_blank" rel="noopener">اطلب {e(s['label'])} عبر واتساب</a>
  </section>'''
    examples = f'''<section><h2>{e(s['examples_title'])}</h2>{s['examples']()}</section>'''
    if arcade:  # ألعابنا أول، وألعاب المطاعم تحتها
        crumb = 'ألعاب'
        top = f'''<section class="hero">
    <span class="studio-kicker">ألعاب الاستوديو</span>
    <h1>العب الحين من المتصفح</h1>
    <p class="sub">بدون تحميل، على الجوال والكمبيوتر.</p>
  </section>
  <section class="arcade" aria-label="ألعابنا">{''.join(map(game_card, arcade))}</section>'''
        examples = f'''<section id="restaurants"><span class="studio-kicker">{e(s['title'])}</span><h2>{e(s['h1'])}</h2>
    <p class="muted">{e(s['short'])}</p>
    <h3>جرّب النماذج</h3>{s['examples']()}</section>'''
    body = f'''<a class="skip" href="#main">انتقل إلى المحتوى</a>
{studio_header(1, 'games' if arcade else 'service', wa(s['label']))}
<main id="main" class="wrap">
  <nav class="crumbs" aria-label="مسار الصفحة"><a href="../">الرئيسية</a> ‹ <span>{e(crumb)}</span></nav>
  {top}
  {'<section class="card hl"><h2>الأسعار <span>(عرض التأسيس)</span></h2>' + prices_html() + '</section>' if s.get('prices') else ''}
  {examples}
  <section class="card"><h2>وش نسوي لك؟</h2><ul class="ticks">{''.join(f'<li>{e(b)}</li>' for b in s['bullets'])}</ul></section>
  <section><h2>كيف تطلب؟</h2><ol class="steps"><li>اضغط «اطلب عبر واتساب»، ويفتح لك برسالة جاهزة. أرسلها.</li><li>ضياء، مساعدة علي، تسألك عن طلبك سؤال سؤال.</li><li>علي يرسل لك العرض ويبدأ الشغل بعد موافقتك.</li></ol>
    <p class="center"><a class="btn wa" href="{order}" target="_blank" rel="noopener">اطلب {e(s['label'])} الحين</a></p></section>
  <section class="faq"><h2>أسئلة <span>تتكرر</span></h2>{faq_html(s['faq'])}</section>
  <section><h2>خدمات ثانية</h2><div class="chips">{others}</div></section>
</main>
{studio_footer(1)}
</body>
</html>
'''
    out = ROOT / s['slug'] / 'index.html'
    out.parent.mkdir(exist_ok=True)
    title, desc = ('ألعاب عربية تنلعب من المتصفح — استوديو ليشو', f'العب {" و".join(g["t"] for g in arcade)} من المتصفح بدون تحميل، على الجوال والكمبيوتر. وتحتها ألعاب للمطاعم والكافيهات بشعار محلك.') if arcade else (f'{s["title"]} — استوديو ليشو', s['meta'])
    page = studio_chrome(head(title, desc, s['slug'] + '/', ld, depth=1), 1, ' studio-inner')
    if arcade:
        page = page.replace('</head>', ARCADE_CSS + '</head>', 1).replace('<meta charset="utf-8">\n', '<meta charset="utf-8">\n<script data-ar-only>' + HUB_LANG + '</script>\n', 1)
    out.write_text(page + body, encoding='utf-8', newline='\n')

# زر الرجوع داخل الألعاب يودي هنا: اللي لغته إنجليزي ينتقل لصفحة en/games/
HUB_LANG = "try{var q=new URLSearchParams(location.search).get('lang');if(q==='ar')localStorage.setItem('leesho-lang','ar');else if(q==='en'||localStorage.getItem('leesho-lang')==='en'){localStorage.setItem('leesho-lang','en');location.replace('../en/games/'+location.hash)}}catch(e){}"

# ---------- صفحة الحلقات (من tools/videos.json — حدّثه بـ python tools/fetch_videos.py) ----------
def episodes_page():
    vp = ROOT / 'tools' / 'videos.json'
    data = json.loads(vp.read_text(encoding='utf-8')) if vp.exists() else {}
    def clean(t):
        for tail in (' | علي وليشو', ' | عالم لِيشُو', ' | عالم ليشو'):
            t = t.replace(tail, '')
        return t.strip()
    def grid(vs):
        return '<div class="yts">' + ''.join(yt(v['id'], clean(v['title'])) for v in vs) + '</div>'
    def sub_btn(ch):
        return f'<p class="center"><a class="btn ghost" href="{e(ch["url"])}" target="_blank" rel="noopener">اشترك في قناة {e(ch["name"])}</a></p>'
    secs, items = [], []
    for key, ch in data.items():
        vs = [v for v in ch['videos'] if v.get('sec', 0) >= 60]
        if key == 'ali':
            job = [v for v in vs if 'ليشو يدوّر وظيفة' in v['title']]
            rest = [v for v in vs if v not in job]
            secs.append(f'<section id="ali"><h2>حلقات <span>علي وليشو</span></h2><p class="h2sub">قصص حقيقية، سرقات، أفلام، علوم، وشروحات أدوات.</p>{grid(rest)}{sub_btn(ch)}</section>')
            if job:
                secs.append(f'<section id="job"><h2>سلسلة <span>ليشو يدوّر وظيفة</span></h2><p class="h2sub">من اختيار التخصص لين أول راتب وكشف الوظايف الوهمية.</p>{grid(list(reversed(job)))}</section>')
        else:
            secs.append(f'<section id="world"><h2>حلقات <span>{e(ch["name"])}</span></h2><p class="h2sub">مغامرات ليشو: كل حلقة «يوم» غريب صار له.</p>{grid(vs)}{sub_btn(ch)}</section>')
        items += [{'@type': 'ListItem', 'position': len(items) + i + 1, 'url': f'https://www.youtube.com/watch?v={v["id"]}', 'name': clean(v['title'])} for i, v in enumerate(vs)]
    ld = [{'@context': 'https://schema.org', '@type': 'ItemList', 'name': 'حلقات علي وليشو وعالم ليشو', 'itemListElement': items},
          {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
              {'@type': 'ListItem', 'position': 1, 'name': 'علي وليشو', 'item': SITE},
              {'@type': 'ListItem', 'position': 2, 'name': 'الحلقات', 'item': SITE + 'episodes/'}]}]
    order = e(wa('مونتاج فيديو', ' — صفحة الحلقات'))
    body = f'''<a class="skip" href="#main">انتقل إلى المحتوى</a>
{studio_header(1, 'episodes')}
<main id="main" class="wrap">
  <nav class="crumbs" aria-label="مسار الصفحة"><a href="../">الرئيسية</a> ‹ <span>الحلقات</span></nav>
  <section class="hero"><span class="studio-kicker">فهرس القنوات</span><h1>حلقات <span>علي وليشو</span> و<span>عالم ليشو</span></h1>
    <p class="sub">كل حلقات القناتين في مكان واحد. اضغط الحلقة وتفتح لك في يوتيوب.</p>
    <div class="chips"><a href="#ali">علي وليشو</a><a href="#job">ليشو يدوّر وظيفة</a><a href="#world">عالم ليشو</a><a href="../#links">روابط وبرومتات الحلقات</a><a href="../ali/v3/">عن علي الميل</a></div></section>
  {''.join(secs)}
  <section class="card"><h2>تبي <span>فيديو مثلها</span>؟</h2><p class="center">المونتاج والموشن في الحلقات كله من شغلنا، ونقدر نسوي لك مثله لقناتك أو نشاطك.</p>
    <p class="center"><a class="btn wa" href="{order}" target="_blank" rel="noopener">اطلب مونتاج عبر واتساب</a></p></section>
</main>
{studio_footer(1)}
</body>
</html>
'''
    out = ROOT / 'episodes' / 'index.html'
    out.parent.mkdir(exist_ok=True)
    out.write_text(studio_chrome(head('حلقات علي وليشو وعالم ليشو — علي وليشو',
                        'كل حلقات قناة علي وليشو وقناة عالم ليشو على يوتيوب: قصص حقيقية، سرقات، أفلام، سلسلة ليشو يدوّر وظيفة، ومغامرات عالم ليشو.',
                        'episodes/', ld, depth=1), 1, ' studio-inner studio-episodes') + body, encoding='utf-8', newline='\n')

# ---------- فهرس البحث (خدمات + نماذج + مقالات) ----------
DEMOS = [
  ('demos/perfume/', 'متجر عطورات ليشو', 'نموذج متجر إلكتروني عطور موقع', 'websites'),
  ('demos/landing/', 'صفحة هبوط بن ليشو', 'نموذج صفحة هبوط منتج قهوة موقع', 'websites'),
  ('apps/dashboard/', 'لوحة المبيعات والمصروفات', 'تطبيق إيرادات مصروفات تقويم أصناف محاسبة', 'apps'),
  ('apps/menu/', 'منيو QR بطلب واتساب', 'تطبيق منيو رقمي مطعم كافيه طلب', 'apps'),
  ('apps/booking/', 'حجز مواعيد', 'تطبيق حجز موعد عيادة صالون', 'apps'),
  ('apps/loyalty/', 'بطاقة ولاء رقمية', 'تطبيق ولاء أختام كافيه', 'apps'),
  ('games/order-rush/', 'لعبة ركّب الطلب', 'لعبة انتظار مطعم برجر شاورما', 'games'),
  ('games/table-talk/', 'لعبة سوالف الطاولة', 'لعبة جماعية أسئلة سوالف طاولة', 'games'),
  ('games/forbidden-word/', 'لعبة الكلمة الممنوعة', 'لعبة جماعية فريقين كلمات', 'games'),
]

def search_index():
    idx = [{'t': s['title'], 'd': s['short'], 'k': s['label'] + ' ' + ' '.join(s['bullets']), 'u': s['slug'] + '/', 'g': 'خدمة', 'i': s['icon']} for s in SERVICES]
    idx += [{'t': t, 'd': 'نموذج تقدر تجربه', 'k': k, 'u': u, 'g': 'نموذج', 'i': next(s['icon'] for s in SERVICES if s['slug'] == g)} for u, t, k, g in DEMOS if (ROOT / u).exists()]
    idx += [{'t': 'لعبة ' + g['t'], 'd': g['d'], 'k': g['k'], 'u': g['u'], 'g': 'لعبة', 'i': '🎮'} for g in ARCADE]
    idx.append({'t': 'حلقات علي وليشو وعالم ليشو', 'd': 'كل حلقات القناتين', 'k': 'حلقات يوتيوب قناة عالم ليشو ليشو يدور وظيفة سرقة ماتريكس', 'u': 'episodes/', 'g': 'صفحة', 'i': '📺'})
    idx += [{'t': p['title'], 'd': p.get('description', ''), 'k': ' '.join(p.get('tags', [])), 'u': f'blog/{p["slug"]}/', 'g': 'مقال', 'i': '📰'} for p in POSTS]
    (ROOT / 'assets' / 'search-index.js').write_text('// مولّد من tools/build_site.py — لا تعدّله يدويًا\nwindow.SEARCH_INDEX = ' + json.dumps(idx, ensure_ascii=False, indent=0) + ';\n', encoding='utf-8', newline='\n')

# ---------- الرئيسية ----------
EPISODES_SCRIPT = r'''<script>
const list=document.getElementById('list');
const eps=window.EPISODES||[];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
if(!eps.length){list.innerHTML='<p class="empty">أول الروابط توصل مع الحلقة الجاية… خلك قريب 👀</p>';}
eps.forEach(ep=>{
  const s=document.createElement('section');s.className='ep';s.id=ep.id;
  let h=`<h3>${esc(ep.title)}</h3><div class="meta">${ep.date?`<span>${esc(ep.date)}</span>`:''}${ep.watch?`<a href="${esc(ep.watch)}" target="_blank" rel="noopener">شاهد الحلقة</a>`:''}<button data-link="${esc(ep.id)}">انسخ رابط القسم</button></div>`;
  (ep.items||[]).forEach((it,i)=>{
    h+=`<div class="item"><div class="t">${esc(it.title)}</div>`;
    if(it.type==='prompt'){h+=`<pre id="p-${esc(ep.id)}-${i}"${/^[^A-Za-z]*[\u0600-\u06FF]/.test(it.text)?' style="direction:rtl;text-align:right;font-family:inherit"':''}>${esc(it.text)}</pre><button data-copy="p-${esc(ep.id)}-${i}">انسخ البرومت</button>`;}
    else{h+=`<a class="go" href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.url)}</a>`;}
    if(it.note)h+=`<div class="note">${esc(it.note)}</div>`;
    h+='</div>';
  });
  s.innerHTML=h;list.appendChild(s);
});
// البحث: يطابق العنوان والكلمات والروابط والبرومتات، ويتسامح مع الهمزات والتاء المربوطة والتشكيل وگ/ق
const norm=t=>String(t||'').toLowerCase().replace(/[ً-ْٰـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/گ/g,'ق').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const hay=eps.map(ep=>norm([ep.title,ep.id,(ep.keywords||[]).join(' '),...(ep.items||[]).map(it=>[it.title,it.note,it.text,it.url].join(' '))].join(' ')));
const titleHay=eps.map(ep=>norm(ep.title+' '+(ep.keywords||[]).join(' ')));
const SI=(window.SEARCH_INDEX||[]).map(x=>({...x,h:norm([x.t,x.d,x.k,x.g].join(' ')),th:norm(x.t)}));
const qIn=document.getElementById('q'),cnt=document.getElementById('count'),res=document.getElementById('results');
function runSearch(){
  const words=norm(qIn.value).split(' ').filter(Boolean);
  let shown=[];
  eps.forEach((ep,i)=>{
    const sec=document.getElementById(ep.id);
    const ok=!words.length||words.every(w=>hay[i].includes(w));
    sec.classList.toggle('hide',!ok);
    if(ok){shown.push({sec,score:words.filter(w=>titleHay[i].includes(w)).length});}
  });
  shown.sort((a,b)=>b.score-a.score).forEach(o=>list.appendChild(o.sec));
  if(!words.length){eps.forEach(ep=>list.appendChild(document.getElementById(ep.id)));cnt.textContent='';res.innerHTML='';res.hidden=true;return shown;}
  const hits=SI.filter(x=>words.every(w=>x.h.includes(w))).sort((a,b)=>words.filter(w=>b.th.includes(w)).length-words.filter(w=>a.th.includes(w)).length).slice(0,8);
  let r=hits.map(x=>`<a class="hit" href="${esc(x.u)}"><span class="hi">${x.i}</span><span><b>${esc(x.t)}</b><small>${esc(x.g)} · ${esc(x.d)}</small></span></a>`).join('');
  if(shown.length)r+=`<a class="hit" href="#links"><span class="hi">🔗</span><span><b>${shown.length===1?'حلقة وحدة فيها اللي تدوره':shown.length+' حلقات فيها اللي تدوره'}</b><small>روابط وبرومتات الحلقات — تحت 👇</small></span></a>`;
  res.innerHTML=r||'<p class="empty">ما لقينا شي… جرّب كلمة ثانية، أو كلّم ضياء على الواتساب.</p>';res.hidden=false;
  cnt.textContent=shown.length?(shown.length===1?'لقينا المقطع 👇':`لقينا ${shown.length} مقاطع 👇`):'ما لقينا حلقة فيها هالكلمة';
  return shown;
}
qIn.addEventListener('input',runSearch);
qIn.addEventListener('keydown',e=>{if(e.key==='Enter'){const a=res.querySelector('a.hit');if(a&&a.getAttribute('href')!=='#links'){location.href=a.href;return;}const r=runSearch();if(r[0])r[0].sec.scrollIntoView({behavior:'smooth'});qIn.blur();}});
// روابط يوتيوب القديمة: ?q= و#<id> تنزل على قسم الروابط
const q0=new URLSearchParams(location.search).get('q');if(q0){qIn.value=q0;const r=runSearch();(r[0]?r[0].sec:document.getElementById('links')).scrollIntoView();}
else{const h=decodeURIComponent(location.hash.slice(1));const t=h&&eps.some(ep=>ep.id===h)&&document.getElementById(h);if(t)t.scrollIntoView();}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-copy],button[data-link]');if(!b)return;
  const txt=b.dataset.copy?document.getElementById(b.dataset.copy).textContent:location.origin+location.pathname+'#'+b.dataset.link;
  navigator.clipboard.writeText(txt).then(()=>{const o=b.textContent;b.textContent='تم النسخ ✓';setTimeout(()=>b.textContent=o,1400);});
});
</script>'''

def home():
    title = 'استوديو ليشو | موشن جرافيك وتصميم مواقع وتطبيقات'
    desc = 'استوديو ليشو لخدمات الموشن جرافيك والمونتاج وتصميم المواقع والمتاجر وتطوير تطبيقات الويب في السعودية. شاهد نماذج الأعمال وناقش مشروعك على واتساب.'
    studio = {**BUSINESS, 'name': 'استوديو ليشو', 'alternateName': ['LEESHO STUDIO', 'علي وليشو'], 'image': SITE + 'assets/leesho-studio-og.jpg', 'description': desc}
    studio["logo"] = SITE + "assets/leesho-studio-logo-02.png"
    ld = [studio, faq_ld(FAQ_HOME), {'@context': 'https://schema.org', '@type': 'WebSite',
          'name': 'استوديو ليشو', 'alternateName': ['LEESHO STUDIO', 'علي وليشو'], 'url': SITE, 'inLanguage': 'ar',
          'potentialAction': {'@type': 'SearchAction', 'target': SITE + '?q={search_term_string}', 'query-input': 'required name=search_term_string'}}]
    h = studio_chrome(head(title, desc, '', ld, depth=0))
    body = (ROOT / 'tools' / 'studio-home.html').read_text(encoding='utf-8')
    for key, value in {'header': studio_header(), 'footer': studio_footer(), 'general': e(wa(OTHER_LABEL)), 'motion': e(wa('موشن جرافيك')), 'prices': prices_html(), 'faq': faq_html(FAQ_HOME)}.items():
        body = body.replace('{{' + key + '}}', value)
    tail = '<script src="assets/search-index.js"></script>\n<script src="episodes.js"></script>\n' + EPISODES_SCRIPT + '\n</body>\n</html>\n'
    (ROOT / 'index.html').write_text(h + body + tail, encoding='utf-8', newline='\n')

def sitemap(en=()):
    urls = [''] + [s['slug'] + '/' for s in SERVICES] + [g['u'] for g in ARCADE] + [u for u, *_ in DEMOS if (ROOT / u).exists() and not u.startswith('demos/')]  # علامات خيالية: noindex وما تدخل sitemap
    urls.append('episodes/')
    if (ROOT / 'blog' / 'index.html').exists(): urls.append('blog/')
    urls += [f'blog/{p["slug"]}/' for p in POSTS if (ROOT / 'blog' / p['slug']).exists()]
    urls += ['en/' + u for u in en if u not in ('ali/v2/', 'ali/v3/')]
    # Only add lastmod when accurate per-page modification dates are available.
    body = ''.join(f'  <url><loc>{SITE}{u}</loc></url>\n' for u in urls)
    (ROOT / 'sitemap.xml').write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{body}</urlset>\n', encoding='utf-8', newline='\n')
    return urls

if __name__ == '__main__':
    # Hikayah owns its own independently branded, checked-in landing page.
    for s in SERVICES:
        if s['slug'] != 'hikayah': service_page(s)
    episodes_page(); studio_blog_pages(); search_index(); home()
    import build_en
    en, missing = build_en.build()
    for p, m in missing.items(): print('  ناقص ترجمته', p or '/', m[:3])
    urls = sitemap(en)
    print('built', len(SERVICES), 'service pages;', len(POSTS), 'posts;', len(urls), 'sitemap urls')
