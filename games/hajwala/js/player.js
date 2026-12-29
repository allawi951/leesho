// فيزياء السيارة والحيل والنقاط
const G = 13.5;
const keys = {}, inp = { th: 0, st: 0, hb: 0, ni: 0 };
const P = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, w: 0, air: false, airT: 0, drift: 0, beta: 0, psi: 35, psiT: 35, sink: 0, nitro: .6, ski: null, crash: 0, steer: 0, roll: 0, rollV: 0, pit: 0, pitV: 0, bob: 0, bobV: 0, spin: 0, q: null, n: null, sp: 0, rpm: 0, wk: 0, ty: [0, 0, 0, 0], scrape: 0, vw: 0, ws: 0, ax: 0, ay: 0, de: 0, fs: 0, gr: 1, shT: 0, S: null, car: null };
const T = { chain: 0, mult: 1, timer: 0, tricks: [], kinds: new Set(), yawAcc: 0, slipAcc: 0, lastB: 0, dir: 0, dirT: 0, airYaw: 0, airPeak: 0, best: 0 };
let car, stats;

function placePlayer(x, z, yaw) {
  Object.assign(P, { x, z, yaw, vx: 0, vy: 0, vz: 0, w: 0, y: groundH(x, z), air: false, airT: 0, drift: 0, sink: 0, ski: null, crash: 0, roll: 0, rollV: 0, pit: 0, pitV: 0, steer: 0, spin: 0, wk: 0, scrape: 0, vw: 0, ws: 0, ax: 0, ay: 0, de: 0, beta: 0, gr: 1, shT: 0, dz: 0, hT: 0 });
  skid.last = [null, null, null, null]; P.q = null;
}
const upOf = id => { const u = save.up[id] ||= []; while (u.length < 6) u.push(0); return u; };
function calcStats() {
  const q = game.run, c = CARS.find(c => c.id === (game.ride || q?.car || save.car)), u = game.ride ? [0, 0, 0, 0, 0, 0] : q ? q.up : upOf(c.id), ru = game.ride || q ? 0 : carOpt(c.id).rust, l = game.ride || q ? 0 : save.lift[c.id] || 0;
  stats = { ...c, acc: c.acc * (1 + u[0] * .07 + u[3] * .08) * (1 - ru * .14), vmax: c.vmax * (1 + (u[0] + u[3]) * .04), grip: c.grip * (1 + u[1] * .05 - l * .025), sand: c.sand * (1 + u[1] * .06 + l * .06), nitro: 1 + u[2] * .35, roll: 1 - u[4] * .17 + l * .12, trf: 1 - u[4] * .14, brk: 1 + u[5] * .13 }; P.S = stats;
}

/* ---------- سلسلة الحيل ---------- */
const MULTS = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8];
function trick(nm, pts, kind = nm) {
  if (P.crash > 0) return;
  T.kinds.add(kind); T.mult = MULTS[Math.min(T.kinds.size - 1, MULTS.length - 1)]; T.chain += pts; T.timer = 2.4; ui.trick(nm, Math.round(pts));
}
function flow(pts) { if (P.crash <= 0) { T.chain += pts; T.timer = Math.max(T.timer, 1.7); } }
function bank() {
  const k = sky.storm > .5 ? 2 : 1, v = Math.round(T.chain * T.mult * k);
  if (v >= 40) { game.score += v; T.best = Math.max(T.best, v); if (v > (save.combo || 0)) { save.combo = v; if (v > 2500) ui.toast('رقم قياسي جديد لأقوى سلسلة: ' + fmt(v)); } save.xp += v; earn(Math.round(v / 22)); ui.banked(v, k > 1); P.nitro = Math.min(1, P.nitro + v / 9000); if (v > 1200) sfx('bank'); }
  clearChain();
}
function clearChain() { T.chain = 0; T.mult = 1; T.timer = 0; T.kinds.clear(); T.yawAcc = T.slipAcc = 0; T.dir = 0; }
function crash(v, x = P.x, z = P.z) {
  buzz(clamp(v * 9, 25, 160) | 0);
  cam.shake = Math.min(1.5, v * .07); crashSound(clamp(v / 21, .16, 1)); spark(x, P.y + .5, z, P.vx * .3, P.vz * .3, Math.min(34, v * 1.7 | 0));
  if (v > 6) for (let i = 0; i < 5; i++) puff(x, P.y + .5, z, rr(-2, 2), rr(.5, 2), rr(-2, 2), .6, 2.4, 1.1, .55, .5, .45, .4);
  if (v > 8) { if (T.chain > 100) ui.toast('طارت السلسلة!'); clearChain(); if (P.ski) endSki(false); crowd.crashT = 3.5; if (v > 15) game.slowT = .5; }
}
function personHit(p, v) { buzz(90); clearChain(); cam.shake = .6; P.vx *= .9; P.vz *= .9; crowd.crashT = 3; const f = Math.min(save.cash, 400); save.cash -= f; ui.toast(f ? 'صدمت واحد! علاجه عليك: ' + fmt(f) + ' ريال' : NET.on ? 'صدمت واحد! انتبه للناس' : 'صدمت واحد! الدورية جاية لك', 3.5); if (game.mode === 'free' && !NET.on && !cops.length) { game.heat = 1; game.hot = 0; spawnCop(); } }

