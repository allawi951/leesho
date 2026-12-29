// الأطوار، الدوريات، الزحمة، الكاميرا، الواجهة، والحلقة الرئيسية
const $ = i => document.getElementById(i), fmt = n => Math.round(n).toLocaleString('en-US');
const KEY = 'hajwala1';
const save = Object.assign({ cash: 0, xp: 0, car: 'wanit', owned: ['wanit', 'classic', 'jeep'], up: {}, paint: 0, smoke: 0, best: {}, combo: 0, st: 0, low: false, seen: false, pt: {}, ru: {}, rim: {}, lift: {}, real: false }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
for (const c of ['wanit', 'classic', 'jeep']) if (!save.owned.includes(c)) save.owned.push(c); save.paint %= PAINTS.length;
save.q ??= TC.mob ? 1 : save.low ? 0 : 2; save.tc ||= null;
const store = () => { touchSave(); try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } };
const RANKS = [[0, 'هاوي'], [8000, 'مهجول'], [30000, 'مفحّط'], [80000, 'كابتن'], [180000, 'ذيب البر'], [400000, 'أسطورة الطعوس']];
const game = { state: 'menu', mode: null, score: 0, time: 0, t: 0, locked: false, heat: 0, low: save.q < (TC.mob ? 2 : 1), slow: 1, stormIn: 150, count: 0 };
const cam = { mode: 0, shake: 0, p: new THREE.Vector3(), l: new THREE.Vector3(), yaw: 0, fov: 60, init: false };
let camera, renderer, composer, bloom, headlight, beam, beacon, npcs = [], cops = [], parked = [], envs = [];
const F = () => foot.on ? foot : P;

const MODES = {
  free: { name: 'جلسة حرة', desc: 'تطلع من كراجك والديرة لك: ورشة ومعرض ومحطة وبر، وانتبه من الدوريات.', x: -76, z: 250, yaw: Math.PI, sky: 0 },
  drift: { name: 'تحدي الهجولة', desc: '90 ثانية في الساحة. نوّع الحركات عشان يكبر المضاعف، وقرّب من الجمهور.', x: 0, z: 180, yaw: Math.PI, sky: 2, dur: 90, medals: [6000, 16000, 35000] },
  dune: { name: 'صعود الطعوس', desc: 'ست قمم وآخرها طعس الجبّار. نسّم الكفرات قبل الرمل وإلا بتغرّز.', x: 0, z: 10, yaw: Math.PI, sky: 0, dur: 45, medals: [1, 16, 36] },
  chase: { name: 'الفلتة من الدوريات', desc: 'ثلاث دوريات وراك ودقيقتين صمود. اهرب للبر، دورياتهم تتعب في الرمل.', x: -250, z: 60, yaw: Math.PI / 2, sky: 1, dur: 120, medals: [60, 90, 120] },
};
function earn(v) { save.cash += v; }
const rank = () => RANKS.filter(r => save.xp >= r[0]).pop()[1];

/* ---------- الواجهة ---------- */
const ui = {
  toastT: 0,
  toast(t, k = 2.6) { const e = $('toast'); if (e.textContent === t && this.toastT > 0) return; e.textContent = t; e.className = 'on'; this.toastT = k; },
  trick(n, p) { const e = document.createElement('li'); e.textContent = n; if (p) { const b = document.createElement('b'); b.textContent = '+' + fmt(p); e.append(b); } const l = $('tricks'); l.prepend(e); while (l.children.length > 5) l.lastChild.remove(); this.trickN = 0; },
  banked(v, dbl) { const e = $('bank'); e.textContent = '+' + fmt(v) + (dbl ? ' (ضعف الغبار)' : ''); e.className = ''; void e.offsetWidth; e.className = 'go'; $('tricks').textContent = ''; },
  hud(dt) {
    if (this.toastT > 0 && (this.toastT -= dt) <= 0) $('toast').className = '';
    const set = (id, v) => { const e = $(id); if (e._v !== v) { e._v = v; e.textContent = v; } };
    set('kmh', Math.round(P.sp * 3.6)); set('gear', P.gear || 1); set('score', fmt(game.score)); set('cash', fmt(save.cash)); set('psi', Math.round(P.psi));
    const m = MODES[game.mode]; set('clock', m && m.dur ? Math.max(0, game.time).toFixed(game.time < 10 ? 1 : 0) : '');
    $('nit').style.transform = `scaleX(${P.nitro.toFixed(3)})`; $('rev').style.strokeDashoffset = 100 - clamp(P.rpm, 0, 1) * 75;
    $('press').className = P.sand === (P.psiT < 30) ? '' : 'bad'; set('presst', P.psi !== P.psiT ? (P.psiT < P.psi ? 'قاعد ينسّم...' : 'قاعد يعبّي...') : P.psiT < 30 ? 'وضع الرمل' : 'وضع الشارع');
    const on = T.chain > 5; $('chain').className = on ? 'on' : ''; if (on) { set('cpts', fmt(T.chain)); set('cmul', '×' + T.mult); $('ctime').style.transform = `scaleX(${clamp(T.timer / 2.4, 0, 1)})`; } else if ($('tricks').children.length && !on) { this.trickN = (this.trickN || 0) + dt; if (this.trickN > 1.5) $('tricks').textContent = ''; }
    const a = Math.round(Math.abs(P.beta) * 57.3); set('ang', !P.air && a > 14 && P.sp > 5 ? a + '°' : '');
    $('ski').className = P.ski ? 'on' : ''; if (P.ski) $('skin').style.left = clamp(P.ski.a / 1.6 * 100, 0, 100) + '%';
    const hs = Math.ceil(game.heat); if (this.h !== hs) { this.h = hs; $('heat').innerHTML = [1, 2, 3].map(i => `<i class="${i <= hs ? 'on' : ''}"></i>`).join(''); $('heat').className = hs ? 'on' : ''; }
    $('storm').style.opacity = sky.storm * .55;
    const tw = Math.max(P.ty[2], P.ty[3]); $('tyre').style.transform = `scaleX(${Math.max(0, 1 - tw).toFixed(2)})`; $('tyre').style.background = tw > .6 ? '#ff5a3c' : ''; const hp = car.health ?? 1; $('hp').style.transform = `scaleX(${hp.toFixed(2)})`; $('hp').style.background = hp < .4 ? '#ff5a3c' : '';
    set('prompt', (TC.on ? TC.prompt : game.prompt) || ''); document.body.classList.toggle('walk', foot.on); this.map();
  },
  map() {
    const c = $('map'), g = c.getContext('2d'), W = c.width, k = .52; g.clearRect(0, 0, W, W); g.save(); g.beginPath(); g.arc(W / 2, W / 2, W / 2, 0, 7); g.clip();
    g.translate(W / 2, W / 2); g.rotate((foot.on ? foot.yaw : P.yaw) + Math.PI); g.scale(k, k); g.translate(-F().x, -F().z); g.drawImage(mapImg, -SIZE / 2, -SIZE / 2, SIZE, SIZE);
    const dot = (x, z, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, z, r / k, 0, 7); g.fill(); };
    for (const p of pickups) if (p.on) dot(p.x, p.z, 4, '#ffd24a'); const pin = (x, z, f, t) => { let dx = x - F().x, dz = z - F().z; const d = Math.hypot(dx, dz), lim = (W / 2 - 16) / k; if (d > lim) { dx *= lim / d; dz *= lim / d; } g.save(); g.translate(F().x + dx, F().z + dz); g.rotate(-((foot.on ? foot.yaw : P.yaw) + Math.PI)); g.scale(1 / k, 1 / k); g.fillStyle = f; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '800 18px Tajawal, sans-serif'; g.textAlign = 'center'; g.fillText(t, 0, 6); g.restore(); }; if (game.mode === 'free') { pin(PL.gar.x, PL.gar.z, '#1f8a4c', 'ك'); pin(PL.shop.x, PL.shop.z, '#b97a08', 'و'); pin(PL.show.x, PL.show.z, '#c4162c', 'م'); pin(ST.fx, ST.fz, '#2a6fa8', 'ب'); } if (foot.on) { dot(P.x, P.z, 6, '#35c46a'); for (const q of parked) dot(q.x, q.z, 3.4, '#9adcff'); } for (const n of npcs) dot(n.x, n.z, 3.4, '#fff'); for (const r of remotes()) { const o = r.foot.on ? r.foot : r; dot(o.x, o.z, 8, '#2b100f'); dot(o.x, o.z, 6, SEATC[r.seat]); } for (const n of cops) dot(n.x, n.z, 6, (game.t * 5 | 0) % 2 ? '#ff2a3a' : '#3a6bff');
    const f = game.flags && game.flags[game.fi]; if (f) { let dx = f.x - P.x, dz = f.z - P.z; const d = Math.hypot(dx, dz), lim = (W / 2 - 14) / k; if (d > lim) { dx *= lim / d; dz *= lim / d; } dot(P.x + dx, P.z + dz, 9, '#e01a34'); dot(P.x + dx, P.z + dz, 4, '#fff'); }
    g.restore(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(W / 2, W / 2 - 13); g.lineTo(W / 2 + 9, W / 2 + 10); g.lineTo(W / 2, W / 2 + 5); g.lineTo(W / 2 - 9, W / 2 + 10); g.fill();
  }
};
let mapImg;
function buildMap() {
  mapImg = document.createElement('canvas'); mapImg.width = mapImg.height = 700; const g = mapImg.getContext('2d'), d = g.createImageData(700, 700);
  for (let j = 0; j < 700; j++) for (let i = 0; i < 700; i++) { const x = i * 2 - 700, z = j * 2 - 700, k = (j * 700 + i) * 4; let c; if (onAsphalt(x, z)) c = Math.abs(ringSD(x, z)) < 13 || (Math.abs(x) < 80 && Math.abs(z - 140) < 68) || Math.abs(x - 193) < 42 || Math.abs(x - AL.x) < AL.w || z > 236 ? [70, 66, 70] : [158, 148, 132]; else { const h = terrainH(x, z), s = (terrainH(x + 4, z + 4) - h) * 9; c = [178 + h * .9 - s * 3, 122 + h * .9 - s * 2.4, 74 + h * .7 - s * 2]; } d.data.set([...c, 235], k); }
  g.putImageData(d, 0, 0); g.fillStyle = '#e6d5b6'; for (const s of statics) if (s.hx > 3) g.fillRect((s.x - s.hx + 700) / 2, (s.z - s.hz + 700) / 2, s.hx, s.hz);
}

