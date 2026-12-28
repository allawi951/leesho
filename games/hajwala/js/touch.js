// الجوال: أزرار اللمس، التوجيه بالسحب أو بالإمالة، الشاشة بالعرض، الاهتزاز، وضبط الدقة تلقائياً
const _q = new URLSearchParams(location.search), COARSE = matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches;
const TC = { mob: _q.has('touch') || COARSE, on: _q.has('touch') || COARSE, ptr: new Map(), st: 0, sx: 0, sy: 0, tilt: 0, k: 1, prompt: '', nT: 0, s: 1 };
const tcDef = { mode: 'slide', sens: 1, big: 0, flip: 0, vib: 1 };
const TK = (kb, tc) => TC.on ? tc : kb;
// المكان من طرف الشاشة ومن تحت، ونصف القطر. المسافات محسوبة عشان الإبهام يغطي زرين جنب بعض
const TB = { th: [68, 120, 50], hb: [168, 130, 42], br: [126, 40, 36], ni: [70, 220, 34], ski: [154, 222, 28], horn: [218, 42, 27], jump: [74, 76, 42], run: [172, 62, 34], cheer: [84, 172, 34], wave: [172, 146, 30] };
function buzz(ms) { if (!TC.on || !save.tc.vib || !navigator.vibrate) return; const n = performance.now(); if (n - (TC.bz || 0) < 90) return; TC.bz = n; try { navigator.vibrate(ms); } catch { } }
const tkey = c => { dispatchEvent(new KeyboardEvent('keydown', { code: c })); dispatchEvent(new KeyboardEvent('keyup', { code: c })); };
const isPort = () => innerHeight > innerWidth;
TC.wait = () => TC.on && isPort() && game.state === 'play' && !NET.on; // بالطول: اللعبة توقف لين يلف جواله
function goLand() { // ملء الشاشة وبالعرض، لازم من ضغطة
  if (!TC.on) return; const d = document.documentElement, lock = () => { try { screen.orientation?.lock?.('landscape')?.catch?.(() => { }); } catch { } };
  if (document.fullscreenElement || matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches) lock(); else { const p = d.requestFullscreen?.({ navigationUI: 'hide' }); p?.then ? p.then(lock, () => { }) : 0; }
  try { navigator.wakeLock?.request('screen').catch(() => { }); } catch { } if (save.tc.mode === 'tilt') askTilt();
}

/* ---------- المكان والمقاس ---------- */
function layTouch() {
  if (!save.tc) return; const cs = getComputedStyle($('touch')), pd = k => parseFloat(cs['padding' + k]) || 0, W = innerWidth, H = innerHeight, f = !!save.tc.flip, s = TC.s = clamp(Math.min(H, W) / 370, .8, 1.35) * (save.tc.big ? 1.16 : 1); TC.b = {};
  for (const k in TB) { const [x, y, r] = TB[k], cx = f ? pd('Left') + x * s : W - pd('Right') - x * s, cy = H - pd('Bottom') - y * s, R = r * s, e = $('t_' + k); TC.b[k] = { x: cx, y: cy, r: R, e }; e.style.cssText = `left:${cx - R}px;top:${cy - R}px;width:${R * 2}px;height:${R * 2}px;font-size:${Math.max(13, R * .5)}px`; }
  TC.home = [f ? W - pd('Right') - 118 * s : pd('Left') + 118 * s, H - pd('Bottom') - 96 * s]; TC.range = [92, 70, 50][save.tc.sens] * s; const p = $('tpad'); p.style.width = TC.range * 2 + 56 * s + 'px'; p.style.height = 60 * s + 'px'; $('tknob').style.width = $('tknob').style.height = 52 * s + 'px'; drawPad();
}
function drawPad() { const w = foot.on, q = [...TC.ptr.values()].find(p => p.k === 'steer'), o = q ? [q.ox, q.oy] : TC.home, p = $('tpad'); if (!o) return; p.className = (w ? 'stick' : save.tc.mode === 'tilt' ? 'tilt' : '') + (q ? ' live' : ''); p.style.transform = `translate(${o[0]}px,${o[1]}px) translate(-50%,-50%)`; const x = w ? TC.sx : save.tc.mode === 'tilt' ? -TC.st : TC.sx; $('tknob').style.transform = `translate(-50%,-50%) translate(${x * TC.range}px,${w ? TC.sy * TC.range : 0}px)`; }

