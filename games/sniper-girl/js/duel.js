// مواجهة قناصين، واللعب بين جهازين مباشرة عن طريق القناة. ساحتين:
// السهلة: سطحين قريبين، التصويب على الخصم مباشرة، السلاح نفسه للاثنين، والاختباء تلقائي بعد كل طلقة. والمحترفين: 8 أسطح، تتحرك وتتخبى وتنتقل بيدك.
// المستوى من 1 إلى 10 محفوظ بالجهاز (S.dl.l)، ومن 6 وفوق محترفين. والكمبيوتر يلعب بنفس المستوى.
// اللي يطلق يحسب إصابته على جهازه، واللي ينصاب يحسب دمه وعدد مرات سقوطه ويرسلها.
import * as THREE from './three.js';
import { V, clamp, lerp, damp, rnd, TAU, part, merge, box, prop, ink, scene } from './gl.js';
import { Actor } from './people.js';
import { FX } from './targets.js';
import { RIFLES, load, earn } from './arsenal.js';
import { channel, code } from './net.js';
import { track } from './quests.js';
const $ = i => document.getElementById(i), COOL = 12, EYE = 1.41, LOW = .78, RUN = 2.5;
// x من وإلى، الارتفاع، z مكان الوقوف، واتجاه الحافة (-1 يعني تطل لجهة سالب z)
const R = [[19.6, 53.6, 45, -285.4, 1], [72.7, 102.7, 44, -275.5, 1], [-108.4, -75.6, 40.6, -59.4, -1], [-106.9, -77.1, 34.6, -260.6, 1], [-60.9, -31.1, 14.8, -107, -1], [-17.3, 17.3, 15.8, -103.9, -1], [31.9, 60.1, 33.6, -58.5, -1], [75, 109, 15.2, -104.4, -1],
  [-16.4, 16.4, 48.2, -445.1, 1], [-61.8, -30.2, 48.1, -383.2, -1], [168.8, 199.2, 37, -538.7, 1], [122.8, 153.2, 37.2, -475.6, -1], [213.3, 246.7, 48.2, -446, 1], [216.1, 243.9, 43, -381.5, -1]].map(([a, b, y, z, d], i) => ({ i, c: (a + b) / 2, h: (b - a) / 2 - 1.6, y, z, d, wz: z + d * .62, cov: i > 7 ? [] : [(b - a) * -.22, (b - a) * .22] }));