/* ---------- السيارات الثانية ---------- */
function buildNpcs() {
  const cs = ['#e8e4da', '#8c9399', '#2b3442', '#b9a27c', '#5c1f22', '#f0efe9', '#c9ccd0', '#33363a', '#e9e6de', '#7d8a94', '#1f3a55', '#d8d2c4'], ty = ['sedan', 'jeep', 'wanit', 'van', 'classic', 'lux', 'ghamara', 'sedan', 'jeep', 'classic', 'lux', 'sedan'], ln = [[-3.3, 1], [3.3, -1], [-9.7, 1], [9.7, -1]];
  for (let i = 0; i < 12; i++) npcs.push({ c: buildCar(ty[i], cs[i], 'npc'), s: i * RING_LEN / 12 + 40, off: ln[i % 4][0], d: ln[i % 4][1], v: (i % 4 < 2 ? 15 : 11) + i % 3 * 1.4, stun: 0, x: 0, y: 0, z: 0, vx: 0, vz: 0, yaw: 0, near: 0, dx: 0, dz: 0, dyaw: 0, wk: 0, w: 0 }); for (const n of npcs) n.S = n.c.S;
  for (const n of npcs) scene.add(n.c.root);
  const pk = (id, col, x, z, yaw) => { const c = buildCar(id, col, 'parked'); scene.add(c.root); parked.push({ c, S: c.S, x, z, y: 0, yaw, vx: 0, vz: 0, wk: 0, w: 0, mv: 1 }); };
  const order = ['muscle', 'jeep', 'sedan', 'wanit', 'classic', 'ghamara', 'lux', 'van']; for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1; pk(order[(i * 3 + (i >> 3)) % 8], PAINTS[(i * 3) % 10], s * 91, 88 + (i >> 1) * 14.5, -s * Math.PI / 2 + (i % 3 - 1) * .08); }
  pk('buggy', '#d8611a', -205, 12, .6); pk('jeep', '#f1efe9', -177, 14, -.5); pk('ghamara', '#101114', 210, 196, -.2); pk('classic', '#17496b', 171, 118, 0);
}
function stepNpcs(dt) {
  for (const n of npcs) {
    const p = ringPoint(n.s, n.off), ah = ringPoint(n.s + n.d * (7 + (n.cv ?? n.v) * .55), n.off), md = ringPoint(n.s + n.d * 5.5, n.off), Q = F(), nr = (q, a) => Math.hypot(ah.x - q.x, ah.z - q.z) < a || Math.hypot(md.x - q.x, md.z - q.z) < a, block = nr(P, 4.6) || (foot.on && nr(Q, 3)) || npcs.some(m => m !== n && nr(m, 4.2)) || cops.some(m => nr(m, 4)) || (Math.hypot(p.x - Q.x, p.z - Q.z) < 80 && crowd.some(m => Math.abs(m.x - ah.x) < 2.2 && Math.abs(m.z - ah.z) < 2.2)); if (n.d < 0) p.yaw += Math.PI;
    n.cv = lerp(n.cv ?? n.v, n.stun > 0 || block ? 0 : n.v, 1 - Math.exp(-dt * (block ? 3.4 : 1.1))); n.s += n.d * n.cv * dt; n.stun -= dt; n.c.tail.emissiveIntensity = block ? 4 : .6 + (sky.cur?.night || 0); n.wt = block && n.cv < 1 ? (n.wt || 0) + dt : 0; if (n.wt > 2.6) { n.wt = -3; const hd = Math.hypot(p.x - Q.x, p.z - Q.z); if (hd < 60) play('horn', .4 * (1 - hd / 70), rr(.8, 1.25)); }
    n.dx += n.vx * dt; n.dz += n.vz * dt; n.dyaw += n.wk * dt; const f = Math.exp(-dt * 2.6); n.vx *= f; n.vz *= f; n.wk *= f; if (n.stun < 0) { const q = Math.exp(-dt * .9); n.dx *= q; n.dz *= q; n.dyaw = angDiff(n.dyaw, 0) * q; }
    n.x = p.x + n.dx; n.z = p.z + n.dz; n.y = 0; n.yaw = p.yaw + n.dyaw; n.pvx = Math.sin(p.yaw) * n.cv; n.pvz = Math.cos(p.yaw) * n.cv; n.vx += n.pvx; n.vz += n.pvz; carHit(n); n.vx -= n.pvx; n.vz -= n.pvz;
    n.c.root.position.set(n.x, .03, n.z); n.c.root.rotation.y = n.yaw; n.rot = (n.rot || 0) + n.cv * dt / n.c.S.R; const w = n.rot; for (const q of n.c.wheels) q.children[0].rotation.x = w;
    const d = Math.hypot(n.x - P.x, n.z - P.z); n.near -= dt; if (d < 4.6 && d > 2 && P.sp > 14 && n.near < 0 && n.stun < 0) { trick('شعرة', 200); n.near = 4; sfx('air'); }
  }
  for (const n of parked) {
    carHit(n); for (const m of [...npcs, ...cops]) pairHit(m, n); const v = Math.hypot(n.vx, n.vz); if (v > .05 || Math.abs(n.wk) > .03) { for (const m of parked) if (m !== n) pairHit(n, m); const k = Math.max(0, v - 9 * dt) / (v || 1); n.vx *= k; n.vz *= k; n.wk *= Math.exp(-dt * 3); n.x += n.vx * dt; n.z += n.vz * dt; n.yaw += n.wk * dt; hitStatics(n, false); n.mv = 1; }
    if (n.mv) { n.mv = 0; n.y = groundH(n.x, n.z); poseCar(n.c, n, 9); }
  }
}
function pairHit(a, b) { const h = boxBox(a.x, a.z, a.yaw, a.S.W / 2, a.S.L / 2, b.x, b.z, b.yaw, b.S.W / 2, b.S.L / 2); if (!h) return; const e = h.pen / 2; a.x += h.nx * e; a.z += h.nz * e; if (a.dx !== undefined) { a.dx += h.nx * e; a.dz += h.nz * e; } b.x -= h.nx * e; b.z -= h.nz * e; b.mv = 1; const c = _hit.px, d = _hit.pz; resolve(a, b, { nx: h.nx, nz: h.nz, px: c, pz: d }, false); }
function carHit(n) { // حدود السيارة الفعلية، بدون تداخل
  if (Math.abs(P.y - n.y) > 1.5) return; const h = boxBox(P.x, P.z, P.yaw, stats.W / 2, stats.L / 2, n.x, n.z, n.yaw, n.S.W / 2, n.S.L / 2); if (!h) return; const { nx, nz, pen, px, pz } = h, e = foot.on ? 1 : .5;
  P.x += nx * pen * (1 - e); P.z += nz * pen * (1 - e); n.x -= nx * pen * e; n.z -= nz * pen * e; if (n.dx !== undefined) { n.dx -= nx * pen * e; n.dz -= nz * pen * e; } n.mv = 1; const v = resolve(P, n, { nx, nz, px, pz }, true); if (v > 1.5) n.stun = 2.5;
}
function spawnCop() {
  let bx = 0, bz = 60, bd = 1e9; for (let s = 0; s < RING_LEN; s += 25) { const p = ringPoint(s), d = Math.abs(Math.hypot(p.x - P.x, p.z - P.z) - 75) + Math.random() * 20; if (d < bd) { bd = d; bx = p.x; bz = p.z; } }
  if (bd > 90) { const a = P.yaw + Math.PI + (Math.random() - .5); bx = P.x + Math.sin(a) * 75; bz = P.z + Math.cos(a) * 75; }
  const c = buildCar('jeep', '#f5f5f2', 'police'); scene.add(c.root); cops.push({ c, S: c.S, w: 0, wk: 0, x: bx, z: bz, y: groundH(bx, bz), vx: 0, vz: 0, vy: 0, yaw: Math.atan2(P.x - bx, P.z - bz), sp: 0, stun: 0, spin: 0, k: Math.random() * 6 });
}
function clearCops() { for (const c of cops) scene.remove(c.c.root); cops = []; }
function stepCops(dt) {
  let nearest = 1e9; const Q = F(); const flash = (game.t * 7 | 0) % 2;
  cops.forEach((n, i) => {
    const d = Math.hypot(Q.x - n.x, Q.z - n.z); nearest = Math.min(nearest, d); const lead = clamp(d / 30, 0, 1.1), sd = (i - 1) * 3 * clamp(d / 20, 0, 1);
    const tx = Q.x + Q.vx * lead + Math.cos(Q.yaw) * sd, tz = Q.z + Q.vz * lead - Math.sin(Q.yaw) * sd, da = angDiff(Math.atan2(tx - n.x, tz - n.z), n.yaw), sand = !onAsphalt(n.x, n.z), g = groundGrad(n.x, n.z), up = Math.sin(n.yaw) * g.x + Math.cos(n.yaw) * g.z;
    n.stun -= dt; if (n.rev > 0) n.rev -= dt;
    const top = (sand ? 21 : 31) * (1 - clamp(up, 0, .7) * .7) * (1 - Math.min(.6, Math.abs(da) * .35)) * (d > 90 && !sand ? 1.25 : 1); n.sp = lerp(n.sp, n.stun > 0 ? 0 : n.rev > 0 ? -7 : top, 1 - Math.exp(-dt * (1.1)));
    n.yaw += clamp(da * 3, -2, 2) * dt * clamp(Math.abs(n.sp) / 7, 0, 1) * (n.rev > 0 ? -1 : 1); const k = 1 - Math.exp(-dt * 4); n.vx = lerp(n.vx, Math.sin(n.yaw) * n.sp, k); n.vz = lerp(n.vz, Math.cos(n.yaw) * n.sp, k);
    const ox = n.x, oz = n.z; n.x += n.vx * dt; n.z += n.vz * dt; n.yaw += n.wk * dt; n.wk *= Math.exp(-dt * 3); hitStatics(n, false); for (const m of cops) if (m !== n) pairHit(n, m);
    if (!(n.rev > 0) && n.stun < 0 && Math.hypot(n.x - ox, n.z - oz) < 2 * dt) { n.stk = (n.stk || 0) + dt; if (n.stk > 1.2 && d > 9) { n.rev = 1.3; n.stk = 0; } } else n.stk = 0;
    n.y = lerp(n.y, groundH(n.x, n.z), 1 - Math.exp(-dt * 22)); carHit(n); poseCar(n.c, n, dt); n.spin += n.sp / .47 * dt; for (const q of n.c.wheels) q.children[0].rotation.x = n.spin;
    n.c.bar[0].material.emissiveIntensity = flash ? 7 : .3; n.c.bar[1].material.emissiveIntensity = flash ? .3 : 7;
    if (sand && Math.abs(n.sp) > 5 && Math.random() < dt * 22) dustPuff(n.x - Math.sin(n.yaw) * 2, n.z - Math.cos(n.yaw) * 2, 0, 1.4, 0, true);
  });
  game.copD = nearest; if (!cops.length || game.locked) return;
  if (nearest < 8 && (foot.on || P.sp < 3.5)) { game.bust = (game.bust || 0) + dt; ui.toast('تحرّك! بيمسكونك', .4); if (game.bust > 2.6) busted(); } else game.bust = Math.max(0, (game.bust || 0) - dt * 2);
  if (game.mode === 'free') { if (nearest > 125) { game.esc = (game.esc || 0) + dt; ui.toast('كمّل، قربت تفلت منهم', .4); if (game.esc > 6) { clearCops(); const v = Math.ceil(game.heat) * 350; game.heat = 0; game.esc = 0; earn(v); ui.toast('فلتّ من الدوريات! +' + fmt(v) + ' ريال', 4); sfx('bank'); } } else game.esc = 0; }
  else if (nearest > 200) { cops.sort((a, b) => Math.hypot(b.x - P.x, b.z - P.z) - Math.hypot(a.x - P.x, a.z - P.z)); const n = cops[0], a = P.yaw + Math.PI + (Math.random() - .5) * 2; n.x = P.x + Math.sin(a) * 95; n.z = P.z + Math.cos(a) * 95; n.y = groundH(n.x, n.z); }
}
function busted() {
  clearChain(); game.bust = 0; sfx('fail'); if (game.mode === 'chase') return finish();
  const f = Math.min(save.cash, 300 * Math.ceil(game.heat)); save.cash -= f; clearCops(); game.heat = 0; store(); ui.toast('انمسكت! مخالفة ' + fmt(f) + ' ريال والحجز علينا', 4); exitFoot(); placePlayer(0, 178, Math.PI); cam.init = false;
}