/* ---------- اللمس ---------- */
const HOLD = ['th', 'hb', 'br', 'ni'], WALKH = ['jump', 'run'], TAP = { ski: 'KeyE', horn: 'KeyH', cheer: 'KeyE', wave: 'KeyH' };
const hitHold = (x, y) => (foot.on ? WALKH : HOLD).filter(k => { const b = TC.b[k]; return Math.hypot(x - b.x, y - b.y) < b.r * 1.32; });
function tDown(e) {
  if (e.pointerType === 'mouse' && !_q.has('touch')) return; if (game.state !== 'play') return; e.preventDefault(); const x = e.clientX, y = e.clientY, t = e.target.closest('[data-k]'); try { $('touch').setPointerCapture(e.pointerId); } catch { }
  if (t) { const c = t.dataset.k; t.classList.add('dn'); TC.ptr.set(e.pointerId, { k: 'tap', e: t }); buzz(8); if (c === 'pause') pause(true); else tkey(c); return; }
  const hold = hitHold(x, y); if (hold.length) { TC.ptr.set(e.pointerId, { k: 'hold', on: hold }); return paintHold(); }
  const mine = save.tc.flip ? x > innerWidth * .5 : x < innerWidth * .5; if (mine && ![...TC.ptr.values()].some(p => p.k === 'steer')) { if (save.tc.mode === 'tilt' && !foot.on) return; const m = TC.range + 30; TC.ptr.set(e.pointerId, { k: 'steer', ox: clamp(x, m * .6, innerWidth - m * .6), oy: y }); TC.sx = TC.sy = 0; drawPad(); } else if (foot.on) TC.ptr.set(e.pointerId, { k: 'look', x, y });
}
function tMove(e) {
  const p = TC.ptr.get(e.pointerId); if (!p) return; const x = e.clientX, y = e.clientY;
  if (p.k === 'hold') { const h = hitHold(x, y); if (h.join() !== p.on.join()) { p.on = h; paintHold(); } }
  else if (p.k === 'steer') { let dx = x - p.ox, dy = y - p.oy; const R = TC.range; if (foot.on) { const l = Math.hypot(dx, dy); if (l > R) { p.ox += dx - dx / l * R; p.oy += dy - dy / l * R; dx *= R / l; dy *= R / l; } TC.sy = dy / R; } else if (Math.abs(dx) > R) { p.ox += dx - Math.sign(dx) * R; dx = Math.sign(dx) * R; } TC.sx = dx / R; drawPad(); }
  else if (p.k === 'look') { cam.yaw -= (x - p.x) * .0062; cam.pitch = clamp((cam.pitch ?? .18) + (y - p.y) * .0045, -.25, .9); cam.mt = 1.6; p.x = x; p.y = y; }
}
function tUp(e) { const p = TC.ptr.get(e.pointerId); if (!p) return; TC.ptr.delete(e.pointerId); if (p.e) p.e.classList.remove('dn'); if (p.k === 'steer') { TC.sx = TC.sy = 0; drawPad(); } if (p.k === 'hold') paintHold(); }
const held = k => { for (const p of TC.ptr.values()) if (p.k === 'hold' && p.on.includes(k)) return 1; return 0; };
function paintHold() { for (const k of [...HOLD, ...WALKH]) { const h = held(k), c = TC.b[k].e.classList; if (h && !c.contains('dn')) buzz(8); c.toggle('dn', !!h); } }
function clearTouch() { for (const p of TC.ptr.values()) p.e?.classList.remove('dn'); TC.ptr.clear(); TC.sx = TC.sy = 0; if (TC.b) { paintHold(); drawPad(); } }

/* ---------- الإمالة ---------- */
let _tiltOn = false; const IOS = /iP(hone|ad|od)/.test(navigator.userAgent);
function onMotion(e) { const g = e.accelerationIncludingGravity; if (!g || g.x === null) return; const a = screen.orientation?.angle ?? window.orientation ?? 0, s = IOS ? -1 : 1, up = (a === 90 ? -g.y : a === 270 || a === -90 ? g.y : a === 180 ? -g.x : g.x) * s; TC.seen = true; TC.tilt = lerp(TC.tilt, up, .35); }
function askTilt() { if (_tiltOn) return; const D = window.DeviceMotionEvent; if (!D) return; const go = () => { _tiltOn = true; addEventListener('devicemotion', onMotion); }; D.requestPermission ? D.requestPermission().then(r => r === 'granted' && go(), () => { }) : go(); }