const EZ = [[8, 9, 'day'], [10, 11, 'sunset'], [12, 13, 'dawn']], ARENA = { e: { n: 'الساحة السهلة', goal: 3, time: 120 }, p: { n: 'ساحة المحترفين', goal: 5, time: 180 } }, HIDE = 1.9, PRO = 6;
const CW = .85, WH = 1.02, CH2 = 2.35, num = (v, a, b, d = 0) => Number.isFinite(+v) ? clamp(+v, a, b) : d;
let G, set3, ch = null, lob = null, D = null, tm = [], pick = '';
export function initDuel(g) { G = g; g.duelPage = page; g.duelLeave = leave; }
function build() { const g = []; for (const r of R) { const w = r.h * 2 + 2.4, t = .3; g.push(part(box(w, WH, t), '#6d5a70', { at: [r.c, r.y + WH / 2, r.wz] }), part(box(w + .2, .10, t + .16), '#a58c92', { at: [r.c, r.y + WH, r.wz] })); for (const x of r.cov) g.push(part(box(CW * 2, CH2, .9), '#7d6670', { at: [r.c + x, r.y + CH2 / 2, r.wz + r.d * .1] }), part(box(CW * 2 + .25, .16, 1.15), '#4a4060', { at: [r.c + x, r.y + CH2 + .06, r.wz + r.d * .1] }), part(box(CW * 1.3, .10, .92), '#ffb52e', { at: [r.c + x, r.y + 1.75, r.wz + r.d * .11], e: .5 })); } const o = new THREE.Group(), m = merge(g); for (const q of [prop, ink]) { const a = new THREE.Mesh(m, q); a.castShadow = q === prop; a.receiveShadow = true; o.add(a); } scene.add(o); return o; }
// الطلقة تعدي الجدار؟ نحسب ارتفاعها ومكانها عند خط الجدار
const walled = (r, a, b) => { const u = (r.wz - a.z) / (b.z - a.z); if (!(u > 0 && u < 1)) return false; const y = a.y + (b.y - a.y) * u - r.y, x = a.x + (b.x - a.x) * u - r.c; return y < WH || y < CH2 && r.cov.some(c => Math.abs(x - c) < CW); };
const posOf = (s, o = V()) => { const r = R[s.r]; return o.set(r.c + s.x, r.y, r.z); };
export const mine = () => posOf(D.me), eyeH = () => lerp(EYE, LOW, D?.ck || 0);
// ===== المستوى =====
// الجديد ياخذ أول 3 مواجهات ضد الكمبيوتر، ومنها نعرف مستواه. اللي خلّص مهمات كثيرة يبدأ أعلى شوي
const lv = () => G.S.dl ||= { l: 2 + Math.min(2, Object.values(G.S.stars).filter(Boolean).length / 20), n: 0, b: 0, f: 0 }, arenaOf = l => l >= PRO ? 'p' : 'e', num1 = l => Math.floor(l + 1e-6);
function rate(win, tie, gap) {
  const s = lv(), a = s.ar || arenaOf(s.l), l0 = num1(s.l), pl = s.n < 3; s.n++; if (!tie) s.l = clamp(s.l + (win ? pl ? gap > 1 ? 1.5 : 1 : .6 : pl ? -1 : -.5), 1, 10);
  // ما ينقلك بين الساحتين على كل خسارة: تطلع عند 6 وتنزل تحت 5
  const b = a === 'p' ? s.l < PRO - 1 ? 'e' : 'p' : s.l >= PRO ? 'p' : 'e', l1 = num1(s.l); s.ar = b; G.keep();
  if (s.n < 3) return `باقي ${3 - s.n === 1 ? 'مواجهة وحدة' : 'مواجهتين'} ونعرف مستواك`; if (s.n === 3) return `مستواك ${l1} من 10، وساحتك ${ARENA[b].n}`;
  return b !== a ? b === 'p' ? 'طلعت لساحة المحترفين!' : 'رجعت للساحة السهلة. خذ راحتك وارجع أقوى' : l1 > l0 ? `طلع مستواك إلى ${l1}` : l1 < l0 ? `نزل مستواك إلى ${l1}` : `مستواك ${l1} من 10`;
}
const myArena = () => lv().ar || arenaOf(lv().l);
// السلّم: عشر خصوم من الكمبيوتر، كل واحد أصعب من اللي قبله
const LAD = [['المستجد', '#7ec8e3', '#3a3f58'], ['الصبور', '#86c96b', '#5a3a28'], ['الخفيف', '#ffb52e', '#1e1c26'], ['الحارس', '#b06fd0', '#e8d9b0'], ['الصقّار', '#e0703a', '#7a2f2f'], ['الظل', '#4a4f72', '#14141c'], ['السريع', '#ffe04a', '#c8503c'], ['العين', '#3fb8a8', '#f0eaf6'], ['الكتوم', '#2f5fa8', '#9fb4d8'], ['الأسطورة', '#c8303c', '#ffd45c']];
// ===== الصفحة =====
const nm = () => { const s = G.S.nm || (G.S.nm = (LANG.en ? 'Sniper ' : 'قناص ') + (100 + rnd() * 900 | 0)); return s; }, clean = s => String(s || '').replace(/[<>&"'\u0000-\u001f\u200e\u200f\u202a-\u202e]/g, '').trim().slice(0, 12) || (LANG.en ? 'Sniper' : 'قناص');
const say = (t, html) => { const e = $('dM'); if (e) e[html ? 'innerHTML' : 'textContent'] = t; };
function page(msg = '') {
  const s = lv(), my = myArena(), g = load(); pick ||= my; const seg = () => ['e', 'p'].map(a => `<button type="button" data-ar="${a}" aria-pressed="${a === pick}">${a === 'e' ? 'سهلة' : 'محترفين'}</button>`).join(''), info = () => pick === 'e' ? 'صوّب على خصمك مباشرة وأطلق، والاختباء تلقائي. أول واحد يوصل 3.' : 'ترفع حسب المسافة، وتتحرك وتتخبى وتنتقل بيدك، بسلاحك. أول واحد يوصل 5.';
  $('duel').innerHTML = `<button type="button" class="big" id="dQ"><span>العب الحين</span> <small>${s.n < 3 ? `باقي ${s.n === 2 ? 'مواجهة وحدة' : s.n ? 'مواجهتين' : '3 مواجهات'} ونعرف مستواك` : `مستواك ${num1(s.l)} من 10 · ${ARENA[my].n}`}</small></button><p id="dM" role="status"></p>
  <div class="two"><div class="card"><h3>مع خويك</h3><div class="seg" id="dA">${seg()}</div><p class="desc" id="dI">${info()}</p><button type="button" class="line" id="dC">افتح غرفة</button><form id="dF"><input id="dK" maxlength="5" autocomplete="off" autocapitalize="characters" dir="ltr" placeholder="الكود" aria-label="كود الغرفة"><button class="line">ادخل</button></form><p class="desc">إذا واحد منكم أقوى بكثير، الثاني ياخذ قلب زيادة ومساعدة بالتصويب، ويبان لكم الاثنين.</p></div>
  <div class="card"><h3>لحالك</h3><p class="desc">عشر خصوم من الكمبيوتر. أول 5 في الساحة السهلة، والباقين محترفين.</p><div class="lad" id="dLd">${LAD.map((o, i) => `<button type="button" data-l="${i + 1}" ${i > s.b ? 'disabled' : ''} class="${i < s.b ? 'ok' : i === s.b ? 'nx' : ''}"><i style="background:${o[1]}">${i + 1}</i><b>${o[0]}</b><small>${i < s.b ? 'فزت عليه' : i > s.b ? 'مقفول' : `الجائزة ${prize(i + 1)}`}</small></button>`).join('')}</div><label for="dN">اسمك في الأونلاين</label><input id="dN" maxlength="12" autocomplete="off"><p class="desc">سلاحك في المحترفين: <b>${g.n}</b></p></div></div>`;
  $('dN').value = nm(); say(msg); $('dN').oninput = () => { G.S.nm = clean($('dN').value); G.keep(); }; $('dQ').onclick = quick;
  $('dA').onclick = e => { const a = e.target.dataset.ar; if (!a) return; if (ch) { stop(); say(''); } pick = a; G.fx('ui'); $('dA').innerHTML = seg(); $('dI').textContent = info(); };
  $('dLd').onclick = e => { const b = e.target.closest('[data-l]'); if (!b || b.disabled) return; stop(); G.fx('ui'); ladder(+b.dataset.l); }; $('dLd').querySelector('.nx')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  $('dC').onclick = () => { const c = code(5); G.fx('ui'); room(c, { ar: pick }); say(`كود غرفتك <b dir="ltr" class="code">${c}</b> <button type="button" class="line" id="dS">أرسل الرابط لخويك</button><span>نبدأ أول ما يدخل.</span>`, 1); $('dS').onclick = () => share(c); };
  $('dF').onsubmit = e => { e.preventDefault(); const c = $('dK').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length !== 5) { say('الكود 5 خانات'); return; } room(c, {}); say('ندخل الغرفة...'); tm.push(setTimeout(() => { if (!D) say('ما فيه أحد بهالغرفة. تأكد من الكود'); }, 7000)); };
}
const prize = l => 100 + l * 50;
// رابط الغرفة: خويك يضغطه وتفتح له المواجهة والكود مكتوب
async function share(c) { const u = location.origin + location.pathname + '?' + (LANG.en ? 'lang=en&' : '') + 'duel=' + c, t = LANG.en ? 'Play me in Sniper Girl' : 'تعال واجهني في Sniper Girl'; try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ text: t, url: u }); else { await navigator.clipboard.writeText(u); G.toast('نسخنا الرابط. الصقه لخويك'); } } catch (e) { if (e.name !== 'AbortError') G.toast('ما قدرنا ننسخ الرابط. أرسل له الكود'); } }
export function invite() { const q = new URLSearchParams(location.search), c = (q.get('duel') || '').toUpperCase(); if (!/^[A-Z0-9]{5}$/.test(c)) return ''; q.delete('duel'); history.replaceState(null, '', location.pathname + (q.size ? '?' + q : '')); return c; }
export function invited(c) { $('dK').value = c; say('خويك يناديك للمواجهة. اضغط «ادخل»'); $('dF').classList.add('hot'); $('dF').scrollIntoView({ block: 'center' }); }
const stop = () => { tm.forEach(clearTimeout); tm = []; clearInterval(lob?.iv); lob?.close(); lob = null; ch?.close(); ch = null; };
export function leave() { const d = D; if (d && !d.over && d.q && d.t > 10) rate(false, false, 0); if (d && ch && !d.bot) ch.send({ k: 'bye', f: d.id }); stop(); d?.end?.(); D = null; if (set3) set3.visible = false; document.body.classList.remove('dl', 'ez'); }
function ladder(l) { begin({ id: 'BOT', n: LAD[l - 1][0], bot: 1, l, lad: l }, 'ME', { ar: arenaOf(l) }); }
// ندوّر خصم من نفس الساحة وقريب من المستوى، وبعد 4 مرات نقبل أي مستوى بالساحة. ما لقينا؟ تبدأ مع الكمبيوتر بمستواك ونكمل ندوّر
function quick() {
  stop(); G.fx('ui'); const s = lv(), ar = myArena(), l = num1(s.l), bot = fb => begin({ id: 'BOT', n: 'الكمبيوتر', bot: 1, l }, 'ME', { ar, q: 1, fb }); if (s.n < 3) return bot(0);
  const me = code(8); let t = 0; say('ندوّر لك خصم بمستواك...'); const ask = () => lob?.send({ k: 'q', f: me, l, ar }), busy = () => D && (D.over || Math.max(D.them.d, D.me.d) >= D.goal - 1);
  const go = c => { if (D) G.toast('لقينا لك خصم حقيقي! نبدأ معه'); room(c, { ar, q: 1 }); };
  lob = channel('lobby2', m => { if (!lob || busy()) return; if (m.k === 'q' && typeof m.f === 'string' && me < m.f && m.ar === ar && (Math.abs(num(m.l, 1, 10, 1) - l) <= 1 || t > 3) && (!lob.b || lob.b === m.f || t - lob.bt > 2)) { if (lob.b !== m.f) { lob.b = m.f; lob.code = code(5); } lob.bt = t; lob.send({ k: 'pair', a: me, b: m.f, c: lob.code }); } else if (m.k === 'pair' && m.b === me && /^[A-Z0-9]{5}$/.test(m.c)) { lob.send({ k: 'ok', a: m.a, b: me, c: m.c }); const c = m.c; clearInterval(lob.iv); setTimeout(() => lob && go(c), 150); } else if (m.k === 'ok' && m.a === me && m.b === lob.b) go(m.c); }, ask);
  lob.iv = setInterval(() => { t++; if (!busy()) ask(); if (t === 7 && !D) bot(1); }, 1400);
}
// الغرفة: اللي يفتحها يحدد الساحة. وفي مواجهة الأصحاب الأضعف ياخذ مساعدة
function room(c, o) {
  stop(); const id = code(8), my = num1(lv().l), hi = k => ch?.send({ k, f: id, n: nm(), l: my, ar: o.ar || '' }); let sd = 0; for (const x of c) sd = sd * 31 + x.charCodeAt(0) >>> 0;
  if (o.q) tm.push(setTimeout(() => { if (D && !D.bot) return; stop(); if (!D) quick(); }, 7000));
  ch = channel(c + '-2', m => { if (typeof m.f !== 'string' || m.f === id) return; if (D && !D.bot) { if (m.f === D.op.id) D.on(m); else if (m.k === 'hi') ch.send({ k: 'full', f: id, to: m.f }); return; } if (m.k === 'full' && m.to === id) { stop(); if (D) return; if (o.q) quick(); else say('الغرفة مليانة'); return; } if (m.k !== 'hi' && m.k !== 'yo') return; const ar = o.ar || (m.ar === 'e' || m.ar === 'p' ? m.ar : ''); if (!ar || D?.over) return; if (m.k === 'hi') hi('yo'); const l = num(m.l, 1, 10, 1) | 0, df = my - l; begin({ id: m.f, n: clean(m.n), l }, id, { ar, q: o.q, sd, help: o.q || Math.abs(df) < 2 ? 0 : df < 0 ? 1 : 2 }); }, () => hi('hi'));
}
// ===== المواجهة =====
function begin(op, id = 'ME', o = {}) {
  const A0 = ARENA[o.ar], ez = o.ar === 'e', sd = o.sd ?? rnd() * 1e6 | 0, F = EZ[sd % EZ.length], hero1 = op.bot || id < op.id, r1 = ez ? F[hero1 ? 0 : 1] : hero1 ? 0 : 2, r2 = ez ? F[hero1 ? 1 : 0] : hero1 ? 2 : 0, L = op.lad ? LAD[op.lad - 1] : null;
  set3 ||= build(); set3.visible = true; const me = { r: r1, x: 0, c: +ez, s: 0, a: 0, e: 0, hp: o.help === 1 ? 150 : 100, max: o.help === 1 ? 150 : 100, d: 0 };
  D = { id, op, me, o: { ...o, sd }, ez, q: o.q, goal: A0.goal, time: A0.time, as: ez ? o.help === 1 ? 5 : 2.2 : o.help === 1 ? 4 : 0, hide: ez ? 9 : 0, go: 0, aft: 0, fired: 0, ck: +ez, mv: 0, cool: 0, t: 0, st: 3.2, prot: 0, dead: 0, sent: '', sT: 0, rel: 0, over: 0, seen: 0, them: { r: r2, x: 0, c: +ez, s: 0, a: 0, e: 0, hp: o.help === 2 ? 150 : 100, max: o.help === 2 ? 150 : 100, d: 0 }, kills: 0, hits: 0, bot: op.bot ? bot(op.l, ez, r2) : null };
  const a = D.A = new Actor({ bad: true, name: op.n, sex: 'f', top: L ? L[1] : '#c8303c', skirt: 'mid', skirtC: '#2a2230', pants: '#1e1c26', tail: 1, hair: L ? L[2] : '#f0eaf6', holdR: ['rifle'], ...posOf(D.them), act: 'guard' }); a.net = 1; const hit0 = a.hit; a.hit = (p, q) => { if (D.them.hp <= 0 || D.gone) return null; const h = hit0.call(a, p, q); if (!h) return null; const at = V().copy(p).lerp(q, h.u); return walled(R[D.them.r], G.eye(), at) ? null : h; };
  D.on = on; const at = { aim: (v = V()) => a.aim(v), n: op.n }; D.at = at; D.sp = [at]; G.startDuel(a, { n: 'مواجهة', wind: 0, ammo: 5, sway: ez ? .3 : .8, clue: [], zone: [0, 30, -180], get spots() { return D?.ez && seen() ? D.sp : []; }, duel: 1, ez, flat: ez || o.help === 1, guide, max: 260 }, ez ? F[2] : 'sunset', ez); const gw = D.glow = FX.star(V(0, -50, 0), 1, 1, [4.5, .35, .25]); gw.userData.hold = 1; gw.visible = false; a.onGone = D.end = () => { gw.visible = false; gw.userData.hold = 0; }; place(me.r, 0); G.face(aimAt()); hud(); G.toast(o.help ? o.help === 1 ? `خصمك ${op.n} أقوى: معك قلب زيادة ومساعدة بالتصويب` : `مع ${op.n} قلب زيادة ومساعدة بالتصويب، لأنك أقوى` : o.fb ? 'ما فيه أحد الحين. العب مع الكمبيوتر ونكمل ندوّر لك' : `خصمك ${op.n}`); send(1); }
