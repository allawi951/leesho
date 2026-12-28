// السيارات: هياكل منحوتة بالمقاطع، خامة دهان ومعدن وصدأ، والمؤثرات
const CARS = [
  { id: 'wanit', name: 'الشاص', tag: 'غمارة وحدة وعزم ديزل، يمشي في الشارع والبر', price: 0, L: 5.1, W: 1.86, R: .42, wb: 1.55, acc: 11.5, vmax: 50, grip: 21, sand: 1.05, drift: 1, ski: 1, eng: 'diesel', m: 1.1 },
  { id: 'classic', name: 'العتيقة', tag: 'سيدان الثمانينات المربعة، خفيفة الظهر وتحب الهجولة', price: 0, L: 4.7, W: 1.74, R: .32, wb: 1.36, acc: 11.6, vmax: 50, grip: 20, sand: .74, drift: 1.2, ski: 1.25, eng: 'i4', m: .9, rust: .32 },
  { id: 'jeep', name: 'الجيب', tag: 'ما يوقفه طعس: عزم وثبات في أصعب صعود', price: 0, L: 4.9, W: 1.94, R: .43, wb: 1.43, acc: 12.2, vmax: 50, grip: 21, sand: 1.28, drift: .95, ski: 1, eng: 'i6', m: 1.2 },
  { id: 'sedan', name: 'السيدان', tag: 'ملكة الساحة: زاوية عريضة ونقاط أعلى، وتتعب في الرمل', price: 2500, L: 4.85, W: 1.85, R: .345, wb: 1.42, acc: 13, vmax: 58, grip: 23, sand: .78, drift: 1.28, ski: 1.2, eng: 'i6', m: 1 },
  { id: 'ghamara', name: 'الغمارتين', tag: 'بيك أب بغمارتين، يشيل الربع ويطلع الطعوس', price: 4000, L: 5.3, W: 1.9, R: .42, wb: 1.6, acc: 12.4, vmax: 52, grip: 21.5, sand: 1.18, drift: 1.02, ski: .95, eng: 'v8', m: 1.15 },
  { id: 'van', name: 'الباص', tag: 'محد يصدّق إنه يفحّط، والجمهور يموت عليه', price: 5000, L: 4.9, W: 1.85, R: .34, wb: 1.4, acc: 11.4, vmax: 47, grip: 19, sand: .8, drift: 1.4, ski: 1.5, eng: 'i4', m: 1.15 },
  { id: 'muscle', name: 'العضلات', tag: 'ثمانية سلندر ودخان ما يخلص', price: 9000, L: 4.8, W: 1.92, R: .365, wb: 1.38, acc: 16, vmax: 64, grip: 23, sand: .72, drift: 1.35, ski: 1, eng: 'v8', m: 1.05 },
  { id: 'lux', name: 'الفخمة', tag: 'طويلة وثقيلة وناعمة، هجولتها لها هيبة', price: 12000, L: 5.2, W: 1.9, R: .37, wb: 1.58, acc: 14.6, vmax: 66, grip: 24.5, sand: .8, drift: 1.3, ski: 1.1, eng: 'v8', m: 1.2 },
  { id: 'buggy', name: 'البقي', tag: 'ريشة على الرمل، يطير من كل قمة', price: 10000, L: 3.7, W: 1.95, R: .46, wb: 1.25, acc: 15.5, vmax: 54, grip: 22, sand: 1.38, drift: 1.1, ski: .8, eng: 'i4', m: .75 },
];
const PAINTS = ['#a80f20', '#f1efe9', '#c9a878', '#101114', '#8d9298', '#17496b', '#1f4d34', '#d8611a', '#4d1730', '#d9b21c'];
const SMOKES = ['#f2f0ec', '#e63a4a', '#35b56a', '#f3a51e', '#a45be0', '#2ea3d8'];
const KD = '#141416', CH = '#d6d8db';
// top: خط الكبوت والحزام [z,y] من الأمام للخلف؛ cab: قاعدة الغمارة وسقفها؛ win: الشبابيك كنسبة من طول الجانب
const BODY = {
  wanit: { gc: .5, box: 1, top: [[2.55, 1.05], [2.36, 1.17], [1.05, 1.23], [-2.55, 1.23]], cab: [1.04, -.62, .56, -.55, 1.93], win: [[.1, .9]], doors: [[-.52, .98]], bed: [-.74, -2.46, .8], lt: 'round', hx: .64, hy: .9, hs: .13, ty: .92, clad: 1 },
  ghamara: { gc: .48, box: .7, top: [[2.65, 1.0], [2.42, 1.15], [1.25, 1.24], [-2.65, 1.24]], cab: [1.32, -1.0, .62, -.88, 1.86], win: [[.08, .45], [.52, .92]], doors: [[.2, 1.18], [-.86, .18]], bed: [-1.1, -2.56, .8], lt: 'rect', hx: .66, hy: .93, hs: .15, ty: .98, clad: 1, flare: 1 },
  jeep: { gc: .47, box: .9, top: [[2.45, 1.1], [2.28, 1.22], [1.1, 1.29], [-2.45, 1.29]], cab: [1.12, -2.36, .7, -2.24, 1.97], win: [[.055, .33], [.37, .635], [.675, .95]], doors: [[.0, 1.02], [-1.0, -.02]], lt: 'round', hx: .68, hy: .98, hs: .13, ty: 1.02, clad: 1, flare: 1, rack: 1, spare: 1 },
  classic: { gc: .27, box: 1, top: [[2.35, .8], [2.2, .87], [1.05, .93], [-1.5, .95], [-2.35, .92]], cab: [1.02, -1.62, .34, -1.05, 1.39], win: [[.13, .47], [.51, .83]], doors: [[-.12, .95], [-1.05, -.14]], lt: 'rect', hx: .62, hy: .66, hs: .12, ty: .74 },
  sedan: { gc: .21, box: 0, top: [[2.42, .7], [2.1, .84], [1.2, .97], [-1.7, 1.05], [-2.42, 1.0]], cab: [1.3, -2.0, .22, -.98, 1.45], win: [[.17, .49], [.525, .82]], doors: [[-.05, 1.02], [-1.08, -.07]], lt: 'slim', hx: .62, hy: .7, hs: .1, ty: .86 },
  lux: { gc: .21, box: .15, top: [[2.6, .74], [2.35, .87], [1.35, .99], [-1.75, 1.07], [-2.6, 1.02]], cab: [1.42, -2.02, .36, -1.1, 1.48], win: [[.165, .48], [.51, .84]], doors: [[.06, 1.12], [-1.12, .04]], lt: 'slim', hx: .64, hy: .74, hs: .11, ty: .88, chrome: 1 },
  muscle: { gc: .23, box: .45, top: [[2.4, .8], [2.2, .92], [.95, 1.0], [-1.6, 1.04], [-2.4, 1.07]], cab: [.92, -1.95, .02, -.92, 1.36], win: [[.2, .62], [.67, .82]], doors: [[-.62, .8]], lt: 'round', hx: .68, hy: .74, hs: .115, ty: .86, scoop: 1, stripe: 1 },
  van: { gc: .28, box: .75, top: [[2.45, .92], [2.3, 1.06], [2.0, 1.12], [-2.45, 1.12]], cab: [2.18, -2.4, 1.42, -2.3, 2.08], win: [[.045, .3], [.33, .55], [.58, .78], [.81, .97]], doors: [[1.0, 1.75], [-.55, .75]], lt: 'rect', hx: .66, hy: .76, hs: .15, ty: .95 },
};
function profileG(pts, w, color, x0 = 0, bevel = .05) { // مقطع جانبي (z,y) ممدود بعرض السيارة
  const s = pts instanceof THREE.Shape ? pts : new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
  const g = new THREE.ExtrudeGeometry(s, { depth: w - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * .7, bevelOffset: -bevel * .7, bevelSegments: 2, curveSegments: 12 });
  return tint(g.rotateY(-Math.PI / 2).translate(w / 2 - bevel + x0, 0, 0), color);
}
function tube(a, b, r, c) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), 7); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); return tint(g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2), c); }


