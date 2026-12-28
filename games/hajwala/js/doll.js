// السقوط الفيزيائي: هيكل من 15 نقطة مربوطة، يتدحرج على الكبوت ويطيح ثم يقوم. بدون دم.
const DN = [[0, 1.67, .01], [0, 1.42, 0], [0, .92, 0], [.2, 1.39, 0], [-.2, 1.39, 0], [.21, 1.1, 0], [-.21, 1.1, 0], [.21, .82, .03], [-.21, .82, .03], [.09, .88, 0], [-.09, .88, 0], [.09, .47, .02], [-.09, .47, .02], [.09, .07, 0], [-.09, .07, 0]]; // 0 راس 1 صدر 2 حوض 3-4 كتف 5-6 كوع 7-8 يد 9-10 ورك 11-12 ركبة 13-14 قدم
const DC = [[0, 1], [1, 2], [1, 3], [1, 4], [3, 4], [2, 9], [2, 10], [9, 10], [3, 9], [4, 10], [3, 10], [4, 9], [3, 5], [4, 6], [5, 7], [6, 8], [9, 11], [10, 12], [11, 13], [12, 14], [0, 3], [0, 4]].map(([a, b]) => [a, b, Math.hypot(DN[a][0] - DN[b][0], DN[a][1] - DN[b][1], DN[a][2] - DN[b][2]), 1]);
const DM = [[0, 2, .62], [13, 14, .1], [11, 12, .14], [3, 7, .22], [4, 8, .22], [9, 13, .35], [10, 14, .35], [5, 2, .25], [6, 2, .25], [11, 1, .5], [12, 1, .5]]; // حد أدنى: يمنع الأطراف تتداخل
const dolls = [];
function buildDolls() {
  const H = headGeos(), hs = [headG(26, 22, 'hair')]; for (const g of [H.face, H.agal, H.ghutra, hs[0]]) g.translate(0, -1.5, 0); H.ghutra.computeVertexNormals();
  const cg = (rows, n) => { const g = clothG(rows, n, .015); g.computeVertexNormals(); return g; }, geo = { tor: cg([[-.12, .176, .137], [.08, .166, .126], [.23, .175, .122], [.46, .195, .112], [.535, .15, .09], [.565, .066, .064], [.615, .057, .057]], 22), ua: cg([[-.31, .05, .05], [-.15, .056, .057], [0, .068, .07], [.045, .03, .03]], 12), fa: cg([[-.26, .044, .044], [-.12, .046, .046], [.02, .052, .052]], 12), th: cg([[-.43, .064, .068], [-.2, .077, .082], [.03, .09, .1]], 12), sh: cg([[-.39, .045, .05], [-.12, .056, .06], [.02, .062, .066]], 12), sk: cg([[-.83, .235, .2], [-.6, .222, .185], [-.35, .2, .16], [.02, .178, .138]], 24), hand: [handG(1), handG(-1)], foot: tint(new THREE.SphereGeometry(.05, 10, 7).scale(.9, .62, 2).translate(0, -.37, .045), '#2a1a10') }; geo.hand.forEach(g => g.translate(0, 0, 0));
  for (let k = 0; k < 4; k++) {
    const root = new THREE.Group(), cl = new THREE.MeshStandardMaterial({ roughness: .85, side: THREE.DoubleSide, envMapIntensity: .5 }), pt = cl.clone(), vc = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62 }), gm = new THREE.MeshStandardMaterial({ map: ghutraTex(), roughness: .9, side: THREE.DoubleSide }), wm = gm.clone(); wm.map = null; wm.color.set('#dcd6cb');
    const part = (...ms) => { const g = new THREE.Group(); for (const [a, b] of ms) { const m = new THREE.Mesh(a, b); m.castShadow = m.receiveShadow = true; g.add(m); } root.add(g); return g; };
    const D = { root, cl, pt, n: DN.map(() => ({ x: 0, y: 0, z: 0, a: 0, b: 0, c: 0 })), on: false, tor: part([geo.tor, cl]), head: part([H.face, vc], [H.agal, vc], [H.ghutra, gm], [hs[0], vc]), sk: part([geo.sk, cl]), ua: [0, 1].map(() => part([geo.ua, cl])), fa: [0, 1].map(i => part([geo.fa, cl], [geo.hand[i], vc])), th: [0, 1].map(() => part([geo.th, pt])), sh: [0, 1].map(() => part([geo.sh, pt], [geo.foot, vc])), gm, wm };
    D.yaw = () => { const h = D.n[0], p = D.n[2]; return Math.atan2(p.x - h.x, p.z - h.z); }; root.visible = false; scene.add(root); dolls.push(D);
  }
}
function takeDoll(o, yaw, T, col, vx, vz, c, c2) {
  const D = dolls.find(d => !d.on); if (!D || Math.hypot(o.x - camera.position.x, o.z - camera.position.z) > 75) return null; D.on = true; D.t = 0; D.root.visible = true; D.cl.color.set(col); D.pt.color.set(T === 3 ? c2 : col); D.sk.visible = T !== 3; const h = D.head.children; h[1].visible = h[2].visible = T < 2; h[2].material = T === 0 ? D.wm : D.gm; h[3].visible = T > 1; if (T === 4) { h[2].visible = true; h[2].material = D.cl; h[3].visible = false; }
  const s = Math.sin(yaw), k = Math.cos(yaw), v = Math.hypot(vx, vz), y0 = groundH(o.x, o.z); D.n.forEach((n, i) => { const q = DN[i]; n.x = o.x + q[0] * k + q[2] * s; n.z = o.z - q[0] * s + q[2] * k; n.y = y0 + q[1]; const lo = q[1] < 1 ? 1.02 : .42, r = () => (Math.random() - .5) * v * .16, dt = 1 / 120; n.a = n.x - (vx * lo + r()) * dt; n.b = n.y - (.9 + v * (q[1] < .6 ? .15 : .07) + r()) * dt; n.c = n.z - (vz * lo + r()) * dt; }); return D;
}
function freeDoll(D) { D.on = false; D.root.visible = false; }
const _d = { m: new THREE.Matrix4(), x: new THREE.Vector3(), y: new THREE.Vector3(), z: new THREE.Vector3(), f: new THREE.Vector3(), acc: 0 };
function stepDolls(dt) {
  if (!dolls.some(d => d.on)) return; _d.acc = Math.min(.05, _d.acc + dt); const h = 1 / 120; let k = 0; while (_d.acc >= h && k++ < 6) { _d.acc -= h; for (const D of dolls) if (D.on) solveDoll(D, h); } for (const D of dolls) if (D.on) { D.t += dt; poseDoll(D); }
}
function solveDoll(D, h) {
  const N = D.n, o = N[2]; let cs = allCars().filter(c => Math.abs(c.x - o.x) < 6 && Math.abs(c.z - o.z) < 6); if (!cs.includes(P) && Math.abs(P.x - o.x) < 6 && Math.abs(P.z - o.z) < 6) cs.push(P); const st = statics.filter(s => Math.abs(s.x - o.x) < (s.r || s.hx) + 2 && Math.abs(s.z - o.z) < (s.r || s.hz) + 2);
  for (const n of N) { const vx = (n.x - n.a) * .998, vy = (n.y - n.b) * .998, vz = (n.z - n.c) * .998; n.a = n.x; n.b = n.y; n.c = n.z; n.x += vx; n.y += vy - 11.5 * h * h; n.z += vz; }
  for (let it = 0; it < 7; it++) {
    for (const [i, j, L] of DC) { const a = N[i], b = N[j], x = b.x - a.x, y = b.y - a.y, z = b.z - a.z, d = Math.sqrt(x * x + y * y + z * z) || 1e-4, q = (d - L) / d * .5; a.x += x * q; a.y += y * q; a.z += z * q; b.x -= x * q; b.y -= y * q; b.z -= z * q; }
    for (const [i, j, L] of DM) { const a = N[i], b = N[j], x = b.x - a.x, y = b.y - a.y, z = b.z - a.z, d = Math.sqrt(x * x + y * y + z * z) || 1e-4; if (d > L) continue; const q = (d - L) / d * .4; a.x += x * q; a.y += y * q; a.z += z * q; b.x -= x * q; b.y -= y * q; b.z -= z * q; }
  }
  N.forEach((n, i) => {
    const r = i === 0 ? .11 : i < 3 ? .12 : i > 12 ? .05 : .06, g = groundH(n.x, n.z) + r; if (n.y < g) { n.y = g; const f = .3; n.a += (n.x - n.a) * f; n.c += (n.z - n.c) * f; if (n.b > n.y) n.b = n.y + (n.y - n.b) * .2; else n.b = n.y; }
    for (const c of cs) { const s = Math.sin(c.yaw), k = Math.cos(c.yaw), dx = n.x - c.x, dz = n.z - c.z, f = dx * s + dz * k, l = dx * k - dz * s, S = c.S, w = S.W / 2 + r, L = S.L / 2 + r; if (Math.abs(f) > L || Math.abs(l) > w) continue; const tall = S.R > .4 || S.id === 'van', top = (c.y || 0) + (f > S.L * .2 && S.id !== 'van' ? (tall ? 1.2 : .95) : tall ? 1.95 : 1.42) + r; if (n.y > top) continue; if (top - n.y < .5) { { const u = (top - n.y) * .5; n.y += u; n.b += u * .9; } n.a += (n.x - n.a - (c.vx || 0) * h) * .12; n.c += (n.z - n.c - (c.vz || 0) * h) * .12; } else { const pf = L - Math.abs(f), pl = w - Math.abs(l); if (pf < pl) { const q = Math.sign(f) * pf; n.x += s * q; n.z += k * q; n.a += s * q * .75; n.c += k * q * .75; } else { const q = Math.sign(l) * pl; n.x += k * q; n.z -= s * q; n.a += k * q * .75; n.c -= s * q * .75; } } }
    for (const q of st) { if (q.h && n.y > groundH(q.x, q.z) + q.h) continue; if (q.r) { const x = n.x - q.x, z = n.z - q.z, d = Math.hypot(x, z) || .01, p = q.r + r - d; if (p > 0) { n.x += x / d * p; n.z += z / d * p; } } else { const e = circleBox(n.x, n.z, r, q.x, q.z, q.yaw || 0, q.hx, q.hz); if (e) { n.x -= e.nx * e.pen; n.z -= e.nz * e.pen; } } }
  });
}
function poseDoll(D) {
  const N = D.n, { m, x, y, z, f } = _d, set = (g, a, b, up) => { y.set(a.x - b.x, a.y - b.y, a.z - b.z).normalize(); x.crossVectors(y, f); if (x.lengthSq() < .01) x.set(1, 0, 0); x.normalize(); z.crossVectors(x, y); g.quaternion.setFromRotationMatrix(m.makeBasis(x, y, z)); const o = up ? b : a; g.position.set(o.x, o.y, o.z); };
  x.set(N[3].x - N[4].x, N[3].y - N[4].y, N[3].z - N[4].z).normalize(); y.set(N[1].x - N[2].x, N[1].y - N[2].y, N[1].z - N[2].z).normalize(); f.crossVectors(x, y).normalize();
  set(D.tor, N[1], N[2], 1); const nk = { x: N[1].x + y.x * .08, y: N[1].y + y.y * .08, z: N[1].z + y.z * .08 }; set(D.head, N[0], nk, 1);
  const kn = { x: (N[13].x + N[14].x + N[11].x + N[12].x) / 4, y: (N[13].y + N[14].y + N[11].y + N[12].y) / 4, z: (N[13].z + N[14].z + N[11].z + N[12].z) / 4 }; set(D.sk, N[2], kn); D.sk.scale.y = clamp(Math.hypot(kn.x - N[2].x, kn.y - N[2].y, kn.z - N[2].z) / .65, .45, 1);
  for (const i of [0, 1]) { set(D.ua[i], N[3 + i], N[5 + i]); set(D.fa[i], N[5 + i], N[7 + i]); set(D.th[i], N[9 + i], N[11 + i]); set(D.sh[i], N[11 + i], N[13 + i]); }
}
