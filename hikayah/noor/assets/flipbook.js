/* =====================================================================
   حكاية — قارئ كتاب الويب (بلا أي مكتبة خارجية)
   الخطوة 8 من DELIVERY_PLAN.md

   الاتجاه يتبع لغة الكتاب: تجليد يميني للعربية ويساري للإنجليزية.
   ===================================================================== */

(function () {
  'use strict';

  var fb = document.getElementById('fb');
  var stage = document.getElementById('stage');
  var deck = document.getElementById('deck');
  if (!fb || !stage || !deck) return;
  var rtl = document.documentElement.dir !== 'ltr';

  var leaves = Array.prototype.slice.call(deck.querySelectorAll('.fb__leaf'));
  var total = leaves.length;
  if (!total) return;

  var btnNext = document.getElementById('btn-next');
  var btnPrev = document.getElementById('btn-prev');
  var btnAuto = document.getElementById('btn-autoplay');
  var btnFull = document.getElementById('btn-full');
  var btnLang = document.getElementById('btn-lang');
  var title = document.querySelector('.fb__title');
  var titleAr = title.textContent;
  var download = document.querySelector('.fb__actions a[download]');
  var totalLabel = document.getElementById('total');
  var audioButtons = deck.querySelectorAll('.page__audio');
  var fill = document.getElementById('fill');
  var curLabel = document.getElementById('cur');
  var progress = document.getElementById('progress');
  var hint = document.getElementById('hint');

  var protect = document.body.getAttribute('data-protect') === 'true';
  var index = 0;
  var autoplay = false;
  var autoTimer = null;
  var player = new Audio();
  player.preload = 'none';
  var audioVersion = 0;

  /* —————————————————— أدوات —————————————————— */

  function arabicDigits(value) {
    if (!rtl) return String(value);
    return String(value).replace(/[0-9]/g, function (d) {
      return '٠١٢٣٤٥٦٧٨٩'[Number(d)];
    });
  }

  /** نسبة الصفحة: A5 قائمة 148×210 — نفس مقاس PDF بالضبط. */
  var PAGE_RATIO = 210 / 148;

  /** أكبر صفحة بهذه النسبة تتّسع في المسرح المتاح. */
  function layout() {
    var rect = stage.getBoundingClientRect();
    var pad = 20;
    var availW = Math.max(160, rect.width - pad);
    var availH = Math.max(220, rect.height - pad);
    var w = Math.min(availW, availH / PAGE_RATIO);
    var h = w * PAGE_RATIO;
    fb.style.setProperty('--w', Math.floor(w) + 'px');
    fb.style.setProperty('--h', Math.floor(h) + 'px');
  }

  /** تحميل كسول: صور الورقة الحالية وجارتيها فقط. */
  function loadNearbyImages() {
    for (var i = 0; i < total; i += 1) {
      if (Math.abs(i - index) > 2) continue;
      var imgs = leaves[i].querySelectorAll('img[data-src]');
      for (var j = 0; j < imgs.length; j += 1) {
        var img = imgs[j];
        img.setAttribute('src', img.getAttribute('data-src'));
        img.removeAttribute('data-src');
      }
    }
  }

  /**
   * الورقة التي تدور الآن، مرفوعة فوق الكومتين طوال الحركة.
   *
   * ⚠️ علّة حقيقية رصدها المالك (2026-09-06): «الأنميشن مكسور في الصفحات الأولى
   * وسليم في الأخيرة». السبب أن `zIndex` كان يُبدَّل **لحظة** بدء الدوران: الورقة
   * المقلوبة تنزل من `total - i` إلى `i`، فورقةُ الغلاف (i = 0) تهبط من أعلى الكومة
   * إلى أسفلها فورًا وتدور مختفيةً خلف كل الأوراق التي فوقها. وكلّما تقدّمنا صار
   * `i` أكبر وعدد الأوراق فوقها أقلّ، حتى تبدو الحركة سليمة في آخر الكتاب — وهو
   * بالضبط ما وصفه المالك. الحلّ: ترتيب الكومة يبقى كما هو، لكن الورقة المتحرّكة
   * تُرفع فوق الجميع حتى تنتهي الحركة ثم تعود إلى مكانها الطبيعي.
   */
  var lifted = -1;
  var liftTimer = null;

  function liftLeaf(i) {
    if (i < 0 || i >= total) return;
    if (liftTimer) clearTimeout(liftTimer);
    lifted = i;
    // مدّة الانتقال في flipbook.css (0.62s) + هامش صغير.
    liftTimer = setTimeout(function () {
      lifted = -1;
      liftTimer = null;
      applyStacking();
    }, 700);
  }

  function applyStacking() {
    for (var i = 0; i < total; i += 1) {
      var turned = i < index;
      leaves[i].style.zIndex = String(i === lifted ? total + 2 : turned ? i : total - i);
    }
  }

  function render() {
    for (var i = 0; i < total; i += 1) {
      var leaf = leaves[i];
      var turned = i < index;
      leaf.classList.toggle('is-turned', turned);
      leaf.setAttribute('aria-hidden', i === index ? 'false' : 'true');
      leaf.inert = i !== index;
    }
    applyStacking();
    loadNearbyImages();

    var pct = ((index + 1) / total) * 100;
    if (fill) fill.style.width = pct + '%';
    if (curLabel) curLabel.textContent = arabicDigits(index + 1);
    if (progress) progress.setAttribute('aria-valuenow', String(index + 1));
    if (btnPrev) btnPrev.disabled = index === 0;
    if (btnNext) btnNext.disabled = index === total - 1;
  }

  function stopAudio() {
    audioVersion += 1;
    player.onended = null;
    player.onerror = null;
    try {
      player.pause();
      player.currentTime = 0;
    } catch (err) {
      /* لا شيء */
    }
    var playing = deck.querySelectorAll('.page__audio.is-playing');
    for (var i = 0; i < playing.length; i += 1) playing[i].classList.remove('is-playing');
  }

  function go(next, opts) {
    var target = Math.min(total - 1, Math.max(0, next));
    if (target === index) return false;
    if (!opts || !opts.keepAudio) stopAudio();
    // الورقة التي ستتحرّك: للأمام هي ورقة الموضع الحالي، وللخلف ورقة الموضع الهدف.
    liftLeaf(target > index ? index : target);
    index = target;
    render();
    if (autoplay) scheduleAutoplay();
    return true;
  }

  function next() {
    return go(index + 1);
  }

  function prev() {
    return go(index - 1);
  }

  /* —————————————————— الصوت —————————————————— */

  function audioButtonOf(i) {
    return leaves[i].querySelector('.page__audio[data-audio]');
  }

  function playPage(i, onEnd) {
    var btn = audioButtonOf(i);
    if (!btn) {
      if (onEnd) onEnd(false);
      return false;
    }
    stopAudio();
    var version = audioVersion;
    player.src = btn.getAttribute('data-audio');
    player.onended = function () {
      btn.classList.remove('is-playing');
      if (onEnd) onEnd(true);
    };
    player.onerror = function () {
      btn.classList.remove('is-playing');
      btn.classList.add('is-muted');
      if (onEnd) onEnd(false);
    };
    var promise = player.play();
    if (promise && typeof promise.catch === 'function') {
      promise.catch(function () {
        if (version !== audioVersion || !btn.classList.contains('is-playing')) return;
        btn.classList.remove('is-playing');
        if (onEnd) onEnd(false);
      });
    }
    btn.classList.add('is-playing');
    return true;
  }

  function clearAutoTimer() {
    if (autoTimer) {
      clearTimeout(autoTimer);
      autoTimer = null;
    }
  }

  /** تشغيل متسلسل: صوت الصفحة ثم الانتقال؛ وإن لم يوجد صوت ينتظر قليلًا. */
  function scheduleAutoplay() {
    clearAutoTimer();
    if (!autoplay) return;
    var advance = function () {
      if (!autoplay) return;
      if (index >= total - 1) {
        setAutoplay(false);
        return;
      }
      go(index + 1, { keepAudio: true });
    };
    var started = playPage(index, function (ok) {
      if (!autoplay) return;
      autoTimer = setTimeout(advance, ok ? 400 : 3200);
    });
    if (!started) {
      autoTimer = setTimeout(advance, 3600);
    }
  }

  function setAutoplay(on) {
    autoplay = Boolean(on);
    if (btnAuto) btnAuto.setAttribute('aria-pressed', autoplay ? 'true' : 'false');
    if (!autoplay) {
      clearAutoTimer();
      stopAudio();
      return;
    }
    scheduleAutoplay();
  }

  function label(button, ar, en) {
    button.setAttribute('aria-label', rtl ? ar : en);
    button.title = rtl ? ar : en;
  }

  function setLanguage(lang) {
    setAutoplay(false);
    rtl = lang === 'ar';
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    title.textContent = rtl ? titleAr : title.dataset.titleEn;
    document.title = title.textContent;
    totalLabel.textContent = arabicDigits(total);
    if (hint) hint.textContent = rtl ? 'اسحب للتقليب · أو استخدم السهمين' : 'Swipe to turn · or use the arrow keys';
    progress.setAttribute('aria-label', rtl ? 'تقدّم القراءة' : 'Reading progress');
    btnLang.setAttribute('aria-pressed', String(!rtl));
    label(btnLang, 'تبديل اللغة إلى الإنجليزية', 'Switch language to Arabic');
    label(btnNext, 'الصفحة التالية', 'Next page');
    label(btnPrev, 'الصفحة السابقة', 'Previous page');
    label(btnAuto, 'تشغيل متسلسل', 'Autoplay');
    label(btnFull, 'ملء الشاشة', 'Full screen');
    if (download) label(download, 'تنزيل نسخة PDF', 'Download PDF');
    for (var i = 0; i < audioButtons.length; i += 1) {
      var button = audioButtons[i];
      var id = button.dataset.audioId;
      if (id) {
        button.dataset.audio = 'audio/' + lang + '/' + id + '.mp3';
        button.classList.remove('is-muted');
      }
      label(button, id ? 'استمع لهذه الصفحة' : 'الصوت غير متاح لهذه الصفحة',
        id ? 'Listen to this page' : 'Audio unavailable for this page');
      button.querySelector('.page__audio-tip').textContent = id
        ? (rtl ? 'استمع' : 'Listen')
        : (rtl ? 'بلا صوت' : 'No audio');
    }
    render();
  }

  function languageFromLocation() {
    return new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ar';
  }

  btnLang.addEventListener('click', function () {
    var lang = rtl ? 'en' : 'ar';
    var url = new URL(location.href);
    if (lang === 'en') url.searchParams.set('lang', lang);
    else url.searchParams.delete('lang');
    try {
      history.replaceState(history.state, '', url);
    } catch (error) {
      if (error.name !== 'SecurityError') throw error;
      location.replace(url);
    }
    setLanguage(lang);
  });
  window.addEventListener('popstate', function () { setLanguage(languageFromLocation()); });

  /* —————————————————— الأحداث —————————————————— */

  deck.addEventListener('click', function (event) {
    var btn = event.target.closest ? event.target.closest('.page__audio') : null;
    if (!btn || btn.disabled || !btn.getAttribute('data-audio')) return;
    event.preventDefault();
    event.stopPropagation();
    if (btn.classList.contains('is-playing')) {
      stopAudio();
      return;
    }
    playPage(index, null);
  });

  if (btnNext) btnNext.addEventListener('click', next);
  if (btnPrev) btnPrev.addEventListener('click', prev);
  if (btnAuto)
    btnAuto.addEventListener('click', function () {
      setAutoplay(!autoplay);
    });

  if (btnFull)
    btnFull.addEventListener('click', function () {
      var doc = document;
      if (doc.fullscreenElement || doc.webkitFullscreenElement) {
        (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc);
      } else {
        var el = fb;
        var request = el.requestFullscreen || el.webkitRequestFullscreen;
        if (request) {
          var res = request.call(el);
          if (res && typeof res.catch === 'function') res.catch(function () {});
        }
      }
    });

  document.addEventListener('keydown', function (event) {
    var key = event.key;
    if (key === ' ' && event.target.closest && event.target.closest('button, a')) return;
    if (key === (rtl ? 'ArrowLeft' : 'ArrowRight') || key === 'ArrowDown' || key === 'PageDown' || key === ' ') {
      if (next()) event.preventDefault();
    } else if (key === (rtl ? 'ArrowRight' : 'ArrowLeft') || key === 'ArrowUp' || key === 'PageUp') {
      if (prev()) event.preventDefault();
    } else if (key === 'Home') {
      go(0);
    } else if (key === 'End') {
      go(total - 1);
    }
  });

  /* السحب باللمس/الفأرة */
  var dragX = null;
  var dragY = null;
  var dragging = false;

  stage.addEventListener(
    'pointerdown',
    function (event) {
      if (event.target.closest && event.target.closest('button')) return;
      dragging = true;
      dragX = event.clientX;
      dragY = event.clientY;
    },
    { passive: true },
  );

  stage.addEventListener(
    'pointerup',
    function (event) {
      if (!dragging) return;
      dragging = false;
      var dx = event.clientX - dragX;
      var dy = event.clientY - dragY;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
      hideHint();
      // السحب التالي يتجه نحو حافة التجليد وفق لغة الكتاب.
      if (rtl ? dx > 0 : dx < 0) next();
      else prev();
    },
    { passive: true },
  );

  stage.addEventListener('pointercancel', function () {
    dragging = false;
  });

  function hideHint() {
    if (!hint || hint.classList.contains('is-gone')) return;
    hint.classList.add('is-gone');
    setTimeout(function () {
      if (hint && hint.parentNode) hint.parentNode.removeChild(hint);
    }, 600);
  }

  setTimeout(hideHint, 5000);
  ['click', 'keydown', 'pointerdown'].forEach(function (name) {
    document.addEventListener(name, hideHint, { once: true });
  });

  /* وضع الحماية (العينات): بلا قائمة سياق ولا سحب ولا حفظ صورة */
  if (protect) {
    document.addEventListener('contextmenu', function (event) {
      event.preventDefault();
    });
    document.addEventListener('dragstart', function (event) {
      event.preventDefault();
    });
  }

  window.addEventListener('resize', layout);
  window.addEventListener('orientationchange', layout);
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(layout).observe(stage);
  }

  layout();
  setLanguage(languageFromLocation());

  /* واجهة اختبار/تكامل (تستخدمها فحوص Playwright وصفحة الطلب لاحقًا) */
  window.hikayahBook = {
    total: total,
    get index() {
      return index;
    },
    go: go,
    next: next,
    prev: prev,
    setAutoplay: setAutoplay,
    isAutoplay: function () {
      return autoplay;
    },
  };
})();