/* ---------- الأطوار ---------- */
function repairWorld() { for (const n of [...npcs, ...parked]) if ((n.c.health ?? 1) < 1) repairCar(n.c); }
function pickFlags() { // قمم محلية متدرجة الارتفاع
  const c = []; for (let z = -120; z > -560; z -= 7) for (let x = -300; x < 330; x += 7) { const h = terrainH(x, z); if (h < 9) continue; let ok = true; for (let a = 0; a < 8 && ok; a++) if (terrainH(x + Math.cos(a * .785) * 14, z + Math.sin(a * .785) * 14) > h) ok = false; if (ok) c.push({ x, z, h }); }
  const o = []; let cur = { x: 0, z: 0 }; for (const D of [150, 130, 140, 150, 150]) { let b = null, bs = 1e9; for (const p of c) { const d = Math.hypot(p.x - cur.x, p.z - cur.z); if (o.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 80) || Math.hypot(p.x - PEAKS[0].x, p.z - PEAKS[0].z) < 90) continue; const s = Math.abs(d - D) - p.h * 1.2; if (s < bs) { bs = s; b = p; } } if (b) { o.push(b); cur = b; } }
  o.push({ x: PEAKS[0].x, z: PEAKS[0].z, h: 60 }); return o;
}
function startMode(id, run) {
  game.run = run ? { car: run.mode, up: [0, 1, 2, 3, 4, 5].map(i => run.seed - 1 >> i * 2 & 3) } : null; CLUB.clear(); if (!run && id !== 'free') CLUB.free(id === 'drift' ? save.car : id, id === 'drift' ? 1 + upOf(save.car).reduce((a, u, i) => a + (u << i * 2), 0) : 1);
  touchStart(); initAudio(); const m = MODES[id]; for (const D of dolls) freeDoll(D); for (const p of [...crowd, foot]) { p.doll = null; p.down = 0; } sky.rate = 1.6; game.dayT = 170; game.gm = null; foot.on = false; hero.root.visible = false; game.ride = null; setWx(0); sky.rain = sky.mist = 0; game.wxT = 70 + Math.random() * 40; clearCops(); clearChain(); game.mode = id; game.t0 = game.t; game.score = 0; game.time = m.dur || 0; game.heat = id === 'chase' ? 3 : 0; game.flags = null; game.fi = 0; game.bust = game.esc = 0; game.hot = 0; game.next = 0; T.best = 0; sky.storm = 0;
  calcStats(); setCar(); P.ty = [0, 0, 0, 0]; P.psi = P.psiT = 35; P.nitro = .6; placePlayer(m.x, m.z, m.yaw); sky.target = m.sky; cam.init = false; for (const p of props) resetProp(p); repairWorld(); layGarage();
  if (id === 'dune') { game.flags = pickFlags(); } if (id === 'chase') for (let i = 0; i < 3; i++) { spawnCop(); const c = cops[i]; c.x = P.x - 28 - i * 7; c.z = P.z + (i - 1) * 6; c.y = 0; c.yaw = P.yaw; }
  $('obj').textContent = run ? run.kind === 'duel' ? 'التحدي' : 'تحدي اليوم' : m.name; $('tricks').textContent = ''; show(null); game.state = 'play'; camera.clearViewOffset(); document.body.dataset.s = 'play';
  if (m.dur) { game.locked = true; game.count = 3.6; } else { game.locked = false; ui.toast(save.seen ? 'بسم الله، اطلع من الكراج واستانس' : TK('اطلع بـ W. للتفحيط: لفّ مع مسافة لحظة، ثم ثبّت بنزين وعدّل بالمقود', 'اسحب يسار الشاشة للمقود. للتفحيط: لفّ مع جلنط لحظة، ثم ثبّت بنزين وعدّل'), 6); }
  save.seen = true; store();
}
function finish() {
  if (game.state !== 'play') return; if (T.chain) bank(); game.state = 'end'; document.body.dataset.s = 'end'; const m = MODES[game.mode]; let v, line;
  if (game.mode === 'drift') { v = game.score; line = fmt(v) + ' نقطة'; } else if (game.mode === 'dune') { const done = game.fi >= game.flags.length; v = done ? 1 + game.time : 0; line = done ? 'خلصت القمم وباقي ' + game.time.toFixed(1) + ' ثانية' : 'وصلت ' + game.fi + ' من ' + game.flags.length + ' قمم'; } else { v = m.dur - Math.max(0, game.time); line = 'صمدت ' + v.toFixed(0) + ' ثانية'; }
  const md = m.medals.filter(x => v >= x - .01).length, pr = [120, 500, 1100, 2200][md] + (game.mode === 'dune' ? game.fi * 80 : 0); earn(pr); const was = save.best[game.mode] || 0, rec = !game.run && v > was; if (rec) save.best[game.mode] = v; store();
  $('endT').textContent = ['جرّب مرة ثانية', 'برونزية، بداية طيبة', 'فضية، كفو', 'ذهبية، ملك الملعب'][md]; $('endL').textContent = line + (rec ? '، رقم جديد لك' : ''); $('endP').textContent = 'الجائزة ' + fmt(pr) + ' ريال، وأقوى سلسلة ' + fmt(T.best); $('medals').innerHTML = m.medals.map((x, i) => `<i class="m${i} ${i < md ? 'on' : ''}"></i>`).join(''); show('end'); sfx(md ? 'bank' : 'fail'); CLUB.finish({ score: v, secs: game.mode === 'drift' ? m.dur : game.t - game.t0, best: game.run ? 0 : was, nb: rec, can: game.mode === 'drift' });
}
function stepMode(dt) {
  const m = MODES[game.mode];
  if (game.count > 0) { const b = Math.ceil(game.count - .6); game.count -= dt; const a = Math.ceil(game.count - .6); $('count').textContent = a > 0 ? a : game.count > 0 ? 'انطلق' : ''; if (a !== b) sfx('beep', a > 0 ? 1 : 1.5); if (a <= 0) game.locked = false; return; }
  if (m.dur) { const w = Math.ceil(game.time); game.time -= dt; if (game.time < 6 && Math.ceil(game.time) !== w) sfx('beep', .8); if (game.time <= 0) return finish(); }
  if (game.mode === 'free' && !NET.on) {
    if (T.chain > 60 && onAsphalt(P.x, P.z) && T.on) game.hot += dt * (.6 + P.sp * .02); else game.hot = Math.max(0, game.hot - dt * .25);
    if (!cops.length && game.hot > 32) { game.hot = 0; game.heat = 1; spawnCop(); ui.toast('وصلت الدورية! اهرب للطعوس', 3.5); } else if (cops.length && cops.length < 3 && game.hot > 24) { game.hot = 0; game.heat++; spawnCop(); ui.toast('جاهم دعم، دورية زيادة', 3); }
    game.dayT -= dt; if (game.dayT < 0) { game.dayT = 170; sky.rate = .3; sky.target = (sky.target + 1) % 3; }
    game.wxT -= dt; if (game.wxT < 0) { setWx(game.wx ? 0 : pick([1, 2, 2, 3])); game.wxT = game.wx ? 55 : 80 + Math.random() * 60; }
  }
  if (game.flags) {
    const f = game.flags[game.fi]; if (f && Math.hypot(f.x - P.x, f.z - P.z) < 10) { game.fi++; sfx('coin'); if (game.fi >= game.flags.length) return finish(); game.time += 10; ui.toast('قمة ' + game.fi + ' من ' + game.flags.length + '، زادك 10 ثواني'); trick('قمة', 400); }
  }
  // القهوة عند المخيم تعبي النيترو
  if (Math.hypot(P.x + 189, P.z + 2) < 14 && P.sp < 3 && P.nitro < 1) { P.nitro = Math.min(1, P.nitro + dt * .4); ui.toast('تقهوى وعبّ نيترو', .5); }
  pickups.forEach(p => { if (p.on) { if (Math.hypot(p.x - P.x, p.z - P.z) < 3.4 && P.y - groundH(p.x, p.z) < 4) { p.on = false; p.back = game.t + 90; earn(150); P.nitro = Math.min(1, P.nitro + .35); sfx('coin'); ui.toast('دلّة ذهبية: +150 ريال ونيترو'); } } else if (game.t > p.back) p.on = true; });
}
function setWx(i, say = true) { if (game.wx === i) return; const o = game.wx; game.wx = i; if (say && game.state === 'play') ui.toast(['صحى الجو', 'عاصفة غبار! كل النقاط مضاعفة', 'مطر! الأسفلت يزلق، انتبه', 'ضباب كثيف، خفّف'][i], 4); }
function stepWx(dt) {
  const k = dt * .22, w = game.wx, go = (v, on) => clamp(v + (on ? k : -k), 0, 1); sky.storm = go(sky.storm, w === 1); sky.rain = go(sky.rain, w === 2); sky.mist = go(sky.mist, w === 3); wetU.value = clamp(wetU.value + (sky.rain > .3 ? dt * .16 : -dt * .035), 0, 1); carU.wet.value = wetU.value;
  sky.flash *= Math.exp(-dt * 9); if (sky.rain > .7) { game.thT = (game.thT ?? 6) - dt; if (game.thT < 0) { game.thT = 9 + Math.random() * 14; sky.flash = 1; setTimeout(() => { sky.flash = .7; }, 130); play('thunder', .8, rr(.8, 1.05), .3, .5 + Math.random()); } }
  rainM.visible = sky.rain > .02 && !roomAt(camera.position.x, camera.position.z); const u = rainM.material.uniforms; u.t.value += dt; u.a.value = sky.rain; u.c.value.copy(camera.position); u.li.value.copy(scene.fog.color).lerp(_white, .45);
}
/* ---------- النزول والركوب ---------- */
function exitFoot() { foot.on = false; hero.root.visible = false; try { document.exitPointerLock?.(); } catch { } }
function nearCar() { let b = null, d = 3.4; for (const q of [{ x: P.x, z: P.z, me: 1 }, ...parked]) { const e = Math.hypot(q.x - foot.x, q.z - foot.z); if (e < d) { d = e; b = q; } } return b; }
function toggleFoot() {
  if (game.mode !== 'free') return ui.toast('النزول من السيارة في الجلسة الحرة بس');
  if (!foot.on) {
    if (P.sp > 2.5 || P.air || P.ski || P.crash > 0) return ui.toast('وقّف السيارة أول'); if (T.chain) bank(); const s = stats.W / 2 + .55; Object.assign(foot, { on: true, x: P.x + Math.cos(P.yaw) * s, z: P.z - Math.sin(P.yaw) * s, yaw: P.yaw + Math.PI / 2, vx: 0, vz: 0, vy: 0, down: 0, air: false, sp: 0, dance: 0, wave: 0 }); foot.y = groundH(foot.x, foot.z); cam.yaw = P.yaw + .5; cam.pitch = .18; cam.fi = false; play('dopen', .8); play('dclose', .9, 1, .3, .7); ui.toast(TK('أنت الحين تمشي: A W S D، و Shift ركض، و E تعزّز', 'أنت الحين تمشي: اسحب يسار الشاشة، ويمينها يلف الكاميرا'), 5);
  } else {
    const q = nearCar(); if (!q || foot.down > 0) return ui.toast('قرّب من سيارة عشان تركب'); play('dopen', .8); play('dclose', .9, 1, .3, .55);
    if (!q.me) { // تبديل السيارة بوحدة واقفة
      parked.push({ c: car, S: car.S, x: P.x, z: P.z, y: P.y, yaw: P.yaw, vx: 0, vz: 0, wk: 0, w: 0, mv: 1, ty: P.ty, own: !game.ride }); detachKit(); parked.splice(parked.indexOf(q), 1); scene.remove(q.c.root); const h = q.c.health ?? 1; car = null; if (q.own) { game.ride = null; save.car = q.c.id; } else game.ride = q.c.id; calcStats(); if (q.own) setCar(); else setCar(q.c.id, q.c.color); placePlayer(q.x, q.z, q.yaw); P.ty = q.ty || [0, 0, 0, 0]; P.psi = P.psiT = 35; if (h < .9) dent(car, P, q.x + Math.sin(q.yaw) * stats.L / 2, q.z + Math.cos(q.yaw) * stats.L / 2, Math.sin(q.yaw), Math.cos(q.yaw), 14 * (1 - h) + 5); ui.toast('ركبت ' + stats.name, 2.5); store();
    }
    exitFoot(); cam.init = false; play('estart', .7, 1, .2, .7);
  }
}
function detachKit() { for (const m of strips) m.removeFromParent(); headlight.removeFromParent(); headlight.target.removeFromParent(); beam.removeFromParent(); }
function layGarage() { // سيارات اللاعب مصفوفة في كراجه
  parked = parked.filter(q => { if (q.own) scene.remove(q.c.root); return !q.own; }); let i = 0; for (const id of save.owned) { if (id === save.car && !game.ride) continue; const s = garSlot(i++), c = buildCar(id, PAINTS[save.pt[id] ?? save.paint], 'parked', carOpt(id)); scene.add(c.root); parked.push({ c, S: c.S, ...s, y: 0, vx: 0, vz: 0, wk: 0, w: 0, mv: 1, own: true }); }
}
/* ---------- الدخول للورشة والمعرض والكراج ---------- */
function zone() {
  if (game.mode !== 'free' || game.state !== 'play') return null; const q = F(), r = roomAt(q.x, q.z), st = !foot.on && P.sp < 1.6; if (!r) return null;
  if (r.x === PL.shop.x) return foot.on ? { t: 'جيب سيارتك على المربع الأصفر عشان نشتغل عليها' } : !st ? { t: 'وقّف على المربع الأصفر' } : game.ride ? { t: 'هذي مو سيارتك، جيب سيارتك من الكراج' } : { t: 'X تفتح الورشة', f: () => openShop('shop') };
  if (r.x === PL.gar.x) return st && P.sp < .8 ? { t: 'X تختار سيارة من كراجك', f: () => openShop('gar') } : null;
  let b = -1, d = 9.5; disp.forEach((c, i) => { const e = Math.hypot(c.x - q.x, c.z - q.z); if (e < d) { d = e; b = i; } }); return b >= 0 ? { t: 'X تشوف ' + CARS[b].name, f: () => openShop('show', b) } : { t: 'قرّب من السيارة اللي تعجبك' };
}
function openShop(m, i) { if (T.chain) bank(); game.gm = m; gi = i ?? CARS.findIndex(c => c.id === save.car); game.state = 'shop'; document.body.dataset.s = 'shop'; try { document.exitPointerLock?.(); } catch { } cam.init = false; for (const k in inp) inp[k] = 0; for (const k in keys) keys[k] = false; P.vx = P.vz = P.w = P.sp = P.vw = 0; drawGarage(); show('garage'); sfx('click'); }
function closeShop() { const m = game.gm; game.gm = null; if (m === 'gar') { game.ride = null; calcStats(); setCar(); P.ty = [0, 0, 0, 0]; layGarage(); } game.state = 'play'; document.body.dataset.s = 'play'; show(null); camera.clearViewOffset(); cam.init = cam.fi = false; document.activeElement?.blur(); store(); }
function buyCar(id, used) { // وكالة أو مستعملة مصدّية
  const c = CARS.find(q => q.id === id), pr = used ? usedPrice(c) : c.price; if (save.cash < pr || save.owned.includes(id)) return; save.cash -= pr; save.owned.push(id); save.ru[id] = used ? .85 : 0; sfx('bank');
  if (game.gm === 'show') { game.ride = null; save.car = id; detachKit(); calcStats(); setCar(); P.ty = [0, 0, 0, 0]; P.psi = P.psiT = 35; placePlayer(PL.show.x, PL.show.z - PL.show.hd - 6, -Math.PI / 2); layGarage(); ui.toast(used ? 'مبروك! فيها شغل، ودّها الورشة وارجعها وكالة' : 'مبروك عليك! سيارتك واقفة قدام المعرض', 5); if (!foot.on) return closeShop(); } drawGarage();
}
const usedPrice = c => Math.round(c.price * .45 / 50) * 50, carOpt = id => ({ rust: save.ru[id] ?? CARS.find(c => c.id === id).rust ?? 0, rim: save.rim[id] });
function stepRepair(dt) {
  const on = !foot.on && Math.abs(P.x - ST.fx) < 5 && Math.abs(P.z - ST.fz) < 5 && P.sp < 1.5, need = (car.health ?? 1) < .97 || P.ty.some(t => t > .1); if (on && need) { game.fix = (game.fix || 0) + dt; ui.toast('البنشر شغال على سيارتك...', .4); if (Math.random() < dt * 5) { spark(P.x + rr(-1, 1), P.y + .6, P.z + rr(-2, 2), 0, 0, 4); play(pick(['mhit2', 'mhit3']), .3, rr(1.1, 1.5)); } if (game.fix > 2.6) { game.fix = 0; const c = Math.min(save.cash, 150); save.cash -= c; repairCar(car); P.ty = [0, 0, 0, 0]; sfx('bank'); ui.toast('سيارتك وكالة! دفعت ' + fmt(c) + ' ريال', 3.5); } } else game.fix = 0;
}
function respawn() {
  let x = P.x, z = P.z; if (game.mode === 'drift' && !onAsphalt(x, z)) { x = 0; z = 178; } const y = P.yaw, psi = P.psi; placePlayer(x, z, y); P.psi = psi; hitStatics(P, false);
}
function resetProp(p) { p.v = null; p.x = p.home[0]; p.z = p.home[1]; p.m.position.set(p.x, groundH(p.x, p.z), p.z); p.m.rotation.set(0, p.ry || 0, 0); }
function stepProps(dt) {
  for (const p of props) {
    const dx = p.m.position.x - P.x, dz = p.m.position.z - P.z;
    if (P.sp > 2 && dx * dx + dz * dz < 3.4 && Math.abs(P.y - p.m.position.y) < 1.8 && !(p.v && p.v.t < .4)) { if (!p.v) trick(p.nm + ' طاير', p.pts, p.nm); p.v = { x: P.vx * .9 + dx * 2, y: 3 + P.sp * .22, z: P.vz * .9 + dz * 2, r: Math.random() * 12 - 6, t: 0 }; sfx('prop'); }
    if (p.v) { const v = p.v; v.t += dt; v.y -= 15 * dt; p.m.position.x += v.x * dt; p.m.position.y += v.y * dt; p.m.position.z += v.z * dt; p.m.rotation.x += v.r * dt; p.m.rotation.z += v.r * .7 * dt; const h = groundH(p.m.position.x, p.m.position.z) + .15; if (p.m.position.y < h) { p.m.position.y = h; v.y = Math.abs(v.y) * .4; v.x *= .55; v.z *= .55; v.r *= .5; } if (v.t > 25 && dx * dx + dz * dz > 3600) resetProp(p); }
  }
  for (const c of camels) {
    c.t += dt; const dx = c.x - P.x, dz = c.z - P.z, d = Math.hypot(dx, dz); if (d < 16 && P.sp > 3) { if (c.scared <= 0 && d < 9 && P.sp > 12) trick('فزّعت البعارين', 90, 'جمل'); c.scared = 3; c.yaw += clamp(angDiff(Math.atan2(dx, dz), c.yaw), -4 * dt, 4 * dt); } if (d < 3.4) { c.x += dx / (d + .1) * (3.4 - d); c.z += dz / (d + .1) * (3.4 - d); }
    c.scared -= dt; const tv = c.scared > 0 ? 9 : Math.sin(c.t * .3) > .3 ? 1 : 0; if (c.scared <= 0) { c.yaw += Math.sin(c.t * .7) * .3 * dt; if (Math.hypot(c.x - 230, c.z + 25) > 70) c.yaw += clamp(angDiff(Math.atan2(230 - c.x, -25 - c.z), c.yaw), -dt, dt); } if (c.z > 38 && Math.cos(c.yaw) > 0) c.yaw += 3 * dt; c.sp = lerp(c.sp, tv, dt * 3); c.x += Math.sin(c.yaw) * c.sp * dt; c.z += Math.cos(c.yaw) * c.sp * dt; c.ph = (c.ph || 0) + c.sp * dt * 1.5;
    c.g.position.set(c.x, terrainH(c.x, c.z), c.z); c.g.rotation.y = c.yaw; c.legs.forEach((l, i) => l.rotation.x = Math.sin(c.ph + (i % 3 ? Math.PI : 0)) * Math.min(.6, c.sp * .15 + (c.sp > .2 ? .12 : 0)));
  }
}