const seen = () => D.them.hp > 0 && !D.them.c && D.A.alive && D.st <= 0;
// تلميح أول مواجهتين في الساحة السهلة
const guide = () => !D?.ez || D.st > 0 || D.over || D.dead > 0 || (G.S.dl.g || 0) > 5 ? '' : D.hide > 0 ? D.t > 4 ? 'تخبيت تلقائي. استعد للطلقة الجاية' : '' : !G.scoped() ? 'اضغط الزر الأحمر عشان تصوّب على خصمك' : 'اسحب لين تجي النقطة الحمرا عليه، واضغط الزر الأحمر';
const aimAt = () => posOf(D.them, V()).add(V(0, 1.2, 0));
function place(r, x = 0) { const m = D.me; m.r = r; m.x = x; G.setPost(mine(), R[r].d > 0 ? Math.PI : 0); }
const send = f => { const m = D.me, s = JSON.stringify([m.r, +m.x.toFixed(2), m.c, m.s, +G.az().toFixed(3), +G.el().toFixed(3), m.hp, m.d]); if (!f && (s === D.sent && D.sT < 1 || D.sT < .14)) return; D.sent = s; D.sT = 0; const p = { k: 's', f: D.id, s: JSON.parse(s), p: D.prot > 0 ? 1 : 0 }; D.bot ? D.bot.see(p.s) : ch?.send(p); };
const out = p => D.bot ? D.bot.on(p) : ch?.send({ ...p, f: D.id });
function on(m) {
  if (!D) return; D.seen = 0; const t = D.them;
  if (m.k === 's' && Array.isArray(m.s)) { const s = m.s, r = num(s[0], 0, R.length - 1, t.r) | 0, d0 = t.d; if (r !== t.r) { smoke(t); t.r = r; t.x = num(s[1], -18, 18); D.A.p.copy(posOf(t)); D.A.vis = .25; } t.tx = num(s[1], -18, 18); t.c = s[2] ? 1 : 0; t.s = s[3] ? 1 : 0; t.a = num(s[4], -7, 7); t.e = num(s[5], -2, 2); t.hp = num(s[6], 0, t.max, 100); t.d = Math.max(t.d, num(s[7], 0, 99) | 0); t.p = m.p ? 1 : 0; if (t.hp !== t.h0) { t.h0 = t.hp; hud(); } if (t.d > d0 && !D.over) { D.A.kill(V().copy(D.A.p).sub(G.eye()).normalize()); G.pop('طاح'); G.fx('fall'); hud(); if (t.d >= D.goal) finish(); } else if (t.hp > 0 && !D.A.alive) revive(); }
  else if (m.k === 'shot' && !D.over) { const from = posOf(t).add(V(0, 1.4, 0)); FX.star(from, 1.6, .2, [3, 1.8, .7]); G.fx(m.q ? 'quiet' : 'enemy'); if (!m.q) { D.ping = 2.2; } if (!m.h) { const e = G.eye(); FX.sparks(V(e.x + rnd(-1, 1), R[D.me.r].y + WH, R[D.me.r].wz), 12, 4); G.fx('whiz'); } }
  else if (m.k === 'hit' && !D.over && D.prot <= 0 && D.me.hp > 0) { D.me.hp = Math.max(0, D.me.hp - num(m.d, 0, 150)); G.hurt(); D.ping = 2.5; hud(); if (D.me.hp <= 0) { D.me.d++; D.dead = 2.6; G.unscope(); G.toast(D.ez ? m.h ? 'هيدشوت عليك! ترجع الحين' : 'طحت. ترجع الحين' : m.h ? 'هيدشوت عليك. ترجع من مبنى ثاني' : 'طحت. ترجع من مبنى ثاني'); hud(); if (D.me.d >= D.goal) finish(); } else if (D.ez) { G.toast('انصبت! تخبيت'); cover(1.6); } send(1); }
  else if (m.k === 'bye') { D.gone = 1; if (!D.over) { G.toast('خصمك طلع من المواجهة'); finish(1); } } else if (m.k === 'again') { D.op.again = 1; if (D.me.again) again(); else $('dAg') && ($('dAg').textContent = `${D.op.n} يبي يعيد. العب`); } }