/* ---------- يدخل على inp بعد الكيبورد ---------- */
function touchInput() {
  if (!TC.on) return; if (isPort()) { inp.th = inp.st = inp.ni = 0; inp.hb = 0; return; }
  if (foot.on) { if (Math.hypot(TC.sx, TC.sy) > .12) { inp.st = -TC.sx; inp.th = -TC.sy; } inp.hb = inp.hb || held('jump'); inp.ni = inp.ni || held('run') || Math.hypot(TC.sx, TC.sy) > .97 ? 1 : 0; return; }
  let s = 0; if (save.tc.mode === 'tilt') { const v = TC.tilt / 9.8 / [.52, .4, .3][save.tc.sens]; s = Math.abs(v) < .06 ? 0 : clamp(v - Math.sign(v) * .06, -1, 1); } else s = -Math.sign(TC.sx) * Math.abs(TC.sx) ** 1.25;
  TC.st = s; const n = held('ni'); if (n || held('th')) inp.th = 1; if (held('br')) inp.th = held('th') ? 0 : -1; inp.hb = inp.hb || held('hb'); inp.ni = inp.ni || n; if (!s && inp.st) return; inp.st = s;
}

/* ---------- كل إطار: الأزرار اللي تطلع وقت الحاجة ---------- */
function touchTick(dt) {
  if (!TC.on) return; const play = game.state === 'play'; if (!play) { if (TC.ptr.size) clearTouch(); return; } if (TC.w !== foot.on) { TC.w = foot.on; clearTouch(); }
  if (save.tc.mode === 'tilt' && !foot.on) drawPad(); TC.stuck = !foot.on && !NET.brk && inp.th && P.sp < 1.2 && !game.locked && P.crash <= 0 ? (TC.stuck || 0) + dt : Math.max(0, (TC.stuck || 0) - dt * .6); if ((TC.nT -= dt) > 0) return; TC.nT = .12;
  const z = zone(), nc = foot.on && nearCar(), set = (id, v) => { const e = $(id); e.hidden = !v; if (v && e.textContent !== v) e.textContent = v; };
  set('t_act', z?.f ? z.t.replace(/^X /, '') : ''); TC.prompt = z && !z.f ? z.t : ''; set('t_foot', foot.on ? nc ? 'اركب ' + (nc.me ? 'سيارتك' : nc.c.S.name) : '' : game.mode === 'free' && P.sp < 1.5 && !inp.th && !P.air && P.crash <= 0 ? 'انزل من السيارة' : '');
  const low = P.psiT < 30; set('t_psi', foot.on || P.psi !== P.psiT ? '' : P.sand && !low ? 'نسّم الكفرات للرمل' : !P.sand && low ? 'عبّي الكفرات للشارع' : ''); set('t_fix', TC.stuck > 2.5 ? 'عدّل السيارة' : ''); $('t_ski').classList.toggle('off', !P.ski && (P.sp < 9 || P.sand || P.air)); $('t_ni').classList.toggle('off', P.nitro < .03);
}

/* ---------- الدقة تتبع سرعة الجوال ---------- */
TC.cap = q => [1, 1.5, 1.25][q];
function perfTick(raw) {
  if (!TC.mob || game.state !== 'play' || document.hidden) { TC.pn = TC.pa = 0; return; } TC.pa = (TC.pa || 0) + raw; if (++TC.pn < 45) return; const a = TC.pa / TC.pn; TC.fps = 1 / a; TC.pn = TC.pa = 0; TC.hold = (TC.hold || 0) - 1; let k = TC.k;
  if (a > .0262 && TC.lock) return; if (a > .0262) { TC.a0 ??= a; if (k < .64 && a > TC.a0 * .92) { TC.lock = true; TC.k = 0; k = .85; } else if (TC.up) TC.hold = 25; TC.up = false; k = TC.lock ? k : Math.max(.55, k * .86); } else if (a < .0185 && k < 1 && TC.hold <= 0) { k = Math.min(1, k * 1.1); TC.up = true; } if (Math.abs(k - TC.k) > .01) { TC.k = k; renderer.setPixelRatio(Math.min(TC.cap(save.q), devicePixelRatio) * k); resize(); }
}

