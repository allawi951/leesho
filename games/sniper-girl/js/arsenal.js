// الأسلحة والقطع والمحفظة. load() يعطي مواصفات سلاحك بعد القطع، وtags منها نعرف يناسب المهمة أو لا.
export const RIFLES = {
  classic: { n: 'كلاسيك', p: 0, t: 'ترباس يدوي ودقة عالية. أول سلاح لك', base: 'classic', sight: 'std', range: 420, rate: 1.05, sway: 1, kick: 1, zoom: 3, mag: 0, k: 1, col: 0 },
  scout: { n: 'سكاوت', p: 900, t: 'خفيف وبدون منظار: عدستك ما تلمع وما ينكشف مكانك', base: 'wood', sight: 'iron', range: 405, rate: .95, sway: .85, kick: .9, zoom: 1, mag: 1, k: 1, col: 1 },
  silent: { n: 'همس', p: 1800, t: 'كاتم صوت مدمج. ما يسمعك أحد', base: 'classic', sight: 'std', range: 405, rate: 1.05, sway: 1.1, kick: .6, zoom: 3, mag: 0, sil: 1, k: 1, col: 2 },
  ranger: { n: 'رشقة', p: 3000, t: 'نصف آلي: طلقة ورا طلقة بدون ترباس', base: 'smart', sight: 'std', range: 405, rate: .36, sway: 1.1, kick: .8, zoom: 3, mag: 3, k: 1.3, col: 3 },
  smart: { n: 'سمارت', p: 3600, t: 'منظار ذكي يضبط المسافة أو الهوا عنك، 3 مرات في المهمة', base: 'smart', sight: 'hex', range: 420, rate: .5, sway: 1, kick: .8, zoom: 3, mag: 0, smart: 1, k: 1.3, col: 4 },
  falcon: { n: 'صقر', p: 4800, t: 'سبطانة طويلة ومنظار ×8. يوصل لأبعد سطح', base: 'classic', sight: 'big', range: 800, rate: 1.25, sway: .85, kick: 1.1, zoom: 4, mag: 0, lng: 1, k: 1.5, col: 5 },
  heavy: { n: 'رعد', p: 7500, t: 'عيار ثقيل يخترق الدروع والقزاز المصفّح', base: 'heavy', sight: 'std', range: 640, rate: 1.6, sway: 1.2, kick: 1.7, zoom: 3, mag: -1, pw: 1, k: 1.8, col: 6 },
  ghost: { n: 'شبح', p: 13000, t: 'صامت وسريع ومداه بعيد. أغلى سلاح', base: 'smart', sight: 'big', range: 580, rate: .55, sway: .85, kick: .6, zoom: 4, mag: 1, sil: 1, k: 2, col: 7 } };
// كل خانة: أول خيار هو الأصلي وببلاش
export const SLOTS = {
  muzzle: { n: 'الفوهة', L: [{ n: 'عادية', p: 0 }, { n: 'كاسر ارتداد', p: 500, t: 'الارتداد أقل بالنص' }, { n: 'كاتم صوت', p: 1100, t: 'يخفي الصوت، والمدى ينقص شوي' }] },
  scope: { n: 'المنظار', L: [{ n: 'أصلي', p: 0 }, { n: 'بعيد ×8', p: 1000, t: 'تقريب أكثر ومدى أبعد 20%، وترفع نص الخطوط بس' }, { n: 'ضد اللمعان', p: 800, t: 'العدسة ما تلمع، فما يشوفك أحد' }] },
  mag: { n: 'المخزن', L: [{ n: 'أصلي', p: 0 }, { n: '2+', p: 400, t: 'طلقتين زيادة بكل مهمة' }, { n: '4+', p: 900, t: 'أربع طلقات زيادة بكل مهمة' }] },
  stock: { n: 'المسند', L: [{ n: 'أصلي', p: 0 }, { n: 'ثابت', p: 600, t: 'الهزة أقل 25%' }, { n: 'احترافي', p: 1400, t: 'الهزة أقل 45%' }] },
  bolt: { n: 'التلقيم', L: [{ n: 'أصلي', p: 0 }, { n: 'سريع', p: 600, t: 'الطلقة الثانية أسرع 20%' }, { n: 'سباق', p: 1400, t: 'الطلقة الثانية أسرع 38%' }] } };
