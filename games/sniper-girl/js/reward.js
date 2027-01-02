// مكافأة البقاء: ربط اللعبة بالنادي المشترك (../shared/club.js). قطعة لكل 10 ثواني لعب، والخادم هو اللي يحسب.
// قطع النادي شكل بس (نقشة سلاح، لبس، أثر طلقة)، وما تتحول لفلوس المهمات.
import { MISSIONS, CHAPTERS, CH } from './chapters.js';
import { RIFLES, load, lacks, wrap } from './arsenal.js';
const $ = i => document.getElementById(i), K = window.CLUB;
let G = null;
const auto = n => !n || /^(قناص|Sniper) \d+$/.test(n);
// النتيجة: أساس المهمة، وفوقه السرعة والدقة والهيدشوت. أعلى حد لها في الخادم hj_club_sniper
export const score = (i, o) => { const c = v => Math.max(0, Math.min(1, v || 0)); return Math.round((400 + 60 * (MISSIONS[i].ch || 0)) * (1 + .4 * c((60 - o.t) / 45) + .3 * c(o.par / Math.max(1, o.used)) + .3 * c(o.heads / Math.max(1, o.kills)))); };
// تحدي اليوم وتحدي الأخويا: السلاح علينا، ونفس السلاح للكل
export function loan(m) { const Z = { muzzle: 0, scope: 0, mag: 0, stock: 0, bolt: 0 }; for (const id of ['classic', 'ranger', 'heavy', 'falcon', 'ghost', 'scout']) for (const f of [{}, { scope: 1 }, { scope: 2 }, { muzzle: 2 }, { muzzle: 2, scope: 1 }]) { if (RIFLES[id].sil && f.muzzle || RIFLES[id].zoom > 3 && f.scope === 1 || id === 'scout' && f.scope) continue; const q = { ...Z, ...f }; if (!lacks(m, id, q).length && load(id, q).range >= (m.max || 0)) return { id, f: { ...q, skin: RIFLES[id].col } }; } return { id: 'classic', f: { ...Z, skin: 0 } }; }
export const num = m => /^m\d+$/.test(m || '') && MISSIONS[+m.slice(1)] ? +m.slice(1) : -1;
const nameOf = i => MISSIONS[i] ? `${MISSIONS[i].n}${i < CH ? '، التدريب' : `، الفصل ${MISSIONS[i].ch}: ${CHAPTERS[MISSIONS[i].ch - 1].n}`}` : '';
export const tint = () => { const c = K?.item('tracer') || ['#fff0dc']; return [c[0], c[1] || c[0]]; };
export const wear = () => K?.item('wear');
export function initReward(g) {
  G = g; if (!K) return;
  K.init({ game: 'sniper', title: 'Sniper Girl', url: 'https://allawi951.github.io/leesho/games/sniper-girl/', dare: 'نفس المهمة', pillIn: $('cpill'), pill: 'position:static', css: { '--a': '#ffb52e', '--ink': '#1b1433', '--bg': '#1b1433', '--cb': '#ffffff12', '--eb': '#ffffff12', '--ep': '10px' },
    modeName: m => nameOf(num(m)), dailyText: 'مهمة وحدة، والسلاح المناسب علينا.', duelText: 'بتلعب نفس المهمة، والسلاح المناسب علينا.',
    playing: () => G.playing(), name: () => auto(G.S.nm) ? '' : G.S.nm, setName: n => { if (auto(G.S.nm)) { G.S.nm = n.slice(0, 12); G.keep(); } },
    play: r => { const i = num(r?.mode); if (i < 0) return G.menu(); G.start(i, r); }, equip: e => { wrap(K.item('wrap') || null); G.dress(); void e; }, click: () => G.fx('ui'), sound: k => G.fx(k === 'box' ? 'win' : k === 'got' ? 'star' : 'coin'), changed: s => { const b = $('clN'); if (!b) return; b.textContent = s ? s.coins.toLocaleString('en-US') : ''; $('clB').classList.toggle('hot', !!s?.box?.ready); $('clS').textContent = !s ? 'قطعة كل 10 ثواني' : s.box?.ready ? 'صندوقك جاهز' : 'قطعة'; } });
  K.card($('clubM')); K.endCard($('clubE')); }
export const free = i => K?.free('m' + i, 1), clear = () => G && K?.clear(), busy = () => !!K?.sheet, again = () => K?.again(), redo = back => K ? K.redo(back) : back();
export const done = (i, o) => K?.finish({ score: o.win ? score(i, o) : 0, secs: Math.max(1, o.t), best: o.best || 0, nb: o.nb, can: 1 });
export const plain = () => { if (K?.item('wrap')) K.unequip('wrap', () => { wrap(null); G.dress(); }); };

