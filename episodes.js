// كل حلقة تذكر أداة أو برومت أو رابط تضيف قسمها هنا قبل النشر (الأحدث أولًا).
// id = يُستخدم في الرابط المباشر: https://allawi951.github.io/leesho/#<id>
// keywords: كلمات إضافية للبحث (اختياري) — اسم المقطع بأكثر من صيغة
// items: { type: "link" | "prompt", title, url?, text?, note? }
window.EPISODES = [
  {
    id: "claude-3d",
    title: "وصّف القطعة… وكلود يصممها لك! 🔧",
    date: "2026-12-27",
    watch: "https://www.youtube.com/@ali.wa.leesho",
    keywords: ["كلود", "claude", "3d", "3d builds", "ثري دي", "تصميم", "طباعة ثلاثية الأبعاد", "طابعة", "stl", "غطا الريموت", "ريموت", "قطعة", "برومت", "برومبت"],
    items: [
      { type: "link", title: "١) افتح محادثة في كلود", url: "https://claude.ai", note: "الصق فيها البرومت اللي تحت. الميزة تجريبية، وللمشتركين في الباقات المدفوعة" },
      { type: "prompt", title: "٢) برومت غطا الريموت", text: "استخدم 3D Builds.\nأبي غطا بطارية بديل لريموت، أطبعه بطابعة ثلاثية الأبعاد (بلاستيك PETG).\nأرفقت لك صورتين: مكان الغطا من فوق، ومن الجنب. إذا ما وصلتك الصور، أو كان فيه قياس فاضي أو مكتوب جنبه «ما أعرف»، لا تخمّن ولا تبدأ: اسألني أول وعلّمني كيف أقيسه.\n\nالقياسات بالملم (الريموت مقلوب وظهره لي، وجهة القفل فوق):\n- طول الفتحة: ____\n- عرض الفتحة: ____\n- تدوير زوايا الفتحة: ____ (نصف قطر أي شي مدوّر يطابق الزاوية)\n- سماكة البلاستيك عند طرف الفتحة: ____\n- العمق عند القفل، من سطح ظهر الريموت لقاع مكان البطارية: ____\n- المسافة من طرف الفتحة عند القفل للبطارية وهي مركّبة: ____\n- الحافة اللي يمسك تحتها القفل: طالعة ____\n- ظهر الريموت: مسطّح / مقوّس\n- مكان القفل: في النص، أو ____ ملم يمين / يسار\n- الفتحات الصغيرة في الجهة الثانية: عددها ____، من نص الريموت لنص كل فتحة ____، عرضها ____، ارتفاعها ____، تنزل عن سطح الظهر ____، وتدخل لجوّا ____\n\nسوّه كذا:\n1. لوح أصغر من الفتحة بربع ملم من كل جهة، وزواياه مدوّرة مثلها.\n2. لسان صغير مسطّح لكل فتحة صغيرة.\n3. عند القفل: لسان مرن على شكل حرف U، فيه سنّ صغير يمسك تحت الحافة، وأضغطه بإصبعي عشان يفتح.\n4. على الوجه: خطوط محفورة للإبهام، وسهم يوضّح وين أدفع.\n\nاشتغل على مرحلتين:\n- أول شي عطني قطعة تجربة: لوح بنفس مقاس الغطا وسماكته، ومعه الألسنة الصغيرة، بدون قفل. أطبعه وأتأكد إنه يركب.\n- إذا قلت لك إنها ركبت، عطني الغطا الكامل.\n\nقبل كل ملف: تأكد إن ما فيه جزء أرفع من 1 ملم، وإن السنّ يفك من الحافة قبل ما يوصل اللسان للبطارية، وقل لي أي جهة أحطها على سرير الطابعة.", note: "قِس بالمسطرة وعبّ الفراغات، وأرفق صورتين لمكان الغطا: من فوق ومن الجنب" },
      { type: "prompt", title: "٣) إذا ركبت قطعة التجربة، أرسل له", text: "ركبت قطعة التجربة. عطني الغطا الكامل مع القفل، جاهز للطباعة.", note: "اطبع قطعة التجربة أول ولا تستعجل على الغطا. وإذا ما ركبت، قل له وين علقت وكم ملم الفرق" }
    ]
  },
  {
    id: "gravity-zero",
    title: "صنعت لعبة عالم مفتوح تشتغل على متصفح الجوال باستخدام ChatGPT Astra 6.3 🤯",
    date: "2026-12-15",
    watch: "https://youtube.com/shorts/xLcn2cANs-g",
    keywords: ["لعبة", "العاب", "ألعاب", "عالم مفتوح", "gravity zero", "جرافيتي زيرو", "astra", "أسترا", "astra 6.3", "chatgpt", "شات جي بي تي", "برومت", "برومبت", "تطوير الالعاب", "تطوير الألعاب", "game dev", "متصفح الجوال", "ليشو"],
    items: [
      { type: "link", title: "١) حمّل ملف البرومت كامل (Gravity-Zero-Prompt.md)", url: "https://allawi951.github.io/leesho/prompts/Gravity-Zero-Prompt.md", note: "افتح الرابط واحفظ الملف على جهازك. لا تنسخ جزء منه بس، الملف كامل فيه الكود والأرقام اللي تخلي اللعبة تطلع نفسها" },
      { type: "link", title: "٢) افتح ChatGPT", url: "https://chatgpt.com", note: "استخدم محادثة تقدر تقرا الملفات وتشغّل الكود" },
      { type: "prompt", title: "٣) أرفق الملف في المحادثة وأرسل معه هذي الجملة", text: "نفّذ لعبة Gravity Zero من هذا الملف. اقرأ قسم التكليف، واستخرج برنامج البناء ومواد التنفيذ من الملف الأصلي، وابنِ النسخة المرجعية أولًا في مجلد جديد. شغّل الاختبارات، ثم سلّمني اللعبة القابلة للعب وحزمة PWA وتقريرًا موجزًا بالنتائج. حافظ على التصميم والأرقام وآلية الحركة المرفقة. إذا واجهتك مشكلة في أداة أو مكتبة، عالجها ضمن بيئتك واذكر أي فرق باقٍ.", note: "بعدها يسلّمك اللعبة جاهزة تشتغل على متصفح الجوال" }
    ]
  },
  {
    id: "t21-adblock-dns",
    title: "قفّل إعلانات الألعاب من إعدادات جوالك (بدون برنامج)",
    date: "2026-11-19",
    watch: "https://youtu.be/uaQyPNr0wg0",
    keywords: ["إعلانات", "اعلانات", "حجب الإعلانات", "ad block", "adguard", "أد گارد", "dns", "private dns", "DNS الخاص", "ألعاب", "أطفال", "آيفون", "أندرويد", "سامسونج"],
    items: [
      { type: "prompt", title: "١) العنوان العادي (أندرويد ← DNS الخاص ← اسم المضيف)", text: "dns.adguard-dns.com", note: "اكتبه بالحرف بدون مسافات ولا https، واضغط حفظ" },
      { type: "prompt", title: "٢) العنوان العائلي — لجوالات العيال", text: "family.adguard-dns.com", note: "يقفل الإعلانات + المواقع اللي ما تناسب الأطفال + بحث آمن" },
      { type: "link", title: "٣) الآيفون: صفحة ملفات التعريف من AdGuard (افتحها من سفاري)", url: "https://adguard-dns.io/en/public-dns.html", note: "اختار Default (العادي) أو Family protection (العائلي) ← تحميل ملف التعريف ← الإعدادات ← تم تنزيل ملف التعريف ← تثبيت" },
      { type: "prompt", title: "مسار سامسونج", text: "الإعدادات ← الاتصالات ← إعدادات اتصال أخرى ← DNS الخاص ← اسم مضيف موفر DNS الخاص", note: "بعدها اقفل اللعبة كاملة وافتحها من جديد" },
      { type: "prompt", title: "انتبه", text: "بعض التطبيقات (مثل يوتيوب) ما تنقفل إعلاناتها، وزر «شاهد إعلان وخذ جائزة» ممكن يوقف، وإذا عندك VPN شغال الإعداد ما يشتغل.", note: "تبي ترجع؟ رجّع DNS الخاص على «تلقائي»، أو احذف ملف التعريف في الآيفون" }
    ]
  },
  {
    id: "t14-excel-ai",
    title: "إكسل بالذكاء الاصطناعي: اكتب طلبك بالعربي وتجيك المعادلة",
    date: "2026-11-12",
    watch: "https://youtu.be/1IoSw038Lyg",
    keywords: ["إكسل", "اكسل", "excel", "إكسل بالذكاء الاصطناعي", "معادلة", "معادلات", "sumif", "شات جي بي تي", "chatgpt", "جدول", "مصاريف", "ببلاش"],
    items: [
      { type: "link", title: "شات جي بي تي — يكتب لك الجدول والمعادلة", url: "https://chatgpt.com", note: "مجاني، ويشتغل حتى بدون تسجيل دخول" },
      { type: "link", title: "إكسل أونلاين — مجاني بحساب مايكروسوفت", url: "https://excel.cloud.microsoft", note: "ما يحتاج تثبيت ولا تفعيل" },
      { type: "prompt", title: "١) طلب الجدول", text: "سوّ لي جدول مصاريف شهرية لموظف، عمودين: البند والمبلغ بالريال، ٨ بنود، بدون شرح", note: "انسخ الجدول، وفي إكسل اضغط على A1 والصق. لو طلع مزحوم: الصفحة الرئيسية ← الممحاة ← مسح التنسيقات" },
      { type: "prompt", title: "٢) طلب المعادلة", text: "الجدول في إكسل: البنود في العمود A والمبالغ في B2 إلى B9. أبي معادلة تجمع المصاريف اللي فوق ٥٠٠ ريال بس. اكتبها بفواصل منقوطة. عطني المعادلة وسطر شرح واحد.", note: "السر: گول له وين جدولك بالضبط (أي عمود وأي صفوف)" },
      { type: "prompt", title: "٣) المعادلة اللي طلعت لنا (إكسل عربي)", text: "=SUMIF(B2:B9;\">500\";B2:B9)", note: "إذا طلعت المعادلة كلام وما حسبت: إكسلك عربي ويبي ؛ بدل ، — بدّلها" }
    ]
  },
  {
    id: "shula",
    title: "شرح: كيف تسوي فيلم مثل «شعلة» بالكود؟ (٦ خطوات)",
    date: "2026-11-10",
    watch: "https://youtu.be/0fYDI2V2RaE",
    keywords: ["شعلة", "شرح", "فيلم قصير", "بدون كلام", "ثلاثي الأبعاد", "3d", "كلود كود", "claude code", "remotion", "three.js", "طريقة عمل الفيديو"],
    items: [
      { type: "link", title: "كلود كود — هو اللي يكتب الفيلم كله", url: "https://claude.com/claude-code", note: "ما تحتاج تعرف برمجة: أنت تكتب الطلب بالعربي وهو يكتب الكود ويشغّله على جهازك" },
      { type: "link", title: "Node.js — حمّله أول شي (مجاني)", url: "https://nodejs.org", note: "لازم يكون على الجهاز عشان يشتغل الرندر" },
      { type: "link", title: "Remotion — يحوّل الكود إلى فيديو (مجاني للأفراد)", url: "https://www.remotion.dev", note: "كلود يثبّته بنفسه، بس عشان تعرف وش يستخدم" },
      { type: "link", title: "three.js — المجسمات والإضاءة ثلاثية الأبعاد (مجاني)", url: "https://threejs.org", note: "كلود يثبّته بنفسه" },
      { type: "prompt", title: "١) الفكرة: اطلب ٥ أفكار وخلّه يقيّمها", text: "أبي فيلم قصير (٤٥ إلى ٦٠ ثانية) بدون أي كلام ولا نص، يفهمه أي إنسان في العالم، وفيه رسالة إنسانية.\nاجمع ٥ أفكار، وقيّم كل وحدة من ١٠ على: هل تنفهم بدون لغة، قوة العاطفة، قوة أول ثانية، الفضول للنهاية، هل الناس بتشاركها، وهل تقدر تنفذها كلها بالكود.\nاختر الأفضل وقل لي ليش.", note: "لا تبدأ بالتنفيذ قبل ما تختار الفكرة. فيلمنا فاز لأن «النور في الظلام» ينفهم بدون حرف" },
      { type: "prompt", title: "٢) السيناريو: جدول بالثواني", text: "اكتب سيناريو الفكرة الفايزة في جدول: الوقت بالثانية، وش يصير على الشاشة، وليش هذي اللقطة موجودة.\nالشروط:\n- أول ثانية فيها خطر أو مفاجأة تشد المشاهد.\n- كل ٥ ثواني يصير شي جديد.\n- في النص خسارة حقيقية للبطل.\n- النهاية صورة وحدة تنحفظ وتلخّص الرسالة.", note: "السيناريو هو أهم خطوة: الكود ينفّذ اللي في الجدول بالضبط" },
      { type: "prompt", title: "٣) البناء: شخصيات بسيطة وكل شي بالكود", text: "سوِّ مشروع Remotion جديد مع three.js وابنِ الفيلم كله بالكود، بدون أي صور أو مجسمات جاهزة:\n- الشخصيات أشكال بسيطة (جسم مثل البيضة، عيون كبيرة، فم) وكل شخصية لها لون.\n- المشاعر من العيون والفم وحركة الجسم (رجفة، نطّة، انكماش).\n- الإضاءة جزء من القصة: كل شخصية تضوّي بلونها.\n- الكاميرا تتحرك حسب جدول السيناريو.\n- المقاس عمودي 1080×1920، ٣٠ فريم في الثانية.", note: "السر: شخصيات بسيطة + إضاءة حلوة أحسن من شخصيات معقدة" },
      { type: "prompt", title: "٤) الصوت: موسيقى ومؤثرات بالكود", text: "سوِّ صوت الفيلم كله بالكود (ملف WAV) بدون أي كلام وبدون ملفات جاهزة:\n- كل شخصية لها نغمة تنسمع لحظة ظهورها.\n- في النهاية النغمات كلها تصير لحن واحد.\n- صوت الجو (ريح مثلًا) يتبع اللي يصير في الصورة.\n- قبل أقوى لحظة خلّ الصوت يهدأ تقريبًا للصمت.", note: "الصوت نص الفيديو. وبما إنه مولّد بالكود ما فيه مشاكل حقوق" },
      { type: "prompt", title: "٥) المراجعة: خلّه يشوف شغله", text: "قبل الرندر الكامل: طلّع صورة من الفيلم كل ثانيتين، حطّهم في صفحة وحدة وراجعهم بنفسك.\nدوّر على: شي مقصوص، لقطة مظلمة ما ينشاف فيها البطل، شخصية تمشي عكس اتجاهها، ولقطة ما يصير فيها شي.\nصلّح اللي تلقاه ورجّع الصور لين يصير كل شي نظيف.", note: "هذي الخطوة اللي تفرق بين فيديو عادي وفيديو مرتب. كررها أكثر من مرة" },
      { type: "prompt", title: "٦) الرندر: الفيديو النهائي", text: "سوِّ الرندر الكامل للفيديو العمودي بجودة عالية، وبعدها نسخة أفقية 1920×1080 من نفس الفيلم، واضبط مستوى الصوت للنشر (‎-14 LUFS).\nأعطني مكان الملفات ومدة الفيديو.", note: "الرندر ياخذ وقت على اللابتوب (فيلمنا ٥٤ ثانية). لا تشغّل رندرين مع بعض" }
    ]
  },
  {
    id: "t11-free-ai-video",
    title: "كيف تسوي فيديو بالذكاء الاصطناعي ببلاش؟ (٥ خطوات)",
    date: "2026-11-09",
    watch: "https://youtu.be/e35-fIGYiJM",
    keywords: ["فيديو ذكاء اصطناعي", "مسلسل فواكه", "فواكه", "طماطة", "فلو", "google flow", "ميتا", "meta ai", "كاب كات", "capcut", "جيميناي", "ببلاش", "مجانا"],
    items: [
      { type: "link", title: "جيميناي — للقصة", url: "https://gemini.google.com", note: "مجاني للكتابة" },
      { type: "link", title: "شات جي بي تي — للقصة", url: "https://chatgpt.com", note: "مجاني للكتابة" },
      { type: "prompt", title: "١) برومت القصة", text: "اكتب لي حلقة نص دقيقة، أبطالها فواكه، وفيها نهاية تضحّك.\nالبطل: طماطة لابسة نظارة تبي تنضم لسلة الفواكه لأن الكل يگول لها إنتي خضار.\nقسّمها على ٦ مشاهد قصيرة، وكل مشهد سطر وصف للصورة وسطر حوار.", note: "غيّر البطل والفكرة على كيفك" },
      { type: "link", title: "ميتا AI — للشخصيات (أو من واتساب نفسه)", url: "https://www.meta.ai", note: "اكتب «تخيّل» وبعدها وصف الشخصية" },
      { type: "prompt", title: "٢) برومت الشخصية (انسخه نفسه في كل مشهد)", text: "تخيّل طماطة كرتونية ثلاثية الأبعاد، حمراء لامعة، عيونها كبيرة، لابسة نظارة دائرية سودا، يدينها ورجولها خضر رفيعة، لابسة جزمة بيضا، ستايل أفلام الأطفال، صورة عمودية — تمشي في سوق خضار ملوّن", note: "السر: نفس الوصف في كل صورة، وغيّر بس المكان" },
      { type: "link", title: "فلو من گوگل — للحركة (Frames to Video)", url: "https://labs.google/fx/tools/flow", note: "حط صورة البداية وصورة النهاية. الرصيد المجاني شهري: شوف كم ياخذ كل فيديو، واختار المدة، وخلّ عدد الفيديوهات ١ بدل ٢" },
      { type: "prompt", title: "٣) حركة المقطع A: الصورة 1 ← الصورة 2", text: "The tomato character stands in the sunny fruit-and-vegetable market and waves hello at the camera, then turns to the left and starts walking happily along the street, arms swinging; the camera pulls back a little and follows it. Same market, smooth continuous shot, cheerful 3D cartoon style, the tomato keeps exactly the same look. NO dialogue: nobody talks, no voices, no speech, no narration, no singing, no lip movement as if speaking (mouths only smile, gasp or open in surprise). Audio = light ambient sound effects only. No text or subtitles on screen." },
      { type: "prompt", title: "٣) حركة المقطع B: الصورة 2 ← الصورة 3", text: "The tomato keeps walking happily through the market, the camera tracks with it until it stops in front of a big wicker fruit basket; the fruits peek over the rim, cross their arms and look at it suspiciously. Smooth continuous tracking shot. NO dialogue: nobody talks, no voices, no speech, no narration, no singing, no lip movement as if speaking (mouths only smile, gasp or open in surprise). Audio = light ambient sound effects only. No text or subtitles on screen." },
      { type: "prompt", title: "٣) حركة المقطع C: الصورة 3 ← الصورة 4", text: "The tomato knocks politely, the fruits shake their heads; the tomato ducks out of frame for a second and pops back up wearing a fake apple leaf and a fake moustache, grinning nervously, while a green apple steps beside it and stares at it, unconvinced. Comic timing, smooth camera. NO dialogue: nobody talks, no voices, no speech, no narration, no singing, no lip movement as if speaking (mouths only smile, gasp or open in surprise). Audio = light ambient sound effects only. No text or subtitles on screen." },
      { type: "prompt", title: "٣) حركة المقطع D: الصورة 4 ← الصورة 5", text: "The fake moustache falls off, the tomato looks embarrassed; suddenly a small grape with reading glasses opens a big old book and points at it in surprise, the fruits gasp, the camera moves closer into the basket. Smooth continuous shot. NO dialogue: nobody talks, no voices, no speech, no narration, no singing, no lip movement as if speaking (mouths only smile, gasp or open in surprise). Audio = light ambient sound effects only. No text or subtitles on screen." },
      { type: "prompt", title: "٣) حركة المقطع E: الصورة 5 ← الصورة 6", text: "The fruits realise the tomato is a fruit, they cheer and pull the tomato into the basket, confetti bursts into the air, everyone jumps with arms up in celebration. Joyful, smooth camera pull-back. NO dialogue: nobody talks, no voices, no speech, no narration, no singing, no lip movement as if speaking (mouths only smile, gasp or open in surprise). Audio = light ambient sound effects only. No text or subtitles on screen." },
      { type: "prompt", title: "٣) حركة المقطع F: الصورة 6 ← الصورة 7", text: "In the middle of the party a human hand reaches in and picks up the tomato, the camera follows it into a bright home kitchen where the hand holds it above a glass salad bowl; lettuce and cucumber wave hello and the tomato's mouth drops open in comic shock, glasses crooked. Silly, never scary, smooth continuous shot. NO dialogue: nobody talks, no voices, no speech, no narration, no singing, no lip movement as if speaking (mouths only smile, gasp or open in surprise). Audio = light ambient sound effects only. No text or subtitles on screen." },
      { type: "link", title: "كاب كات — للمونتاج والترجمة التلقائية", url: "https://www.capcut.com", note: "حط المشاهد ورا بعض + صوتك + «تعليقات تلقائية»" },
    ],
  },
  {
    id: "t08-arabic-fonts",
    title: "كيف تسوي خط عربي حلو؟ (٣ خطوات ببلاش)",
    date: "2026-11-08",
    watch: "https://youtu.be/MN2QCz4hG5M",
    keywords: ["خط عربي", "خطوط عربية", "خطوط", "خط ثلث", "رقعة", "كوفي", "قوقل فونتس", "google fonts", "fonts", "عيد ميلاد ليشو", "اسمك بخط"],
    items: [
      { type: "link", title: "قوقل فونتس — الخطوط العربية", url: "https://fonts.google.com/?lang=ar_Arab", note: "أكثر من ٥٠ خط عربي مجاني، حتى للاستخدام التجاري. اكتب جملتك فوق وشوفها بكل الخطوط" },
      { type: "link", title: "كايرو (Cairo) — للعناوين القوية", url: "https://fonts.google.com/specimen/Cairo" },
      { type: "link", title: "أميري (Amiri) — نسخ فخم", url: "https://fonts.google.com/specimen/Amiri" },
      { type: "link", title: "عارف رقعة (Aref Ruqaa) — كأنه خط يد", url: "https://fonts.google.com/specimen/Aref+Ruqaa" },
      { type: "link", title: "ريم كوفي (Reem Kufi) — كوفي عصري", url: "https://fonts.google.com/specimen/Reem+Kufi" },
      { type: "link", title: "تجوّل (Tajawal) — نظيف وبسيط", url: "https://fonts.google.com/specimen/Tajawal" },
      { type: "link", title: "مرحي (Marhey) — مرح ومدوّر", url: "https://fonts.google.com/specimen/Marhey" },
      { type: "prompt", title: "اسمك بخط ثلث ذهبي (شات جي بي تي أو جيمناي)", text: "اكتب اسم \"علي\" بخط ثُلث ذهبي، على ورق كحلي، وتأكد من الحروف", note: "غيّر الاسم بين العلامتين. إذا غلط حرف أو نقطة، قل له: صحّح الحروف" },
      { type: "prompt", title: "جملة بخط ثلث داخل إطار", text: "اكتب \"جملتك هنا\" بخط ثُلث ذهبي، على ورق كحلي، داخل إطار ذهبي معلّق على جدار، وتأكد من الحروف" }
    ]
  },
  // {
  //   id: "05-example",
  //   title: "عنوان الحلقة",
  //   date: "2026-11-10",
  //   watch: "https://www.youtube.com/@ali.wa.leesho",
  //   items: [
  //     { type: "link", title: "اسم الأداة", url: "https://example.com", note: "وش تسوي باختصار" },
  //     { type: "prompt", title: "برومت الصورة", text: "اكتب البرومت هنا" }
  //   ]
  // }
];