export const SKINS = [
  { n: 'رملي', p: 0, body: '#d8cfbd', dark: '#23262f', steel: '#3d424e', c: '#e8483f' }, { n: 'خشب', p: 0, body: '#6e3f26', dark: '#2a2420', steel: '#4a4c54', c: '#d9a441', grain: '#4a2a18' }, { n: 'فحمي', p: 0, body: '#39404c', dark: '#1a1d24', steel: '#2c313b', c: '#9be86a' }, { n: 'زيتي', p: 0, body: '#6a7350', dark: '#25281f', steel: '#41453a', c: '#ffb52e' }, { n: 'سماوي', p: 0, body: '#8896a6', dark: '#262b36', steel: '#454d5b', c: '#39d0ff', led: 1 }, { n: 'ثلجي', p: 0, body: '#eef1f6', dark: '#2b3040', steel: '#6a7284', c: '#4f8bff' }, { n: 'نحاسي', p: 0, body: '#5b3a33', dark: '#241c1e', steel: '#4d4448', c: '#ff8a3c' }, { n: 'ليلي', p: 0, body: '#23263a', dark: '#12131c', steel: '#2f3450', c: '#a06bff', led: 1 },
  { n: 'وردي', p: 600, body: '#f2a0b8', dark: '#3a2233', steel: '#6a4a5c', c: '#ffffff' }, { n: 'أحمر ناري', p: 600, body: '#d8303c', dark: '#1e1418', steel: '#3c2c34', c: '#ffd45c' }, { n: 'أخضر نيون', p: 900, body: '#1c2420', dark: '#101512', steel: '#2a332d', c: '#5dff8a', led: 1 }, { n: 'بنفسجي', p: 900, body: '#6b4bd8', dark: '#1c1638', steel: '#3c3468', c: '#7dffea', led: 1 }, { n: 'ذهبي', p: 3000, body: '#e9b43a', dark: '#2a2014', steel: '#9a7428', c: '#fff2c8' }, { n: 'ألماس', p: 5000, body: '#bfeaff', dark: '#1d3550', steel: '#6aa8d0', c: '#ffffff', led: 1 }];
export const NEED = {
  silent: { n: 'كاتم صوت', ok: 'ما أحد بيسمعك', no: 'بيسمعونك ويهربون', fix: 'همس أو شبح، أو ركّب كاتم' },
  long: { n: 'مدى بعيد', ok: 'الطلقة توصل بقوتها', no: 'الطلقة توصل ضعيفة وما تكفي وحدة', fix: 'صقر أو رعد أو شبح، أو ركّب منظار ×8 على كلاسيك' },
  fast: { n: 'رمي سريع', ok: 'تلحق عليهم كلهم', no: 'التلقيم بطيء وممكن ما تلحق', fix: 'رشقة أو سمارت أو شبح' },
  heavy: { n: 'عيار ثقيل', ok: 'يخترق الدرع', no: 'الدرع يصد طلقتين بالصدر ووحدة بالراس', fix: 'رعد' },
  noglint: { n: 'بدون لمعان', ok: 'ما أحد بيشوف عدستك', no: 'عدستك تلمع وبيكشفونك بسرعة', fix: 'سكاوت، أو ركّب عدسة ضد اللمعان' } };
