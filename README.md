# علي وليشو — الموقع (خدمات + نماذج + مدونة + روابط الحلقات)

https://allawi951.github.io/leesho/ — GitHub Pages من فرع main (أي push = نشر مباشر).

## البنية
- `index.html` (الرئيسية) و`<خدمة>/index.html` (motion, editing, websites, apps, games, ai) و`sitemap.xml` و`assets/search-index.js`
  **مولّدة** من `tools/build_site.py`: عدّل هناك ثم شغّل `python tools/build_site.py`.
- تصميم الاستوديو المشترك: `tools/studio-header.html` و`tools/studio-footer.html` و`assets/studio.css` و`assets/studio-sections.css`. صفحة حكاية مستقلة؛ عملية البناء لا تعدّل `hikayah/index.html`. أغلفة المحتوى والنماذج التفاعلية تحتفظ بهويتها.
- `episodes.js`: روابط الحلقات (مهام النشر تضيف هنا، الأحدث أولًا). الرابط المباشر `#<id>`، والبحث `?q=`.
- `blog/`: المدونة (مقال لكل حلقة). مقال جديد: انسخ مجلد مقال، عدّل `blog/posts.json`، ثم شغّل البناء (يدخل البحث وsitemap).
- `games/`, `apps/` (نماذج)، `demos/perfume` و`demos/landing` (علامات خيالية، noindex وخارج sitemap).
- `media/`: فيديوهات الإعلانات المضغوطة. `assets/demo-bar.js`: شريط «أبي واحد مثله» أسفل كل نموذج.

## النسخة الإنجليزية
- `en/` **مولّدة** من الصفحات العربية: `tools/build_site.py` يشغّل `tools/build_en.py` في النهاية. لا تعدّل داخل `en/`.
- القواميس في `tools/en/` (`site.json` و`prompts.json` و`extra.json` و`js/inline.json`). أي نص عربي جديد يحتاج سطر ترجمة، والبناء يطبع الناقص. والنماذج والألعاب ترجمتها في `en.js` داخل مجلدها.
- تعديلات الاتجاه من اليسار في `assets/en.css`. رسائل الواتساب تبقى بالعربي وتحتها سطر إنجليزي، عشان ضياء تتعرف على الخدمة.

## الواتساب وضياء
كل زر يفتح واتساب الخط التجاري برسالة «أبي أطلب خدمة: <الخدمة> (من موقع علي وليشو)».
ضياء تتعرف عليها في `D:\Projects\Dhiaa\app\src\site-requests.js` — أسماء الخدمات (`label` و`data-service`) لازم تطابق `SITE_SERVICES` هناك.

## SEO
عناوين ووصف وschema.org لكل صفحة، `sitemap.xml`، `llms.txt`. robots.txt هنا ما يشتغل إلا مع دومين خاص.
بعد النشر: سجّل الموقع وارفع sitemap في Google Search Console وBing Webmaster Tools.

## الحلقات وصور بُن ليشو
- صفحة `episodes/` تنبني من `tools/videos.json`. لتحديثها بعد حلقة جديدة: `python tools/fetch_videos.py` ثم `python tools/build_site.py`.
- صور بُن ليشو: حط `bag.webp` و`cup.webp` و`bean.webp` (بدون خلفية) في `demos/landing/img/`، والبرومتات في `demos/landing/img/PROMPTS.md`. إذا ما وُجدت تبقى الرسمة.