/* ---------- التجنيب ---------- */
function toggleSki() {
  if (P.ski) return endSki(true);
  if (P.air || P.crash > 0) return;
  if (P.sp < 9) return ui.toast('التجنيب يحتاج سرعة فوق 35 كم/س');
  if (!onAsphalt(P.x, P.z)) return ui.toast('التجنيب على الأسفلت فقط');
  P.ski = { a: .25, v: 2.3, side: P.steer > .1 ? 1 : -1, t: 0, seed: Math.random() * 9 }; trick('تجنيب', 150); sfx('air');
}
function endSki(ok) { if (!P.ski) return; if (ok && P.ski.t > 1) trick('تجنيب ' + P.ski.t.toFixed(1) + ' ث', P.ski.t * 180, 'تجنيب'); P.roll = P.ski.a * P.ski.side; P.rollV = 0; P.ski = null; }

/* ---------- ديناميكا الكفرات ----------
   كل محور له حمل وانزلاق وقوة محدودة. الكفر الخلفي له سرعة دوران مستقلة: البنزين يفلته والجلنط يقفله. */
const TY = (s, B) => Math.sin(1.45 * Math.atan(B * s)); // منحنى التماسك: يطلع لذروة ثم ينزل
const GEARS = [0, 9, 17, 26, 36, 47, 200];
/* تبويش: جلنط مع بنزين والسيارة شبه واقفة. الكفرات الخلفية تدور بمكانها والأمامية ماسكة، ومع المقود يلف الذيل حول الراس */
function burnStep(dt, S, sand, nit, hp) {
  const a = S.wb, sn = Math.sin(P.yaw), cs = Math.cos(P.yaw), top = (sand ? 11 : 17 + S.acc * .35) * (nit ? 1.3 : 1) * lerp(.6, 1, hp); P.vw += (top - P.vw) * (1 - Math.exp(-dt * 3.4)); P.de = P.steer * .6;
  const go = smooth(5, 11, P.vw), pw = clamp(S.acc / 13, .85, 1.2), wt = P.steer * (sand ? 1.7 : 2.75) * pw * go; P.w += (wt - P.w) * (1 - Math.exp(-dt * 3.2));
  let vf = P.vx * sn + P.vz * cs, vl = P.vx * cs - P.vz * sn; const k = 1 - Math.exp(-dt * (sand ? 3 : 4.5)); vf += ((sand ? .5 : .9) * go * Math.abs(P.steer) - vf) * k; vl += (-P.w * a * .92 - vl) * k;
  P.ws = P.vw - vf; P.vx = vf * sn + vl * cs; P.vz = vf * cs - vl * sn; P.fs = 0; P.ax = lerp(P.ax, 4 + Math.sin(game.t * 38) * 2.2, 1 - Math.exp(-dt * 14)); P.ay = lerp(P.ay, -P.w * 2.4, 1 - Math.exp(-dt * 6));
}
function tyreStep(dt, S, sand, soft, th, hb, stIn, nit, flat, hp) {
  const a = S.wb, b = S.wb, Iz = (S.L * S.L + S.W * S.W) / 12 * 1.05, wet = sand ? 0 : sky.rain;
  const sn = Math.sin(P.yaw), cs = Math.cos(P.yaw); let vf = P.vx * sn + P.vz * cs, vl = P.vx * cs - P.vz * sn; const av = Math.abs(vf), fast = Math.hypot(vf, vl);
  // أقصى تماسك (م/ث²)
  const N = sand ? lerp(6.1, 15, soft) * S.sand : S.grip * .6 * (1 - wet * .32) * (1 - soft * .1), wear = 1 - Math.max(P.ty[2], P.ty[3]) * .12, muR = (1 - flat * .22) * wear;
  const hold = th > .5 ? smooth(.16, .42, Math.abs(P.beta)) * smooth(-.35, .25, P.steer * -Math.sign(P.beta)) * smooth(3, 7, fast) : 0; // كفر محروق: يستمر الانجراف مع البنزين
  const tr = clamp(P.ax * .021 * (S.trf || 1), -.17, .2), Nf = N * (.5 - tr) * .97, Nr = N * (.5 + tr) * muR * (sand ? 1.04 : 1.1) * (1 - hold * .34), B = sand ? 5 : 8.5;
  // المقود: مدى أصغر مع السرعة، والكفر الأمامي يرجع لحاله لاتجاه الحركة (كاستر) وقت الانزلاق
  const vyF = vl + P.w * a, dirF = vf > 2 ? Math.atan2(vyF, vf) : 0, sl = vf > 2 ? smooth(.09, .3, Math.abs(P.beta)) : 0, help = save.real ? .5 : .86;
  const lim = Math.min(.6, .15 + 2 * a * N / Math.max(30, fast * fast) * .85), rng = lerp(lim, Math.max(lim, .46), sl); let de = clamp(P.steer * rng + clamp(dirF, -.85, .85) * help * sl, -.72, .72); P.de = de;
  const cd = Math.cos(de), sd = Math.sin(de);
  // الأمام
  const fx1 = vf * cd + vyF * sd, fy1 = -vf * sd + vyF * cd, den1 = Math.max(Math.abs(fx1), 3); let Ff = Nf * TY(fy1 / den1, B), Fbr = 0, eng = 0, rb = 0;
  // المكينة والفرامل
  const top = S.vmax * (sand ? lerp(.5, .74, soft) * Math.min(1.1, S.sand) : 1 - soft * .28) * (nit ? 1.22 : 1) * (1 - flat * .16) * lerp(.72, 1, hp), W = P.vw;
  if (th > 0 && vf > -4) { eng = th * S.acc * (sand ? 1.12 : .98) * (nit ? 1.6 : 1) * Math.max(0, 1 - (Math.max(W, 0) / (top * 1.12)) ** 3) / (1 + Math.max(0, W - 9) * (sand ? .012 : .026)) * lerp(.55, 1, hp) * (P.shT > 0 ? .3 : 1); if (hp < .25 && Math.sin(game.t * 9) > .55) eng *= .2; if (vf > top) eng *= .15; }
  else if (th > 0) { Fbr = 9; rb = 5; }
  if (th < 0) { if (vf > .8) { Fbr = Math.min(6 * (S.brk || 1), Nf * .93); rb = 5 * (S.brk || 1); } else eng = th * S.acc * .62 * Math.max(0, 1 + vf / 11); }
  if (th === 0) rb += sand ? .5 : .9; eng *= 1 - P.sink * .93;
  const awd = sand ? .45 : S.awd || 0, Fdrv = clamp(eng * awd, -Nf, Nf); // دبل في الرمل
  let Fxf = Fdrv - Math.sign(fx1) * Fbr * Math.min(1, Math.abs(fx1)); const mx = Math.sqrt(Math.max(.08, 1 - (Fxf / Nf) ** 2)); Ff *= mx;
  // الخلف: انزلاق مركّب طولي وجانبي
  const vyR = vl - P.w * b, den2 = Math.max(Math.abs(vf), Math.abs(W) * .55, 3), sx = (W - vf) / den2, sy = vyR / den2, sc = Math.hypot(sx, sy) || 1e-6, F = Nr * TY(sc, B), Fxr = F * sx / sc, Fyr = -F * sy / sc;
  // دوران الكفر الخلفي
  const Iw = .13, K = Nr * B * 1.45 / den2; let dW = (eng * (1 - awd) - Fxr) / (Iw + dt * K) * dt; let nW = W + dW; const br = (rb + (hb ? 60 : 0)) / (Iw + dt * K) * dt; if (hb && Math.abs(nW) <= br) nW = 0; else nW -= Math.sign(nW) * Math.min(Math.abs(nW), br);
  P.vw = clamp(nW, -14, Math.max(vf + 3, P.vw - dt * 16, Math.min(top * 1.12, Math.max(vf, 0) + (fast < 4 ? 13 : lerp(9, 6.5, clamp(Math.abs(P.beta), 0, 1)))))); P.ws = P.vw - vf;
  // جمع القوى
  let ax = Fxf * cd + Ff * sd + Fxr, ay = Fxf * sd - Ff * cd + Fyr, tq = (Fxf * sd - Ff * cd) * a - Fyr * b;
  if (hold && !hb) { const q = hold * S.acc * .42 * (1 - clamp(fast / 30, 0, 1)) / (fast + .1); ax += vf * q; ay += vl * q; }
  if (flat === 1 && fast > 4) tq += (P.ty[2] >= 1 ? 1 : -1) * .5;
  const w0 = P.w; P.w += tq / Iz * dt; // مساعدة خفيفة تمنع اللفة الكاملة إلا إذا اللاعب يبيها
  const ab = Math.abs(P.beta), into = P.steer * -Math.sign(P.beta), asi = save.real ? .45 : 1; P.w *= Math.exp(-dt * .3);
  const dz0 = P.dz > .3 && !save.real; if (vf > 1.5 && fast > 4 && !hb && !dz0) { const wp = (ay * vf - ax * vl) / (fast * fast), bm = th > 0 ? (into > .2 ? .86 : .62) : .4, k = smooth(bm - .22, bm + .2, ab) * asi; if (P.w * -Math.sign(P.beta) > wp * -Math.sign(P.beta)) P.w += (wp + Math.sign(P.beta) * (ab - bm) * 2.4 - P.w) * (1 - Math.exp(-dt * 9 * k)); }
  // خمسة: بنزين ومقود للآخر على سرعة هادية، تلف على نفسها بدل ما توسّع
  const dn = !hb && th > .5 && (ab > .3 || P.burnT > 0) && P.w * P.steer > 0 ? smooth(.62, .92, Math.abs(P.steer)) * smooth(11, 7.5, fast) * (save.real ? .6 : 1) : 0;
  if (dn) {
    const sg = Math.sign(P.steer), k = 1 - Math.exp(-dt * 3.2 * dn), vt = sand ? 5 : 6.9, be = Math.atan2(vl, vf), wp = (ay * vf - ax * vl) / Math.max(4, fast * fast), wt = P.steer * (sand ? 1.7 : 2.15); P.w += (wt - P.w) * k;
    const r = clamp(P.w + angDiff(-.82 * sg, be) * 2.4 - wp, -4, 4) * dt * dn, c = Math.cos(r), n = Math.sin(r), g = 1 + clamp((vt - fast) / Math.max(fast, 1.5), -.5, 1.5) * k * .8, v0 = vf; vf = (v0 * c - vl * n) * g; vl = (v0 * n + vl * c) * g; P.vw = Math.max(P.vw, lerp(P.vw, 15, k));
  }
  if (fast < 2 && !(th > 0 && P.steer)) P.w *= Math.exp(-dt * 5);
  { const f = driftAssist(dt, S, N, sand, th, hb, flat, nit, dn, { vf, vl, fast: Math.hypot(vf, vl), ax, ay }); if (f) { ax = f.ax; ay = f.ay; } }
  vf += ax * dt; vl += ay * dt; P.vx = vf * sn + vl * cs; P.vz = vf * cs - vl * sn;
  P.ax = lerp(P.ax, ax, 1 - Math.exp(-dt * 9)); P.ay = lerp(P.ay, ay, 1 - Math.exp(-dt * 12)); P.fs = Math.abs(fy1) / den1;
}
/* درفت مساعد: المقود يختار زاوية الانزلاق، والبنزين يشيل السرعة، والذيل يلف بوزن بدل ما يقفز.
   يشتغل فوق فيزياء الكفرات، والوضع «الواقعي الصعب» بدونه. */