const Z = { muzzle: 0, scope: 0, mag: 0, stock: 0, bolt: 0 };
let S, keep = () => { };
export function wallet(save, k) { S = save; keep = k; S.cash ??= 300; S.own ||= {}; S.own.classic = 1; S.fit ||= {}; S.got ||= {}; S.skins ||= {}; if (!RIFLES[S.rifle] || !S.own[S.rifle]) S.rifle = 'classic'; }
export const cash = () => S.cash, earn = n => { S.cash += Math.round(n); S.earned = (S.earned || 0) + Math.round(n); keep(); }, owns = id => !!S.own[id], fitOf = id => ({ ...Z, skin: RIFLES[id].col, ...S.fit[id] });
export const price = (id, sl, i) => { if (sl === 'skin') return SKINS[i].p; const p = SLOTS[sl].L[i].p; return Math.round(p * RIFLES[id].k / 50) * 50; };
// خيارات ما تركب على بعض الأسلحة
export const fits = (id, sl, i) => !(sl === 'muzzle' && RIFLES[id].sil && i) && !(sl === 'scope' && i === 1 && (RIFLES[id].zoom > 3 || RIFLES[id].smart)) && !(sl === 'scope' && i === 2 && RIFLES[id].sight === 'iron');
export const has = (id, sl, i) => sl === 'skin' ? !SKINS[i].p || !!S.skins[i] : !i || !!S.got[id + sl + i];
export function buy(id, sl, i) { if (sl) { if (has(id, sl, i)) { S.fit[id] = { ...S.fit[id], [sl]: i }; keep(); return 'on'; } const p = price(id, sl, i); if (S.cash < p) return 'no'; S.cash -= p; if (sl === 'skin') S.skins[i] = 1; else S.got[id + sl + i] = 1; S.fit[id] = { ...S.fit[id], [sl]: i }; keep(); return 'ok'; } if (S.own[id]) { S.rifle = id; keep(); return 'on'; } if (S.cash < RIFLES[id].p) return 'no'; S.cash -= RIFLES[id].p; S.own[id] = 1; S.rifle = id; keep(); return 'ok'; }
// مواصفات السلاح بعد القطع
export function load(id = S.rifle, f = fitOf(id)) { const r = RIFLES[id], sil = !!r.sil || f.muzzle === 2, iron = r.sight === 'iron' && f.scope !== 1, x = { id, n: r.n, sil, iron, smart: !!r.smart, pw: r.pw || 0, range: Math.round(r.range * (f.muzzle === 2 ? .99 : 1) * (f.scope === 1 ? 1.2 : 1)), rate: r.rate * [1, .8, .62][f.bolt], sway: r.sway * [1, .75, .55][f.stock], kick: r.kick * (f.muzzle === 1 ? .5 : f.muzzle === 2 ? .7 : 1), zoom: iron ? 1 : r.sight === 'iron' ? 3 : r.zoom + (f.scope === 1 ? 1 : 0), mag: r.mag + f.mag * 2, glint: !iron && f.scope !== 2 }; x.drop = x.zoom > 3 ? .5 : 1; x.tags = { silent: sil, long: x.range >= 440, fast: x.rate <= .66, heavy: !!x.pw, noglint: !x.glint }; return x; }
// نقشة من النادي تركب فوق أي سلاح، وraw = اللون الأصلي بدونها
let WR = null; export const wrap = v => { WR = v; };
export const look = (id = S.rifle, f = fitOf(id), raw) => { const r = RIFLES[id], { n, p, ...c } = !raw && WR || SKINS[f.skin] || SKINS[0]; void n; void p; return { ...c, base: r.base, sight: r.sight === 'iron' && f.scope === 1 ? 'std' : f.scope === 1 ? 'big' : r.sight, sup: r.sil || f.muzzle === 2 ? 1 : 0, brk: f.muzzle === 1 ? 1 : 0, lng: r.lng || 0, mag: f.mag, stock: f.stock, bolt: f.bolt }; };
// يناسب المهمة؟ يرجع اللي ناقص
export const lacks = (m, id, f) => { const g = load(id, f); return (m.need || []).filter(k => k === 'long' ? g.range < (m.D || 440) : !g.tags[k]); };
