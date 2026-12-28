// الناس: السايق بثوب وغترة، الجمهور، الكلام فوق الروس، والمنصدمين
const SKIN = '#a8714a', GHUTRA = { red: null, white: null };
function ghutraTex() {
  return GHUTRA.red ||= canvasTex(256, 256, (g, w) => { g.fillStyle = '#f4efe8'; g.fillRect(0, 0, w, w); g.strokeStyle = '#b3121f'; g.lineWidth = 3.2; for (let i = -256; i < 512; i += 13) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke(); g.beginPath(); g.moveTo(i + 256, 0); g.lineTo(i, 256); g.stroke(); } g.fillStyle = '#b3121f'; for (let y = 0; y < 256; y += 13) for (let x = 0; x < 256; x += 13) g.fillRect(x - 2.5, y - 2.5, 5, 5); }, true);
}
function clothG(rows, n, fold = 0, f0 = 0, f1 = 6.2832) { // قماش مبني من حلقات [y, rx, rz, zc]
  return gridG(n, rows.length - 1, (u, v) => { const q = rows[Math.round(v * (rows.length - 1))], a = f0 + (f1 - f0) * u, k = 1 + fold * (1 - v) * Math.sin(a * 9 + v * 2); return [Math.cos(a) * q[1] * k, q[0], Math.sin(a) * q[2] * k + (q[3] || 0), u * 5, v * 4]; });
}
const gs = (v, w) => Math.exp(-v * v / (w * w));
function headG(nu, nv, kind) { // رأس منحوت: محجر عين، خشم، شفايف، فك. kind: skin / beard / hair
  const g = new THREE.SphereGeometry(1, nu, nv).rotateY(-Math.PI / 2).toNonIndexed(), a = g.attributes.position, col = new Float32Array(a.count * 3), sk = new THREE.Color(SKIN), dk = new THREE.Color('#1a110b'), lp = new THREE.Color('#8a4a3a'), c = new THREE.Color(), out = [], oc = [], ob = [];
  const f = (x, y, z) => { // إزاحة السطح
    const fr = smooth(.15, .65, z), yT = lerp(-.52, -.06, smooth(.22, .78, Math.abs(x))), bm = clamp(smooth(yT + .1, yT - .1, y) * smooth(-.45, -.1, z) * smooth(-1.02, -.9, y) + fr * gs(y + .31, .05) * smooth(.36, .2, Math.abs(x)), 0, 1) * (1 - .95 * fr * gs(x, .19) * gs(y + .44, .07)), hm = clamp(smooth(.42, .56, y - z * .12) + smooth(.05, -.35, z) * smooth(-.35, -.1, y), 0, 1);
    let r = 0; r += fr * (.026 * gs(x, .13 + .05 * smooth(.1, -.2, y)) * smooth(.24, -.16, y) * smooth(-.31, -.2, y) - .013 * gs(Math.abs(x) - .37, .16) * gs(y - .13, .11) + .006 * gs(y - .3, .09) * smooth(.75, .5, Math.abs(x)) + .005 * gs(Math.abs(x) - .5, .2) * gs(y + .1, .18) + .007 * gs(x, .2) * gs(y + .44, .07) + .012 * gs(x, .3) * gs(y + .85, .22));
    const jaw = 1 - .24 * smooth(-.1, -.95, y), o = kind === 'hair' ? .011 : .005 * bm;
    return { p: [x * (.079 + o) * jaw + x * r * .3, 1.668 + y * (.115 + o), .008 + z * (.099 + o + (y < 0 ? .004 : 0)) + r], bm, hm, lip: fr * gs(x, .24) * gs(y + .44, .06), br: fr * gs(y - .29 + Math.abs(x) * .06, .035) * smooth(.1, .16, Math.abs(x)) * smooth(.66, .55, Math.abs(x)) };
  };
  for (let i = 0; i < a.count; i += 3) { const v = [0, 1, 2].map(k => f(a.getX(i + k), a.getY(i + k), a.getZ(i + k))); if (kind === 'hair' && v[0].hm + v[1].hm + v[2].hm < 1.5) continue; for (const q of v) { out.push(...q.p); c.copy(sk); if (kind !== 'hair') { c.lerp(lp, clamp(q.lip * 1.2, 0, .85)); c.lerp(dk, clamp(q.br * 1.5, 0, .92)); if (kind !== 'crowd') c.lerp(dk, clamp(q.bm * 1.05, 0, .93)); ob.push(q.bm); c.multiplyScalar(1 - .22 * gs(q.p[1] - 1.683, .012) * (q.p[2] > .07 ? 1 : 0)); } else { c.copy(dk); ob.push(0); } oc.push(c.r, c.g, c.b); } }
  const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); h.setAttribute('color', new THREE.Float32BufferAttribute(oc, 3)); if (kind === 'crowd') h.setAttribute('aB', new THREE.Float32BufferAttribute(ob, 1)); smoothN(h); return h;
}
function smoothN(g) { // تنعيم الإضاءة بين المثلثات المتجاورة
  g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, m = new Map(), k = i => Math.round(p.getX(i) * 5e3) + '_' + Math.round(p.getY(i) * 5e3) + '_' + Math.round(p.getZ(i) * 5e3); for (let i = 0; i < p.count; i++) { const q = m.get(k(i)) || [0, 0, 0]; q[0] += n.getX(i); q[1] += n.getY(i); q[2] += n.getZ(i); m.set(k(i), q); } for (let i = 0; i < p.count; i++) { const q = m.get(k(i)), l = Math.hypot(...q) || 1; n.setXYZ(i, q[0] / l, q[1] / l, q[2] / l); }
}
function eyesG(low) { const o = []; for (const s of [-1, 1]) o.push(tint(new THREE.SphereGeometry(.0125, low ? 6 : 14, low ? 5 : 10).scale(1.15, .6, .8).translate(s * .0305, 1.682, .0845), '#d8d2c8'), tint(new THREE.SphereGeometry(.0138, low ? 6 : 14, low ? 4 : 8, 0, 6.283, 0, 1.25).scale(1.2, .72, .92).translate(s * .0305, 1.6835, .0838), '#8a5b3b'), tint(new THREE.SphereGeometry(.0068, low ? 5 : 12, low ? 4 : 8).scale(1, 1, .5).translate(s * .0305, 1.683, .0935), '#1c0f08')); return o; }
function headGeos() { // وجه ولحية وغترة وعقال
  const f = [headG(72, 58, 'skin'), tint(new THREE.CylinderGeometry(.05, .06, .13, 16).translate(0, 1.535, -.004), SKIN), ...eyesG()]; for (const g of f) { g.deleteAttribute('uv'); }
  const agal = THREE.mergeGeometries([1.752, 1.77].map(y => tint(new THREE.TorusGeometry(.106, .0105, 8, 26).rotateX(1.5).scale(.95, 1, 1.05).translate(0, y, -.006), '#0b0b0c')));
  const cap = gridG(26, 7, (u, v) => { const a = u * 6.2832, p = v * 1.5, r = .121 + .006 * Math.sin(a * 7) * v; return [Math.cos(a) * r * Math.sin(p) * .95, 1.70 + Math.cos(p) * .118, Math.sin(a) * r * Math.sin(p) * 1.05 - .006, u * 4, v * 1.4]; });
  const drape = gridG(26, 9, (u, v) => { const a = 2.25 + u * 4.93, k = Math.sin((u - .5) * Math.PI) ** 2, x = Math.cos(a - .0), z = Math.sin(a), r = lerp(.122, .2 + .05 * (1 - k), v ** .8) * (1 + .05 * Math.sin(u * 40) * v); return [x * r * (1 + v * .12), 1.70 - v * (.46 - .13 * k), z * r * .95 - .01 - v * .02, u * 4, 1.4 + v * 2.6]; });
  return { face: THREE.mergeGeometries(f), agal, ghutra: THREE.mergeGeometries([cap, drape]) };
}
function handG(s) { // كف وأصابع
  const o = [tint(new THREE.SphereGeometry(.036, 10, 8).scale(.55, 1.15, .95).translate(0, -.285, .004), SKIN)]; for (let i = 0; i < 4; i++) o.push(tint(new THREE.CapsuleGeometry(.0088, .044, 3, 6).rotateX(-.12).translate(-s * .003, -.348 + Math.abs(i - 1.4) * .006, .028 - i * .0165), SKIN)); o.push(tint(new THREE.CapsuleGeometry(.0098, .03, 3, 6).rotateX(-.75).translate(-s * .008, -.292, .044), SKIN)); return THREE.mergeGeometries(o);
}
/* ---------- شخصية اللاعب ---------- */
const foot = { on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, ph: 0, sp: 0, air: false, down: 0, wave: 0, dance: 0 };
let hero, _HG;
function buildHero() { hero = makeHero(); scene.add(hero.root); }
function makeHero() {
  const H = _HG ||= (() => { const h = headGeos(); for (const g of [h.face, h.agal, h.ghutra]) g.translate(0, -1.5, 0); h.ghutra.computeVertexNormals(); return h; })(), cloth = new THREE.MeshStandardMaterial({ color: '#dedbd2', roughness: .85, side: THREE.DoubleSide, envMapIntensity: .5 }), vc = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62 }), gm = new THREE.MeshStandardMaterial({ map: ghutraTex(), roughness: .9, side: THREE.DoubleSide }), root = new THREE.Group(), tor = new THREE.Group(), up = new THREE.Group(); tor.position.y = .92; up.position.y = -.92; tor.add(up); root.add(tor);
  const mesh = (g, m, p) => { const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; p.add(q); return q; };
  const torso = clothG([[.8, .172, .13], [1.0, .165, .125], [1.15, .175, .122], [1.3, .188, .122], [1.37, .186, .116], [1.415, .174, .108], [1.447, .148, .096], [1.47, .108, .082], [1.49, .068, .066], [1.535, .057, .057]], 28, .006); torso.computeVertexNormals(); mesh(torso, cloth, up);
  const btn = THREE.mergeGeometries([1.44, 1.36, 1.28, 1.2].map(y => tint(new THREE.SphereGeometry(.007, 6, 5).translate(0, y, y > 1.4 ? .1 : .128), '#d9d6cc')).concat([boxG(.055, .11, .004, .085, 1.3, .118, '#dcd9cf')])); mesh(btn, vc, up);
  const head = new THREE.Group(); head.position.y = 1.5; up.add(head); mesh(H.face, vc, head); mesh(H.agal, vc, head); mesh(H.ghutra, gm, head);
  const skirtG = clothG([[.09, .235, .2], [.25, .225, .185], [.45, .21, .165], [.65, .195, .15], [.88, .176, .136]], 40, .045); skirtG.computeVertexNormals(); const skirt = mesh(skirtG, cloth, root); skirt.userData.rest = skirtG.attributes.position.array.slice();
  const limb = (pts, m, p, x, y) => { const g = new THREE.Group(); g.position.set(x, y, 0); p.add(g); const q = clothG(pts, 14, .02); q.computeVertexNormals(); mesh(q, m, g); return g; };
  const arms = [1, -1].map(s => { const a = limb([[-.3, .052, .052], [-.15, .058, .058], [-.03, .066, .069], [.01, .063, .066], [.035, .052, .056], [.052, .034, .038], [.061, .008, .01]], cloth, up, s * .2, 1.39), f = limb([[-.25, .046, .046], [-.12, .046, .046], [.02, .054, .054]], cloth, a, 0, -.29); mesh(handG(s), vc, f); if (s > 0) mesh(tint(new THREE.TorusGeometry(.043, .009, 6, 14).rotateX(1.57).translate(0, -.24, 0), '#b8952e'), vc, f); a.userData.f = f; return a; });
  const legs = [1, -1].map(s => { const g = new THREE.Group(); g.position.set(s * .085, .8, 0); root.add(g); mesh(THREE.mergeGeometries([tint(new THREE.CylinderGeometry(.045, .038, .74, 8).translate(0, -.38, 0), '#eceae2'), tint(new THREE.SphereGeometry(.05, 10, 7).scale(.85, .6, 1.9).translate(0, -.765, .045), SKIN), boxG(.092, .026, .25, 0, -.787, .04, '#1a120c'), boxG(.094, .03, .045, 0, -.742, .075, '#2a1a10')]), vc, g); return g; });
  root.visible = false; return { root, up: tor, head, skirt, arms, legs };
}
function poseHero(dt, h = hero, f = foot) {
  const k = clamp(f.sp / 6.2, 0, 1), s = Math.sin(f.ph), A = .28 + k * .62; h.root.visible = f.on; if (!f.on) return;
  const L = f.sp > .3 ? A : 0; h.root.position.set(f.x, f.y, f.z); h.root.rotation.set(0, f.yaw, 0);
  h.root.visible = !f.doll; h.legs[0].rotation.x = s * L; h.legs[1].rotation.x = -s * L; const w = f.wave > 0, D = f.dance > 0, t = game.t; f.wave -= dt; f.dance -= dt;
  h.arms[0].rotation.set(-s * L * .8 - (f.air ? .9 : 0), 0, .1); h.arms[1].rotation.set(s * L * .8 - (f.air ? .9 : 0), 0, -.1); h.arms[0].userData.f.rotation.x = h.arms[1].userData.f.rotation.x = -.12 - k * 1.1; h.up.rotation.set(k * .16, s * L * .16, 0); h.head.rotation.set(0, 0, 0);
  if (w) { h.arms[1].rotation.set(-2.7, 0, -.25 + Math.sin(t * 11) * .28); h.arms[1].userData.f.rotation.x = -.2; }
  if (D) { const q = t * 6.5; h.arms[0].rotation.set(-1.9 + Math.sin(q) * .25, 0, .5); h.arms[0].userData.f.rotation.x = -.7 - Math.sin(q) * .5; h.arms[1].rotation.set(-.5, 0, -.5); h.arms[1].userData.f.rotation.x = -1.5; h.up.rotation.set(.04, Math.sin(q * .5) * .35, Math.sin(q) * .06); h.root.position.y += Math.abs(Math.sin(q)) * .035; h.head.rotation.z = Math.sin(q) * .12; }
  if (f.down > 0) { h.root.rotation.set(-1.5 * smooth(0, .35, f.downT), f.yaw, 0, 'YXZ'); h.root.position.y += .14; }
  const p = h.skirt.geometry.attributes.position, r = h.skirt.userData.rest; for (let i = 0; i < p.count; i++) { const x = r[i * 3], y = r[i * 3 + 1], z = r[i * 3 + 2], v = clamp((.86 - y) / .77, 0, 1), side = clamp(x * 5, -1, 1), sw = s * L * side * v; p.setXYZ(i, x * (1 - k * .1 * v), y + Math.abs(sw) * .04, z + (z * -sw > 0 ? -sw * .3 : -sw * .12) - k * .06 * v + Math.sin(t * 7 + y * 9) * .012 * v * (1 + k * 2)); } p.needsUpdate = true; h.skirt.geometry.computeVertexNormals();
}
function stepFoot(dt) {
  const f = foot; f.downT = (f.downT || 0) + dt; if (f.down > 0) { f.down -= dt; }
  if (f.doll) { const q = f.doll.n[2]; f.x = q.x; f.z = q.z; f.y = groundH(f.x, f.z); f.vx = f.vz = f.sp = 0; if (f.down <= 0) { f.yaw = f.doll.yaw(); freeDoll(f.doll); f.doll = null; } return; }
  let mx = -inp.st, mz = inp.th; const l = Math.hypot(mx, mz); let tx = 0, tz = 0, sp = 0; if (l > .15 && f.down <= 0) { sp = (inp.ni ? 6.4 : 2.5) * Math.min(1, l); const y = cam.yaw, a = Math.sin(y), b = Math.cos(y); tx = (a * mz - b * mx) / l * sp; tz = (b * mz + a * mx) / l * sp; f.yaw += angDiff(Math.atan2(tx, tz), f.yaw) * (1 - Math.exp(-dt * 10)); f.dance = 0; }
  const k = 1 - Math.exp(-dt * (f.air ? 1.5 : f.down > 0 ? 3 : 9)); f.vx = lerp(f.vx, tx, k); f.vz = lerp(f.vz, tz, k); f.sp = f.down > 0 ? 0 : Math.hypot(f.vx, f.vz);
  if (inp.hb && !f.air && f.down <= 0) { f.vy = 4.6; f.air = true; }
  f.x = clamp(f.x + f.vx * dt, -LIMIT, LIMIT); f.z = clamp(f.z + f.vz * dt, -LIMIT, LIMIT); hitCircle(f, .32); for (const c of allCars()) pushOutCar(f, c, .42);
  const g = groundH(f.x, f.z); if (f.air || f.y > g + .3) { f.air = true; f.vy -= 13 * dt; f.y += f.vy * dt; if (f.y <= g) { f.y = g; f.air = false; f.vy = 0; } } else f.y = lerp(f.y, g, 1 - Math.exp(-dt * 25));
  const o = f.ph; f.ph += f.sp * dt * (f.sp > 4 ? 2.0 : 2.7); if (!f.air && f.sp > .5 && (o / Math.PI | 0) !== (f.ph / Math.PI | 0)) { sfx('step', .5 + f.sp * .1); if (!onAsphalt(f.x, f.z)) puff(f.x, f.y + .1, f.z, 0, .3, 0, .15, .5, .6, .7, .5, .32, .18); }
}
function heroHit(vx, vz) { if (foot.down > 0) return; foot.down = 3.4; foot.doll = takeDoll(foot, foot.yaw, 1, '#dedbd2', vx * 1.35, vz * 1.35); foot.downT = 0; foot.vx = vx; foot.vz = vz; foot.vy = 4; foot.air = true; sfx('body'); cam.shake = .8; ui.toast('انتبه لنفسك!'); }

