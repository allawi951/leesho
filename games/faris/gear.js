// خزانة الفارس: كل قطعة شكل ظل، تنضاف على جسم الفارس. أي قطعة جديدة سطر واحد في ITEMS
import { T } from './gl.js?v=a327496d';
const PI = Math.PI, HP = PI / 2;
// k: c شخصية، s سيف، k عباءة، p رفيق، f أثر الحركة، m ضربة القمر   r: ندرة 0 عادي، 1 نادر، 2 فخم، 3 أسطوري
export const KN = { c: 'الشخصيات', s: 'السيوف', k: 'العباءات', p: 'الرفقاء', f: 'أثر الحركة', m: 'ضربة القمر' }, RN = ['عادي', 'نادر', 'فخم', 'أسطوري'], PRICE = [150, 400, 900, 2200], DUP = [30, 80, 180, 450];
const C5 = [0, .14, -.13, 0, .1, -1];
export const ITEMS = [
  { id: 'c0', k: 'c', r: 0, n: 'فارس الظلال', d: 'متوازن', v: {} },
  { id: 'c1', k: 'c', r: 0, n: 'الرحّال', d: 'خبرة أكثر 20%', pk: { xp: .2 }, v: { helm: 'kasa', pads: 0, plume: 0, tails: [['neck', [0, .02, -.1, 0, 0, -1], 8, .6, .07, .04, 4, 2]] } },
  { id: 'c2', k: 'c', r: 1, n: 'البدوي', d: 'فضة أكثر 15%', pk: { ag: .15 }, v: { helm: 'shemagh', pads: 0, plume: 0, cape: [15, 13, 1.42, .52, 1.0], tails: [['head', [0, .12, -.13, 0, -1, -.35], 7, .6, .13, .03, 6, 2], ['head', [.06, .02, -.08, 0, -1, -.1], 6, .5, .09, .02, 7, 1.5]] } },
  { id: 'c3', k: 'c', r: 1, n: 'الفارسة', d: 'تبدأ وربع القمر مشحون', pk: { m0: .25 }, v: { helm: 'lady', pads: .72, bulk: .88, plume: 0, tails: [['head', [0, .22, -.11, 0, -.2, -1], 11, .9, .10, .05, 5, 1.8]] } },
  { id: 'c4', k: 'c', r: 1, n: 'النينجا', d: 'تبدأ وربع القمر مشحون', pk: { m0: .25 }, v: { helm: 'ninja', pads: 0, plume: 0, cape: 0, tails: [['head', C5, 9, .8, .04, .05, 3, 2.2], ['head', [.03, .12, -.13, 0, 0, -1], 8, .62, .035, .04, 3.5, 2]] } },
  { id: 'c5', k: 'c', r: 2, n: 'الساموراي', d: 'الصدة تشحن القمر ضعف', pk: { pm: 1 }, v: { helm: 'samurai', pads: 1.25, plume: 0 } },
  { id: 'c6', k: 'c', r: 2, n: 'طبيب الغربان', d: 'فضة أكثر 25%', pk: { ag: .25 }, v: { helm: 'beak', pads: 0, plume: 0, cape: [15, 13, 1.4, .5, 1.15] } },
  { id: 'c7', by: { b: 30 }, k: 'c', r: 2, n: 'الذيب', d: 'القمر ينشحن أسرع 25%', pk: { mn: .25 }, v: { helm: 'wolfman', pads: 1.05, plume: 0, spike: 1, cape: [9, 8, .8, .42, .8] } },
  { id: 'c8', k: 'c', r: 3, n: 'المارد', d: 'قلب رابع', pk: { hp: 1 }, v: { helm: 'jinn', pads: 1.3, spike: 1, plume: 0, bulk: 1.08, tails: [['head', [0, .3, -.04, 0, 1, -.4], 9, .7, .08, .07, -2, 1.2]] } },
  { id: 'c9', by: { b: 100 }, k: 'c', r: 3, n: 'سلطان الليل', d: 'قلب رابع وفضة أكثر 15%', pk: { hp: 1, ag: .15 }, v: { helm: 'crown', pads: 1.3, spike: 1, plume: 0, cape: [15, 13, 1.5, .55, 1.5] } },
  { id: 's0', k: 's', r: 0, n: 'سيف الفارس', v: {} },
  { id: 's1', by: { b: 10 }, k: 's', r: 0, n: 'سيف عريض', v: { weapon: 'broad' } },
  { id: 's2', k: 's', r: 0, n: 'سيف مكسور', v: { weapon: 'broken' } },
  { id: 's3', k: 's', r: 1, n: 'سيف عربي', v: { weapon: 'arab' } },
  { id: 's4', k: 's', r: 1, n: 'كاتانا', v: { weapon: 'katana' } },
  { id: 's5', k: 's', r: 1, n: 'سيف مسنّن', v: { weapon: 'saw' } },
  { id: 's6', k: 's', r: 2, n: 'سيف براسين', v: { weapon: 'twin' } },
  { id: 's7', k: 's', r: 2, n: 'هلال', v: { weapon: 'hilal' } },
  { id: 's8', by: { m: 240 }, k: 's', r: 3, n: 'شعاع القمر', v: { weapon: 'light' } },
  { id: 'k0', k: 'k', r: 0, n: 'عباءة الفارس', v: null },
  { id: 'k1', k: 'k', r: 0, n: 'بدون عباءة', v: { cape: 0 } },
  { id: 'k2', k: 'k', r: 0, n: 'عباءة قصيرة', v: { cape: [9, 8, .72, .40, .8] } },
  { id: 'k3', k: 'k', r: 1, n: 'وشاح طويل', v: { cape: 0, scarf: [['neck', [0, .05, -.1, 0, .2, -1], 13, 1.35, .11, .06, 3, 2.4], ['neck', [.05, .03, -.1, 0, 0, -1], 10, .9, .08, .05, 3.5, 2.2]] } },
  { id: 'k4', k: 'k', r: 1, n: 'عباءة ممزقة', v: { cape: [6, 12, 1.4, .42, .62], scarf: [['spine3', [.14, .1, -.13, 0, -1, -.4], 10, 1.25, .08, .02, 6, 1.8], ['spine3', [-.14, .1, -.13, 0, -1, -.4], 9, 1.0, .07, .02, 6, 1.6]] } },
  { id: 'k5', by: { b: 20 }, k: 'k', r: 2, n: 'بشت السلطان', v: { cape: [17, 14, 1.55, .6, 1.7] } },
  { id: 'k6', by: { s: 14 }, k: 'k', r: 3, n: 'جناحين الغراب', v: { cape: 0, wings: 1 } },
  { id: 'p0', k: 'p', r: 0, n: 'بدون رفيق', v: null },
  { id: 'p1', k: 'p', r: 1, n: 'غراب', v: { s: 'crow', sc: .30, w: 9 } },
  { id: 'p2', by: { w: 8 }, k: 'p', r: 1, n: 'خفاش', v: { s: 'bat', sc: .28, w: 15 } },
  { id: 'p3', k: 'p', r: 1, n: 'فراشة نور', v: { s: 'moth', sc: .20, w: 13, lt: 1 } },
  { id: 'p4', by: { b: 50 }, k: 'p', r: 2, n: 'صقر', v: { s: 'hawk', sc: .42, w: 5 } },
  { id: 'p5', k: 'p', r: 2, n: 'فانوس', v: { s: 'lamp', sc: .3, w: 0, lt: 1 } },
  { id: 'p6', by: { m: 150 }, k: 'p', r: 3, n: 'قمر صغير', v: { s: 'moon', sc: .26, w: 0, lt: 1 } },
  { id: 'f0', k: 'f', r: 0, n: 'بدون أثر', v: 0 },
  { id: 'f1', k: 'f', r: 0, n: 'دخان', v: 'smoke' },
  { id: 'f2', k: 'f', r: 1, n: 'شرار', v: 'spark' },
  { id: 'f3', k: 'f', r: 1, n: 'غبار القمر', v: 'dust' },
  { id: 'f4', k: 'f', r: 2, n: 'حبر', v: 'ink' },
  { id: 'f5', k: 'f', r: 2, n: 'نجوم', v: 'star' },
  { id: 'f6', by: { b: 90 }, k: 'f', r: 3, n: 'برق', v: 'bolt' },
  { id: 'm0', k: 'm', r: 0, n: 'ضربة القمر', v: 0 },
  { id: 'm1', k: 'm', r: 1, n: 'انفجار الحبر', v: 'ink' },
  { id: 'm2', k: 'm', r: 2, n: 'مطر النجوم', v: 'star' },
  { id: 'm3', by: { w: 12 }, k: 'm', r: 3, n: 'غضب السما', v: 'bolt' }];