/* ---------- نحت الهيكل ---------- */
const AT = [2048, 1568], P_UV = [.5, 1 - 1552 / 1568];
const uvR = (x, y, w, h) => (u, v) => [(x + clamp(u, .002, .998) * w) / AT[0], 1 - (y + (1 - clamp(v, .004, .996)) * h) / AT[1]];
const UV = { side: uvR(0, 0, 2048, 512), top: uvR(0, 512, 2048, 256), F: uvR(0, 768, 512, 384), B: uvR(512, 768, 512, 384), gF: uvR(1024, 768, 512, 384), gB: uvR(1536, 768, 512, 384), gS: uvR(0, 1152, 2048, 384) };
function gridG(nu, nv, f) { // f(u,v) => [x,y,z,uvx,uvy]
  const p = [], t = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv); p.push(q[0], q[1], q[2]); t.push(q[3], q[4]); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1; ix.push(a, b, c, b, c + 1, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); g.setIndex(ix); return g;
}
function shellGeo(S, B, lod) {
  const { L, W, R, wb } = S, F = L / 2, ra = R + (B.gc > .4 ? .11 : .075), r = lerp(.1, .055, B.box), rc = lerp(.42, .16, B.box), cut = lerp(.2, .07, B.box), out = [];
  const tl = z => { const t = B.top; if (z >= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (z >= t[i][0]) return lerp(t[i][1], t[i - 1][1], (z - t[i][0]) / (t[i - 1][0] - t[i][0])); return t[t.length - 1][1]; };
  const topY = z => { let s = 0; for (let i = -3; i <= 3; i++) s += tl(z + i * .04); const e = Math.max(0, F - Math.abs(z)), k = Math.max(0, 1 - e / .16); return s / 7 - lerp(.09, .03, B.box) * (1 - Math.sqrt(1 - k * k)); };
  const hw = z => { const e = Math.max(0, F - Math.abs(z)), k = Math.max(0, 1 - e / rc); return W / 2 * (1 - .035 * (1 - B.box * .6) * (z / F) ** 4) - cut * (1 - Math.sqrt(1 - k * k)); };
  const px = (y, sh) => { const yb = B.gc + (sh - B.gc) * .56, d = y < yb ? (yb - y) / (yb - B.gc) : (y - yb) / (sh - yb); return 1 - (y < yb ? lerp(.06, .035, B.box) : lerp(.045, .015, B.box)) * d * d; };
  B.topY = topY; B.hw = hw;
  // محطات المقاطع
  const st = [], add = (z, bot, bed) => st.push({ z, bot, bed }), inBed = z => B.bed && z < B.bed[0] && z > B.bed[1], dz = lod ? .16 : .07, zs = [];
  for (const e of [0, .012, .04, .09, .16, .27, .4]) zs.push(F - e, -F + e); for (let z = -F + .45; z < F - .45; z += dz) zs.push(z);
  for (const w of [wb, -wb]) { for (let i = 1; i < (lod ? 8 : 18); i++) zs.push(w - ra * Math.cos(i / (lod ? 8 : 18) * Math.PI)); }
  for (const z of zs) { const w = z > 0 ? wb : -wb, d = z - w; add(z, Math.abs(d) < ra ? Math.max(B.gc, R + Math.sqrt(ra * ra - d * d)) : B.gc, inBed(z)); }
  for (const w of [wb, -wb]) for (const s of [-1, 1]) { const z = w + s * ra; add(z + s * 1e-4, B.gc, inBed(z)); add(z - s * 1e-4, R, inBed(z)); }
  if (B.bed) { for (const [z, s] of [[B.bed[0], -1], [B.bed[1], 1]]) { add(z - s * 1e-4, B.gc, false); add(z + s * 1e-4, B.gc, true); } }
  st.sort((a, b) => a.z - b.z); for (const w of [wb, -wb]) for (const q of st) if (Math.abs(q.z - w) < ra - 2e-4) q.bot = Math.max(B.gc, R + Math.sqrt(Math.max(0, ra * ra - (q.z - w) ** 2)));
  const n1 = lod ? 6 : 13, n2 = lod ? 2 : 5, n3 = lod ? 4 : 9, NS = st.length;
  for (const s of [-1, 1]) {
    out.push(gridG(NS - 1, n1, (u, v) => { const q = st[Math.round(u * (NS - 1))], sh = topY(q.z) - r, y = lerp(Math.min(q.bot, sh - .02), sh, v); return [s * hw(q.z) * px(y, sh), y, q.z, ...UV.side((q.z + F) / L, y / 1.6)]; }));
    out.push(gridG(NS - 1, n2 + n3, (u, v) => {
      const q = st[Math.round(u * (NS - 1))], ty = topY(q.z), sh = ty - r, xs = hw(q.z) * px(sh, sh), k = Math.round(v * (n2 + n3)), cr = q.bed || B.bed && q.z < B.bed[0] ? 0 : lerp(.045, .025, B.box); let x, y;
      if (k <= n2) { const a = k / n2 * Math.PI / 2; x = xs - r + r * Math.cos(a); y = sh + r * Math.sin(a); }
      else { const j = k - n2, xi = xs - r; if (q.bed) { x = j === 1 ? xi - .02 : j === 2 ? xi - .025 : (xi - .025) * (1 - (j - 2) / (n3 - 2)); y = j === 1 ? ty : B.bed[2]; } else { x = xi * (1 - j / n3); y = ty + cr * (1 - (x / xi) ** 2); } }
      return [s * x, y, q.z, ...UV.top((q.z + F) / L, .5 + s * x / 2.1)];
    }));
  }
  for (const s of [1, -1]) out.push(gridG(lod ? 6 : 16, lod ? 4 : 10, (u, v) => { const z = s * F, ty = topY(z), a = u * 2 - 1, y = lerp(B.gc, ty, v), x = a * hw(z) * px(Math.min(y, ty - r), ty - r) * (1 - (v > .9 ? (v - .9) * .5 : 0)); return [x, y + (v === 1 ? .02 * (1 - a * a) : 0), z + s * .05 * (1 - a ** 4) * Math.sin(Math.min(1, v * 1.6) * 1.57), ...UV[s > 0 ? 'F' : 'B'](.5 + s * x / 2.1, (y - .1) / 1.4)]; }));
  // الغمارة
  const [zf, zr, rf, rb, yR] = B.cab, ib = lerp(.1, .05, B.box), ir = lerp(.3, .15, B.box), wB = hw((zf + zr) / 2) - ib, wR = hw(0) - ir, dr = lerp(.07, .012, B.box), ed = .045, rail = lerp(.02, .01, B.box);
  const roofY = (u, w) => yR - dr * (2 * w - 1) ** 2 - ed * Math.abs(2 * u - 1) ** 7 - ed * .7 * Math.abs(2 * w - 1) ** 9 + rail * (1 - (2 * u - 1) ** 2);
  const zF = v => lerp(zf, rf, v) + lerp(.05, .015, B.box) * Math.sin(Math.PI * v), zR = v => lerp(zr, rb, v) - lerp(.05, .015, B.box) * Math.sin(Math.PI * v), wx = v => lerp(wB, wR, v ** 1.25), bl = .07, yb = z => topY(clamp(z, -F + .02, F - .02)) - .03;
  const nu = lod ? 6 : 26, nv = lod ? 3 : 9, ez = t => .5 - .5 * Math.cos(Math.PI * t);
  for (const s of [-1, 1]) {
    out.push(gridG(nu, nv, (u, v) => { const z = lerp(zR(v), zF(v), u); return [s * (wx(v) + .025 * Math.sin(Math.PI * v)), lerp(yb(lerp(zr, zf, u)), roofY(1, u), v), z, ...UV.gS(u, v)]; }));
    out.push(gridG(lod ? 4 : 14, nv, (u, v) => { const a = 2 * u - 1, z = (s > 0 ? zF(v) : zR(v)) + s * bl * (1 - a * a); return [a * (wx(v) + .025 * Math.sin(Math.PI * v)), lerp(yb(s > 0 ? zf : zr), roofY(u, s > 0 ? 1 : 0), v), z, ...UV[s > 0 ? 'gF' : 'gB'](u, v)]; }));
  }
  out.push(gridG(lod ? 6 : 18, lod ? 6 : 18, (a, b) => { const u = ez(a), w = ez(b), c = 2 * u - 1; return [c * wR, roofY(u, w), lerp(rb, rf, w) + bl * (1 - c * c) * (2 * w - 1), ...P_UV]; }));
  return outward(out, S);
}
function outward(gs) { // دمج + توحيد اتجاه الأوجه للخارج + حواف ناعمة
  let g = THREE.mergeGeometries(gs.map(q => { const n = q.toNonIndexed(); if (n.attributes.normal) n.deleteAttribute('normal'); if (n.attributes.color) n.deleteAttribute('color'); return n; })), p = g.attributes.position, uv = g.attributes.uv, keep = [], a = new THREE.Vector3(), b = a.clone(), c = a.clone(), n = a.clone();
  const P = [], U = [];
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); n.copy(b).sub(a).cross(c.clone().sub(a)); if (n.length() < 1e-9) continue;
    const mx = (a.x + b.x + c.x) / 3, my = (a.y + b.y + c.y) / 3 - .72, mz = (a.z + b.z + c.z) / 3; n.normalize(); const out = Math.abs(n.y) > .75 ? n.y : Math.abs(n.x) > .4 ? n.x * mx : n.z * mz + n.y * my * .3, o = out < 0 ? [0, 2, 1] : [0, 1, 2];
    for (const k of o) { P.push(p.getX(i + k), p.getY(i + k), p.getZ(i + k)); U.push(uv.getX(i + k), uv.getY(i + k)); }
  }
  g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return creased(g, .75);
}
function creased(g, ang) {
  const p = g.attributes.position, N = p.count, fn = new Float32Array(N), map = new Map(), a = new THREE.Vector3(), b = a.clone(), c = a.clone(), cs = Math.cos(ang), out = new Float32Array(N * 3);
  const key = i => Math.round(p.getX(i) * 2000) + ',' + Math.round(p.getY(i) * 2000) + ',' + Math.round(p.getZ(i) * 2000);
  for (let i = 0; i < N; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); b.cross(c); fn[i] = b.x; fn[i + 1] = b.y; fn[i + 2] = b.z; for (let k = 0; k < 3; k++) { const q = key(i + k); let l = map.get(q); if (!l) map.set(q, l = []); l.push(i); } }
  for (let i = 0; i < N; i += 3) { const x = fn[i], y = fn[i + 1], z = fn[i + 2], l = Math.hypot(x, y, z) || 1; for (let k = 0; k < 3; k++) { let X = 0, Y = 0, Z = 0; for (const j of map.get(key(i + k))) { const u = fn[j], v = fn[j + 1], w = fn[j + 2], m = Math.hypot(u, v, w) || 1; if ((u * x + v * y + w * z) / (l * m) > cs) { X += u; Y += v; Z += w; } } const m = Math.hypot(X, Y, Z) || 1; out.set([X / m, Y / m, Z / m], (i + k) * 3); } }
  g.setAttribute('normal', new THREE.BufferAttribute(out, 3)); return g;
}
/* ---------- رسم الأبواب والزجاج والشبك: أحمر=دهان، أخضر=زجاج، أزرق=سطوع ---------- */
function maskTex(id, S, B) {
  const t = canvasTex(AT[0], AT[1], g => {
    g.fillStyle = '#ff00ff'; g.fillRect(0, 0, ...AT); if (!B) return; const { L, W } = S, F = L / 2, line = 'rgb(200,0,38)', trim = 'rgb(0,0,24)', glass = 'rgb(0,255,60)', chrome = 'rgb(0,0,240)';
    const X = z => (z + F) / L * 2048, Y = y => 512 - y / 1.6 * 512, TX = x => 640 - x / 2.1 * 256, rr2 = (x, y, w, h, r) => { g.beginPath(); g.roundRect(Math.min(x, x + w), Math.min(y, y + h), Math.abs(w), Math.abs(h), r); };
    // الجانب
    let gr = g.createLinearGradient(0, Y(B.gc + .3), 0, Y(B.gc)); gr.addColorStop(0, 'rgba(255,0,255,1)'); gr.addColorStop(1, 'rgb(255,0,120)'); g.fillStyle = gr; g.fillRect(0, Y(B.gc + .3), 2048, 300);
    if (B.clad) { g.fillStyle = trim; g.fillRect(0, Y(B.gc + .07), 2048, 200); } for (const w of [S.wb, -S.wb]) { g.fillStyle = trim; g.beginPath(); g.ellipse(X(w), Y(S.R), (S.R + (B.flare ? .19 : .1)) / L * 2048, (S.R + (B.flare ? .19 : .1)) / 1.6 * 512, 0, 0, 7); g.fill(); }
    g.strokeStyle = line; g.lineWidth = 3.5; const yT = z => Y(B.topY(z) - .02);
    B.doors.forEach(([a, b]) => { g.beginPath(); g.moveTo(X(a), yT(a)); g.lineTo(X(a), Y(B.gc + .3)); g.quadraticCurveTo(X(a), Y(B.gc + .1), X(a + .1), Y(B.gc + .1)); g.lineTo(X(b), Y(B.gc + .1)); g.lineTo(X(b), yT(b)); g.stroke(); const hy = B.topY(a) - .17; g.fillStyle = 'rgb(150,0,60)'; rr2(X(a + .06), Y(hy + .035), .22 / L * 2048, 24, 9); g.fill(); g.fillStyle = B.box > .8 || B.chrome ? chrome : '#ff00ff'; rr2(X(a + .06), Y(hy + .03), .2 / L * 2048, 12, 6); g.fill(); });
    g.strokeStyle = 'rgba(255,0,170,.8)'; g.lineWidth = 3; g.beginPath(); for (let z = -F; z <= F; z += .1) g.lineTo(X(z), Y(B.topY(z) - .2)); g.stroke(); g.strokeStyle = 'rgba(255,0,200,.8)'; g.beginPath(); g.moveTo(0, Y(B.gc + .24)); g.lineTo(2048, Y(B.gc + .24)); g.stroke();
    if (B.box > .8 && B.gc < .4 || B.chrome) { g.fillStyle = B.chrome ? chrome : trim; g.fillRect(0, Y(B.gc + .3), 2048, B.chrome ? 7 : 16); }
    g.strokeStyle = line; g.lineWidth = 3; rr2(X(-S.wb - .12), Y(B.topY(-S.wb) - .1), 60, 44, 8); g.stroke(); // غطا البنزين
    // الأعلى: كبوت وشنطة وصندوق
    const zf = B.cab[0], zr = B.cab[1], hh = (W / 2 - .13) / 2.1 * 256; g.strokeStyle = line; g.lineWidth = 4; if (F - zf > .4) { g.strokeRect(X(zf + .1), 640 - hh, X(F - .1) - X(zf + .1), hh * 2); g.fillStyle = trim; g.fillRect(X(zf - .05), 640 - hh, X(zf + .1) - X(zf - .05), hh * 2); g.strokeStyle = 'rgba(255,0,185,.9)'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(X(zf + .12), 640 + s * hh * .55); g.lineTo(X(F - .15), 640 + s * hh * .38); g.stroke(); } }
    if (B.bed) { const bh = (W / 2 - .1) / 2.1 * 256; g.fillStyle = 'rgb(0,0,30)'; g.fillRect(X(B.bed[1]), 640 - bh, X(B.bed[0]) - X(B.bed[1]), bh * 2); g.strokeStyle = 'rgb(0,0,60)'; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(X(B.bed[1]), 640 + i * bh / 7); g.lineTo(X(B.bed[0]), 640 + i * bh / 7); g.stroke(); } } else if (zr + F > .3) { g.strokeStyle = line; g.strokeRect(X(-F + .06), 640 - hh, X(zr - .04) - X(-F + .06), hh * 2); }
    if (B.stripe) { g.fillStyle = trim; for (const s of [-1, 1]) g.fillRect(X(zf + .1), 640 + s * 34 - 17, 2048, 34), g.fillRect(0, 640 + s * 34 - 17, X(zr), 34); }
    // الوجه والظهر
    const fx = (x, o) => o + 256 + x / 2.1 * 512, fy = y => 768 + 384 - (y - .1) / 1.4 * 384, ht = B.topY(F);
    const gw = B.hx - B.hs - .06; g.fillStyle = 'rgb(0,0,14)'; rr2(fx(-gw, 0), fy(B.hy + B.hs * (B.chrome ? 1.4 : 1)), gw * 2 / 2.1 * 512, B.hs * (B.chrome ? 3 : 2) / 1.4 * 384, 12); g.fill(); if (B.chrome) { g.strokeStyle = chrome; g.lineWidth = 6; g.stroke(); }
    if (B.gc < .4) { g.fillStyle = 'rgb(0,0,14)'; rr2(fx(-.6, 0), fy(B.gc + .2), 1.2 / 2.1 * 512, .15 / 1.4 * 384, 14); g.fill(); g.fillStyle = trim; g.fillRect(512, fy(B.gc + .13), 512, 60); }
    g.strokeStyle = line; g.lineWidth = 4; g.strokeRect(fx(-W / 2 + .2, 512), fy(ht + .1), (W - .4) / 2.1 * 512, (B.bed || B.box > .7 && B.gc > .27 ? .55 : .32) / 1.4 * 384); if (B.bed) { g.fillStyle = 'rgb(150,0,60)'; rr2(fx(-.13, 512), fy(ht - .12), 64, 22, 6); g.fill(); }
    // زجاج أمامي وخلفي وجانبي
    for (const o of [1024, 1536]) { if (o > 1100 && B.cab[1] < -2.2 && false) continue; g.fillStyle = 'rgb(0,0,16)'; rr2(o + 26, 768 + 26, 460, 330, 30); g.fill(); g.fillStyle = glass; rr2(o + 36, 768 + 36, 440, 310, 26); g.fill(); if (o === 1536) { g.strokeStyle = 'rgb(0,225,75)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(o + 46, 830 + i * 28); g.lineTo(o + 466, 830 + i * 28); g.stroke(); } } }
    B.win.forEach(([a, b]) => { const x = 2048 * a, w = 2048 * (b - a); g.fillStyle = B.chrome ? chrome : 'rgb(0,0,16)'; rr2(x, 1152 + 38, w, 306, 26); g.fill(); g.fillStyle = 'rgb(0,0,16)'; rr2(x + 5, 1152 + 44, w - 10, 296, 22); g.fill(); g.fillStyle = glass; rr2(x + 13, 1152 + 52, w - 26, 280, 18); g.fill(); });
    g.strokeStyle = line; g.lineWidth = 4; B.win.slice(1).forEach(([a], i) => { const x = 1024 * (a + B.win[i][1]); g.beginPath(); g.moveTo(x, 1152); g.lineTo(x, 1536); g.stroke(); });
  });
  t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; return t;
}
function bumperG(w, z, d, y, h, s, col) { // صدام مقوّس
  const sh = new THREE.Shape(), n = 14, c = a => z * s + 0 - s * d * .1 + s * d * (1 - Math.abs(a) ** 5), pts = []; for (let i = 0; i <= n; i++) { const a = i / n * 2 - 1; pts.push([a * w / 2, c(a)]); } for (let i = n; i >= 0; i--) { const a = i / n * 2 - 1; pts.push([a * (w / 2), c(a) - s * .1 - s * .22 * Math.abs(a) ** 9]); }
  if (s < 0) pts.reverse(); sh.setFromPoints(pts.map(p => new THREE.Vector2(...p))); const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelThickness: .025, bevelSize: .02, bevelOffset: -.02, bevelSegments: 3 }); return tint(g.rotateX(Math.PI / 2).translate(0, y + h, 0), col);
}
const rbox = (w, h, d, x, y, z, c, r = .02) => { const s = new THREE.Shape(), a = w / 2, b = h / 2; r = Math.min(r, a * .9, b * .9); s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return tint(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 2, curveSegments: 4 }).translate(x, y, z - d / 2), c); };
const lensG = (w, h, x, y, z, s, round) => { const g = round ? new THREE.CircleGeometry(w / 2, 22) : new THREE.PlaneGeometry(w, h); if (s < 0) g.rotateY(Math.PI); return g.translate(x, y, z).toNonIndexed(); };
const carGeoCache = {};
function carParts(id, lod) {
  const ck = id + (lod ? 1 : 0); if (carGeoCache[ck]) return carGeoCache[ck];
  const S = CARS.find(c => c.id === id), { L, W, R, wb } = S, F = L / 2, B = BODY[id], o = { S, trim: [], bf: [], br: [], ml: [], mr: [], hl: [], hr: [], tl: [], tr: [] }; let shell;
  if (B) {
    shell = shellGeo(S, B, lod); const { trim } = o, hE = B.hw(F), hx = Math.min(B.hx, hE - B.hs - .02), Z = F + .035;
    trim.push(boxG(W - .56, Math.min(.72, B.top[0][1] - .1) - B.gc + .04, L - .5, 0, (Math.min(.72, B.top[0][1] - .1) + B.gc) / 2, 0, '#0a0a0b'), boxG(W * .7, .08, L * .8, 0, B.gc - .02, 0, '#0a0a0b'));
    // الشبك
    const gw = hx - B.hs - .05, bars = B.box > .8 ? 5 : 4; for (let i = 0; i < bars; i++) trim.push(rbox(gw * 2, .014, .03, 0, B.hy - B.hs * .8 + i * B.hs * 1.6 / (bars - 1), Z + .01, B.box > .8 || B.chrome ? CH : KD)); if (B.chrome) for (let i = -7; i <= 7; i++) trim.push(boxG(.012, B.hs * 2, .02, i * gw / 7.5, B.hy, Z + .02, CH));
    trim.push(tint(new THREE.CylinderGeometry(.05, .05, .02, 18).rotateX(1.57).translate(0, B.hy, Z + .035), CH));
    // الأنوار
    for (const s of [-1, 1]) {
      const hl = s > 0 ? o.hl : o.hr, tl = s > 0 ? o.tl : o.tr, x = s * hx, rd = B.lt === 'round', w = rd ? B.hs * 1.9 : B.lt === 'slim' ? B.hs * 3.4 : B.hs * 2.1, h = rd ? w : B.lt === 'slim' ? B.hs * .95 : B.hs * 1.5, lx = B.lt === 'slim' ? s * (hE - w / 2 - .03) : x, lz = Z - (B.lt === 'slim' ? .02 : 0);
      if (rd) trim.push(tint(new THREE.TorusGeometry(w / 2, .02, 8, 24).translate(lx, B.hy, lz + .02), CH), tint(new THREE.CylinderGeometry(w / 2, w / 2, .08, 22).rotateX(1.57).translate(lx, B.hy, lz - .03), KD)); else trim.push(rbox(w + .03, h + .03, .05, lx, B.hy, lz - .015, KD));
      hl.push(lensG(w, h, lx, B.hy, lz + .022, 1, rd)); if (B.box > .6) trim.push(rbox(.1, .06, .03, s * (hE - .1), B.hy - B.hs - .06, Z, '#c96a10'));
      const tall = B.box > .65 && B.gc > .27, tw = tall ? .15 : .42, th = tall ? .34 : .14, tx = s * (B.hw(-F) - tw / 2 - .05); trim.push(rbox(tw + .025, th + .025, .05, tx, B.ty, -F - .035, KD)); tl.push(lensG(tw, th, tx, B.ty, -F - .072, -1));
      // المرايا والمساحات
      const mz = B.cab[0] - .3, mx = B.hw(mz), my = B.topY(mz) + .08, m = s > 0 ? o.ml : o.mr; m.push(rbox(.2, .14, .1, s * (mx + .05), my + .05, mz, B.box > .6 ? KD : KD, .04), rbox(.17, .11, .02, s * (mx + .05), my + .05, mz - .06, CH, .03), tube([s * (mx - .12), my - .08, mz], [s * mx, my, mz], .018, KD));
      const ws = v => [lerp(B.cab[0], B.cab[2], v), lerp(B.topY(B.cab[0]) - .03, B.cab[4], v)], a = ws(.12), b = ws(.2); trim.push(tube([s * .1 + .25 * s, a[1] + .02, a[0] + .095], [s * .1 - .3 * s, b[1] + .03, b[0] + .1], .008, KD));
      if (B.clad) trim.push(tube([s * (W / 2 + .02), B.gc - .04, wb - R - .2], [s * (W / 2 + .02), B.gc - .04, -wb + R + .2], .045, KD));
    }
    // الصدامات
    const bh = B.gc > .4 ? .2 : .2, by = B.gc > .4 ? B.gc + .02 : B.gc + .02, metal = B.box > .6; if (metal) { o.bf.push(bumperG(W + .02, F, .13, by, bh, 1, CH)); o.br.push(bumperG(W - .02, F, .12, by, bh, -1, CH)); }
    else { o.bf.push(bumperG(W - .4, F, .05, B.gc - .02, .06, 1, KD)); o.br.push(bumperG(W - .44, F, .04, B.gc - .02, .09, -1, KD)); }
    for (const s of [-.55, .55]) trim.push(tint(new THREE.CylinderGeometry(.036, .036, .2, 12, 1, true).rotateX(1.57).translate(s, B.gc + .0, -F - .03), CH));
    if (B.bed) { const y = 1.23, z = B.bed[0] - .1; for (const s of [-1, 1]) trim.push(tube([s * .78, y, z], [s * .72, B.cab[4] - .12, z + .03], .032, B.flare ? KD : CH)); trim.push(tube([-.72, B.cab[4] - .12, z + .03], [.72, B.cab[4] - .12, z + .03], .032, B.flare ? KD : CH)); }
    if (B.rack) { for (const s of [-1, 1]) trim.push(tube([s * .62, 2.03, .3], [s * .62, 2.03, -2], .018, KD)); for (let i = 0; i < 6; i++) trim.push(tube([-.62, 2.03, .3 - i * .46], [.62, 2.03, .3 - i * .46], .014, KD)); trim.push(tube([.96, .9, 1.3], [1.0, 2.02, .95], .05, KD)); }
    if (B.spare) { const w = wheelParts(.38, 0, 1); trim.push(w.t.clone().rotateY(1.57).translate(.12, 1.18, -F - .2), w.r.clone().rotateY(1.57).translate(.12, 1.18, -F - .2)); }
    if (B.scoop) trim.push(rbox(.5, .07, .55, 0, 1.03, 1.45, KD, .03), rbox(W - .3, .04, .22, 0, 1.2, -F + .2, KD, .015), boxG(.05, .14, .12, -.6, 1.13, -F + .2, KD), boxG(.05, .14, .12, .6, 1.13, -F + .2, KD));
    if (id === 'classic') trim.push(boxG(.01, .7, .01, -.7, 1.25, .95, CH));
  } else {
    const paint = [], trim = o.trim, head = [], tail = [], K = KD, lampPair = (arr, w, h, y, z, x) => { arr === head ? (o.hl.push(lensG(w, h, x, y, z + .05, 1)), o.hr.push(lensG(w, h, -x, y, z + .05, 1))) : (o.tl.push(lensG(w, h, x, y, z - .05, -1)), o.tr.push(lensG(w, h, -x, y, z - .05, -1))); };
    paint.push(profileG([[-1.5, .55], [1.35, .5], [1.8, .72], [1.7, .92], [.7, 1.08], [.6, .85], [-.75, .85], [-.8, 1.12], [-1.55, 1.1]], 1.1, '#fff'));
    for (const s of [-1, 1]) {
      const x = s * .6; trim.push(tube([x, .95, .9], [x * .85, 1.75, .15], .04, K), tube([x * .85, 1.75, .15], [x * .85, 1.78, -.65], .04, K), tube([x * .85, 1.78, -.65], [x, 1, -1.5], .04, K), tube([x * .85, 1.78, -.65], [x, .8, -.7], .04, K), tube([x, .7, .5], [x, .7, -.7], .06, K));
      for (const z of [wb, -wb]) trim.push(tube([s * .45, .62, z - .15], [s * .92, .52, z], .045, CH), tube([s * .45, .85, z], [s * .8, .55, z], .05, '#c4162c')); trim.push(boxG(.42, .6, .12, s * .28, 1, -.55, '#2a2a2e'));
    }
    trim.push(tube([-.51, 1.75, .15], [.51, 1.75, .15], .04, K), tube([-.51, 1.78, -.65], [.51, 1.78, -.65], .04, K), boxG(.8, .5, .7, 0, 1, -1.2, '#4a4d52'), tube([.3, 1, -1.5], [.3, 1.4, -1.8], .05, CH), tube([-.3, 1, -1.5], [-.3, 1.4, -1.8], .05, CH), boxG(.95, .03, .8, 0, 1.82, -.25, K));
    lampPair(head, .22, .2, .85, 1.76, .34, '#fff'); lampPair(tail, .16, .12, 1.08, -1.58, .4, '#fff');
    shell = THREE.mergeGeometries(paint.map(g => { const n = g.attributes.position.count, u = new Float32Array(n * 2); for (let i = 0; i < n; i++) u.set(P_UV, i * 2); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.deleteAttribute('color'); return g; })); o.bf.push(tube([-.5, .55, 1.95], [.5, .55, 1.95], .045, CH)); o.br.push(tube([-.45, .7, -1.75], [.45, .7, -1.75], .04, CH)); for (const s of [-1, 1]) (s > 0 ? o.ml : o.mr).push(rbox(.14, .1, .04, s * .75, 1.2, .8, K));
  }
  shell.setAttribute('dmg', new THREE.BufferAttribute(new Float32Array(shell.attributes.position.count), 1));
  // اللوحة
  const M = a => a.length ? THREE.mergeGeometries(a) : null, py = B ? B.gc + (B.gc > .4 ? .34 : .28) : .75; o.plate = THREE.mergeGeometries([lensG(.46, .15, 0, B && B.gc > .4 ? B.gc + .12 : B ? B.gc + .1 : .62, F + (B && B.box > .6 ? .15 : .1), 1), lensG(.46, .15, 0, py, -F - (B ? .075 : -.02), -1)]);
  const u = o.trim; o.trim = M(u); for (const k of ['bf', 'br', 'ml', 'mr', 'hl', 'hr', 'tl', 'tr']) o[k] = M(o[k]);
  o.all = THREE.mergeGeometries([o.trim, o.bf, o.br, o.ml, o.mr]); o.heads = THREE.mergeGeometries([o.hl, o.hr]); o.tails = THREE.mergeGeometries([o.tl, o.tr]); o.shell = shell; o.mask = carGeoCache[id + 'm'] ||= maskTex(id, S, B);
  return carGeoCache[ck] = o;
}
/* ---------- الكفرات والجنوط ---------- */
const wheelCache = {};
function wheelParts(R, style, low) {
  const key = R + '_' + style + (low ? 'l' : ''); if (wheelCache[key]) return wheelCache[key]; const w = R > .4 ? .27 : .235, rr = R * (R > .4 ? .6 : .7), seg = low ? 18 : 40, t = [], r = [];
  t.push(tint(new THREE.LatheGeometry([[rr, -w * .42], [rr * 1.04, -w * .5], [lerp(rr, R, .55), -w * .54], [R * .965, -w * .47], [R, -w * .36], [R, w * .36], [R * .965, w * .47], [lerp(rr, R, .55), w * .54], [rr * 1.04, w * .5], [rr, w * .42]].map(a => new THREE.Vector2(...a)), seg).rotateZ(Math.PI / 2), '#131315'));
  if (!low) { const n = R > .4 ? 26 : 44; for (let i = 0; i < n; i++) { const a = i / n * 6.283; for (const s of [-1, 1]) t.push(tint(new THREE.BoxGeometry(w * .3, .018, R > .4 ? .06 : .03).rotateY(s * .5).translate(s * w * .24, R + .002, 0).rotateX(a + s * .06), '#0d0d0f')); } for (const s of [-1, 1]) t.push(tint(new THREE.TorusGeometry(lerp(rr, R, .5), .006, 4, 40).rotateY(1.57).translate(s * w * .54, 0, 0), '#2a2a2d')); }
  r.push(tint(new THREE.LatheGeometry([[rr * .98, -w * .44], [rr * 1.03, -w * .47], [rr * .9, -w * .4], [rr * .86, -w * .1], [rr * .86, w * .1], [rr * .9, w * .4], [rr * 1.03, w * .47], [rr * .98, w * .44]].map(a => new THREE.Vector2(...a)), seg).rotateZ(Math.PI / 2), CH), tint(new THREE.CylinderGeometry(rr * .7, rr * .7, .03, 22).rotateZ(1.57), '#8a8c90'));
  const n = [6, 5, 10][style]; for (const s of [-1, 1]) {
    if (style === 0) { r.push(tint(new THREE.CylinderGeometry(rr * .5, rr * .88, .04, 20).rotateZ(-s * 1.57).translate(s * w * .28, 0, 0), '#b9bbbe')); for (let i = 0; i < 8; i++) r.push(tint(new THREE.CylinderGeometry(rr * .09, rr * .09, .045, 8).rotateZ(1.57).translate(s * w * .3, rr * .66, 0).rotateX(i * .785), '#101012')); }
    else for (let i = 0; i < n; i++) { const a = i / n * 6.283; r.push(tint(new THREE.BoxGeometry(.035, rr * .82, rr * (style === 1 ? .22 : .1)).translate(s * w * .34, rr * .5, 0).rotateX(a), style === 1 ? CH : '#c4c6c9')); }
    r.push(tint(new THREE.CylinderGeometry(rr * .2, rr * .24, .06, 14).rotateZ(-s * 1.57).translate(s * w * .38, 0, 0), style ? KD : CH)); for (let i = 0; i < 5; i++) r.push(tint(new THREE.CylinderGeometry(.011, .011, .05, 6).rotateZ(1.57).translate(s * w * .38, rr * .3, 0).rotateX(i * 1.257), '#8a8c90'));
  }
  return wheelCache[key] = { t: THREE.mergeGeometries(t), r: THREE.mergeGeometries(r), rr };
}
const WSTYLE = { wanit: 0, classic: 0, jeep: 1, ghamara: 1, van: 0, sedan: 2, muscle: 1, lux: 2, buggy: 0 };