/* ---------- الجمهور ---------- */
function crowdGeo(lo) { // aK: 0 جسم، 1/2 يدين، 3/4 رجلين، 5 ثوب سفلي، 6 غترة، 7 لحية، 8 شعر، 9 طرحة
  const tag = (g, k) => { if (g.index) g = g.toNonIndexed(); g.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(k), 1)); if (!g.attributes.aB) g.setAttribute('aB', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count), 1)); return g; }, W = '#ffffff', cl = (rows, n, c) => { const g = clothG(lo ? rows.filter((_, i) => i % 2 === 0 || i === rows.length - 1) : rows, lo ? Math.max(5, n >> 1) : n, .02); g.computeVertexNormals(); return tint(g, c); }, G = [], sg = (n, m) => lo ? [5, 3] : [n, m];
  G.push(tag(headG(...(lo ? [9, 8] : [20, 17]), 'crowd'), 0), tag(headG(...(lo ? [8, 6] : [16, 12]), 'hair'), 8), tag(tint(new THREE.CylinderGeometry(.05, .058, .13, 7).translate(0, 1.535, 0), SKIN), 0)); if (!lo) for (const g of eyesG(1)) G.push(tag(g, 0));
  if (!lo) for (const e of [-1, 1]) G.push(tag(tint(new THREE.SphereGeometry(.022, 5, 4).scale(.4, 1.3, .8).translate(e * .08, 1.665, -.005), SKIN), 8));
  G.push(tag(tint(new THREE.TorusGeometry(.106, .015, lo ? 3 : 5, lo ? 8 : 14).rotateX(1.5).translate(0, 1.762, -.006), '#0b0b0c'), 6));
  G.push(tag(cl([[.86, .175, .135], [1.0, .168, .126], [1.15, .175, .122], [1.35, .188, .116], [1.42, .172, .106], [1.462, .118, .084], [1.49, .068, .066], [1.52, .06, .06]], 14, W), 0), tag(cl([[.08, .225, .19], [.3, .215, .175], [.55, .2, .155], [.9, .177, .137]], 16, W), 5));
  const gg = THREE.mergeGeometries([gridG(14, 5, (u, v) => { const a = u * 6.2832, p = v * 1.62; return [Math.cos(a) * .118 * Math.sin(p), 1.70 + Math.cos(p) * .118, Math.sin(a) * .125 * Math.sin(p) - .006, 0, 0]; }), gridG(14, 4, (u, v) => { const a = 2.25 + u * 4.93, k = Math.sin((u - .5) * Math.PI) ** 2, r = lerp(.122, .21, v ** .8) * (1 + .07 * Math.sin(u * 28) * v); return [Math.cos(a) * r * 1.05, 1.70 - v * (.44 - .13 * k), Math.sin(a) * r * .95 - .02, 0, 0]; })]); gg.computeVertexNormals(); G.push(tag(tint(gg, '#ff00ff'), 6));
  const hj = THREE.mergeGeometries([gridG(14, 5, (u, v) => { const a = u * 6.2832, p = v * 1.55; return [Math.cos(a) * .108 * Math.sin(p), 1.69 + Math.cos(p) * .118, Math.sin(a) * .115 * Math.sin(p) - .014, 0, 0]; }), gridG(14, 4, (u, v) => { const o = lerp(.95, .15, v), a = Math.PI / 2 + o + u * (6.2832 - 2 * o), r = lerp(.112, .2, v ** 1.3); return [Math.cos(a) * r, 1.69 - v * .33, Math.sin(a) * r * .85 - .012 + v * .015, 0, 0]; })]); hj.computeVertexNormals(); G.push(tag(tint(hj, W), 9));
  for (const s of [1, -1]) {
    const A = s > 0 ? 1 : 2, L = s > 0 ? 3 : 4; G.push(tag(cl([[.86, .043, .043], [1.0, .044, .044], [1.08, .048, .048], [1.14, .05, .05], [1.28, .056, .058], [1.36, .063, .067], [1.41, .057, .06], [1.44, .038, .042], [1.453, .008, .01]], 8, W).translate(s * .212, 0, 0), A), tag(tint(new THREE.SphereGeometry(.036, ...sg(6, 5)).scale(.6, 1.5, 1).translate(s * .212, .805, .004), SKIN), A)); if (s < 0) G.push(tag(boxG(.07, .14, .01, -.212, .745, .036, '#101014'), 2));
    G.push(tag(cl([[.07, .046, .05], [.3, .052, .055], [.44, .058, .062], [.5, .062, .066], [.7, .075, .08], [.9, .088, .1]], 8, '#00ffff').translate(s * .087, 0, 0), L), tag(tint(new THREE.SphereGeometry(.05, ...sg(8, 6)).scale(.9, .62, 2).translate(s * .087, .036, .045), '#2a1a10'), L));
  }
  return THREE.mergeGeometries(G.map(g => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'aK', 'aB'].includes(k)) g.deleteAttribute(k); return g; }));
}
const CLOTH = { thobe: ['#e9e7e0', '#e4ded0', '#f0eeea', '#d9d2c2', '#b9bfc8', '#cbb892'], casual: ['#7c1f28', '#23415f', '#3c5a45', '#c9c4ba', '#2b2b30', '#a8752f', '#5c6b78'], pants: ['#1c2430', '#2a2a2c', '#4a4034', '#26303f'] };
let crowdLod; const _cf = new THREE.Vector3();
function packCrowd() { // القريب مفصّل والبعيد خفيف، واللي ورا الكاميرا ما ينرسم
  const S = crowdMesh, a = S.geometry.attributes, src = [S.instanceMatrix, S.instanceColor, a.aI, a.aG, a.aC, a.aP], n = [0, 0], dst = crowdLod.map(M => [M.instanceMatrix, M.instanceColor, ...['aI', 'aG', 'aC', 'aP'].map(k => M.geometry.attributes[k])]), C = camera.position, nr = TC.mob ? [0, 7, 16][save.q] : [0, 24, 38][save.q], fr = TC.mob ? 175 : 330; camera.getWorldDirection(_cf);
  for (let i = 0; i < crowd.length; i++) { const p = crowd[i], x = p.x - C.x, z = p.z - C.z, d = Math.hypot(x, z); if (p.doll || d > fr || (TC.mob && d > 75 && i & 1) || (d > 32 && x * _cf.x + z * _cf.z < 0)) continue; const k = d < nr ? 0 : 1, j = n[k]++; for (let q = 0; q < 6; q++) { const s = src[q], w = s.itemSize, A = s.array, B = dst[k][q].array; for (let e = 0; e < w; e++) B[j * w + e] = A[i * w + e]; } }
  crowdLod.forEach((M, k) => { M.count = n[k]; M.visible = n[k] > 0; for (const b of dst[k]) { b.clearUpdateRanges(); b.addUpdateRange(0, n[k] * b.itemSize); b.needsUpdate = true; } });
}
function buildCrowd() {
  const add = (x, z, yaw, o) => crowd.push(Object.assign({ x, z, y: 0, yaw, hx: x, hz: z, ph: rnd() * 6, e: .1, T: rnd() < .7 ? 1 : rnd() < .6 ? 0 : 2, vx: 0, vz: 0, slow: rnd() < .22, cool: rnd() * 5, down: 0, vy: 0, tilt: 0, sc: .94 + rnd() * .12 }, o));
  for (const s of [-1, 1]) for (let i = 0; i < 72; i++) add(s * (83.8 + (i % 2) * 1.1 + rnd() * .5), 85 + i * 1.55 + rnd() * .6, s > 0 ? -Math.PI / 2 : Math.PI / 2);
  for (let i = 0; i < 36; i++) add(18 + i * 1.6 + rnd() * .5, 43.5 - (i % 3) * 1.1, 0); for (let i = 0; i < 36; i++) add(-18 - i * 1.6 - rnd() * .5, 43.5 - (i % 3) * 1.1, 0);
  for (let i = 0; i < 14; i++) add((i % 2 ? 1 : -1) * (68 + rnd() * 8), 96 + i * 6.6, i % 2 ? -1.57 : 1.57, { dare: 1, slow: rnd() < .45 }); // المتهورين داخل الساحة
  for (let i = 0; i < 16; i++) add(ST.x + (i % 2 ? 23.5 : -23.5) + rnd(), ST.z - 16 + i * 2.1, i % 2 ? -1.57 : 1.57); for (let i = 0; i < 10; i++) add(AL.x + (i % 2 ? 11 : -11) * (1 + rnd() * .2), i < 5 ? AL.z0 - 3.5 : AL.z1 + 3.5, i < 5 ? Math.PI : 0);
  for (let i = 0; i < 12; i++) add(-190 + Math.cos(i) * 3.6 + 1, -2 + Math.sin(i) * 3, Math.PI + i); for (const p of PEAKS) for (let i = 0; i < 10; i++) add(p.x - 6 - (i % 5) * 1.3, p.z - 3 + ((i / 5) | 0) * 1.5, Math.PI * .5);
  // المشاة على الأرصفة
  for (let i = 0; i < 58; i++) { const inn = i % 3 > 0, r = rnd(), s0 = rnd() * RING_LEN, q = ringPoint(s0, inn ? -15.2 : 15.2); if (!inn && q.z < 100) continue; add(q.x, q.z, 0, { wk: { s: s0, off: (inn ? -15.2 : 15.2) + rnd() * 1.6 - .8, d: rnd() < .5 ? 1 : -1, v: 1.05 + rnd() * .5 }, T: r < .3 ? 1 : r < .4 ? 0 : r < .52 ? 2 : r < .78 ? 3 : 4 }); }
  for (const p of crowd) { p.c = p.T === 4 ? '#0e0e11' : pick(p.T === 3 ? CLOTH.casual : CLOTH.thobe); p.c2 = pick(CLOTH.pants); }
  const N = crowd.length, m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, envMapIntensity: .5 }), g = new THREE.BufferGeometry(), an = crowd.an = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); an.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aI', an); const gc = new Float32Array(N * 2), cc = new Float32Array(N * 3), c2 = new Float32Array(N * 3), kc = new THREE.Color(); crowd.forEach((p, i) => { gc[i * 2] = p.T; gc[i * 2 + 1] = rnd(); kc.set(p.c); cc.set([kc.r, kc.g, kc.b], i * 3); kc.set(p.c2); c2.set([kc.r, kc.g, kc.b], i * 3); }); g.setAttribute('aG', new THREE.InstancedBufferAttribute(gc, 2)); g.setAttribute('aC', new THREE.InstancedBufferAttribute(cc, 3)); g.setAttribute('aP', new THREE.InstancedBufferAttribute(c2, 3));
  m.onBeforeCompile = s => { // aI: رفع اليدين، الخطوة، سرعة المشي
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aK,aB; attribute vec2 aG; varying float vB; attribute vec3 aC,aP; attribute vec4 aI; varying vec3 vL,vC; varying float vG; vec3 rX(vec3 p,float y,float a){p.y-=y;float c=cos(a),s=sin(a);p.yz=mat2(c,s,-s,c)*p.yz;p.y+=y;return p;}')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vL=position; float T=aG.x; vB=aB*(T>3.5?0.:T>1.5?step(aG.y,.6)*.9+.12:.92); vG=0.; vC=aC; if(color.g<.01&&color.r>.9) vG=1.+step(.5,T); else if(color.r>.99&&color.g>.99) vG=3.; else if(color.r<.01&&color.g>.99){ vG=3.; vC=T>2.5&&T<3.5?aP:aC*.92; }
      float ph=aI.y, st=aI.z;
      if(aK>.5&&aK<2.5){ float sd=aK<1.5?1.:-1.; float up=aI.x*(aK<1.5?1.:.8)*(2.5+.4*sin(ph*1.7+sd)); float el=.18+st*.75+aI.x*(.55+.45*sin(ph*2.+sd)); if(aK>1.5&&aI.x<.2&&aG.y>.62) { up+=.75*(1.-st); el+=1.1*(1.-st); }
        transformed=rX(transformed,1.11,-el*smoothstep(1.15,1.06,position.y)); transformed=rX(transformed,1.39,-up-sin(ph)*st*.62*sd); transformed.x+=sd*aI.x*.12*sin(ph*2.); }
      else if(aK>2.5&&aK<4.5){ float sd=aK<3.5?1.:-1.; float q=sin(ph)*sd; transformed=rX(transformed,.47,(max(0.,cos(ph)*sd)*1.05+.06)*st*smoothstep(.52,.42,position.y)); transformed=rX(transformed,.88,q*st*.62); }
      else if(aK>4.5&&aK<5.5){ float v=1.-position.y/.9; float q=sin(ph)*sign(position.x)*smoothstep(0.,.08,abs(position.x)); transformed.z-=q*st*.26*v*(position.z*-q>0.?1.:.35); }
      bool hid=(aK>4.5&&aK<5.5&&T>2.5&&T<3.5)||(aK>5.5&&aK<6.5&&T>1.5)||(aK>7.5&&aK<8.5&&(T<1.5||T>3.5))||(aK>8.5&&T<3.5); if(hid) transformed=vec3(0.,1.62,0.);
      transformed.y+=aI.w*.012*sin(ph*.5)*smoothstep(1.,1.5,position.y);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vL,vC; varying float vG,vB;').replace('#include <color_fragment>', `#include <color_fragment>
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.011,.007,.005),vB); if(vG>2.5) diffuseColor.rgb=vC*(.97+.03*sin(vL.y*34.+sin(vL.x*22.)*1.5)); else if(vG>.5){ vec3 w=vec3(.86,.83,.79); if(vG>1.5){ float a=atan(vL.x,vL.z)*.13; vec2 q=vec2(a+vL.y,a-vL.y)*42.; vec2 f=abs(fract(q)-.5); float fw=fwidth(q.x)*1.2; float l=max(smoothstep(.17+fw,.17-fw,f.x),smoothstep(.17+fw,.17-fw,f.y)); w=mix(w,vec3(.42,.012,.022),mix(l,.55,clamp(fw*1.4,0.,1.))); } diffuseColor.rgb=w; }`);
  };
  crowdMesh = new THREE.InstancedMesh(g, m, N); const c = new THREE.Color(); crowd.forEach((_, i) => crowdMesh.setColorAt(i, c.set('#fff').multiplyScalar(.72 + rnd() * .5))); crowdLod = [0, 1].map(k => { const q = crowdGeo(k), I = (n, d) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * n), n); a.setUsage(THREE.DynamicDrawUsage); if (d) q.setAttribute(d, a); return a; }, M = new THREE.InstancedMesh(q, m, N); I(4, 'aI'); I(2, 'aG'); I(3, 'aC'); I(3, 'aP'); M.instanceColor = I(3); M.instanceMatrix.setUsage(THREE.DynamicDrawUsage); M.castShadow = !TC.mob; M.frustumCulled = false; M.count = 0; scene.add(M); return M; }); buildBubbles(); buildHero();
}
const _co = { o: null };
function updateCrowd(dt, t, px, pz, excite, speed) {
  const o = _co.o || (_co.o = new THREE.Object3D()), an = crowd.an.array; o.rotation.order = 'YXZ'; let near = 0; const drv = speed > 0, th = crowd.threats || []; crowd.closest = null; let cd = 1e9;
  for (let i = 0; i < crowd.length; i++) {
    const p = crowd[i], dx = p.x - px, dz = p.z - pz, d = Math.hypot(dx, dz); if (d < 45) near++; let run = 0; p.cool -= dt;
    if (p.wk) { const w = p.wk; if (p.down <= 0 && Math.hypot(p.x - p.hx, p.z - p.hz) < 2.2) { w.s += w.d * w.v * dt; const q = ringPoint(w.s, w.off); if (w.off > 0 && q.z < 100) { w.d *= -1; w.s += w.d * 2; } else { p.hx = q.x; p.hz = q.z; } } }
    if (p.doll) { p.down -= dt; const q = p.doll.n[2]; p.x = q.x; p.z = q.z; p.y = groundH(p.x, p.z); if (p.down <= 0) { p.yw = p.doll.yaw(); freeDoll(p.doll); p.doll = null; p.tilt = 1.5; p.vx = p.vz = 0; p.limp = 16; if (d < 60) say(p, pick(['آآخ يا ظهري!', 'الحمدلله على السلامة', 'وين رايح أنت؟!', 'ركبتي راحت!'])); } }
    else if (p.down > 0) { // طايح
      p.down -= dt; if (p.y > groundH(p.x, p.z) + .02 || p.vy > 0) { p.vy -= 13 * dt; p.y += p.vy * dt; p.x += p.vx * dt; p.z += p.vz * dt; p.tilt = Math.min(1.5, p.tilt + dt * 5); const h = groundH(p.x, p.z); if (p.y < h) { p.y = h; if (p.vy < -3) { p.vy *= -.25; p.vx *= .5; p.vz *= .5; if (d < 60) sfx('body'); } else p.vy = 0; } } else { const f = Math.exp(-dt * 5); p.vx *= f; p.vz *= f; p.x += p.vx * dt; p.z += p.vz * dt; p.tilt = 1.5; } hitCircle(p, .3);
      if (p.down <= 0) { p.vx = p.vz = 0; p.limp = 14; if (d < 60) say(p, pick(['آآخ يا ظهري!', 'الحمدلله على السلامة', 'وين رايح أنت؟!', 'ركبتي راحت!'])); }
    } else {
      p.tilt = Math.max(0, p.tilt - dt * 1.4); p.limp = Math.max(0, (p.limp || 0) - dt); p.e = lerp(p.e, d < 65 && !(p.wk && excite < .5) ? .12 + excite : .05, dt * 3);
      let ax = (p.hx - p.x) * .8, az = (p.hz - p.z) * .8, al = Math.hypot(ax, az), mv = p.limp > 0 ? .8 : 2; if (p.wk) { ax *= 3; az *= 3; al *= 3; mv = p.limp > 0 ? .8 : p.wk.v * 1.25; } if (al > mv) { ax *= mv / al; az *= mv / al; } if (al < .25) ax = az = 0;
      if (d < 70) for (const c of th) { // توقّع مسار السيارة والهروب منها
        const cx = p.x - c.x, cz = p.z - c.z, v = Math.hypot(c.vx, c.vz); if (v < 2.5) continue; const ux = c.vx / v, uz = c.vz / v, al2 = cx * ux + cz * uz, si = cx * uz - cz * ux, see = p.slow ? .55 : p.dare ? .85 : 1.35;
        if (al2 > -2 && al2 < v * see + 2 && Math.abs(si) < 2.6) { const s = Math.sign(si) || 1, sp = (p.slow ? 2.3 : 5.6) * (p.limp > 0 ? .5 : 1); ax = uz * s * sp; az = -ux * s * sp; run = 1; if (p.cool < 0 && d < 40) { p.cool = 6; say(p, pick(['اهرب اهرب!', 'يا ويلي!', 'انتبه يا مجنون!', 'وخّر وخّر!'])); } }
        carPerson(p, c, v);
      }
      const k = 1 - Math.exp(-dt * (run ? 7 : 4)); p.vx = lerp(p.vx, ax, k); p.vz = lerp(p.vz, az, k); p.x += p.vx * dt; p.z += p.vz * dt; const mvv = Math.hypot(p.vx, p.vz); if (mvv > .2) hitCircle(p, .3); p.y = groundH(p.x, p.z); p.w = Math.min(1, mvv > .15 ? .32 + mvv / 5.5 : 0); p.ph += dt * (mvv > .3 ? 2.2 + mvv * 2.3 : 4 + (i % 5) * .5); const ty = mvv > .4 ? Math.atan2(p.vx, p.vz) : d < 65 && !p.wk ? Math.atan2(-dx, -dz) : p.yw ?? p.yaw; p.yw = (p.yw ?? p.yaw) + angDiff(ty, p.yw ?? p.yaw) * (1 - Math.exp(-dt * 7));
    }
    if (d < cd && p.down <= 0) { cd = d; crowd.closest = p; }
    const hop = p.down > 0 || run || p.limp > 0 ? 0 : Math.max(0, Math.sin(p.ph)) * Math.max(0, p.e - .25) * .34; an[i * 4] = p.down > 0 ? .5 : run ? .35 : clamp(p.e * 1.15 - .1, 0, 1) * (i % 3 ? 1 : .55); an[i * 4 + 1] = p.ph; an[i * 4 + 2] = p.down > 0 ? 0 : p.w || 0; an[i * 4 + 3] = 1;
    o.position.set(p.x, p.y + hop + (p.tilt > 1 ? .16 : 0), p.z); o.rotation.set(-p.tilt, p.yw ?? p.yaw, 0); o.scale.setScalar(p.doll ? 0 : p.sc); o.updateMatrix(); crowdMesh.setMatrixAt(i, o.matrix);
  }
  packCrowd(); return near;
}
function carPerson(p, c, v) { // صدم شخص: يطير ويطيح ثم يقوم، بدون دم
  const s = Math.sin(c.yaw), k = Math.cos(c.yaw), dx = p.x - c.x, dz = p.z - c.z, f = dx * s + dz * k, l = dx * k - dz * s, S = c.S; if (Math.abs(f) > S.L / 2 + .28 || Math.abs(l) > S.W / 2 + .28 || Math.abs((c.y || 0) - p.y) > 1.4) return;
  if (v < 4.5) { const m = S.W / 2 + .3 - Math.abs(l), q = S.L / 2 + .3 - Math.abs(f); if (m < q) { const a = Math.sign(l) * m; p.x += k * a; p.z -= s * a; } else { const a = Math.sign(f) * q; p.x += s * a; p.z += k * a; } return; }
  p.down = 6 + Math.random() * 3; p.vx = c.vx * .75 + k * l * 2; p.vz = c.vz * .75 - s * l * 2; p.vy = 2.6 + v * .13; p.y += .15; p.yw = Math.atan2(-c.vx, -c.vz); sfx('body'); p.doll = takeDoll(p, p.yw, p.T, p.c, c.vx, c.vz, c, p.c2); if (c === P) { personHit(p, v); dent(car, P, p.x, p.z, c.vx / v, c.vz / v, Math.min(5, v * .22)); }
}

/* ---------- الكلام فوق الروس ---------- */
const CHEER = ['كفووو!', 'ولّعها يا وحش!', 'زيد زيد!', 'هذا الملعب!', 'ذيب والله ذيب!', 'صح صح صح!', 'يا سلااام!', 'اشعلها!', 'عزّ الله إنك فنان', 'لا تهجد!', 'خمسة ثانية يا بطل', 'الله على السواقة', 'ارفع ارفع!', 'صوّر صوّر!'];
const CHILL = ['ورّنا شي يا كابتن', 'متى تبدأ الهجولة؟', 'السيارة نظيفة ما شاء الله', 'من معه شاهي؟', 'جرّب التجنيب', 'ادخل المحطة وأنت مفحّط'], CRASHQ = ['سلامااات!', 'راح الصدام!', 'لا لا لا!', 'الله يستر!', 'يا ساتر!', 'ودّها البنشر'];
const bub = { p: [], tex: {} };
function bubTex(t) {
  return bub.tex[t] ||= (() => { const m = document.createElement('canvas').getContext('2d'); m.font = '800 44px Tajawal, sans-serif'; const w = Math.ceil(m.measureText(t).width) + 56, x = canvasTex(w, 104, (g, W) => { g.fillStyle = '#fffdf7'; g.strokeStyle = '#2b100f'; g.lineWidth = 5; g.beginPath(); g.roundRect(4, 4, W - 8, 74, 24); g.fill(); g.stroke(); g.beginPath(); g.moveTo(W / 2 - 14, 76); g.lineTo(W / 2, 100); g.lineTo(W / 2 + 14, 76); g.fill(); g.stroke(); g.fillRect(W / 2 - 12, 70, 24, 8); g.fillStyle = '#2b100f'; g.font = '800 44px Tajawal, sans-serif'; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText(t, W / 2, 57); }); x.userData = { a: w / 104 }; return x; })();
}
function buildBubbles() { for (let i = 0; i < 9; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, fog: false, toneMapped: false })); s.visible = false; s.center.set(.5, 0); s.renderOrder = 8; scene.add(s); bub.p.push({ s, t: 0 }); } }
function say(p, t, life = 2.6) { let b = bub.p.find(b => b.who === p && b.t > 0) || bub.p.find(b => b.t <= 0); if (!b) return; b.who = p; b.t = b.l = life; b.s.material.map = bubTex(t); b.s.material.needsUpdate = true; b.a = b.s.material.map.userData.a; }
let sayT = 0;
function updateBubbles(dt, ex) {
  sayT -= dt; const q = crowd.crashT > 0; crowd.crashT = (crowd.crashT || 0) - dt;
  if (sayT < 0) { sayT = (q ? .25 : ex > .25 ? .42 : 2.6) * (.7 + Math.random() * .7); const x = foot.on ? foot.x : P.x, z = foot.on ? foot.z : P.z; for (let i = 0; i < 24; i++) { const p = pick(crowd), d = Math.hypot(p.x - x, p.z - z); if (p.down > 0 || d > 42 || d < 3 || bub.p.some(b => b.t > 0 && Math.hypot(b.who.x - p.x, b.who.z - p.z) < 4.5)) continue; const v = _v.n.set(p.x, p.y + 2, p.z).project(camera); if (Math.abs(v.x) > .9 || v.z > 1) continue; say(p, pick(q ? CRASHQ : ex > .25 ? CHEER : CHILL)); break; } }
  for (const b of bub.p) { b.t -= dt; b.s.visible = b.t > 0; if (b.t <= 0) continue; const p = b.who, d = Math.hypot(p.x - camera.position.x, p.z - camera.position.z), k = Math.max(.5, d * .054) * Math.min(1, (b.l - b.t) * 7) * Math.min(1, b.t * 5); b.s.position.set(p.x, p.y + 2.05 + Math.sin(b.t * 4) * .03, p.z); b.s.scale.set(k * b.a, k, 1); }
}
