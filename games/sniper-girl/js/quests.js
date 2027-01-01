// التحديات اليومية والأسبوعية: تتبدل حسب التاريخ، وتنحفظ على الجهاز مع المحفظة
import { MISSIONS, CH } from './chapters.js';
import { owns, RIFLES, earn, load } from './arsenal.js';
const open = (s, k) => MISSIONS.some((m, i) => i >= CH && m.need?.includes(k) && (s.stars[i] || s.stars[i - 1] || i === CH));
const D = [
  { id: 'win2', t: 'افوز بمهمتين', n: 2, p: 200, f: e => e.win }, { id: 'hs3', t: 'ثلاث هيدشوت', n: 3, p: 200, f: e => e.win ? e.heads : 0 }, { id: 'star2', t: 'ثلاث نجوم في مهمتين', n: 2, p: 300, f: e => e.st === 3 },
  { id: 'loud', t: 'افوز بمهمة تحتاج كاتم، وسلاحك صوته عالي', h: 'اقتل الأسرع أول، والبطيء آخر واحد', n: 1, p: 600, f: e => e.win && e.need.includes('silent') && !e.gun.sil, ok: s => open(s, 'silent'), go: 'silent' }, { id: 't25', t: 'خلّص مهمة في أقل من 25 ثانية', n: 1, p: 300, f: e => e.win && e.ch && e.time < 25 },
  { id: 'nob', t: 'افوز بمهمة بدون ما تحبس نفسك', n: 1, p: 250, f: e => e.win && e.ch && !e.held }, { id: 'dbl', t: 'طيّح اثنين بطلقة وحدة', n: 1, p: 400, f: e => e.dbl }, { id: 'far', t: 'صيد هدفين من أبعد من 290 متر', n: 2, p: 250, f: e => e.win ? e.far : 0, ok: s => s.stars[CH + 7] }, { id: 'zoom', t: 'افوز بمهمة بدون زر التقريب', n: 1, p: 250, f: e => e.win && e.ch && !e.zoomed },
  { id: 'miss', t: 'خلّص مهمتين وما تضيع ولا طلقة', n: 2, p: 350, f: e => e.win && e.ch && e.used <= e.kills }, { id: 'iron', t: 'افوز بمهمتين بسلاح بدون منظار', n: 2, p: 400, f: e => e.win && e.gun.iron, ok: () => owns('scout') }, { id: 'pvp', t: 'العب مواجهة قناصين', h: 'أونلاين أو ضد الكمبيوتر', n: 1, p: 250, f: e => e.duel, go: 'duel' }, { id: 'odd', t: 'افوز بمهمة وسلاحك مو مناسب لها', n: 1, p: 450, f: e => e.win && e.odd, ok: s => open(s, 'silent') }];
const Wk = [
  { id: 'w12', t: 'افوز بـ12 مهمة', n: 12, p: 1000, f: e => e.win }, { id: 'hs15', t: '15 هيدشوت', n: 15, p: 1000, f: e => e.win ? e.heads : 0 }, { id: 'st20', t: 'اجمع 20 نجمة', n: 20, p: 1200, f: e => e.st }, { id: 'loud3', t: 'افوز 3 مرات بسلاح عالي في مهمات الكاتم', h: 'الخطة: حدد الأسرع واقتله أول', n: 3, p: 1800, f: e => e.win && e.need.includes('silent') && !e.gun.sil, ok: s => open(s, 'silent'), go: 'silent' },
  { id: 't5', t: 'خمس مهمات كل وحدة أقل من 30 ثانية', n: 5, p: 1200, f: e => e.win && e.ch && e.time < 30 }, { id: 'pvp3', t: 'افوز بثلاث مواجهات أونلاين', n: 3, p: 1800, f: e => e.duel && e.win && e.online, go: 'duel' }, { id: 'miss6', t: 'ست مهمات بدون طلقة ضايعة', n: 6, p: 1200, f: e => e.win && e.ch && e.used <= e.kills }, { id: 'far10', t: 'عشر أهداف من أبعد من 290 متر', n: 10, p: 1200, f: e => e.win ? e.far : 0, ok: s => s.stars[CH + 7] }, { id: 'odd4', t: 'افوز 4 مرات بسلاح مو مناسب', n: 4, p: 1600, f: e => e.win && e.odd, ok: s => open(s, 'silent') }];
let S, keep;
const day = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }, week = () => Math.floor((day() + 4) / 7);
const pick = (pool, seed) => { let s = seed * 7919 + 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, L = pool.filter(q => !q.ok || q.ok(S)).map(q => [r(), q]).sort((a, b) => a[0] - b[0]).slice(0, 3); return L.map(([, q]) => ({ id: q.id, k: 0, got: 0 })); };
export function roll() { const q = S.q ||= {}; if (q.d !== day()) { q.d = day(); q.D = pick(D, q.d); } if (q.w !== week()) { q.w = week(); q.W = pick(Wk, q.w + 50000); } keep(); return q; }
export function initQuests(save, k) { S = save; keep = k; }
// نهاية كل مهمة أو مواجهة. يرجع أسماء التحديات اللي خلصت الحين
export function track(e) { const q = roll(), out = []; for (const [L, P] of [[q.D, D], [q.W, Wk]]) for (const x of L) { const d = P.find(p => p.id === x.id); if (!d || x.k >= d.n) continue; x.k = Math.min(d.n, x.k + Number(d.f(e) || 0)); if (x.k >= d.n) out.push(d.t); } keep(); return out; }
export const quests = () => { const q = roll(), m = (L, P) => L.map(x => ({ ...P.find(p => p.id === x.id), ...x })); return { D: m(q.D, D), W: m(q.W, Wk) }; };
export const waiting = () => { const q = quests(); return [...q.D, ...q.W].filter(x => x.k >= x.n && !x.got).length; };
export function claim(w, id) { const q = roll(), x = q[w].find(x => x.id === id), d = (w === 'D' ? D : Wk).find(p => p.id === id); if (!x || x.got || x.k < d.n) return 0; x.got = 1; earn(d.p); return d.p; }
export const until = w => { const n = new Date(), e = new Date(n.getFullYear(), n.getMonth(), n.getDate() + (w === 'D' ? 1 : 7 - n.getDay())), h = Math.round((e - n) / 36e5); return h > 47 ? Math.round(h / 24) + ' أيام' : h > 1 ? h + ' ساعة' : 'أقل من ساعة'; };
// أنسب مهمة مفتوحة للتحدي
export const target = k => { let b = -1; MISSIONS.forEach((m, i) => { if (i >= CH && m.need?.includes(k) && (S.stars[i] || S.stars[i - 1] || i === CH) && (b < 0 || (S.stars[i] || 0) < (S.stars[b] || 0))) b = i; }); return b; };
void RIFLES; void load;