/* ---------- الكاميرا ---------- */
const CAMS = [[7.2, 2.9, 1.3], [11.5, 4.6, 1.2], [-.4, 1.55, 1.35], [6.4, 1.1, .9]];
function stepCam(dt) {
  const t = cam.tg || (cam.tg = new THREE.Vector3()), S = stats;
  if (game.state === 'shop') {
    const o = game.gm === 'show' ? disp[gi] : P, a = o.yaw + .75 + Math.sin(game.t * .22) * .55, r = 6.9; t.set(o.x + Math.sin(a) * r, o.y + 1.55, o.z + Math.cos(a) * r); if (game.gm !== 'show') { const q = clipCam(o.x, o.z, t.x, t.z, 2); t.x = lerp(o.x, t.x, q); t.z = lerp(o.z, t.z, q); } camera.position.lerp(t, cam.init ? 1 - Math.exp(-dt * 3.5) : 1); cam.init = true; camera.lookAt(o.x, o.y + .8, o.z); setFov(50, 1); return viewShift();
  }
  if (game.state === 'menu') {
    const a = game.garage ? 2.5 + game.t * .22 : 2.35 + Math.sin(game.t * .12) * .28, r = game.garage ? 7.6 : 8.4; t.set(P.x + Math.sin(P.yaw + a - 2) * r, 0, P.z + Math.cos(P.yaw + a - 2) * r); t.y = Math.max(P.y + 1.15, groundH(t.x, t.z) + .8);
    camera.position.lerp(t, cam.init ? 1 - Math.exp(-dt * 3) : 1); cam.init = true; camera.lookAt(P.x, P.y + 1.25, P.z); setFov(44, 1); return viewShift();
  }
  if (foot.on) {
    const f = foot; if (f.sp > .5 && !(cam.mt > 0)) cam.yaw += angDiff(f.yaw, cam.yaw) * Math.min(1, dt * .9) * (Math.abs(angDiff(f.yaw, cam.yaw)) < 2.4 ? 1 : 0); cam.mt = (cam.mt || 0) - dt; const p = cam.pitch ?? .18, cp = Math.cos(p); let R = 3.3; const bx = f.x, by = f.y + 1.55, bz = f.z; R = clipCam(bx, bz, bx - Math.sin(cam.yaw) * cp * R, bz - Math.cos(cam.yaw) * cp * R, by) * R; for (const c of [P, ...parked, ...npcs]) if (c !== f) for (let r = R; r > 1.7; r -= .3) if (circleBox(bx - Math.sin(cam.yaw) * cp * r, bz - Math.cos(cam.yaw) * cp * r, .25, c.x, c.z, c.yaw, c.S.W / 2, c.S.L / 2) && by + Math.sin(p) * r < c.y + 1.9) R = Math.min(R, r - .4);
    t.set(bx - Math.sin(cam.yaw) * cp * R + Math.cos(cam.yaw) * -.35, by + Math.sin(p) * R, bz - Math.cos(cam.yaw) * cp * R + Math.sin(cam.yaw) * .35); t.y = Math.max(t.y, groundH(t.x, t.z) + .3); for (const c of [P, ...parked, ...npcs]) if (circleBox(t.x, t.z, .45, c.x, c.z, c.yaw, c.S.W / 2, c.S.L / 2)) t.y = Math.max(t.y, c.y + 2.5); if (!cam.fi) { cam.fp = t.clone(); cam.fi = true; } cam.fp.lerp(t, 1 - Math.exp(-dt * 14)); camera.position.copy(cam.fp); camera.lookAt(bx - Math.cos(cam.yaw) * .35, by + .05, bz + Math.sin(cam.yaw) * .35); return setFov(55, 1 - Math.exp(-dt * 6));
  }
  const [D, H, L] = CAMS[cam.mode], v = P.sp, want = v > 4 && P.vf > -3 && cam.mode !== 2 ? P.yaw + clamp(angDiff(Math.atan2(P.vx, P.vz), P.yaw), -1.1, 1.1) * lerp(.62, .84, cam.dz ||= 0) : P.yaw; if (!cam.init) { cam.yaw = P.yaw; cam.dz = 0; }
  cam.dz = lerp(cam.dz, P.air || cam.mode === 2 ? 0 : smooth(.16, .6, Math.abs(P.beta)) * smooth(5, 12, v), 1 - Math.exp(-dt * 4)); // كاميرا الدرفت: تلحق اتجاه الحركة وتخلي جنب السيارة يبان
  cam.yaw += angDiff(want, cam.yaw) * (1 - Math.exp(-dt * (cam.mode === 2 ? 30 : lerp(5.2, 3.9, cam.dz))));
  const side = cam.mode === 3 ? 1.1 : 0, y = cam.yaw + side + (keys.KeyB ? Math.PI : 0), dist = cam.mode === 2 ? D : D * (S.L / 5) + v * .035 - cam.dz * .5, hood = cam.mode === 2;
  t.set(P.x - Math.sin(y) * dist, P.y + H - (cam.mode ? 0 : cam.dz * .45) + (hood ? P.bob : 0), P.z - Math.cos(y) * dist); if (!hood) { const q = clipCam(P.x, P.z, t.x, t.z, P.y + 1.4); if (q < 1) { t.x = lerp(P.x, t.x, q); t.z = lerp(P.z, t.z, q); t.y += (1 - q) * 1.2; } const g = groundH(t.x, t.z) + 1.1; if (t.y < g) t.y = g; }
  { const rm = roomAt(t.x, t.z, .3) || roomAt(P.x, P.z, .5); if (rm) t.y = Math.min(t.y, P.y + 3.6); }
  if (!cam.init) { cam.p.copy(t); cam.cy = t.y; cam.ly = P.y; cam.init = true; } cam.cy = lerp(cam.cy, t.y, 1 - Math.exp(-dt * (hood ? 40 : 7))); cam.ly = lerp(cam.ly, P.y, 1 - Math.exp(-dt * (hood ? 40 : 13)));
  const sh = cam.shake * .35; cam.shake *= Math.exp(-dt * 5); camera.position.set(t.x + (Math.random() - .5) * sh, Math.max(cam.cy, hood ? 0 : groundH(t.x, t.z) + .7) + (Math.random() - .5) * sh, t.z + (Math.random() - .5) * sh);
  if (hood) { _v.n.set(0, 0, 1).applyQuaternion(P.q || _v.q2.identity()); camera.lookAt(t.x + Math.sin(y) * 20, camera.position.y - .6 + clamp((groundH(P.x + Math.sin(y) * 6, P.z + Math.cos(y) * 6) - groundH(P.x, P.z)) * 2.4, -9, 9), t.z + Math.cos(y) * 20); }
  else { camera.lookAt(P.x + Math.sin(P.yaw) * L, cam.ly + 1.25, P.z + Math.cos(P.yaw) * L); camera.rotateZ(clamp(P.beta, -.9, .9) * .05 * cam.dz); }
  setFov(clamp(58 + v * .32 + (P.nit ? 9 : 0) + cam.dz * 5, 58, 88), 1 - Math.exp(-dt * 4));
}
function clipCam(x0, z0, x1, z1, y) { let q = 1; for (const s of statics) { if (s.r || (s.h && s.h < 4) || Math.max(s.hx, s.hz) < 1.5) continue; const w = s.hx + .35, l = s.hz + .35, dx = x1 - x0, dz = z1 - z0; let a = 0, b = 1; for (const [o, d, c, e] of [[x0, dx, s.x, w], [z0, dz, s.z, l]]) { if (Math.abs(d) < 1e-6) { if (Math.abs(o - c) > e) { a = 2; break; } continue; } const t1 = (c - e - o) / d, t2 = (c + e - o) / d; a = Math.max(a, Math.min(t1, t2)); b = Math.min(b, Math.max(t1, t2)); } if (a <= b && a > 0) q = Math.min(q, Math.max(.12, a - .02)); } return q; }
function setFov(f, k) { cam.fov = lerp(cam.fov, f, k); if (Math.abs(camera.fov - cam.fov) > .01) { camera.fov = cam.fov; camera.updateProjectionMatrix(); part.mat.uniforms.sc.value = renderer.domElement.height / Math.tan(cam.fov * Math.PI / 360) / 2; } }
function viewShift() { const w = innerWidth, h = innerHeight; if (w > 860 || w > h * 1.25) camera.setViewOffset(w, h, w * .2, 0, w, h); else camera.setViewOffset(w, h, 0, h * .24, w, h); }

