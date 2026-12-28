// اللاعب: الحركة والتصادم. النقطة المرجعية عند القدمين
const PW = 9, PH = 36, PHY = { sp: 152, acc: 1900, air: 1250, g: 940, j: 338, coy: .11, buf: .14 };
let P = [], L = null; // اللاعبين والطابق الحالي
const alive = p => !p.ghost && !p.dead, top_ = p => p.g > 0 ? p.y - PH : p.y, bot_ = p => p.g > 0 ? p.y : p.y + PH;
function resetP(p, i) { Object.assign(p, { x: 36 + i * 20, y: G, vx: 0, vy: 0, g: 1, roll: 1, ghost: false, dead: 0, stun: 0, belly: 0, dig: 0, face: 1, run: 0, on: true, coy: 0, buf: 0, sq: 0, hid: false, safe: 1, drop: 0, mood: null, bt: {} }); p.in = { ...blank(), pb: p.in?.pb || 0 }; }
function flip(p, g) { if (!alive(p) || p.g === g) return; p.y += p.g > 0 ? -PH : PH; p.g = g; p.vy = 0; p.on = false; p.coy = 0; }
function kill(p, why) { if (!alive(p) || p.safe > 0) return; p.dead = .9; fx('die'); puff(p.x, p.y - p.g * 18, 16, p.col, 130); pop(p.x, p.y - 40, why || 'راح!', RED); M.shake = .35; M.die(p); if (L.bag.who === p) dropBag(p); }
function dropBag(p) { const b = L.bag; b.who = null; b.x = L.dropX(clamp(p.x, 60, 615)); b.y = L.dropY ? L.dropY(p) : G; b.wait = .7; }
function stepP(p, dt) {
  const n = p.in; p.safe -= dt; if (p.dead) { if ((p.dead -= dt) <= 0) { p.dead = 0; p.ghost = true; p.g = p.roll = 1; p.stun = p.belly = 0; p.x = clamp(p.x, 30, 610); p.y = clamp(p.y, 90, G - 30); p.vx = p.vy = 0; } n.jp = n.ap = 0; return; }
  if (p.ghost) { p.vx = lerp(p.vx, n.x * 170, Math.min(1, dt * 9)); p.vy = lerp(p.vy, n.y * 170, Math.min(1, dt * 9)); p.x = clamp(p.x + p.vx * dt, 16, W - 16); p.y = clamp(p.y + p.vy * dt, 84, G); if (n.x) p.face = n.x; if (n.ap) L.act?.(p); n.jp = n.ap = 0; return; }
  if (p.stun > 0) { p.stun -= dt; n.jp = n.ap = 0; } const c = p.stun > 0 ? 0 : 1, sp = PHY.sp * (1 - .13 * p.belly), tx = n.x * sp * c; if (n.x && c) p.face = n.x;
  const a = (p.on ? PHY.acc : PHY.air) * dt; p.vx = p.vx < tx ? Math.min(tx, p.vx + a) : Math.max(tx, p.vx - a);
  p.coy = p.on ? PHY.coy : p.coy - dt; p.buf = n.jp ? PHY.buf : p.buf - dt; n.jp = 0; p.drop -= dt;
  if (n.ap) { n.ap = 0; if (!L.act?.(p) && p.on && p.g > 0) p.drop = .22; }
  if (p.buf > 0 && p.coy > 0 && c) { p.vy = -PHY.j * (1 - .02 * p.belly) * p.g; p.buf = p.coy = 0; p.on = false; p.sq = -.28; p.jcut = 1; fx('jump'); puff(p.x, p.y, 4, '#ffffff66', 40, 0, 2.4); }
  const rise = p.vy * p.g < 0; if (rise && !n.jump && p.jcut) { p.vy *= .5; p.jcut = 0; } p.vy = clamp(p.vy + PHY.g * p.g * (rise ? 1 : 1.18) * dt, -520, 520);
  // تصادم أفقي ثم عمودي
  p.x += p.vx * dt; for (const s of L.solids) if (!s.off && !s.one && p.x + PW > s.x && p.x - PW < s.x + s.w && bot_(p) > s.y + 3 && top_(p) < s.y + s.h - 3) { p.x = p.x < s.x + s.w / 2 ? s.x - PW : s.x + s.w + PW; p.vx = 0; } p.x = clamp(p.x, 16, W - 16);
  const was = p.on, fy = p.y, imp = Math.abs(p.vy); p.y += p.vy * dt; p.on = false; for (const s of L.solids) { if (s.off || p.x + PW - 1 <= s.x || p.x - PW + 1 >= s.x + s.w) continue; if (s.one) { if (p.g > 0 && p.vy >= 0 && fy <= s.y + 2 && p.y >= s.y && p.drop <= 0) { p.y = s.y; p.vy = 0; p.on = true; } continue; } if (bot_(p) > s.y && top_(p) < s.y + s.h) { if (p.vy > 0) { p.y = p.g > 0 ? s.y : s.y - PH; if (p.g > 0) p.on = true; } else if (p.vy < 0) { p.y = p.g > 0 ? s.y + s.h + PH : s.y + s.h; if (p.g < 0) p.on = true; } p.vy = 0; } }
  if (p.on && !was) { p.sq = Math.min(.3, imp / 1300); if (imp > 160) { fx('land'); puff(p.x, p.y, 4, '#ffffff55', 40, 0, 2.4); } } p.sq *= Math.max(0, 1 - dt * 12); if (Math.abs(p.vx) > 14 && p.on) { const o = p.run; p.run += Math.abs(p.vx) * dt * .115; if ((o / Math.PI | 0) !== (p.run / Math.PI | 0)) fx('step'); } else if (p.on) p.run = 0; p.roll += (p.g - p.roll) * Math.min(1, dt * 12);
}
function drawP(c, p, t) {
  if (p.dead) return; const b = L.bag.who === p; if (!p.ghost && p.on) ci(c, p.x, p.y + p.g, 11, '#0006', null, 0, 2.4); c.save(); c.globalAlpha = p.hid ? .4 : 1; if (b) glow(c, p.x, p.y - 18 * p.g, 34, GOLD, .45);
  const m = p.mood || (p.stun > 0 ? L.id === 'aunt' ? 'chew' : 'shock' : null); guy(c, { ...p, y: p.ghost ? p.y : p.y - (1 - Math.abs(p.roll)) * 0, g: p.ghost ? 1 : Math.abs(p.roll) < .15 ? .15 * Math.sign(p.g) : p.roll, f: p.face, air: !p.on && !p.ghost, mood: m, bot: p.src.t === 'bot', t, arm: b ? Math.PI - .25 : undefined });
  if (b) bag(c, p.x, p.y - (p.g > 0 ? 44 : -62), .95); c.restore(); const y = p.g > 0 ? p.y - (b ? 74 : 56) : p.y + 66; txt(c, p.name, p.x, y, 10.5, p.col);
}
/* أدوات البوت */
const to = (p, x, tol = 5) => { const d = x - p.x; p.in.x = Math.abs(d) > tol ? Math.sign(d) : 0; return !p.in.x; };
const fly = (p, x, y) => { const a = to(p, x, 8), d = y - p.y; p.in.y = Math.abs(d) > 8 ? Math.sign(d) : 0; return a && !p.in.y; };
const hop = p => { if (p.on && p.stun <= 0 && !(p.bt.j > 0)) { p.in.jp = 1; p.bt.j = .3; } p.in.jump = 1; };
function climb(p, pts) { for (const [x, y] of pts) if (p.y > y + 4) { if (to(p, x, 7) || Math.abs(p.x - x) < 26) hop(p); return false; } return true; }
