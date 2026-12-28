// القوانين بدون أي رسم. نفسها مكتوبة على الخادم في server/schema.sql للعب الأونلاين
const LEN = { 2: 3, 3: 5, 4: 7, 5: 9, 6: 11, 7: 13, 8: 11, 9: 9, 10: 7, 11: 5, 12: 3 }, COLS = Object.keys(LEN).map(Number);
const at = (g, c) => g.run[c] ?? g.pos[g.turn][c] ?? 0, free = g => 3 - Object.keys(g.run).length, can = (g, c) => !(c in g.own) && at(g, c) < LEN[c] && (c in g.run || free(g) > 0), score = (g, p) => Object.values(g.own).filter(x => x === p).length;
const roll = () => Array.from({ length: 4 }, () => 1 + (Math.random() * 6 | 0));
// ثلاث طرق لتقسيم النردات، ومع كل طريقة الحركات المسموحة
const splits = (g, d) => [[0, 1, 2, 3], [0, 2, 1, 3], [0, 3, 1, 2]].map(([i, j, k, l]) => {
  let pair = [[i, j], [k, l]], a = d[i] + d[j], b = d[k] + d[l], mv; if (a > b) { [a, b] = [b, a]; pair.reverse(); } const A = can(g, a), B = can(g, b);
  if (a === b) mv = A ? [at(g, a) + 2 <= LEN[a] ? [a, a] : [a]] : []; else if (A && B) mv = free(g) === 1 && !(a in g.run) && !(b in g.run) ? [[a], [b]] : [[a, b]]; else mv = A ? [[a]] : B ? [[b]] : []; return { pair, sum: [a, b], mv };
}), moves = (g, d) => splits(g, d).flatMap(s => s.mv);
function risk(g) { let n = 0; const o = {}; for (const c of COLS) o[c] = can(g, c); for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) for (let c = 1; c < 7; c++) for (let d = 1; d < 7; d++) if (!(o[a + b] || o[c + d] || o[a + c] || o[b + d] || o[a + d] || o[b + c])) n++; return n / 1296; }
// البوت: قاعدة الـ 28 المعروفة، والرقم أقل = حذر أكثر
function botPick(g, slip = .4) { let best = null, bs = -1e9; for (const m of moves(g, g.dice)) { let s = Math.random() * slip; const h = { ...g.run }; for (const c of m) { const v = h[c] ?? at(g, c); if (!(c in h)) s -= 2.2; h[c] = v + 1; s += 8 / LEN[c] + 3 * v / LEN[c] + (v + 1 === LEN[c] ? 6 : 0) + (c in g.run ? 1.5 : 0); } if (s > bs) { bs = s; best = m; } } return best; }
function botStop(g, nerve) { const C = Object.keys(g.run).map(Number), top = C.filter(c => g.run[c] >= LEN[c]).length; if (score(g, g.turn) + top >= 3) return true; if (C.length < 3) return top > 0 && risk(g) > .12; let s = 0; for (const c of C) s += (g.run[c] - (g.pos[g.turn][c] || 0) + 1) * (Math.abs(7 - c) + 1); if (C.every(c => c % 2)) s += 2; if (C.every(c => c % 2 === 0)) s -= 2; if (C.every(c => c < 8) || C.every(c => c > 6)) s += 4; return s >= nerve - top * 8; }
// خطوة وحدة، وترجع حالة جديدة
const fresh = n => ({ n, pos: Array.from({ length: n }, () => ({})), own: {}, turn: Math.random() * n | 0, run: {}, dice: null, rolls: 0, win: null, st: 'go', ev: { k: 'start' } });
function step(g0, act, m) {
  const g = structuredClone(g0), t = g.turn; if (act === 'roll') { if (g.st !== 'go') return null; g.dice = roll(); const ok = moves(g, g.dice).length; g.st = ok ? 'pick' : 'bust'; g.ev = { k: ok ? 'roll' : 'bust', p: t }; }
  else if (act === 'pick') { if (g.st !== 'pick' || !moves(g, g.dice).some(q => q.join() === m.join())) return null; for (const c of m) g.run[c] = at(g, c) + 1; g.st = 'go'; g.rolls++; g.ev = { k: 'move', p: t, m }; }
  else if (act === 'bank') { if (g.st !== 'go' || !g.rolls) return null; const got = []; for (const c in g.run) { g.pos[t][c] = g.run[c]; if (g.run[c] >= LEN[c]) { got.push(+c); g.own[c] = t; g.pos.forEach((o, i) => i !== t && delete o[c]); } } g.run = {}; g.rolls = 0; g.ev = { k: 'bank', p: t, got }; if (score(g, t) >= 3) { g.win = t; g.st = 'end'; } else g.turn = (t + 1) % g.n; }
  else { g.run = {}; g.rolls = 0; g.turn = (t + 1) % g.n; g.st = 'go'; g.ev = { k: 'turn' }; } return g;
}
if (typeof module !== 'undefined') module.exports = { LEN, COLS, at, can, moves, splits, risk, score, step, fresh, botPick, botStop };