function driftAssist(dt, S, N, sand, th, hb, flat, nit, dn, f) {
  const { vf, vl, fast } = f, b = P.beta, ab = Math.abs(b), st = P.steer, tn = ab > .12 ? -Math.sign(b) : Math.sign(st), into = st * tn;
  P.hT = hb ? (P.hT || 0) + dt : 0; const go = !save.real && vf > 0 && fast > 5.5 && !P.burn && P.hT < .7, kick = go && hb && Math.abs(st) > .15, keep = go && ab > .14 && (th > .1 || hb || P.dz > .3);
  P.dz = clamp((P.dz || 0) + dt * (kick ? 9 : keep ? 5 : -3.2), 0, 1); const k = P.dz * smooth(5.5, 8.5, fast) * (1 - dn) * (1 - flat * .3) * (sand ? .8 : 1) * (1 - smooth(.6, 1.1, P.hT)); if (k < .01) return null;
  const gas = th > .1 ? 1 : hb ? .85 : .55; let T = into > .06 ? Math.min(1.02, .93 * Math.pow(into, .55) + (hb ? .14 : 0)) * gas : into < -.12 && gas === 1 ? into * .74 : 0; if (into > .06) T += Math.sin(game.t * 2.3) * .025 + Math.sin(game.t * 5.9) * .012; // الزاوية المطلوبة، والعكس يقلبها للجهة الثانية
  const g = kick && ab < .5 ? 5.4 : into > .06 ? 3.3 : into < -.12 ? 3.7 : 2.1, want = -tn * T, Vd = (sand ? 11 : 13.5) + S.acc * .42 + (nit ? 7 : 0) - Math.max(0, ab - .6) * 5;
  const al = th > .1 ? clamp((Vd - fast) * .6, -2.4, S.acc * .5) : hb ? -3 : th < 0 ? -7 : -2.6, turn = clamp(st * .72 - b * .75, -1, 1), wc = turn * N * .95 * smooth(.02, .3, ab) / fast;
  const wp = lerp((f.ay * vf - f.ax * vl) / (fast * fast), wc, k * .75 * smooth(.02, .3, ab)), aa = lerp((f.ax * vf + f.ay * vl) / fast, al, k * .9);
  f.ax = aa * vf / fast - wp * vl; f.ay = aa * vl / fast + wp * vf; P.w += (clamp(wp - (want - b) * g, -3.4, 3.4) - P.w) * (1 - Math.exp(-dt * 8.5 * k));
  if (th > .1 && ab > .15) P.vw = Math.max(P.vw, lerp(P.vw, vf + 5.5 + ab * 5, 1 - Math.exp(-dt * 10 * k)));
  return f;
}
function stepCar(dt) {
  const S = stats, sand = !onAsphalt(P.x, P.z);
  if (P.crash > 0) { P.crash -= dt; if (P.crash <= 0) respawn(); }
  const flat = (P.ty[2] >= 1 ? 1 : 0) + (P.ty[3] >= 1 ? 1 : 0), hp = car.health ?? 1;
  const dead = P.crash > 0 || game.locked || foot.on, th = dead ? 0 : inp.th, hb = dead ? (game.locked || foot.on ? 1 : 0) : inp.hb, stIn = dead ? 0 : inp.st;
  const fast = Math.hypot(P.vx, P.vz), rate = stIn ? (stIn * P.steer < 0 ? 7.5 : lerp(4.6, 3, clamp(fast / 40, 0, 1))) : 6;
  P.steer += clamp(stIn - P.steer, -dt * rate, dt * rate);
  if (P.psi !== P.psiT) { P.psi += clamp(P.psiT - P.psi, -dt * 11, dt * 9); }
  const soft = clamp((35 - P.psi) / 20, 0, 1), fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), lx = fz, lz = -fx;
  let vf = P.vx * fx + P.vz * fz, vl = P.vx * lx + P.vz * lz; P.w += P.wk; P.wk = 0; P.w = clamp(P.w, -5, 5);
  P.beta = fast > 1.5 ? Math.atan2(vl, Math.abs(vf)) : 0; const slip = Math.abs(P.beta), full = fast > 1.5 ? Math.atan2(vl, vf) : 0;
  const nit = !dead && inp.ni && P.nitro > .01 && th > 0; if (nit) P.nitro = Math.max(0, P.nitro - dt * .24 / S.nitro); P.nit = nit; P.sand = sand; P.shT -= dt;
  P.burn = hb && th > .5 && !P.air && !P.ski && !dead && fast < (P.burn ? 9 : 5) && vf > -3; P.burnT = P.burn ? .9 : Math.max(0, (P.burnT || 0) - dt);
  P.drift = slip > .2 && fast > 5 ? .2 : Math.max(0, P.drift - dt);
  if (!P.air) {
    const g = groundGrad(P.x, P.z), gg = 1 + g.x * g.x + g.z * g.z; P.vx -= G * g.x / gg * dt; P.vz -= G * g.z / gg * dt;
    if (sand && th > 0 && fast < 4.5 && !nit) P.sink = Math.min(1, P.sink + dt * lerp(.42, 0, Math.min(1, soft * 1.25))); else P.sink = Math.max(0, P.sink - dt * (th < 0 ? .45 : .12 + soft * .5) * (sand ? 1 : 4));
    if (P.ski) { // على كفرتين
      const a = th > 0 ? S.acc * .5 * Math.max(0, 1 - vf / S.vmax) : th < 0 ? -9 : 0; P.vx += fx * a * dt - lx * clamp(vl, -12 * dt, 12 * dt); P.vz += fz * a * dt - lz * clamp(vl, -12 * dt, 12 * dt); P.w += (P.steer * .32 - P.w) * (1 - Math.exp(-dt * 8)); P.vw = vf; P.ax = a; P.ay = 0;
    } else if (P.burn) burnStep(dt, S, sand, nit, hp); else for (let i = 0; i < 2; i++) tyreStep(dt / 2, S, sand, soft, th, hb, stIn, nit, flat, hp);
    const drag = (sand ? lerp(1.7, .55, soft) + Math.max(0, vf) * .012 : .12 + soft * .5) + fast * fast * .0011 + (dead ? 2 : 0) + (th === 0 && fast < 1.5 ? 1.6 : 0), f1 = Math.hypot(P.vx, P.vz); if (f1 > .001) { const k = Math.max(0, f1 - drag * dt) / f1; P.vx *= k; P.vz *= k; }
  } else { P.w += (stIn * 3 - P.w) * (1 - Math.exp(-dt * 2.2)); P.vw = lerp(P.vw, th > 0 ? 34 : hb ? 0 : P.vw, dt * 3); P.ax = P.ay = 0; }
  P.yaw += P.w * dt; vf = P.vx * fx + P.vz * fz;

  // الحركة والارتفاع
  const nx = P.x + P.vx * dt, nz = P.z + P.vz * dt, gh = groundH(nx, nz);
  if (!P.air && gh - P.y > .55 && gh - P.y > fast * dt * 1.5) { const v = fast; if (v > 4) { dent(car, P, P.x + P.vx / v * stats.L / 2, P.z + P.vz / v * stats.L / 2, P.vx / v, P.vz / v, v); crash(v); } P.vx *= -.3; P.vz *= -.3; }
  else {
    P.x = nx; P.z = nz; const by = P.y + (P.vy - G * dt) * dt;
    if (P.air) {
      P.vy -= G * dt; P.airT += dt; T.airYaw += P.w * dt; P.y += P.vy * dt;
      T.airPeak = Math.max(T.airPeak, P.y - gh);
      if (P.y <= gh) land(gh, sand);
    } else if (by > gh + .06 && fast > 6) { P.air = true; P.airT = 0; T.airYaw = 0; T.airPeak = 0; P.y = by; P.vy -= G * dt; }
    else { const v = clamp((gh - P.y) / dt, -30, 30); P.vy = lerp(P.vy, v, 1 - Math.exp(-dt * 30)); P.y = gh; }
  }
  // حدود الخريطة
  for (const a of ['x', 'z']) if (Math.abs(P[a]) > LIMIT) { P[a] = Math.sign(P[a]) * LIMIT; P['v' + a] *= -.4; ui.toast('هنا آخر الديرة، ارجع للبر'); }
  P.scrape = Math.max(0, P.scrape - dt * 6); hitStatics(P, true);
  if (P.ski) stepSki(dt);
  scoring(dt, fast, slip, full, sand, hb, th);
  // تعليق وميلان مرئي
  const sf = (S.roll || 1) * (.8 + S.R * .8), ax = P.ax;
  P.rollV += ((clamp(P.ay * -.0105 * (1 + (P.dz || 0) * .35) * sf, -.2, .2) - P.roll) * 95 - P.rollV * 10) * dt; P.roll += P.rollV * dt;
  P.pitV += ((clamp(-ax * .0062 * sf, -.075, .085) * (P.sink < .5 ? 1 : 0) - P.pit) * 85 - P.pitV * 9) * dt; P.pit += P.pitV * dt;
  P.bobV += (-P.bob * 130 - P.bobV * 11) * dt; P.bob = clamp(P.bob + P.bobV * dt, -.22, .2);
  if (sand && !P.air) P.bobV += (Math.random() - .5) * fast * dt * 1.6;
  P.sp = Math.hypot(P.vx, P.vz); P.vf = vf;
  P.spin += P.vw / S.R * dt; P.spinF = (P.spinF || 0) + (P.air ? P.vw : vf) / S.R * dt;
  const W = Math.abs(P.vw); let g = P.gr; if (g < 6 && W > GEARS[g] * 1.04 && P.shT < -.25) { P.gr++; P.shT = .13; } else if (g > 1 && W < GEARS[g - 1] * .8) P.gr--; P.gear = P.vf < -.5 && P.vw < 0 ? 'R' : P.gr;
  const lo = GEARS[P.gr - 1] * .55, r = clamp((W - lo) / (GEARS[P.gr] - lo || 1), 0, 1.05); P.rpm += (clamp(.14 + r * .74 + Math.max(0, th) * .1 + (nit ? .08 : 0), .1, 1.08) - P.rpm) * (1 - Math.exp(-dt * (P.shT > 0 ? 22 : 11)));
}
function land(gh, sand) {
  const g = groundGrad(P.x, P.z), vn = -(P.vy - (P.vx * g.x + P.vz * g.z)), t = P.airT; P.y = gh; P.air = false; P.vy = 0;
  P.bobV -= clamp(vn * .32, 0, 5);
  if (vn > 5) { buzz(20 + vn * 2 | 0); sfx('land', clamp(vn / 16, .3, 1)); cam.shake = Math.max(cam.shake, vn * .035); const n = sand ? 26 : 10; for (let i = 0; i < n; i++) { const a = i / n * 6.283; if (!i && vn > 11) { car.health = Math.max(0, (car.health ?? 1) - (vn - 10) * .012); spark(P.x, P.y + .1, P.z, P.vx * .5, P.vz * .5, 14); } dustPuff(P.x + Math.sin(a), P.z + Math.cos(a), Math.sin(a) * vn * .6, 1.5, Math.cos(a) * vn * .6, sand, 1.4); } }
  const spins = Math.floor((Math.abs(T.airYaw) + .7) / Math.PI);
  if (t > .55) trick(t > 1.5 ? 'طيران ' + t.toFixed(1) + ' ث' : 'نطّة', t * t * 260 + 60, 'طيران');
  if (spins && t > .5) trick(spins >= 2 ? 'لفّة كاملة بالجو' : 'نص لفّة بالجو', spins * 350, 'لفة جو');
}
function stepSki(dt) {
  const s = P.ski; s.t += dt; s.side ||= 1;
  // بندول مقلوب: التوازن عند 0.82، والمقود يصحح
  s.v += ((s.a - .82) * 5.2 - s.v * 1.5 + P.steer * s.side * 4.2 + Math.sin(s.t * 1.7 + s.seed) * .6 * Math.min(1, s.t * .4)) * dt; if (s.t < .35) s.v += (.82 - s.a) * 26 * dt - s.v * 6 * dt;
  s.a += s.v * dt; flow(95 * dt * stats.ski * (1 + s.t * .12));
  if (s.a < .16 && s.t > .4) return endSki(true);
  if (s.a > 1.5) { const r = s.side * 1.6; P.ski = null; P.roll = r; crash(18); P.crash = 1.6; P.flip = r; ui.toast('انقلبت! خفّف المقود وقت التجنيب'); return; }
  if (P.sp < 5 || P.air || !onAsphalt(P.x, P.z)) endSki(true);
}
function scoring(dt, fast, slip, full, sand, hb, th) {
  if (P.crash > 0 || game.locked || foot.on) return;
  const spin = !P.air && Math.abs(P.w) > 1.1 && P.sl > .4 && fast > 1.6 && (P.burn || fast <= 6), drifting = spin || !P.air && slip > .26 && fast > 6 && P.vf > -fast;
  if (drifting) {
    const pts = Math.min(Math.abs(full), 1.5) * (spin ? 7 : fast) * 5.2 * stats.drift * dt; flow(pts);
    if (!T.on) { T.on = true; T.kinds.add('تفحيط'); T.mult = MULTS[Math.min(T.kinds.size - 1, 8)]; ui.trick(sand ? 'تفحيط رمل' : 'تفحيط', 0); }
    const d = -Math.sign(P.beta);
    if (T.dir && d !== T.dir && Math.abs(P.beta) > .4 && !spin) { trick('استفهام', 220); T.yawAcc = 0; T.dir = d; } else if (!T.dir) T.dir = d;
    T.yawAcc += P.w * dt; if (Math.abs(T.yawAcc) > 6.283) { T.donuts = (T.donuts || 0) + 1; trick(T.donuts > 1 ? 'خمسات ×' + T.donuts : 'خمسة', 200 + T.donuts * 60, 'خمسات'); T.yawAcc = 0; }
    const db = angDiff(full, T.lastB); T.slipAcc = T.slipAcc * (1 - dt * .25) + db; if (Math.abs(T.slipAcc) > 5.2) { trick('عقدة', 500); T.slipAcc = 0; }
    // القرب من الجمهور والحواجز
    let c = 99; if (P.z > 78 && P.z < 202 && Math.abs(P.x) < 81) c = 81 - Math.abs(P.x); if (c < 9) { flow((10 - c) * fast * .9 * dt); T.near = (T.near || 0) + dt; if (T.near > .7) { trick('قدّام الجمهور', 180, 'جمهور'); T.near = -1.5; } }
  } else if (T.on) { T.off = (T.off || 0) + dt; if (T.off > .5) { T.on = false; T.donuts = 0; T.off = 0; T.near = 0; } }
  if (drifting) T.off = 0; T.lastB = full;
  // دخلة المحطة وبين المباني
  const inS = Math.abs(P.x - ST.x) < ST.hw && Math.abs(P.z - ST.z) < ST.hl, inA = Math.abs(P.x - AL.x) < AL.w + 1 && P.z > AL.z0 && P.z < AL.z1; game.echo = inA ? 1 : inS ? .6 : 0;
  if (inS) { const q = T.st ||= { d: 0, t: 0 }; q.t += dt; if (drifting) q.d += dt; } else if (T.st) { if (T.st.d > .45 && T.st.d / T.st.t > .5) { trick('دخلة المحطة', 900); game.near = 45; } T.st = null; }
  if (inA) { const q = T.al ||= { z: P.z, d: 0 }; if (drifting) q.d += dt; q.e = P.z; } else if (T.al) { const q = T.al, D = Math.abs(q.e - q.z); if (D > 90 && fast > 9) trick(q.d > .8 ? 'هجولة بين المباني' : 'خرق الزقاق', q.d > .8 ? 1300 : 450, 'زقاق'); T.al = null; }
  // التطعيس: السرعة على الميل
  if (sand && !P.air && fast > 9) { const g = groundGrad(P.x, P.z), m = Math.hypot(g.x, g.z); if (m > .24) { flow(m * fast * 5 * dt * (P.vx * g.x + P.vz * g.z > 0 ? 1.4 : 1)); T.dune = (T.dune || 0) + dt; if (T.dune > 1.3) { trick('تطعيس', 160); T.dune = -2.5; } } else if (T.dune > 0) T.dune = 0; }
  if (P.air || P.ski) T.timer = Math.max(T.timer, 1.4);
  if (T.timer > 0) { T.timer -= dt; if (T.timer <= 0) bank(); }
}
function dustPuff(x, z, vx, vy, vz, sand, k = 1) {
  const y = groundH(x, z) + .2;
  if (sand) puff(x, y, z, vx, vy, vz, (.7 + Math.random() * .6) * k, 3.4 * k, 1.1 + Math.random() * 1.1, .72, .52, .33, sky.rain > .5 ? .1 : .5); // غبار
  else if (sky.rain > .4) puff(x, y, z, vx, vy * 1.4, vz, .5 * k, 2.6 * k, .7 + Math.random() * .4, .8, .85, .9, .28); // رذاذ
  else { const c = smokeL ? smokeL[Math.random() * smokeL.length | 0] : smokeC, q = .9 + Math.random() * .1; puff(x, y, z, vx * .8, vy * .8, vz * .8, (.8 + Math.random() * .5) * k, 4.4 * k, 2.6 + Math.random() * 2.2, c.r * q, c.g * q, c.b * q, .74); }
}
const smokeC = new THREE.Color(); let smokeL = null; // دخان متعدد الألوان من المجموعة
let emitAcc = 0;
function carEffects(dt) {
  const S = stats, slip = Math.abs(P.beta), fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), lx = fz, lz = -fx, sand = P.sand;
  const ws = P.air ? 0 : clamp((Math.abs(P.ws) - 2.2) / 9, 0, 1), wheelspin = ws > .1 && P.sp < 9, sl = P.air ? 0 : Math.max(clamp((slip - .13) * 2.2, 0, 1) * clamp(P.sp / 8, 0, 1), ws * .9); P.sl = sl, em = P.air || P.ski || P.crash > 0 ? 0 : sand ? clamp(P.sp / 26, 0, 1) * .7 + sl + (wheelspin ? .7 : 0) : sl + (wheelspin ? .6 : 0);
  const bq = P.burn ? 1 - clamp(Math.abs(P.w) / 1.4, 0, 1) : 0; const dz = sand ? 0 : (P.dz || 0) * clamp(slip * 1.6, 0, 1); emitAcc += em * dt * (game.low ? 80 : 240) * (1 + bq * .5 + dz * (game.low ? .8 : -.25)); let n = Math.min(18, emitAcc | 0); emitAcc -= emitAcc | 0;
  while (n-- > 0) { const s = Math.random() < .5 ? -1 : 1, x = P.x - fx * S.wb + lx * s * .8, z = P.z - fz * S.wb + lz * s * .8, k = sand ? .32 : .22; dustPuff(x, z, P.vx * k - fx * (wheelspin ? 7 - bq * 6 : 2) + lx * s * bq * (4 + Math.random() * 5) + (Math.random() - .5) * 2, .8 + Math.random() * (sand ? 2.4 : 1.4), P.vz * k - fz * (wheelspin ? 7 - bq * 6 : 2) + lz * s * bq * (4 + Math.random() * 5) + (Math.random() - .5) * 2, sand, 1 - bq * .35 + dz * (game.low ? .45 : -.05)); }
  if (P.nit && Math.random() < dt * 90) puff(P.x - fx * (S.L / 2 + .2) - lx * .5, P.y + .45, P.z - fz * (S.L / 2 + .2) - lz * .5, P.vx * .9 - fx * 4, .2, P.vz * .9 - fz * 4, .42, -.9, .22, 1.2, 2.2, 6, .9);
  if (!P.air && !sand) tyreWear(dt, sl + (wheelspin ? .7 : 0), inp.th); else if (sand && sl) tyreWear(dt, sl * .12, 0);
  for (const i of [2, 3]) if (P.ty[i] >= 1 && P.sp > 3 && !sand && !P.air && Math.random() < dt * 60) { const q = wheelPos(i); spark(q[0], groundH(q[0], q[2]) + .05, q[2], P.vx * .2, P.vz * .2, 2); }
  const hp = car.health ?? 1; if (hp < .62 && Math.random() < dt * lerp(26, 5, hp / .62)) { const d = S.L * .36, c = hp < .3 ? .06 : .7; puff(P.x + fx * d, P.y + 1.05, P.z + fz * d, P.vx * .6, 1.4, P.vz * .6, .35, 1.6, 1.5, c, c, c * 1.03, .5); } if (hp < .12 && Math.random() < dt * 40) puff(P.x + fx * S.L * .36 + rr(-.3, .3), P.y + 1, P.z + fz * S.L * .36, P.vx * .8, 1.8, P.vz * .8, .35, -.3, .4, 5, 1.6, .3, .6);
  const U = car.paint.userData.u.uDirt; U.value = clamp(U.value + dt * ((sand && P.sp > 4 ? .012 : 0) - sky.rain * .05), 0, .95);
  const v = P.sp || 1, nx = -P.vz / v, nz = P.vx / v;
  for (let i = 0; i < 4; i++) {
    const on = !P.air && !P.ski && (P.sp > 1.5 || P.burn && i > 1) && (sand ? true : i > 1 ? sl > .08 || (inp.hb && P.sp > 5) : sl > .45); if (!on) { skid.last[i] = null; continue; }
    const a = i < 2 ? S.wb : -S.wb, s = (i % 2 ? -1 : 1) * (S.W / 2 - .12); addSkid(i, P.x + fx * a + lx * s, P.z + fz * a + lz * s, nx, nz, sand ? .34 : clamp(.25 + sl * .6, 0, .8), sand);
  }
}
const _v = { up: new THREE.Vector3(0, 1, 0), n: new THREE.Vector3(), q: new THREE.Quaternion(), q2: new THREE.Quaternion(), e: new THREE.Euler() };
function poseCar(c, o, dt, nq) { // محاذاة السيارة مع ميل الأرض
  if (!o.air) { const g = groundGrad(o.x, o.z); _v.n.set(-g.x, 1, -g.z).normalize(); }
  else { const v = Math.hypot(o.vx, o.vz), s = clamp(o.vy / Math.max(v, 10), -.6, .45); _v.n.set(-o.vx / (v + .1) * s, 1, -o.vz / (v + .1) * s).normalize(); }
  _v.q.setFromUnitVectors(_v.up, _v.n); if (!o.q) o.q = _v.q.clone(); else o.q.slerp(_v.q, 1 - Math.exp(-dt * (o.air ? 1.6 : 13)));
  c.root.quaternion.copy(o.q).multiply(_v.q2.setFromAxisAngle(_v.up, o.yaw)); c.root.position.set(o.x, o.y, o.z);
}
function syncCar(dt) {
  poseCar(car, P, dt); const S = stats; car.root.position.y -= P.sink * .3;
  if (P.ski || P.crash > 0) { // ميلان على جنب حول الكفرات
    let a = P.ski ? P.ski.a : Math.min(Math.PI, Math.abs(P.flip || 0) + (1.6 - P.crash) * 4), s = P.ski ? P.ski.side : Math.sign(P.flip || 1);
    _v.q2.setFromEuler(_v.e.set(0, 0, -a * s)); car.root.quaternion.multiply(_v.q2); const w = S.W / 2, r = _v.n.set(-s * w * (1 - Math.cos(a)) * -1, 0, 0); r.applyAxisAngle(_v.up, P.yaw); car.root.position.x += r.x; car.root.position.z += r.z; car.root.position.y += Math.sin(Math.min(a, Math.PI)) * w + (a > 1.57 ? -Math.cos(a) * 1.75 : 0);
  }
  car.body.rotation.set(P.pit, 0, P.roll); car.body.position.y = P.bob + (car.lift || 0) * .075;
  car.wheels.forEach((w, i) => { w.rotation.set(0, i < 2 ? P.de || 0 : 0, 0); w.children[0].rotation.x = i < 2 ? P.spinF || 0 : P.spin; w.position.y = S.R - P.bob * .25; w.userData.t.scale.x = 1 + clamp((35 - P.psi) / 20, 0, 1) * .12; w.position.y -= P.ty[i] >= 1 ? S.R * .27 : 0; }); syncTyres(); if (P.ty[2] >= 1 || P.ty[3] >= 1) { car.body.position.y -= .06; car.body.rotation.z += ((P.ty[2] >= 1 ? -1 : 0) + (P.ty[3] >= 1 ? 1 : 0)) * .04; car.body.rotation.x -= .02; }
  car.tail.emissiveIntensity = foot.on ? .2 : inp.th < 0 || inp.hb ? 4 : .5 + sky.cur?.night * 1; car.blob.visible = !P.air && !P.ski;
}