export const item = id => ITEMS.find(i => i.id === id), base = { c: 'c0', s: 's0', k: 'k0', p: 'p0', f: 'f0', m: 'm0' };
export const look = eq => { const g = k => item(eq[k] || base[k])?.v || {}, c = g('c'), s = g('s'), k = g('k'), o = { ...c, ...s, ...k }; o.tails = [...(c.tails || []), ...(k.scarf || [])]; return o; };
export const perk = eq => item(eq.c || 'c0')?.pk || {};
// ───── أشكال الراس والسلاح والأجنحة. الجانب هو اللي ينشاف، فالشكل على محور z
const ext = (pts, th) => { const s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: false }).translate(0, 0, -th / 2).rotateX(HP); };
const curve = (L, w, bend, prof, n = 14) => { const a = [], b = []; for (let i = 0; i <= n; i++) { const t = i / n, c = bend * t * t, q = w * prof(t); a.push([c - q, L * t]); b.unshift([c + q, L * t]); } return [...a, ...b]; };
export function gear(K, { add, at, both, wp, tube, lathe, B }) {
  const H = K.helm, h = (g, y = 0, z = 0, rx = 0, s = 1) => add(g, B.head, at('head', 0, y, z, rx, 0, 0, s)), ball = (r, y, z, s) => h(new T.SphereGeometry(r, 12, 9), y, z, 0, s), ring = (r, t, y, z, rx = 0, s = 1) => h(new T.TorusGeometry(r, t, 5, 18).rotateX(HP), y, z, rx, s);
  if (H === 'shemagh') { h(lathe([[0, .285], [.07, .272], [.116, .21], [.134, .11], [.15, .0], [.185, -.10], [.225, -.19]]), 0, -.005, -.08, [.94, 1, 1.12]); ring(.112, .017, .225, -.012, -.14, [.96, 1, 1.12]); ring(.117, .017, .192, -.012, -.14, [.96, 1, 1.12]); add(tube([[0, -.02, .10], [.03, -.10, .15], [.05, -.24, .15], [.05, -.33, .12]], [.05, .06, .05, .01], 6), B.neck, at('neck', 0, .06, 0)); }
  if (H === 'kasa') { ball(.122, .11, .01, [.95, 1.1, 1.05]); h(new T.ConeGeometry(.40, .19, 22), .285, -.01, .06); h(new T.CylinderGeometry(.40, .39, .014, 22), .19, -.004, .06); add(lathe([[.10, .07], [.15, .02], [.185, -.05]]), B.neck, at('neck', 0, .02, 0)); }
  if (H === 'lady') { ball(.120, .125, .012, [.92, 1.12, 1.06]); ball(.112, .165, -.045, [.95, .95, 1.05]); ring(.118, .011, .185, .0, -.18, [.94, 1, 1.12]); h(new T.ConeGeometry(.024, .10, 4), .245, .115, .2); add(tube([[0, .19, -.10], [0, .23, -.16], [0, .20, -.20]], [.05, .055, .04], 7), B.head, at('head', 0, 0, 0)); }
  if (H === 'ninja') { ball(.128, .115, .008, [.92, 1.14, 1.08]); ring(.126, .018, .165, .004, -.08, [.94, 1, 1.1]); ball(.03, .15, -.135, [1, 1, 1]); add(lathe([[.095, .08], [.13, .02], [.15, -.05]]), B.neck, at('neck', 0, .01, 0)); }
  if (H === 'samurai') { h(lathe([[0, .275], [.05, .268], [.105, .225], [.13, .15], [.135, .09]]), 0, 0, 0, [.95, 1, 1.1]); h(lathe([[.135, .11], [.20, .05], [.255, -.045], [.275, -.10], [.255, -.09], [.13, .07]]), 0, -.025, -.1, [.92, 1, 1.0]); ball(.105, .06, .03, [.95, 1.1, 1]); h(new T.SphereGeometry(.022, 6, 5), .29, 0); both(s => add(tube([[s * .015, .20, .14], [s * .09, .31, .20], [s * .15, .45, .19], [s * .16, .55, .13]], [.022, .024, .017, .002], 6), B.head, at('head', 0, 0, 0))); h(new T.BoxGeometry(.05, .10, .02), .0, .14, .3); }
  if (H === 'beak') { ball(.122, .11, .0, [.95, 1.12, 1.05]); add(tube([[0, .11, .08], [0, .09, .19], [0, .04, .31], [0, -.05, .41]], [.075, .058, .034, .003], 8), B.head, at('head', 0, 0, 0)); h(new T.CylinderGeometry(.285, .285, .016, 22), .215, 0, -.06); h(lathe([[0, .20], [.09, .20], [.112, .16], [.125, .0]]), .215, 0, -.06); add(lathe([[.10, .09], [.17, .02], [.23, -.07]]), B.neck, at('neck', 0, .02, 0)); }
  if (H === 'wolfman') { ball(.125, .125, .0, [.95, 1.05, 1.12]); add(tube([[0, .125, .06], [0, .105, .17], [0, .09, .27], [0, .085, .315]], [.085, .062, .042, .02], 7), B.head, at('head', 0, 0, 0)); add(tube([[0, .05, .07], [0, .035, .17], [0, .035, .25]], [.05, .032, .012], 6), B.head, at('head', 0, 0, 0)); both(s => add(new T.ConeGeometry(.042, .19, 4), B.head, at('head', s * .065, .285, -.035, -.22, 0, s * -.16))); for (const [y, z, r] of [[.22, -.12, -2.1], [.13, -.16, -2.3], [.03, -.17, -2.5], [-.06, -.16, -2.7]]) h(new T.ConeGeometry(.055, .19, 4), y, z, r); }
  if (H === 'jinn') { h(lathe([[0, .26], [.06, .25], [.11, .2], [.125, .1], [.115, .0], [.09, -.05]]), 0, .015, 0, [.95, 1, 1.12]); h(new T.ConeGeometry(.05, .16, 5), -.05, .10, 2.6); both(s => add(tube([[s * .07, .20, .06], [s * .13, .28, .14], [s * .17, .42, .16], [s * .15, .55, .06], [s * .12, .60, -.06]], [.042, .042, .033, .02, .002], 7), B.head, at('head', 0, 0, 0))); }
  // السيوف: نفس المدى للكل، الشكل بس
  const W = K.weapon, hilt = (g = .15) => { wp(new T.CylinderGeometry(.014, .016, .26, 6).rotateX(HP).translate(0, 0, -.03)); wp(new T.SphereGeometry(.028, 7, 5).translate(0, 0, -.17)); if (g) wp(tube([[-g, 0, .13], [-.05, 0, .11], [.05, 0, .11], [g, 0, .13]], [.010, .018, .018, .010], 5)); }, bl = (p, z = .11, l = .85) => { wp(ext(p, .012).translate(0, 0, z)); wp(ext(p.map(([x, y]) => [x, y]), .016).scale(1, .55, .95).translate(0, 0, z + .02), l); };
  if (W === 'broad') { hilt(.17); bl(curve(1.0, .072, 0, t => t < .82 ? 1 - .12 * t : (1 - t) / .18 * .9), .11, .5); }
  if (W === 'broken') { hilt(.13); bl([[-.036, 0], [-.034, .66], [-.012, .60], [.004, .71], [.018, .63], [.034, .80], [.036, 0]]); wp(ext([[-.02, .86], [.0, 1.0], [.02, .90]], .012).translate(0, 0, .11), .85); }
  if (W === 'arab') { hilt(.09); wp(tube([[-.02, 0, -.12], [-.06, 0, -.17], [-.09, 0, -.16]], [.016, .02, .008], 6)); bl(curve(1.04, .038, .26, t => t < .7 ? .8 + .5 * t : (1 - t) / .3 * 1.15)); }
  if (W === 'katana') { wp(new T.CylinderGeometry(.015, .016, .34, 6).rotateX(HP).translate(0, 0, -.06)); wp(new T.CylinderGeometry(.05, .05, .012, 12).rotateX(HP).translate(0, 0, .10)); bl(curve(1.12, .022, .12, t => t < .92 ? 1 : (1 - t) / .08), .11, .95); }
  if (W === 'saw') { hilt(.16); const p = [[-.045, 0]]; for (let i = 0; i < 8; i++) p.push([-.045, .08 + i * .105], [-.095 + i * .004, .10 + i * .105]); p.push([0, 1.02], [.04, .85], [.042, 0]); bl(p, .11, .55); }
  if (W === 'twin') { hilt(0); bl(curve(.98, .034, .05, t => t < .82 ? 1 : (1 - t) / .18)); const q = curve(.62, .030, .05, t => t < .8 ? 1 : (1 - t) / .2); wp(ext(q, .012).rotateY(PI).translate(0, 0, -.18)); }
  if (W === 'hilal') { hilt(0); const p = []; for (let i = 0; i <= 16; i++) { const a = -1.95 + i / 16 * 3.9; p.push([Math.sin(a) * .34, .66 + Math.cos(a) * .40]); } for (let i = 16; i >= 0; i--) { const a = -1.95 + i / 16 * 3.9; p.push([Math.sin(a) * .34 * .86, .56 + Math.cos(a) * .36]); } wp(ext(p, .014).translate(0, 0, .08)); wp(new T.CylinderGeometry(.014, .014, .85, 6).rotateX(HP).translate(0, 0, .5)); }
  if (W === 'light') { hilt(.10); wp(new T.CylinderGeometry(.016, .026, .98, 8).rotateX(HP).translate(0, 0, .62), 2); wp(new T.SphereGeometry(.026, 7, 5).translate(0, 0, 1.11), 2); }
  if (K.wings) for (const s of [1, -1]) { const P = [[0, .10], [-.16, .30], [-.42, .52], [-.74, .62], [-1.0, .56], [-.88, .44], [-.98, .36], [-.80, .28], [-.88, .16], [-.68, .12], [-.72, -.02], [-.52, -.02], [-.52, -.18], [-.34, -.12], [-.28, -.26], [-.12, -.12]], q = new T.Shape(); P.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); add(new T.ExtrudeGeometry(q, { depth: .012, bevelEnabled: false }).rotateY(-HP + s * .42), B.spine3, at('spine3', s * .05, .06, -.12, 0, 0, 0, 1)); }
}
// ───── الرفيق
const SH = { crow: [[[.9, .02], [.62, .12], [.3, .16], [-.35, .06], [-1.0, .16], [-.95, -.04], [-.3, -.14], [.35, -.12], [.62, -.02]], [[.22, 0], [.05, .75], [-.25, 1.15], [-.38, .92], [-.52, .98], [-.55, .7], [-.68, .66], [-.5, .3], [-.28, 0]]], bat: [[[.42, .06], [.36, .34], [.2, .2], [.05, .22], [-.1, .36], [-.16, .06], [-.3, -.2], [0, -.12], [.3, -.14]], [[.24, 0], [.42, .6], [.2, 1.25], [.05, .9], [-.22, 1.05], [-.24, .66], [-.52, .6], [-.3, .25], [-.22, 0]]], moth: [[[.5, .05], [.2, .07], [-.6, .05], [-.6, -.05], [.2, -.07], [.5, -.05]], [[.3, 0], [.75, .7], [.45, 1.05], [0, .75], [-.35, .95], [-.7, .6], [-.3, 0]]], hawk: [[[.82, -.02], [.72, .10], [.5, .16], [.1, .15], [-.5, .06], [-1.05, .14], [-1.1, -.10], [-.4, -.13], [.3, -.14], [.62, -.02]], [[.3, 0], [.28, .7], [0, 1.45], [-.12, 1.2], [-.24, 1.3], [-.3, 1.02], [-.42, 1.08], [-.46, .7], [-.55, .4], [-.4, 0]]], lamp: [[[-.3, .42], [0, .72], [.3, .42], [.3, .34], [.24, .34], [.3, -.4], [.36, -.5], [-.36, -.5], [-.3, -.4], [-.24, .34], [-.3, .34]]], moon: [Array.from({ length: 31 }, (_, i) => { const u = i < 17, a = u ? -2.3 + i / 16 * 4.6 : 2.3 - (i - 17) / 13 * 4.6; return u ? [-Math.cos(a) * .8, Math.sin(a) * .8] : [-Math.cos(a * .82) * .62 + .30, Math.sin(a * .98) * .66]; })] };
export const shapes = v => SH[v.s];
export class Pet { constructor(scene, v, glow) { this.v = v; const g = this.g = new T.Group(), S = SH[v.s], mk = p => { const s = new T.Shape(); p.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return new T.ShapeGeometry(s); }, lit = /moth|moon/.test(v.s), m = this.mt = new T.MeshBasicMaterial({ color: lit ? 0xffffff : 0x020202, side: T.DoubleSide }); this.b = new T.Mesh(mk(S[0]), m); g.add(this.b); this.wg = S[1] ? [1, -1].map(q => { const w = new T.Mesh(mk(S[1]), m); w.position.z = q * .04; g.add(w); return w; }) : []; if (v.lt) { const s = new T.Sprite(new T.SpriteMaterial({ map: glow(), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); const k = v.s === 'moon' ? 3.4 : 3; s.scale.set(k, k, 1); s.material.opacity = .6; s.renderOrder = 7; this.s = s; g.add(s); } g.scale.setScalar(v.sc); g.traverse(o => { o.frustumCulled = false; }); scene.add(g); this.t = 0; this.x = this.y = 0; this.fr = 1; this.d = 1; }
  tick(dt, h, f, P) { this.t += dt; const t = this.t, v = this.v, tx = h.x - f * (.75 + .15 * Math.sin(t * .9)), ty = h.y + 2.12 + .14 * Math.sin(t * 1.7), k = 1 - Math.exp(-4.2 * dt), ox = this.x; if (this.fr || Math.hypot(tx - this.x, ty - this.y) > 9) { this.x = tx; this.y = ty; this.fr = 0; } else { this.x += (tx - this.x) * k; this.y += (ty - this.y) * k; } const vx = dt > 0 ? (this.x - ox) / dt : 0; if (Math.abs(vx) > .8) this.d = Math.sign(vx); else this.d = f; this.g.position.set(this.x, this.y, -.35 + .25 * Math.sin(t * .8)); this.sd = (this.sd ?? 1) + (this.d - (this.sd ?? 1)) * (1 - Math.exp(-9 * dt)); this.g.scale.set(v.sc * (Math.abs(this.sd) < .15 ? .15 : this.sd), v.sc, v.sc); this.b.rotation.z = v.w ? .06 * Math.sin(t * 3) : .16 * Math.sin(t * 1.6); const sp = v.w * (1 + Math.min(.5, Math.abs(vx) * .07)), a = Math.sin(t * sp) * (v.s === 'hawk' ? .45 : .85); this.wg.forEach((w, i) => { w.rotation.x = (i ? -1 : 1) * (.55 + a * .9); }); if (this.s) this.s.material.opacity = .5 + .12 * Math.sin(t * 3); if (v.lt && Math.random() < dt * 7) P.add(this.x, this.y, -.2, 0, -.3, 0, .7, .035, .6, 1, 0, 0, 1, 0); }
  free() { this.g.removeFromParent(); this.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); } }
// ───── أثر الحركة وضربة القمر
const R = Math.random, v = () => R() * 2 - 1;
export function trailFx(k, P, x, y, sl, mv, f) { if (!k || !sl && R() > mv * .8) return; const px = x + (sl ? f * (.5 + R() * 1.3) : -f * .15 + v() * .2), py = y + (sl ? .4 + R() * 1.4 : R() * 1.3), n = sl ? 4 : 2; for (let i = 0; i < n; i++) { if (k === 'smoke') P.smoke(px, py, 0, 1, .6); if (k === 'spark') P.add(px, py, v() * .3, v() * 2, 1 + R() * 2, v(), .35 + R() * .4, .07, 1, 1, 0, -7, .5, 0); if (k === 'dust') P.add(px, py, v() * .4, v() * .3, .25 + R() * .3, 0, .8 + R() * .6, .12 + R() * .14, .7, 1, 1, 0, 1, .08); if (k === 'ink') P.add(px, py, v() * .3, v() * 1.6, R() * 2, v(), .7 + R() * .4, .07 + R() * .13, 1, 0, 0, -9, .3, 0); if (k === 'star' && R() < .7) { const l = .5 + R() * .5, q = [px + v() * .3, py + v() * .3]; P.add(q[0], q[1], 0, 0, .1, 0, l, .15, 1, 1, 0, 0, 1, -.1); for (const [a, b] of [[.1, 0], [-.1, 0], [0, .1], [0, -.1]]) P.add(q[0] + a, q[1] + b, 0, 0, .1, 0, l * .8, .06, .9, 1, 0, 0, 1, 0); } if (k === 'bolt' && R() < .45) { let a = px, b = py; for (let j = 0; j < 16; j++) { P.add(a, b, 0, 0, 0, 0, .12 + R() * .06, .06, 1, 1, 0, 0, 1, 0); a += v() * .08; b -= .045; } } } }
export function moonFx(k, P, x, y, hit) { if (!k) return; if (k === 'ink') { for (let i = 0; i < (hit ? 34 : 2); i++) P.add(x + v() * .5, y + 1 + v() * .6, v() * .5, v() * (hit ? 8 : 2), 1 + R() * (hit ? 7 : 2), v() * 5, .8 + R() * .7, .10 + R() * .24, 1, 0, 0, -11, .4, 0); } if (k === 'star') for (let i = 0; i < (hit ? 26 : 1); i++) { const a = x + v() * 5, b = y + 2.2 + R() * 3; for (let j = 0; j < 7; j++) P.add(a + j * .09, b + j * .22, v() * .3, -2.4, -6.5, 0, .75, .11 - j * .012, 1 - j * .12, 1, 0, 0, 0, 0); } if (k === 'bolt') for (let i = 0; i < (hit ? 3 : R() < .22 ? 1 : 0); i++) { let a = x + v() * (hit ? 1.2 : 4), b = y + 7; while (b > y) { P.add(a, b, v() * .1, 0, 0, 0, .18 + R() * .05, .09, 1, 1, 0, 0, 1, 0); a += v() * .09; b -= .055; } P.spark(a, y + .1, 0, 0, 0, 10); } }
export const HERO = { look: 1, helm: 'knight', weapon: 'sword', len: 1.0, lum: .9, pads: 1, cape: [13, 12, 1.32, .40, 1.05], plume: 1, eyes: 1 };