/* ---------- القوائم والكراج ---------- */
function show(id) { for (const e of document.querySelectorAll('.panel')) e.classList.toggle('on', e.id === id); if (id) { const b = document.querySelector('#' + id + ' button.main'); if (b) b.focus({ preventScroll: true }); } }
function toMenu() { leaveRoom(); clearCops(); clearChain(); game.state = 'menu'; game.garage = false; game.mode = game.run = null; CLUB.clear(); game.locked = true; game.ride = null; sky.target = 1; sky.storm = 0; document.body.dataset.s = 'menu'; calcStats(); setCar(); foot.on = false; game.ride = null; hero.root.visible = false; setWx(0, false); sky.rain = sky.mist = 0; P.ty = [0, 0, 0, 0]; placePlayer(34, -128, 2.6); cam.init = false; for (const k in inp) inp[k] = 0; drawMenu(); show('menu'); store(); }
function drawMenu() {
  $('rank').textContent = rank(); $('mcash').textContent = fmt(save.cash); $('gcash').textContent = fmt(save.cash);
  const bt = { drift: v => fmt(v) + ' نقطة', dune: v => 'باقي ' + (v - 1).toFixed(1) + ' ث', chase: v => v.toFixed(0) + ' ثانية' };
  $('modes').innerHTML = `<button class="mode main" id="toOnline"><strong>أونلاين</strong><span>خمسة لاعبين في نفس الديرة. أعلى نقاط في ثلاث دقايق يفوز. غرفة عامة أو خاصة بكود.</span></button>` + Object.entries(MODES).map(([k, m]) => `<button class="mode" data-m="${k}"><strong>${m.name}</strong><span>${m.desc}</span>${m.dur ? `<em>${save.best[k] ? 'أفضل نتيجة: ' + bt[k](save.best[k]) : 'ما لعبته للحين'}</em>` : ''}</button>`).join('');
}
let gi = 0;
const UPS = ['المكينة', 'الكفرات', 'النيترو', 'التيربو', 'المساعدات', 'الفرامل'], UPD = ['سحب أقوى', 'تماسك أعلى', 'خزان أكبر', 'دفعة وسرعة', 'ميلان أقل', 'توقف أسرع'], upCost = l => [900, 2200, 4800][l], RIMS = ['حديد', 'رياضي', 'أسلاك'];
function drawGarage() {
  const m = game.gm || 'menu', c = CARS[gi], id = c.id, own = save.owned.includes(id), u = upOf(id), hurt = m === 'shop' && ((car.health ?? 1) < .97 || P.ty.some(t => t > .05)), ru = carOpt(id).rust, full = own && (m === 'menu' || m === 'shop'); if (own && (m === 'menu' || m === 'gar')) save.car = id;
  $('gtitle').textContent = { menu: 'الكراج', gar: 'سيارات كراجك', shop: 'ورشة الكابتن', show: 'معرض الهجولة' }[m]; $('garage').dataset.m = m; $('gname').textContent = c.name; $('gtag').textContent = c.tag; $('gcash').textContent = fmt(save.cash); for (const b of ['gPrev', 'gNext']) $(b).style.visibility = m === 'shop' ? 'hidden' : '';
  const k = 1 + u[0] * .07 + u[3] * .08, br = [['السرعة', c.vmax * (1 + (u[0] + u[3]) * .04) / 78], ['العزم', c.acc * k / 23], ['التماسك', c.grip * (1 + u[1] * .05) / 28], ['الهجولة', c.drift / 1.42], ['الرمل', c.sand * (1 + u[1] * .06) / 1.65]]; $('gstats').innerHTML = br.map(([n, v]) => `<div><span>${n}</span><i><b style="width:${Math.min(100, Math.round(v * 100))}%"></b></i></div>`).join('');
  const W = []; if (full) { if (m === 'shop') W.push(['fix', 'سمكرة وكفرات', hurt ? 'رجّعها سليمة' : 'سليمة', 150, !hurt]); W.push(['rust', 'إزالة الصدى', ru > 0 ? 'صنفرة ودهان جديد' : 'ما فيها صدى', rustCost(c), !(ru > 0) || hurt], ['rim', 'الجنوط: ' + RIMS[save.rim[id] ?? WSTYLE[id]], 'غيّر الشكل', 400, hurt], ['lift', 'الارتفاع: ' + ['نازلة', 'عادي', 'مرفوعة'][(save.lift[id] || 0) + 1], 'نازلة للشارع ومرفوعة للبر', 350, hurt]); }
  $('gwork').innerHTML = W.map(([w, n, d, p, off]) => `<button data-w="${w}" ${off || save.cash < p ? 'disabled' : ''}><strong>${n}</strong><span>${d}</span><em>${fmt(p)} ريال</em></button>`).join('');
  $('gups').innerHTML = full ? UPS.map((n, i) => `<button data-u="${i}" ${u[i] > 2 || save.cash < upCost(u[i]) ? 'disabled' : ''}><strong>${n}</strong><small>${UPD[i]}</small><span>${'●'.repeat(u[i])}${'○'.repeat(3 - u[i])}</span><em>${u[i] > 2 ? 'مكتمل' : fmt(upCost(u[i])) + ' ريال'}</em></button>`).join('') : '';
  const b = $('gbuy'), b2 = $('gused'), short = p => save.cash < p; b.hidden = own; b.disabled = short(c.price); b.textContent = short(c.price) ? `وكالة ${fmt(c.price)}، ناقصك ${fmt(c.price - save.cash)} ريال` : `اشترها وكالة بـ ${fmt(c.price)} ريال`; b2.hidden = own; b2.disabled = short(usedPrice(c)); b2.textContent = `مستعملة ومصدّية بـ ${fmt(usedPrice(c))} ريال`; $('gown').hidden = !(own && m === 'show'); $('gcol').hidden = !full;
  const cur = save.pt[id] ?? save.paint; for (const [el, arr, key] of [['paints', PAINTS, 'paint'], ['smokes', SMOKES, 'smoke']]) $(el).innerHTML = arr.map((x, i) => `<button data-${key}="${i}" ${hurt && key === 'paint' ? 'disabled' : ''} style="background:${x}" aria-pressed="${(key === 'paint' ? cur : CLUB.item('smoke') ? -1 : save.smoke) === i}" aria-label="${key === 'paint' ? 'لون' : 'دخان'} ${i + 1}"></button>`).join('');
  if (m === 'menu' || m === 'gar') { if (own) calcStats(); setCar(id); } store();
}
const rustCost = c => 500 + Math.round(c.price * .08);
function work(w) { // شغل الورشة
  const c = CARS[gi], id = c.id, pay = p => save.cash >= p && (save.cash -= p, true); let re = game.gm === 'shop';
  if (w === 'fix') { if (!pay(150)) return; repairCar(car); P.ty = [0, 0, 0, 0]; re = false; } else if (w === 'rust') { if (!pay(rustCost(c))) return; save.ru[id] = 0; } else if (w === 'rim') { if (!pay(400)) return; save.rim[id] = ((save.rim[id] ?? WSTYLE[id]) + 1) % 3; } else if (w === 'lift') { if (!pay(350)) return; const l = save.lift[id] || 0; save.lift[id] = l > 0 ? -1 : l + 1; }
  play(pick(['mhit1', 'mhit2', 'mhit3']), .5, rr(1, 1.4)); sfx('air'); if (game.gm === 'shop') { for (let i = 0; i < 4; i++) spark(P.x + rr(-1, 1), .7, P.z + rr(-2, 2), 0, 0, 8); calcStats(); if (re) setCar(); } drawGarage();
}
// اللي ينلبس من المجموعة: الدخان والنيون (البوري في audio.js)
const clubSm = () => CLUB.item('smoke') || [SMOKES[save.smoke]]; let neonT;
function smokeSet() { const a = clubSm(); smokeC.set(a[0]); smokeL = a.length > 1 ? a.map(x => new THREE.Color(x)) : null; }
function neonOn(c, a) { if (c.neon) { c.root.remove(c.neon.m); c.neon = null; } if (!a) return; neonT ||= canvasTex(128, 128, g => { const q = g.createRadialGradient(64, 64, 18, 64, 64, 63); q.addColorStop(0, '#fff'); q.addColorStop(.45, '#999'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(3.9, (c.S?.L || 4.8) + 2.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: neonT, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); m.position.y = .14; m.renderOrder = 2; c.root.add(m); c.neon = { m, a: a.map(x => new THREE.Color(x)) }; c.neon.m.material.color.copy(c.neon.a[0]); }
function neonTick(c) { const n = c?.neon; if (!n || n.a.length < 2) return; const t = performance.now() / 420, i = Math.floor(t), k = t - i; n.m.material.color.copy(n.a[i % n.a.length]).lerp(n.a[(i + 1) % n.a.length], k * k * (3 - 2 * k)); }
function setCar(id = game.ride || game.run?.car || save.car, col = PAINTS[save.pt[id] ?? save.paint]) {
  if (car) scene.remove(car.root); const mine = !game.ride && !game.run; car = P.car = buildCar(id, col, undefined, mine ? carOpt(id) : {}); car.lift = mine ? save.lift[id] || 0 : 0; car.health = 1; scene.add(car.root); if (id !== stats.id) { stats = { ...CARS.find(c => c.id === id), nitro: 1 }; P.S = stats; } smokeSet(); neonOn(car, game.ride ? null : CLUB.item('neon')); setEngine(stats.eng);
  if (!headlight) {
    headlight = new THREE.SpotLight('#ffeccb', 0, 85, .52, .7, 1.05); headlight.target.position.set(0, -.9, 13); const bt = canvasTex(8, 128, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,240,210,1)'); q.addColorStop(.35, 'rgba(110,100,84,1)'); q.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
    beam = new THREE.Group(); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.09, 1.7, 10, 20, 1, true).translate(0, -5, 0).rotateX(-Math.PI / 2 - .03), new THREE.MeshBasicMaterial({ map: bt, transparent: true, opacity: .1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.position.x = s * .6; beam.add(m); }
  } headlight.position.set(0, .95, stats.L / 2); beam.position.set(0, BODY[id] ? BODY[id].hy : .85, stats.L / 2 + .05); car.root.add(headlight, headlight.target, beam);
}
function pause(on) { if (on && game.state === 'play') { game.state = 'pause'; document.body.dataset.s = 'pause'; $('pT').textContent = MODES[game.mode].name; show('pause'); store(); } else if (!on && game.state === 'pause') { game.state = 'play'; document.body.dataset.s = 'play'; show(null); document.activeElement?.blur(); } }
const QN = ['خفيفة', 'عالية', 'سينمائية'];
function setQuality(q) { const M = TC.mob; save.q = q; game.low = q < (M ? 2 : 1); save.low = q === 0; renderer.setPixelRatio(M ? Math.min(TC.cap(q), devicePixelRatio) * TC.k : q === 0 ? Math.min(1, devicePixelRatio) : Math.min(q === 1 ? 1.25 : 1.75, devicePixelRatio)); sun.castShadow = q > 0; const n = M ? q === 2 ? 2048 : 1024 : q === 2 ? 4096 : 2048, R = M ? q === 2 ? 46 : 30 : q === 2 ? 62 : 46, c = sun.shadow.camera; if (sun.shadow.mapSize.x !== n) { sun.shadow.mapSize.set(n, n); sun.shadow.map?.dispose(); sun.shadow.map = null; } c.left = c.bottom = -R; c.right = c.top = R; c.updateProjectionMatrix(); aoPass.enabled = q === 2 && !M; $('qual').textContent = 'الرسوم: ' + QN[q]; resize(); store(); }
/* ---------- تظليل التماس (SSAO) ---------- */
const aoPass = { enabled: true, needsSwap: true, clear: false, renderToScreen: false, dispose() { }, setSize(w, h) { this.rt?.setSize(w >> 1, h >> 1); },
  init() {
    const v = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', quad = (f, u) => { const s = new THREE.Scene(), m = new THREE.ShaderMaterial({ vertexShader: v, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false }); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); s.u = u; return s; }; this.cam = new THREE.Camera(); this.rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
    this.a = quad(`varying vec2 v; uniform sampler2D d; uniform vec4 k; float lz(vec2 u){ float z=texture2D(d,u).x; return k.x*k.y/(k.y-z*(k.y-k.x)); } vec3 ps(vec2 u){ float z=lz(u); return vec3((u*2.-1.)*k.zw*z,-z); }
      void main(){ vec3 p=ps(v); float z=-p.z; if(z>110.){ gl_FragColor=vec4(1.); return; } vec2 px=1./vec2(textureSize(d,0)); vec3 a=ps(v+vec2(px.x*2.,0.))-p,b=p-ps(v-vec2(px.x*2.,0.)),c=ps(v+vec2(0.,px.y*2.))-p,e=p-ps(v-vec2(0.,px.y*2.)); vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
      float R=.85, ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), s=0.; vec2 rd=min(R/z/k.zw*.5,vec2(.14)); for(int i=0;i<11;i++){ float r=(float(i)+.5+ig*.5)/11.5, t=float(i)*2.399+ig*6.283; vec3 q=ps(v+vec2(cos(t),sin(t))*rd*r)-p; float l=dot(q,q); s+=max(dot(q,n)-.012*z*.12-.015,0.)/(l+.06)*smoothstep(R*R*1.6,0.,l); }
      gl_FragColor=vec4(mix(clamp(1.-s*.2,0.,1.),1.,smoothstep(45.,110.,z))); }`, { d: { value: null }, k: { value: new THREE.Vector4() } });
    this.b = quad(`varying vec2 v; uniform sampler2D c,o,d; uniform vec2 p; uniform vec2 k; float lz(vec2 u){ float z=texture2D(d,u).x; return k.x*k.y/(k.y-z*(k.y-k.x)); } void main(){ vec4 q=texture2D(c,v); float z=lz(v),s=0.,w=0.; for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++){ vec2 u=v+(vec2(i,j)-.5)*p; float g=exp(-abs(lz(u)-z)*4./(1.+z*.08)); s+=texture2D(o,u).r*g; w+=g; } float a=w<.02?1.:s/w; a=mix(a,1.,smoothstep(1.2,4.,max(q.r,max(q.g,q.b)))); gl_FragColor=vec4(q.rgb*mix(vec3(a),vec3(1.),vec3(.06,.03,0.)),q.a); }`, { c: { value: null }, o: { value: null }, d: { value: null }, p: { value: new THREE.Vector2() }, k: { value: new THREE.Vector2() } });
  },
  render(r, wb, rb) { const t = Math.tan(camera.fov * Math.PI / 360), a = this.a.u, b = this.b.u; a.d.value = b.d.value = rb.depthTexture; a.k.value.set(camera.near, camera.far, t * camera.aspect, t); b.k.value.set(camera.near, camera.far); b.c.value = rb.texture; b.o.value = this.rt.texture; b.p.value.set(1 / this.rt.width, 1 / this.rt.height); r.setRenderTarget(this.rt); r.render(this.a, this.cam); r.setRenderTarget(this.renderToScreen ? null : wb); r.render(this.b, this.cam); }
};
// الموسيقى هي الراديو: 0 يقفله، وأي مستوى ثاني يشغله
function setVol(k, l) { if (k === 'vs') save.vs = l; if (k === 'vm') { if (l) { save.vm = l; save.st ||= 1; } else save.st = 0; } if (save.vs === undefined) save.vs = save.vol === 0 ? 0 : 75; save.vm ||= 75; snd.vs = save.vs; snd.station = save.st; snd.vm = save.st ? save.vm : 0; if (snd.ctx) { setA(snd.master.gain, .7 * vGain(snd.vs), .04); setA(snd.mus.gain, .7 * vGain(snd.vm), .04); } for (const e of document.querySelectorAll('.vols')) e.innerHTML = volRow('vs', 'الأصوات', snd.vs) + volRow('vm', 'الموسيقى', snd.vm); store(); }
function nextStation() { save.st = (save.st + 1) % 3; snd.step = 0; setVol(); ui.toast('الراديو: ' + STATIONS[save.st], 1.8); }
function stepG(d) { do gi = (gi + d + CARS.length) % CARS.length; while (game.gm === 'gar' && !save.owned.includes(CARS[gi].id)); cam.init = game.gm !== 'show'; drawGarage(); }
const drawReal = () => { $('real').textContent = 'التحكم: ' + (save.real ? 'واقعي صعب' : 'مساعد'); };
function clubOn() { // الرصيد والتحديات والمجموعة: games/shared
  const cn = m => CARS.find(c => c.id === m)?.name;
  CLUB.init({ game: 'hajwala', title: 'هجولة وطعوس', url: NETC.site, dare: 'نفس السيارة ونفس التعديلات', pill: 'top:calc(var(--pt) + env(safe-area-inset-top));left:calc(var(--pl) + env(safe-area-inset-left))', css: { '--a': '#ffb52e', '--bg': '#2b100f', '--cb': '#00000040' }, modeName: m => cn(m) ? 'تفحيط بـ' + cn(m) : MODES[m]?.name || m, dailyText: '90 ثانية تفحيط بنفس السيارة ونفس التعديلات للكل، حتى لو ما هي عندك.', duelText: '90 ثانية تفحيط بنفس السيارة ونفس التعديلات، حتى لو ما هي عندك.',
    playing: () => game.state === 'play', name: () => NET.name, account: () => NET.key, play: r => r ? (goLand(), startMode('drift', r)) : toMenu(), equip: () => { if (car) { smokeSet(); neonOn(car, game.ride ? null : CLUB.item('neon')); } if (game.garage) drawGarage(); }, preview: i => { initAudio(); for (const [t, q] of i.v) play('horn', .7, q, .5, t); }, click: () => { initAudio(); sfx('click'); }, sound: k => sfx(k === 'tick' ? 'coin' : 'bank') });
  CLUB.card($('clubM')); CLUB.endCard($('clubE'));
}
function bindUI() {
  clubOn();
  drawReal();
  addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; initAudio(); const d = b.dataset; if (d.vol) { const w = b.closest('.vols'); setVol(d.vol, +d.l); if (d.vol === 'vs') setTimeout(sfx, 60, 'coin'); w.querySelector(`[data-vol=${d.vol}][data-l="${d.l}"]`).focus(); return; } sfx('click');
    if (d.m || /^(resume|again|retry|oquick|onew|ojoin)$/.test(b.id)) goLand(); if (d.m) startMode(d.m); if (d.w) work(d.w); if (d.u) { const u = upOf(CARS[gi].id), c = upCost(u[d.u]); if (save.cash >= c) { save.cash -= c; u[d.u]++; sfx('bank'); if (game.gm === 'shop') calcStats(); drawGarage(); } } if (d.paint) { save.pt[CARS[gi].id] = +d.paint; if (game.gm === 'shop') setCar(); drawGarage(); } if (d.smoke) { save.smoke = +d.smoke; if (CLUB.item('smoke')) CLUB.unequip('smoke', drawGarage); smokeSet(); drawGarage(); }
    const f = { toGarage() { gi = CARS.findIndex(c => c.id === save.car); game.garage = true; drawGarage(); show('garage'); }, toHelp() { show('help'); }, helpBack() { show('menu'); }, real() { save.real = !save.real; drawReal(); store(); }, gused() { buyCar(CARS[gi].id, true); }, gBack() { if (game.gm) return closeShop(); game.garage = false; calcStats(); setCar(); drawMenu(); show('menu'); }, gPrev() { stepG(-1); }, gNext() { stepG(1); }, gbuy() { buyCar(CARS[gi].id); }, resume() { pause(false); }, again() { game.run ? CLUB.redo(toMenu) : startMode(game.mode); }, retry() { CLUB.again() || startMode(game.mode); }, toAlbum() { CLUB.open('album'); }, quit: toMenu, endMenu: toMenu, qual() { setQuality((save.q + 2) % 3); }, full() { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch?.(() => { }); } }[b.id] || netBtn[b.id] || touchBtn[b.id]; f?.();
  });
  addEventListener('keydown', e => {
    if (game.state === 'play' && /^(Space|Arrow|Tab)/.test(e.code)) e.preventDefault(); if (e.repeat || CLUB.sheet) return; if (game.state === 'shop') { if (e.code === 'Escape' || e.code === 'KeyX') closeShop(); else if (e.code === 'ArrowLeft') $('gNext').click(); else if (e.code === 'ArrowRight') $('gPrev').click(); return; } if (/INPUT/.test(e.target.tagName)) return; keys[e.code] = true;
    if (e.code === 'KeyP' || e.code === 'Escape') { if (game.state === 'play') pause(true); else if (game.state === 'pause') pause(false); return; } if (game.state !== 'play') return;
    if (e.code === 'KeyC') { cam.mode = (cam.mode + 1) % 4; ui.toast(['كاميرا قريبة', 'كاميرا بعيدة', 'من الكبّوت', 'كاميرا جانبية'][cam.mode], 1.2); }
    if (e.code === 'KeyX') { zone()?.f?.(); return; } if (e.code === 'KeyG' || e.code === 'Enter') { toggleFoot(); return; } if (NET.on && 'KeyN KeyT'.includes(e.code)) return ui.toast('الجو والوقت في الأونلاين موحّد للكل', 2); if (e.code === 'KeyN') { setWx((game.wx + 1) % 4); game.wxT = 90; } if (foot.on && 'KeyF KeyE KeyH KeyR KeyC'.includes(e.code)) { if (foot.down > 0) return; if (e.code === 'KeyE') { foot.dance = 7; crowdCheer(['هلا والله!', 'كفو يا الذيب!', 'عاش عاش!']); } if (e.code === 'KeyH') { foot.wave = 2.4; crowdCheer(['هلا بالكابتن', 'يا هلا ومرحبا', 'حيّاك الله']); } return; } if (e.code === 'KeyF') { P.psiT = P.psiT > 30 ? 15 : 35; sfx('air'); } if (e.code === 'KeyE') toggleSki(); if (e.code === 'KeyH') { sfx('horn'); game.horn = 1.2; if (game.near > 20) setTimeout(() => sfx('horn'), 500); }
    if (e.code === 'KeyR') { clearChain(); P.crash = 0; respawn(); cam.init = false; } if (e.code === 'KeyT') { sky.rate = 1.6; game.dayT = 170; sky.target = (sky.target + 1) % 3; ui.toast('الوقت: ' + TIMES[sky.target].name, 1.5); } if (e.code === 'KeyM') nextStation();
  });
  addEventListener('mousemove', e => { if (game.state !== 'play' || !foot.on || !(document.pointerLockElement || e.buttons)) return; cam.yaw -= e.movementX * .0032; cam.pitch = clamp((cam.pitch ?? .18) + e.movementY * .0025, -.25, .9); cam.mt = 1.6; });
  $('stage').addEventListener('click', () => { if (foot.on && game.state === 'play') try { const q = renderer.domElement.requestPointerLock?.(); q?.catch?.(() => { }); } catch { } });
  addEventListener('keyup', e => keys[e.code] = false); addEventListener('blur', () => { for (const k in keys) keys[k] = false; NET.on || pause(true); }); document.addEventListener('visibilitychange', () => document.hidden && !NET.on && pause(true)); addEventListener('resize', resize);
}
function crowdCheer(a) { let n = 0; for (const p of crowd) if (p.down <= 0 && Math.hypot(p.x - foot.x, p.z - foot.z) < 14 && n < 3 && Math.random() < .5) { say(p, a[n++]); } if (n) game.horn = 1.5; }
const padB = {}, _white = new THREE.Color('#fff');
function readInput() {
  const k = c => keys[c] ? 1 : 0; let th = Math.max(k('KeyW'), k('ArrowUp')) - Math.max(k('KeyS'), k('ArrowDown')), st = Math.max(k('KeyA'), k('ArrowLeft')) - Math.max(k('KeyD'), k('ArrowRight')), hb = k('Space'), ni = Math.max(k('ShiftLeft'), k('ShiftRight'));
  let gp; try { gp = [...navigator.getGamepads()].find(g => g); } catch { }
  if (gp && gp.buttons.length > 9) { const v = i => gp.buttons[i]?.value || 0, a = gp.axes[0]; th = th || v(7) - v(6); if (Math.abs(a) > .12) st = -a; hb = hb || v(0); ni = ni || v(5); [[1, 'KeyE'], [2, 'KeyF'], [3, 'KeyC'], [8, 'KeyR'], [9, 'KeyP'], [10, 'KeyH'], [11, 'KeyG'], [12, 'KeyX']].forEach(([i, c]) => { const d = v(i) > .5; if (d || v(7) > .1) CLUB.poke(); if (d && !padB[i]) dispatchEvent(new KeyboardEvent('keydown', { code: c })); padB[i] = d; }); }
  Object.assign(inp, { th, st, hb, ni }); touchInput();
}
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h); composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); cam.fov += .02; }