/* ---------- الخامات ---------- */
const carMats = {}, carU = { rust: { value: null }, dust: { value: .25 }, wet: { value: 0 } };
const FBM = `float ch(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float cn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(ch(i),ch(i+vec3(1,0,0)),f.x),mix(ch(i+vec3(0,1,0)),ch(i+vec3(1,1,0)),f.x),f.y),mix(mix(ch(i+vec3(0,0,1)),ch(i+vec3(1,0,1)),f.x),mix(ch(i+vec3(0,1,1)),ch(i+vec3(1,1,1)),f.x),f.y),f.z);}
float cf(vec3 p){return cn(p)*.55+cn(p*2.3)*.3+cn(p*5.1)*.15;}`;
function paintMat(color, mask, npc, rust) {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: .36, metalness: .42, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.25, side: THREE.DoubleSide }), c = new THREE.Color(color), hsl = c.getHSL({}); if (hsl.l > .75) m.metalness = .08;
  m.userData.u = { uMask: { value: mask }, uAge: { value: rust || 0 }, uDirt: { value: 0 }, uRustT: carU.rust, uWet: carU.wet }; m.customProgramCacheKey = () => 'carpaint';
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.userData.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float dmg; varying float vD; varying vec3 vO,vON; varying vec2 vMU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvD=dmg; vO=position; vON=normal; vMU=uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uMask,uRustT; uniform float uAge,uDirt,uWet; varying float vD; varying vec3 vO,vON; varying vec2 vMU; float gGl,gPt,gBare,gRu,gDu,gCr;\n' + FBM)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 mk=texture2D(uMask,vMU).rgb; gPt=smoothstep(.35,.65,mk.r); gGl=smoothstep(.4,.6,mk.g); float br=clamp((mk.b-mk.r*(1.-gPt)-mk.g*.235*(1.-gGl))/max(.15,1.-mk.r*(1.-gPt)-mk.g*(1.-gGl)),0.,1.);
      float n1=cf(vO*7.), n2=cf(vO*vec3(26.,30.,9.)+3.), d=clamp(vD,0.,1.6);
      gBare=smoothstep(.62,.5,n2+.42-d*.75)*step(.02,d)*gPt; gRu=smoothstep(.56,.68,n1*.7+n2*.3+uAge*.42-.1+(1.-smoothstep(.3,.75,vO.y))*uAge*.3)*step(.01,uAge)*gPt; gRu=max(gRu,gBare*smoothstep(.5,.62,n1+d*.1));
      vec3 rt=texture2D(uRustT,vO.zy*1.3+vO.x*.7).rgb; vec3 trimC=mix(vec3(.012),vec3(.8),smoothstep(.05,.95,br));
      vec3 pc=diffuseColor.rgb*mix(.12,1.,br); pc=mix(pc,vec3(.52,.53,.55),gBare); pc=mix(pc,mix(vec3(.21,.075,.03),rt*vec3(.5,.36,.28),.65)*(.6+n2),gRu);
      vec3 cc=mix(trimC,pc,gPt); gCr=0.;
      if(gGl>.5){ cc=vec3(.012,.016,.018); if(d>.12){ vec2 q=vO.zy*9.+vO.x*6.; vec2 iq=floor(q); float a=9.,b=9.; for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 g=vec2(i,j); vec2 o=vec2(ch(vec3(iq+g,1.)),ch(vec3(iq+g,2.))); float l=length(g+o-fract(q)); if(l<a){b=a;a=l;}else b=min(b,l);} gCr=smoothstep(.07,.0,b-a)*smoothstep(.12,.3,d); cc=mix(cc,vec3(.75,.85,.88),gCr); if(d>.62&&ch(vec3(iq,5.))<(d-.5)*1.1) cc=vec3(.004); } }
      gDu=clamp(uDirt*(smoothstep(.95,.25,vO.y)*.9+max(vON.y,0.)*.55)*(.5+n1),0.,.85)*(1.-uWet*.8); cc=mix(cc,vec3(.42,.29,.17),gDu);
      diffuseColor.rgb=cc;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.55,.14,smoothstep(.6,.95,br)),roughness+gBare*.02,gPt); roughnessFactor=mix(roughnessFactor,.9,gRu); roughnessFactor=mix(roughnessFactor,.04+gCr*.5,gGl); roughnessFactor=mix(roughnessFactor,.95,gDu);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mix(smoothstep(.6,.95,br),mix(metalness,1.,gBare),gPt); metalnessFactor*=1.-gRu*.9; metalnessFactor=mix(metalnessFactor,.35,gGl)*(1.-gDu);')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat*=max(gPt*(1.-max(gBare,gRu)),gGl*(1.-gCr))*(1.-gDu);');
  }; return m;
}
function initCarMats() {
  carU.rust.value = assetTex('rustC.jpg', true); const tm = (r) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: r, metalness: .2, side: THREE.DoubleSide, envMapIntensity: 1.2 }); m.customProgramCacheKey = () => 'cartrim'; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float tl=smoothstep(.35,.6,min(vColor.r,min(vColor.g,vColor.b))); float roughnessFactor=mix(roughness,.19,tl);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mix(0.,1.,tl);'); }; return m; };
  carMats.trim = tm(.55); carMats.wheel = carMats.trim;
  const lens = (c1, c2, led) => canvasTex(128, 128, (g, w) => { g.fillStyle = c1; g.fillRect(0, 0, w, w); const r = g.createRadialGradient(64, 60, 4, 64, 64, 62); r.addColorStop(0, '#fff'); r.addColorStop(.35, c2); r.addColorStop(1, c1); g.fillStyle = r; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 2; for (let i = 8; i < 128; i += led ? 16 : 10) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, w); g.stroke(); if (led) { g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } } });
  const h = lens('#8f979c', '#f2f6f8'), t = lens('#5d0509', '#d8202a', 1); carMats.head = new THREE.MeshStandardMaterial({ map: h, emissiveMap: h, emissive: '#fff2d6', emissiveIntensity: 1, roughness: .1, metalness: .3 }); carMats.tailT = t; carMats.dead = new THREE.MeshStandardMaterial({ color: '#15181a', roughness: .5 });
  carMats.plate = new THREE.MeshStandardMaterial({ roughness: .5, map: canvasTex(384, 128, (g, w, h) => { g.fillStyle = '#f4f3ee'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 6; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#111'; g.font = '800 54px Tajawal, sans-serif'; g.textAlign = 'center'; g.fillText('١٢٣٤', 110, 60); g.fillText('ه ج ل', 260, 60); g.fillText('1234', 110, 112); g.fillText('H J L', 260, 112); g.fillRect(186, 6, 4, h); g.fillRect(8, 64, 326, 3); g.fillStyle = '#1b7a45'; g.fillRect(336, 8, 40, h - 16); }) });
  carMats.blob = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -7, polygonOffsetUnits: -7, map: canvasTex(128, 128, g => { const d = g.createImageData(128, 128); for (let i = 0; i < 128 * 128; i++) { const x = Math.abs((i % 128) / 64 - 1), y = Math.abs((i / 128 | 0) / 64 - 1); d.data[i * 4 + 3] = 215 * smooth(1, .55, x) * smooth(1, .7, y); } g.putImageData(d, 0, 0); }) });
}
function buildCar(id, color, kind, opt = {}) { // kind: undefined لسيارة اللاعب، وإلا npc/parked/police
  const P = carParts(id, !!kind), { S } = P, root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const paint = paintMat(color, P.mask, kind, opt.rust ?? S.rust), tail = new THREE.MeshStandardMaterial({ map: carMats.tailT, emissiveMap: carMats.tailT, emissive: '#ff2a2a', emissiveIntensity: .6, roughness: .15 }), car = { root, body, paint, tail, S, id, parts: {}, soft: [], color, kind };
  const add = (g, m, n, sh) => { if (!g) return; const q = new THREE.Mesh(g, m); q.castShadow = !!sh; q.receiveShadow = !kind; body.add(q); if (n) car.parts[n] = q; return q; };
  car.soft.push(add(P.shell, paint, 'shell', 1)); add(P.plate, carMats.plate, 'plate');
  if (kind) { car.soft.push(add(P.all, carMats.trim, 'all', 0)); add(P.heads, carMats.head, 'heads'); add(P.tails, tail, 'tails'); }
  else { car.soft.push(add(P.trim, carMats.trim, 'trim', 1)); for (const k of ['bf', 'br', 'ml', 'mr']) car.soft.push(add(P[k], carMats.trim, k, 1)); for (const k of ['hl', 'hr']) add(P[k], carMats.head, k); for (const k of ['tl', 'tr']) add(P[k], tail, k); }
  const w = wheelParts(S.R, opt.rim ?? WSTYLE[id], !!kind); car.wheels = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, z]) => { const p = new THREE.Group(), sp = new THREE.Group(), t = new THREE.Mesh(w.t, carMats.wheel), r = new THREE.Mesh(w.r, carMats.wheel); t.castShadow = true; sp.add(t, r); p.add(sp); p.position.set(x * (S.W / 2 - .125), S.R, z * S.wb); p.userData = { t, r, x: p.position.x, z: p.position.z }; root.add(p); return p; });
  const bl = new THREE.Mesh(new THREE.PlaneGeometry(S.W + .75, S.L + .8).rotateX(-Math.PI / 2), carMats.blob); bl.position.y = .06; root.add(bl); car.blob = bl;
  if (kind === 'police') {
    car.bar = [['#ff2030', -.34], ['#2050ff', .34]].map(([c, x]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.56, .13, .26), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1, roughness: .2 })); m.position.set(x, 2.1, -.1); body.add(m); return m; });
    for (const s of [-1, 1]) { const g = signMesh('دورية', 1.3, .4, '#1c3f7a', '#fff'); g.scale.z = .04; g.position.set(s * (S.W / 2 + .005), .95, -.05); g.rotation.y = s * Math.PI / 2; body.add(g); }
  }
  return car;
}