/* ---------- الإعدادات والتثبيت ---------- */
const drawTset = () => { const c = save.tc; $('ts_mode').textContent = 'التوجيه: ' + (c.mode === 'tilt' ? 'بإمالة الجوال' : 'سحب بالإبهام'); $('ts_sens').textContent = 'حساسية المقود: ' + ['هادية', 'وسط', 'سريعة'][c.sens]; $('ts_big').textContent = 'حجم الأزرار: ' + (c.big ? 'كبير' : 'عادي'); $('ts_flip').textContent = 'البنزين: ' + (c.flip ? 'يسار' : 'يمين'); $('ts_as').textContent = 'التحكم: ' + (save.real ? 'واقعي صعب' : 'مساعد'); $('ts_vib').textContent = 'الاهتزاز: ' + (c.vib ? 'شغال' : 'مقفل'); $('ts_vib').hidden = !navigator.vibrate; };
const tset = f => () => { f(save.tc); store(); drawTset(); layTouch(); }; let tBack = 'menu', instEv = null;
const touchBtn = {
  toTouch() { tBack = 'menu'; drawTset(); show('tset'); }, pTouch() { tBack = 'pause'; drawTset(); show('tset'); }, tsBack() { show(tBack); }, rotGo: goLand,
  ts_mode: tset(c => { c.mode = c.mode === 'tilt' ? 'slide' : 'tilt'; if (c.mode === 'tilt') askTilt(); }), ts_sens: tset(c => { c.sens = (c.sens + 1) % 3; }), ts_big: tset(c => { c.big = c.big ? 0 : 1; }), ts_flip: tset(c => { c.flip = c.flip ? 0 : 1; }), ts_as: tset(() => { save.real = !save.real; drawReal(); }), ts_vib: tset(c => { c.vib = c.vib ? 0 : 1; if (c.vib) buzz(40); }),
  pRadio() { pause(false); tkey('KeyM'); }, pWx() { pause(false); tkey('KeyN'); }, pTime() { pause(false); tkey('KeyT'); }, pFix() { pause(false); tkey('KeyR'); },
  async inst() { if (!instEv) return; const e = instEv; instEv = null; $('inst').hidden = true; e.prompt(); }
};
addEventListener('beforeinstallprompt', e => { e.preventDefault(); instEv = e; $('inst').hidden = false; });
function setTouch(v) { TC.on = v; document.body.classList.toggle('touch', v); if (v) layTouch(); else clearTouch(); }
function initTouch() {
  if (TC.mob && !save.tc) save.q = 1; save.tc = Object.assign({}, tcDef, save.tc); document.body.classList.toggle('mob', TC.mob); setTouch(TC.on); const t = $('touch');
  t.addEventListener('pointerdown', tDown); t.addEventListener('pointermove', tMove); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) t.addEventListener(k, tUp); for (const k of ['click', 'contextmenu']) t.addEventListener(k, e => { e.preventDefault(); e.stopPropagation(); });
  addEventListener('resize', () => { clearTouch(); layTouch(); }); addEventListener('contextmenu', e => TC.on && !/INPUT/.test(e.target.tagName) && e.preventDefault()); addEventListener('touchstart', () => { if (!TC.on) setTouch(true); }, { passive: true }); addEventListener('keydown', e => { if (e.isTrusted && TC.on && !_q.has('touch') && game.state === 'play' && /^(Key[WASD]|Arrow|Space)/.test(e.code)) setTouch(false); });
  document.addEventListener('visibilitychange', () => { const c = snd.ctx; if (c) document.hidden ? c.suspend().catch(() => { }) : c.resume().catch(() => { }); if (document.hidden) clearTouch(); });
  addEventListener('popstate', () => { if (!TC.on || game.state !== 'play') return; history.pushState({ g: 1 }, ''); pause(true); }); // زر الرجوع يوقف اللعبة بدل ما يطلع منها
  if (save.tc.mode === 'tilt' && !IOS) askTilt(); if ('serviceWorker' in navigator && location.protocol === 'https:' && document.querySelector('link[rel=manifest]')) navigator.serviceWorker.register('sw.js').catch(() => { });
}
function touchStart() { if (TC.on) try { if (!history.state?.g) history.pushState({ g: 1 }, ''); } catch { } clearTouch(); }