function revive() { const A = D.A; A.alive = true; A.dead = 0; A.thud = 0; A.f.tilt.rotation.set(0, 0, 0); A.f.tilt.position.set(0, 0, 0); A.f.moT.y = 0; A.hide(false); }
const smoke = s => FX.smoke(posOf(s).add(V(0, .8, 0)), 10, 1.5), free = not => { const L = R.slice(0, 8).map(r => r.i).filter(i => !not.includes(i)); return L[rnd() * L.length | 0]; };
// الاختباء التلقائي: ينزل ورا الجدار ويطلع من مكان ثاني
const side = x => { const h = Math.min(R[D.me.r].h, 9), n = x + (rnd() < .5 ? -1 : 1) * rnd(3, 7); return Math.abs(n) > h ? x - (n - x) : n; };
function cover(t) { D.hide = t; D.aft = 0; D.me.c = 1; D.go = side(D.me.x); G.unscope(); G.ammo(1); }
// مساعدة التصويب: كم خط بعيد عن جسمه ونحسبها عليه
export const assist = () => D?.as && D.A.alive && D.them.hp > 0 && !D.over ? { a: D.A, r: D.as } : null, easy = () => !!D?.ez;
// بالساحة السهلة زر واحد: يفتح السكوب جنب الخصم، وباقي عليك تحطه بالنص
export const quickAim = () => { if (!D?.ez || !canScope() || !seen()) return null; const s = (rnd() < .5 ? -1 : 1) * rnd(4.5, 7.5), d = aimAt().distanceTo(G.eye()) * .002, e = rnd(-3, 3) * d; return { aim: (v = V()) => { D.A.aim(v); v.x += s * d; v.y += e; return v; } }; };
export function jump() { if (!D || D.ez || D.cool > 0 || D.dead > 0 || D.over || D.st > 0) { if (D) G.fx('dry'); return; } G.unscope(); const r = free([D.me.r, D.them.r]); place(r, rnd(-4, 4)); D.me.c = 0; D.ck = 0; D.cool = COOL; D.prot = .8; G.face(aimAt()); G.fade(); G.fx('radio'); G.toast('انتقلت. خصمك شاف دخان بمكانك القديم'); send(1); hud(); }
export const duck = () => { if (!D || D.ez || D.dead > 0) return; D.me.c ^= 1; if (D.me.c) G.unscope(); G.fx('ui'); hud(); }, move = v => { if (D) D.mv = v; }, active = () => !!D && !D.over, canFire = () => D && !D.over && D.aft <= 0 && D.st <= 0 && D.dead <= 0 && D.rel <= 0 && !D.me.c, canScope = () => D && !D.me.c && D.dead <= 0 && D.st <= 0;
// طلقتي ممنوعة إذا قدامي جدار
export const blocked = P => walled(R[D.me.r], G.eye(), P.at(6)) ;
export function shot(R0, g) { if (!D) return; const h = R0.hits.find(h => h.t?.net); D.prot = 0; D.fired++; if (D.ez) D.aft = .6; out({ k: 'shot', q: g.sil ? 1 : 0, h: h ? 1 : 0 }); void h; }
export function landed(h, g, dist) { if (!D || D.over) return; if (D.them.p) { G.toast('توه راجع، محمي ثانية'); return; } const d = h.head ? D.them.max : g.pw ? 100 : dist > g.range ? 34 : 50; D.hits++; if (D.ez) { const g = G.S.dl.g || 0; if (g < 6) { lv().g = g + 1; G.keep(); } } if (h.head) D.heads = (D.heads || 0) + 1; out({ k: 'hit', d, h: h.head ? 1 : 0 }); G.mark(h.head ? 'hd' : d >= 100 ? 'kl' : ''); if (h.head) G.pop('هيدشوت'); }
export function tick(dt) {
  if (!D) return; const m = D.me, t = D.them, A = D.A, r = R[m.r]; D.sT += dt; D.seen += dt; D.cool = Math.max(0, D.cool - dt); D.prot -= dt; D.ping = Math.max(0, (D.ping || 0) - dt); if (D.st > 0) { D.st -= dt; if (D.st <= 0) { D.hide = 0; if (D.ez) m.c = 0; G.toast('ابدأ!'); G.fx('win'); } } else if (!D.over) D.t += dt;
  if (D.dead > 0) { D.dead -= dt; if (D.dead <= 0) { m.hp = m.max; D.prot = 1.6; if (D.ez) { place(m.r, rnd(-7, 7)); cover(1); D.ck = 1; } else { m.c = 0; D.ck = 0; place(free([m.r, t.r]), rnd(-4, 4)); } G.face(aimAt()); G.fade(); G.ammo(1); hud(); send(1); } }
  if (D.ez && D.st <= 0 && D.dead <= 0 && !D.over) { if (D.aft > 0 && (D.aft -= dt) <= 0) cover(HIDE); if (D.hide > 0) { const k = D.go - m.x, v = 4.5 * dt; m.x = Math.abs(k) < v ? D.go : m.x + Math.sign(k) * v; if ((D.hide -= dt) <= 0) { m.c = 0; G.fx('ui'); } } }
  const v = D.dead > 0 || D.over || D.ez ? 0 : D.mv * (G.scoped() ? .45 : m.c ? .55 : 1) * RUN; if (v) m.x = clamp(m.x + v * dt * (r.d > 0 ? -1 : 1), -r.h, r.h); D.ck = damp(D.ck, m.c, 12, dt); m.s = G.scoped() && load().glint ? 1 : 0; G.movePost(mine());
  if (D.rel > 0) { D.rel -= dt; if (D.rel <= 0) { G.ammo(1); G.fx('bolt'); } } else if (G.ammo() < 1) { D.rel = 2.1; G.toast('تعبي الذخيرة...'); G.unscope(); }
  // الخصم
  t.x = damp(t.x, t.tx ?? t.x, 9, dt); const px = A.p.x; posOf(t, A.p); A.v = clamp(Math.abs(A.p.x - px) / dt, 0, 3.2); if (A.v < .25) A.v = 0; A.act = t.hp <= 0 ? 'idle' : t.c ? 'crouch' : t.s ? 'snipe' : 'guard'; A.yaw = A.v > .6 && !t.s ? (A.p.x > px ? -Math.PI / 2 : Math.PI / 2) : -t.a;
  const gl = t.s && !t.c && t.hp > 0 && !D.over; D.glow.visible = !!gl; if (gl) { const q = A.f.hands[1].getWorldPosition(V()), e = G.eye(); q.add(V().copy(e).sub(q).normalize().multiplyScalar(.7)); D.glow.position.copy(q); D.glow.userData.s = 1.15 + .2 * Math.sin(D.t * 13); }
  G.hint((D.ping > 0 || D.ez && seen()) && t.hp > 0 ? A : null); D.bot?.tick(dt); send(); if (!D) return; if (D.seen > 8 && !D.bot && !D.gone) { D.gone = 1; if (!D.over) { G.toast('انقطع اتصال خصمك'); finish(1); } } if (D.t > D.time && !D.over) finish(); ui(); }