/* ---------- دخان وغبار كثيف ---------- */
const PN = 2600, part = { i: 0, p: [], geo: null, mat: null };
function buildParticles() {
  const g = part.geo = new THREE.BufferGeometry(); part.pos = new Float32Array(PN * 3).fill(-999); part.col = new Float32Array(PN * 4); part.sz = new Float32Array(PN * 2);
  g.setAttribute('position', new THREE.BufferAttribute(part.pos, 3)); g.setAttribute('c4', new THREE.BufferAttribute(part.col, 4)); g.setAttribute('sz', new THREE.BufferAttribute(part.sz, 2));
  const tx = canvasTex(256, 256, c => { const d = c.createImageData(256, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const u = x / 128 - 1, v = y / 128 - 1, r = Math.hypot(u, v), n = vnoise(x * .022 + 5, y * .022) * .5 + vnoise(x * .05, y * .05 + 9) * .3 + vnoise(x * .11, y * .11) * .2, a = smooth(1, .15, r + (n - .5) * .75) * (.55 + n * .7), k = (y * 256 + x) * 4; d.data[k] = 255 * clamp(n * 1.5 - .1, 0, 1); d.data[k + 1] = d.data[k + 2] = 255; d.data[k + 3] = 255 * clamp(a, 0, 1) * smooth(1, .82, r); } c.putImageData(d, 0, 0); }); tx.colorSpace = THREE.NoColorSpace; tx.premultiplyAlpha = false;
  part.mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { sc: { value: 600 }, cd: { value: 0 }, tx: { value: tx }, li: { value: new THREE.Color(1, 1, 1) }, am: { value: new THREE.Color(1, 1, 1) }, sd: { value: new THREE.Vector3(0, 1, 0) } },
    vertexShader: 'attribute vec4 c4; attribute vec2 sz; uniform float sc,cd; varying vec4 vC; varying float vR; void main(){ vC=c4; vR=sz.y; vec4 m=modelViewMatrix*vec4(position,1.); gl_PointSize=min(sz.x*sc/-m.z,1000.); gl_Position=projectionMatrix*m; vC.a*=smoothstep(.8,4.5,-m.z)*mix(.2,1.,smoothstep(cd-2.,cd+1.,-m.z)); }',
    fragmentShader: `varying vec4 vC; varying float vR; uniform sampler2D tx; uniform vec3 li,am,sd; void main(){ vec2 p=gl_PointCoord*2.-1.; float r2=dot(p,p); if(r2>1.)discard; float s=sin(vR),c=cos(vR); vec2 q=mat2(c,-s,s,c)*p; vec4 t=texture2D(tx,q*.5+.5);
      if(vC.r>1.){ gl_FragColor=vec4(vC.rgb,vC.a*(1.-r2)*(1.-r2)); return; }
      vec3 n=normalize(vec3(p.x+(t.r-.5)*.7,-p.y+(t.r-.5)*.5,sqrt(1.-r2)+.35)); float d=dot(n,sd)*.5+.5; vec3 l=am*(.75+.35*n.y)+li*d*d*(.6+.6*t.r);
      gl_FragColor=vec4(vC.rgb*l,clamp(t.a*vC.a,0.,1.)); }`
  });
  const m = new THREE.Points(g, part.mat); m.frustumCulled = false; m.renderOrder = 5; scene.add(m); for (let i = 0; i < PN; i++) part.p.push({ life: 0 });
}
function puff(x, y, z, vx, vy, vz, size, grow, life, r, g, b, a, grav = 0) {
  const i = part.i = (part.i + 1) % PN, p = part.p[i]; Object.assign(p, { life, max: life, vx, vy, vz, size, grow, a, grav, rs: (Math.random() - .5) * 1.1 }); part.pos.set([x, y, z], i * 3); part.col.set([r, g, b, a], i * 4); part.sz[i * 2 + 1] = Math.random() * 6.28;
}
function updateParticles(dt) {
  const f = Math.exp(-dt * 1.5), wx = 1.2, wz = .5;
  for (let i = 0; i < PN; i++) {
    const p = part.p[i]; if (p.life <= 0) { part.sz[i * 2] = 0; continue; }
    p.life -= dt; const t = clamp(p.life / p.max, 0, 1); p.size += p.grow * dt * (.35 + t); p.vx = (p.vx - wx) * f + wx; p.vz = (p.vz - wz) * f + wz; p.vy = p.vy * f - p.grav * dt;
    part.pos[i * 3] += p.vx * dt; part.pos[i * 3 + 1] += p.vy * dt; part.pos[i * 3 + 2] += p.vz * dt; part.sz[i * 2] = p.size; part.sz[i * 2 + 1] += p.rs * dt; part.col[i * 4 + 3] = p.a * Math.min(1, t * 1.8) * Math.min(1, (1 - t) * 12);
  }
  for (const k of ['position', 'c4', 'sz']) part.geo.attributes[k].needsUpdate = true;
}

