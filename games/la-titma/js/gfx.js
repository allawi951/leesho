// أدوات رسم مشتركة للثيمات
const THEMES = [], theme = t => THEMES.push(t), THEME = id => THEMES.find(t => t.id === id) || THEMES[0];
const TAU = Math.PI * 2, PC = ['#ff5a4e', '#2f8cff', '#ffc62e', '#a65bff'], rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const lg = (g, x, y, X, Y, a) => { const q = g.createLinearGradient(x, y, X, Y); a.forEach((c, i) => q.addColorStop(Array.isArray(c) ? c[0] : i / (a.length - 1), Array.isArray(c) ? c[1] : c)); return q; };
const mix = (a, b, t) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const poly = (g, p, f) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = f; g.fill(); }, disc = (g, x, y, r, f) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = f; g.fill(); };
const smooth = (g, p) => { g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); const l = p[p.length - 1]; g.lineTo(l[0], l[1]); };
function ball(g, x, y, r, c, sh = 1) { // كرة لامعة
  if (sh) { g.beginPath(); g.ellipse(x + r * .18, y + r * .62, r * .95, r * .6, 0, 0, TAU); g.fillStyle = '#0005'; g.fill(); }
  const q = g.createRadialGradient(x - r * .35, y - r * .42, r * .08, x, y, r * 1.02); q.addColorStop(0, mix(c, '#ffffff', .65)); q.addColorStop(.35, mix(c, '#ffffff', .1)); q.addColorStop(.8, mix(c, '#14062a', .3)); q.addColorStop(1, mix(c, '#ffffff', .18)); disc(g, x, y, r, q); g.beginPath(); g.ellipse(x - r * .3, y - r * .45, r * .3, r * .17, -.6, 0, TAU); g.fillStyle = '#ffffffd8'; g.fill();
}
const text = (g, t, x, y, s, f, st) => { g.font = `800 ${s}px Tajawal,Tahoma,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (st) { g.lineWidth = s * .28; g.lineJoin = 'round'; g.strokeStyle = st; g.strokeText(t, x, y + s * .06); } g.fillStyle = f; g.fillText(t, x, y + s * .06); };
const glow = (g, x, y, r, c) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, c.slice(0, 7) + '00'); disc(g, x, y, r, q); };
const spread = g => ({ sx: Math.min((g.W - 20) / 11, 74) });


// خلفية جاهزة (صورة) بدل المرسومة: تغطي المكان كله
const cover = (c, img, W, H) => { const k = Math.max(W / img.width, H / img.height); c.drawImage(img, (W - img.width * k) / 2, (H - img.height * k) / 2, img.width * k, img.height * k); };