let uiK = ''; function hud() { if (!D) return; G.hp(Math.ceil(D.me.hp / 50)); $('dSc').textContent = `${D.them.d} - ${D.me.d}`; $('dOp').textContent = D.op.n; $('dHp').innerHTML = Array.from({ length: D.them.max / 50 }, (_, i) => `<i class="${i < Math.ceil(D.them.hp / 50) ? '' : 'x'}"></i>`).join(''); $('bDuck').setAttribute('aria-pressed', !!D.me.c); $('bDuck').textContent = D.me.c ? 'قم' : 'اختبئ'; }
function ui() { const s = Math.max(0, Math.ceil(D.time - D.t)), c = Math.ceil(D.cool), k = s + '|' + c; if (k === uiK) return; uiK = k; $('dTi').textContent = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; $('bJump').disabled = c > 0; $('jT').textContent = c ? c + ' ث' : 'مبنى ثاني'; $('bJump').style.setProperty('--a', 1 - D.cool / COOL); }
function finish(left) {
  if (D.over) return; D.over = 1; send(1); if (D.bot) stop(); const k = D.them.d, d = D.me.d, full = D.t > 20 || k + d > 2, win = k > d || left && k >= d && D.t > 15, tie = !win && k === d, on = !D.bot, lad = D.op.lad, s = lv(), q0 = []; let p = !full ? 0 : win ? on ? 350 : 120 : tie ? on ? 200 : 60 : on ? 120 : 40, nx = 0;
  if (lad && win) { if (lad > s.b) { s.b = lad; p += prize(lad); q0.push(lad === 10 ? 'فزت على العشرة كلهم!' : `فتحت الخصم الجاي: ${LAD[lad][0]}`); } s.f = 0; nx = lad < 10 ? lad + 1 : 0; G.keep(); } else if (lad && !tie) { s.f = Math.min(3, (s.f || 0) + 1); q0.push('المرة الجاية أسهل شوي'); G.keep(); }
  if (D.q && (full || left)) q0.push(rate(win, tie, k - d)); if (on && !D.q) { const w = D.op.sw ||= [0, 0]; if (win) w[0]++; else if (!tie) w[1]++; q0.push(`بينكم اليوم: أنت ${w[0]} و${D.op.n} ${w[1]}`); }
  if (p) earn(p); const q = full ? track({ duel: 1, win, online: on, gun: load(), need: [], heads: D.heads || 0, far: 0 }) : [], o = D;
  setTimeout(() => { if (D !== o) return; G.duelOver({ win, tie, k, d, p, q, q0, n: o.op.n, nx: nx ? `الخصم الجاي: ${LAD[nx - 1][0]}` : '', again: () => { if (o.bot) { leave(); if (nx) ladder(nx); else if (o.q) { G.toLobby(); quick(); } else begin(o.op, 'ME', o.o); } else if (o.gone) return; else { o.me.again = 1; ch?.send({ k: 'again', f: o.id }); if (o.op.again) again(); else $('dAg').textContent = 'ننتظر خصمك...'; } }, can: () => !o.gone }); }, 1700);
}
function again() { const op = { ...D.op, again: 0 }, id = D.id, o = { ...D.o, sd: D.o.sd + 1 }; D.end(); begin(op, id, o); }
// ===== الكمبيوتر: يتخبى، يطلع يصوّب، ويطلق. يلعب بنفس الرسايل اللي يرسلها اللاعب، وسرعته ودقته من مستواه =====
function bot(l, ez, r0) {
  const e0 = Math.max(0, l - (G.S.dl.f || 0) * .7), K = ez ? { aim: lerp(4.5, 1.1, clamp((e0 - 1) / 5)), hit: lerp(.18, .78, clamp((e0 - 1) / 5)), hd: 0 } : { aim: lerp(4.2, 2.1, clamp((e0 - 5) / 5)), hit: lerp(.26, .6, clamp((e0 - 5) / 5)), hd: lerp(.04, .2, clamp((e0 - 5) / 5)) };
  const s = { r: r0, x: 0, c: 1, s: 0, a: 0, e: 0, hp: 100, d: 0 }; let see = null, st = 'hide', t = ez ? rnd(.6, 1.6) : 2.5, go = 0, cool = 0, dead = 0, pr = 0, w = 0; const tell = () => on({ k: 's', s: [s.r, s.x, s.c, s.s, s.a, s.e, s.hp, s.d], p: pr > 0 ? 1 : 0 }), H = () => Math.min(R[s.r].h, ez ? 9 : 99);
  const hide = (a, b) => { st = 'hide'; t = rnd(a, b); s.c = 1; s.s = 0; w = 0; if (ez) go = clamp(s.x + (rnd() < .5 ? -1 : 1) * rnd(3, 7), -H(), H()); };
  return { see(q) { see = q; }, on(m) { if (m.k === 'hit' && s.hp > 0 && pr <= 0) { s.hp = Math.max(0, s.hp - m.d); if (s.hp <= 0) { s.d++; dead = 2.6; } else hide(1.5, 2.6); tell(); } else if (m.k === 'shot' && !ez && !m.h && !m.q && rnd() < .5 && s.hp > 0) { hide(1, 2.2); tell(); } },
    tick(dt) { if (!D || D.over || D.st > 0 || !see) return; cool -= dt; pr -= dt; t -= dt; const mv = (r = ez ? s.r : free([s.r, D.me.r])) => { s.r = r; s.x = rnd(-5, 5); hide(1.5, 2.6); go = s.x; }; if (dead > 0) { dead -= dt; if (dead <= 0) { s.hp = 100; pr = 1.6; mv(); tell(); } return; }
      if (Math.abs(go - s.x) > .1) s.x += Math.sign(go - s.x) * (ez ? 4 : 1.8) * dt; const e = G.eye(), p = posOf(s); s.a = Math.atan2(e.x - p.x, -(e.z - p.z)); s.e = -.1;
      if (t <= 0) { if (st === 'hide') { if (!ez && cool < 0 && rnd() < .3) { cool = COOL; mv(); } else { st = 'aim'; s.c = 0; s.s = 1; t = rnd(.8, 1.25) * K.aim; if (ez) go = s.x; else { go = clamp(s.x + rnd(-3, 3), -H(), H()); for (const q of R[s.r].cov) if (Math.abs(go - q) < CW + .6) go = q + (go > q ? 1 : -1) * (CW + .9); } } }
        else { const from = V(p.x, p.y + 1.4, p.z), open = !D.me.c && D.dead <= 0 && D.prot <= 0 && !walled(R[D.me.r], from, V().copy(e).add(V(0, -.15, 0))) && !walled(R[s.r], from, e); if (ez && !open && w++ < 4) { t = .5; return; } const k = K.hit - (D.mv && !ez ? .2 : 0) + (D.me.s && !ez ? .1 : 0), hit = open && rnd() < k; on({ k: 'shot', q: 0, h: hit ? 1 : 0 }); if (hit) { const h = rnd() < K.hd; on({ k: 'hit', d: h ? 150 : 50, h: h ? 1 : 0 }); } if (!D) return; hide(1.7, 3); if (!ez) { s.c = rnd() < .7 ? 1 : 0; go = clamp(s.x + rnd(-5, 5), -H(), H()); } } }
      s.k = (s.k || 0) + dt; if (s.k > .12) { s.k = 0; tell(); } } };
}
void RIFLES; void TAU;
export const ended = () => !D || !!D.over;