/* ---------- التشغيل ---------- */
function sim(dt) {
  game.t += dt; if (TC.wait()) return; if (game.state !== 'play') return; readInput(); stepMode(dt); if (game.state !== 'play') return;
  const n = Math.ceil(dt / .009); for (let i = 0; i < n; i++) stepCar(dt / n);
  if (foot.on) stepFoot(dt); crowd.threats = [...(foot.on ? [] : [P]), ...cops, ...remotes(), ...npcs.map(n => ({ x: n.x, z: n.z, y: 0, yaw: n.yaw, S: n.S, vx: n.vx + (n.pvx || 0), vz: n.vz + (n.pvz || 0) }))];
  stepNpcs(dt); for (const r of remotes()) carHit(r); stepCops(dt); stepProps(dt); carEffects(dt); stepDebris(dt); stepDolls(dt); stepWx(dt); stepRepair(dt);
  const nc = foot.on && nearCar(); game.prompt = foot.on ? nc ? 'G تركب ' + (nc.me ? 'سيارتك' : nc.c.S.name) : '' : game.mode === 'free' && P.sp < 2.5 && !P.air && P.crash <= 0 ? 'G تنزل من السيارة' : ''; { const z = zone(); if (z) game.prompt = z.t + (z.f && foot.on && nc ? '، ' + game.prompt : ''); }
  if (P.sink > .55) ui.toast(P.psiT > 30 ? TK('غرّزت! اضغط F ونسّم الكفرات', 'غرّزت! اضغط "نسّم الكفرات"') : 'هوّن، ارجع ورا شوي', .5);
  if (game.slowT > 0) game.slowT -= dt; if (game.slowT > 0 && !NET.on) game.slow = lerp(game.slow, .35, dt * 14); else if (!NET.on && P.air && P.airT > .9 && T.airPeak > 5) game.slow = lerp(game.slow, .5, dt * 8); else game.slow = lerp(game.slow, 1, dt * 6);
}
let lastT = 0, orb, slowF = 0;
function frame(now) {
  requestAnimationFrame(frame); const raw = Math.min(.05, (now - lastT) / 1000 || .016); lastT = now; if (document.hidden) return; touchTick(raw); perfTick(raw); const dt = raw * game.slow;
  if (game.state === 'play' && save.q > 0 && raw > .036 && (!TC.mob || TC.k < .6 || TC.lock)) { if (++slowF === 110) { slowF = 0; setQuality(save.q - 1); ui.toast('خففت الرسوم عشان تمشي اللعبة بسلاسة', 4); } } else slowF = Math.max(0, slowF - 1);
  neonTick(car); for (const q of remotes()) neonTick(q.c); netStep(raw); sim(dt); draw(dt, raw);
}
function draw(dt, raw) {
  const st = game.state, live = st !== 'pause'; if (live) { syncCar(dt); updateParticles(dt); stepCam(raw); game.horn = Math.max(0, (game.horn || 0) - dt); const Q = F(), ex = clamp(T.chain / 900, 0, 1) + (foot.dance > 0 ? .7 : 0) + game.horn * .3; if (st !== 'play') crowd.threats = []; game.near = updateCrowd(dt, game.t, Q.x, Q.z, Math.min(1, ex), st === 'play' ? P.sp : 0); poseHero(dt); if (st === 'play') updateBubbles(dt, ex); else for (const b of bub.p) b.s.visible = false; }
  applySky(st === 'menu' ? .5 : raw, F()); const n = sky.cur.night, U = part.mat.uniforms, day = 1 - n * .6, dim = 1 - Math.max(sky.rain, sky.mist) * .6; U.cd.value = st === 'play' ? Math.hypot(F().x - camera.position.x, F().z - camera.position.z) : 0; U.li.value.copy(sky.cur.sun).lerp(_white, .55).multiplyScalar(.85 * day * dim * (1 - n * .45)); U.am.value.copy(sky.cur.hor).lerp(_white, .6).multiplyScalar(lerp(.5, .32, n)); U.sd.value.copy(sky.cur.dir).normalize().transformDirection(camera.matrixWorldInverse);
  { const Q = F(); if ((game.lt = (game.lt || 0) + 1) % 12 === 1) { const o = game.gm === 'show' ? disp[gi] : Q, inR = roomAt(o.x, o.z, 9); if (inR || n > .15) { const L0 = inR ? roomSpots : lampSpots; L0.sort((a, b) => (a[0] - o.x) ** 2 + (a[2] - o.z) ** 2 - (b[0] - o.x) ** 2 - (b[2] - o.z) ** 2); lampLights.forEach((L, i) => { const q = L0[i]; L.userData.k = inR && i < 2; L.position.set(...q); L.target.position.set(q[0], 0, q[2]); L.target.updateMatrixWorld(); }); } else for (const L of lampLights) L.userData.k = false; } game.grade.uniforms.sp.value = save.q === 2 && st === 'play' && !foot.on ? clamp((P.sp - 20) / 30, 0, 1) * .8 + (P.nit ? .5 : 0) : 0; for (const c of disp) { const k = Math.hypot(c.x - camera.position.x, c.z - camera.position.z), inn = k < 75; c.c.root.visible = inn; } if (TC.mob) for (const c of [...parked, ...(NET.on ? [] : npcs)]) c.c.root.visible = Math.hypot(c.x - camera.position.x, c.z - camera.position.z) < 150; { const hid = !roomAt(camera.position.x, camera.position.z, 26); for (const q of parked) if (q.own) q.c.root.visible = !hid; } }
  const dk = foot.on || car.zone?.f > 1.1 ? 0 : smooth(.35, .8, n + Math.max(sky.storm, sky.mist, sky.rain) * .7); headlight.intensity = dk * 330; beam.visible = dk > .05; for (const b of beam.children) b.material.opacity = dk * (.07 + .1 * Math.max(sky.mist, sky.rain, sky.storm)); const bi = .7 + n * 3.2 + Math.max(sky.rain, sky.mist) * 1.5; carMats.head.emissiveIntensity = bi; fireLight.intensity = 45 + Math.sin(game.t * 17) * 9 + Math.sin(game.t * 29) * 7; fireMesh.scale.set(1, 1 + Math.sin(game.t * 14) * .18, 1); fireMesh.rotation.y = game.t * 3;
  const nt = n > .8 ? 2 : n > .13 ? 1 : 0; if (scene.environment !== envs[nt]) scene.environment = envs[nt]; renderer.toneMappingExposure = sky.cur.exp;
  orb ||= new THREE.Object3D(); pickups.forEach((p, i) => { orb.position.set(p.x, groundH(p.x, p.z) + .7 + Math.sin(game.t * 2.4 + i) * .2, p.z); orb.rotation.y = game.t * 2; orb.scale.setScalar(p.on ? 1.35 : 0); orb.updateMatrix(); pickupMesh.setMatrixAt(i, orb.matrix); }); pickupMesh.instanceMatrix.needsUpdate = true;
  const f = game.flags && st === 'play' && game.flags[game.fi]; beacon.visible = !!f; if (f) { beacon.position.set(f.x, terrainH(f.x, f.z), f.z); beacon.children[1].rotation.y = Math.sin(game.t * 3) * .3; $('dist').textContent = Math.round(Math.hypot(f.x - P.x, f.z - P.z)) + ' م للقمة'; } else $('dist').textContent = '';
  if (st === 'play') ui.hud(raw);
  updateAudio({ silent: st !== 'play', rpm: P.rpm, throttle: Math.max(0, inp.th), speed: P.sp, storm: sky.storm, rain: sky.rain, slip: Math.abs(P.beta), scrape: P.scrape, dmg: 1 - (car.health ?? 1), echo: game.echo, engineOff: foot.on, skid: !P.air && !P.sand ? (1 - sky.rain * .65) * (P.ty[2] >= 1 && P.ty[3] >= 1 ? .3 : 1) * Math.max(clamp((Math.abs(P.beta) - .12) * 2, 0, 1) * clamp(P.sp / 9, 0, 1), (P.sl || 0) * .85, clamp((P.fs - .17) * 1.6, 0, .4) * clamp(P.sp / 14, 0, 1)) : 0, sand: P.sand && !P.air ? clamp(P.sp / 25, 0, 1) : 0, crowd: clamp((game.near || 0) / 40, 0, 1) * (.25 + clamp(T.chain / 900, 0, 1)), siren: cops.length ? clamp(1 - (game.copD - 10) / 130, 0, 1) : 0 });
  if (game.low) renderer.render(scene, camera); else composer.render();
}
async function boot() {
  const step = (t, p) => { $('ltext').textContent = t; $('lbar').style.width = p + '%'; return new Promise(r => setTimeout(r, 30)); };
  try {
    await step('نحمّل الخامات', 10); await loadImages(); await document.fonts?.load('800 40px Tajawal', 'ابج').catch(() => { }); await step('نجهّز الشارع', 20); await Promise.race([document.fonts?.load('40px Lalezar', 'ابج') ?? 0, new Promise(r => setTimeout(r, 1500))]).catch(() => { });
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = TC.mob ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap; $('stage').append(renderer.domElement);
    camera = new THREE.PerspectiveCamera(60, 1, .2, 3200); await step('نصفّ الطعوس', 35); initCarMats(); buildWorld(); await step('نلمّع السيارات', 65); buildParticles(); buildSkids(); buildShards(); buildStrips(); buildNpcs(); buildMap();
    beacon = new THREE.Group(); const bm = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 260, 20, 1, true).translate(0, 130, 0), new THREE.MeshBasicMaterial({ color: '#ff2d45', transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })), fl = new THREE.Mesh(THREE.mergeGeometries([boxG(.12, 6, .12, 0, 3, 0, '#eee'), boxG(2.8, 1.7, .05, 1.4, 5.1, 0, '#c4162c')]), new THREE.MeshStandardMaterial({ vertexColors: true, emissive: '#c4162c', emissiveIntensity: .4 })); beacon.add(bm, fl); scene.add(beacon);
    const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene(), ks = skyMesh.clone(); ks.position.set(0, 0, 0); ks.scale.setScalar(.05); es.add(ks); const gr = new THREE.Mesh(new THREE.CircleGeometry(70, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#7a5030' })); gr.position.y = -2; es.add(gr); const bm2 = new THREE.MeshBasicMaterial(); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, h = 3 + (i * 7 % 5) * 1.6; if (Math.sin(a) < -.2) continue; const b = new THREE.Mesh(new THREE.BoxGeometry(6, h, 2), bm2); b.position.set(Math.cos(a) * 42, h / 2 - 2, Math.sin(a) * 42); b.lookAt(0, h / 2 - 2, 0); es.add(b); }
    const o = new THREE.Vector3(); for (let i = 0; i < 3; i++) { sky.t = sky.target = i; sky.cur = null; applySky(.01, o); gr.material.color.set(['#8d7c68', '#6d594c', '#0f0d16'][i]); bm2.color.set(['#c9ab80', '#7d4a35', '#2a2436'][i]); envs.push(pm.fromScene(es, .03).texture); } sky.t = sky.target = 1; sky.cur = null;
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); rt.depthTexture = new THREE.DepthTexture(4, 4); rt.depthTexture.type = THREE.UnsignedIntType; aoPass.init(); composer = new THREE.EffectComposer(renderer, rt); composer.addPass(new THREE.RenderPass(scene, camera)); composer.addPass(aoPass); bloom = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), .26, .5, 1.0); composer.addPass(bloom); composer.addPass(new THREE.OutputPass()); composer.addPass(game.grade = new THREE.ShaderPass({ uniforms: { tDiffuse: { value: null }, sp: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D tDiffuse; uniform float sp; varying vec2 v; void main(){ vec3 c=texture2D(tDiffuse,v).rgb; vec2 dv=v-vec2(.5,.52); float bl=sp*smoothstep(.16,.6,length(dv)); if(bl>.002){ for(int i=1;i<7;i++) c+=texture2D(tDiffuse,v-dv*bl*float(i)*.028).rgb; c/=7.; } float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,.98); c=mix(c,c*c*(3.-2.*c),.14); c*=mix(vec3(.96,.99,1.05),vec3(1.03,1.,.96),smoothstep(.1,.7,l)); vec2 q=v-.5; c*=1.-dot(q,q)*.42; gl_FragColor=vec4(c,1.); }' }));
    calcStats(); bindUI(); initTouch(); stepNpcs(.01); stepProps(.01); setQuality(save.q); setVol(); await step('جاهزين', 100); toMenu(); requestAnimationFrame(frame); $('load').remove(); netBoot();
  } catch (e) { console.error(e); $('ltext').textContent = 'ما قدرت أشغل الرسوم ثلاثية الأبعاد. حدّث المتصفح أو فعّل تسريع العتاد (Hardware acceleration) ثم أعد فتح الصفحة.'; }
}
boot();