/* ---------- آثار الكفرات ---------- */
const SK = 2200, skid = { i: 0, last: [null, null, null, null] };
function buildSkids() {
  const g = skid.geo = new THREE.BufferGeometry(); skid.pos = new Float32Array(SK * 12); skid.col = new Float32Array(SK * 16); const ix = new Uint32Array(SK * 6);
  for (let i = 0; i < SK; i++) ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6);
  g.setAttribute('position', new THREE.BufferAttribute(skid.pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(skid.col, 4)); g.setIndex(new THREE.BufferAttribute(ix, 1));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); m.frustumCulled = false; m.renderOrder = 1; scene.add(m);
}
function addSkid(w, x, z, nx, nz, a, sand) { // nx,nz: عمودي على اتجاه الحركة
  const h = .13, y = .1, c = [x + nx * h, groundH(x + nx * h, z + nz * h) + y, z + nz * h, x - nx * h, groundH(x - nx * h, z - nz * h) + y, z - nz * h], l = skid.last[w];
  if (l && Math.hypot(l.x - x, l.z - z) < .5) return;
  if (l && Math.hypot(l.x - x, l.z - z) < 4) {
    const i = skid.i = (skid.i + 1) % SK; skid.pos.set(l.c, i * 12); skid.pos.set(c, i * 12 + 6);
    const q = sand ? [.28, .15, .07] : [.02, .02, .025]; for (let k = 0; k < 4; k++) skid.col.set([...q, k < 2 ? l.a : a], i * 16 + k * 4);
    skid.geo.attributes.position.needsUpdate = skid.geo.attributes.color.needsUpdate = true;
  }
  skid.last[w] = { x, z, c, a };
}
