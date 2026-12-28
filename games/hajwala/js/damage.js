// التصادم الدقيق (صناديق موجّهة) وتشوّه الهيكل وتساقط القطع
const _hit = { nx: 0, nz: 0, pen: 0, px: 0, pz: 0 };
function boxBox(ax, az, ay, aw, al, bx, bz, by, bw, bl) { // فصل بين مستطيلين: الاتجاه من ب إلى أ
  const dx = ax - bx, dz = az - bz; if (dx * dx + dz * dz > (Math.hypot(aw, al) + Math.hypot(bw, bl)) ** 2) return null;
  const s1 = Math.sin(ay), c1 = Math.cos(ay), s2 = Math.sin(by), c2 = Math.cos(by), AX = [[s1, c1], [c1, -s1], [s2, c2], [c2, -s2]]; let best = 1e9, nx = 0, nz = 0;
  for (const [x, z] of AX) { const d = dx * x + dz * z, ra = al * Math.abs(s1 * x + c1 * z) + aw * Math.abs(c1 * x - s1 * z), rb = bl * Math.abs(s2 * x + c2 * z) + bw * Math.abs(c2 * x - s2 * z), o = ra + rb - Math.abs(d); if (o <= 0) return null; if (o < best) { best = o; const s = d < 0 ? -1 : 1; nx = x * s; nz = z * s; } }
  // نقطة التلامس: زوايا كل صندوق داخل الثاني
  let px = 0, pz = 0, n = 0; const cor = (x, z, s, c, w, l, x2, z2, S, C, W, L) => { for (const a of [-1, 1]) for (const b of [-1, 1]) { const X = x + s * l * a + c * w * b, Z = z + c * l * a - s * w * b, f = (X - x2) * S + (Z - z2) * C, r = (X - x2) * C - (Z - z2) * S; if (Math.abs(f) <= L + .02 && Math.abs(r) <= W + .02) { px += X; pz += Z; n++; } } };
  cor(ax, az, s1, c1, aw, al, bx, bz, s2, c2, bw, bl); cor(bx, bz, s2, c2, bw, bl, ax, az, s1, c1, aw, al); if (n) { px /= n; pz /= n; } else { px = ax - nx * aw; pz = az - nz * aw; }
  return Object.assign(_hit, { nx, nz, pen: best, px, pz });
}
function circleBox(cx, cz, r, bx, bz, by, bw, bl) { // دائرة ضد صندوق: الاتجاه من الدائرة إلى الصندوق
  const s = Math.sin(by), c = Math.cos(by), dx = cx - bx, dz = cz - bz, f = dx * s + dz * c, l = dx * c - dz * s, qf = clamp(f, -bl, bl), ql = clamp(l, -bw, bw); let ef = f - qf, el = l - ql, d = Math.hypot(ef, el); if (d > r) return null; let pen = r - d;
  if (d < 1e-5) { const a = bw - Math.abs(l), b = bl - Math.abs(f); if (a < b) { el = Math.sign(l) || 1; ef = 0; pen = a + r; } else { ef = Math.sign(f) || 1; el = 0; pen = b + r; } d = 1; }
  ef /= d; el /= d; return Object.assign(_hit, { nx: -(s * ef + c * el), nz: -(c * ef - s * el), pen, px: bx + s * qf + c * ql, pz: bz + c * qf - s * ql });
}
const allCars = () => { const a = [...npcs, ...cops, ...parked, ...remotes()]; if (foot.on) a.push(P); return a; };
function hitCircle(o, r) { for (const s of statics) { const R = s.r || Math.hypot(s.hx, s.hz); if (Math.abs(o.x - s.x) > R + r || Math.abs(o.z - s.z) > R + r) continue; if (s.h && o.y > groundH(s.x, s.z) + s.h) continue; if (s.r) { const dx = o.x - s.x, dz = o.z - s.z, d = Math.hypot(dx, dz) || .01, p = s.r + r - d; if (p > 0) { o.x += dx / d * p; o.z += dz / d * p; } } else { const h = circleBox(o.x, o.z, r, s.x, s.z, s.yaw || 0, s.hx, s.hz); if (h) { o.x -= h.nx * h.pen; o.z -= h.nz * h.pen; } } } }
function pushOutCar(o, c, r) { const h = circleBox(o.x, o.z, r, c.x, c.z, c.yaw, c.S.W / 2, c.S.L / 2); if (!h || Math.abs(o.y - c.y) > 1.6) return; o.x -= h.nx * h.pen; o.z -= h.nz * h.pen; const v = Math.hypot(c.vx || 0, c.vz || 0); if (o === foot && v > 5) heroHit(c.vx * .7, c.vz * .7); }
function hitStatics(o, isP) { // o: سيارة لها S و yaw
  const w = o.S.W / 2, l = o.S.L / 2, rad = Math.hypot(w, l); let touch = false;
  for (const s of statics) {
    const R = (s.r || Math.hypot(s.hx, s.hz)) + rad; if (Math.abs(o.x - s.x) > R || Math.abs(o.z - s.z) > R) continue; if (s.h && o.y > groundH(s.x, s.z) + s.h) continue;
    const h = s.r ? circleBox(s.x, s.z, s.r, o.x, o.z, o.yaw, w, l) : boxBox(o.x, o.z, o.yaw, w, l, s.x, s.z, s.yaw || 0, s.hx, s.hz); if (!h) continue; touch = true; o.x += h.nx * h.pen; o.z += h.nz * h.pen; resolve(o, null, h, isP);
  } return touch;
}
function resolve(a, b, h, isP) { // دفعة عند نقطة التلامس مع دوران
  const { nx, nz, px, pz } = h, rx = px - a.x, rz = pz - a.z, Ia = (a.S.L ** 2 + a.S.W ** 2) / 12, wa = a.w || 0, vax = a.vx + wa * rz, vaz = a.vz - wa * rx; let vbx = 0, vbz = 0, bx = 0, bz = 0, Ib = 1; if (b) { bx = px - b.x; bz = pz - b.z; Ib = (b.S.L ** 2 + b.S.W ** 2) / 12; vbx = b.vx; vbz = b.vz; }
  const vn = (vax - vbx) * nx + (vaz - vbz) * nz; if (vn >= 0) return 0; const ca = rz * nx - rx * nz, cb = b ? bz * nx - bx * nz : 0, mb = b ? 1 / (b.S.m || 1) : 0, j = -(1 + (b ? .25 : .18)) * vn / (1 + mb + ca * ca / Ia + (b ? cb * cb / Ib * mb : 0));
  a.vx += nx * j; a.vz += nz * j; if ('wk' in a) a.wk = clamp(a.wk + ca * j / Ia, -5, 5); const tx = -nz, tz = nx, vt = (vax - vbx) * tx + (vaz - vbz) * tz, fr = clamp(-vt, -j * .28, j * .28); a.vx += tx * fr; a.vz += tz * fr;
  if (b) { b.vx -= nx * j * mb; b.vz -= nz * j * mb; b.wk = clamp((b.wk || 0) - cb * j / Ib * mb, -4, 4); }
  const v = -vn; if (isP) P.scrape = Math.max(P.scrape || 0, clamp(Math.abs(vt) / 14, 0, 1)); if (v > 2.2) { dent(a.car || a.c, a, px, pz, -nx, -nz, v); if (b) dent(b.c, b, px, pz, nx, nz, v * .9); if (isP) crash(v, px, pz); else if (Math.hypot(px - P.x, pz - P.z) < 70) crashSound(clamp(v / 26, .1, .6)); }
  else if (isP && Math.abs(vt) > 5 && Math.random() < .5) { spark(px, a.y + .5, pz, a.vx * .4, a.vz * .4, 2); if (a.car) dent(a.car, a, px, pz, -nx, -nz, 1.2, true); } return v;
}
function spark(x, y, z, vx, vz, n) { for (let i = 0; i < n; i++) puff(x, y + Math.random() * .3, z, vx + (Math.random() - .5) * 7, Math.random() * 5, vz + (Math.random() - .5) * 7, .07 + Math.random() * .06, 0, .3 + Math.random() * .4, 6, 3 + Math.random() * 2, .8, 1, 13); }
/* ---------- تشوّه الحديد ---------- */
function own(m) { if (!m.userData.rest) { m.geometry = m.geometry.clone(); m.userData.rest = m.geometry.attributes.position.array.slice(); m.userData.nrm = m.geometry.attributes.normal.array.slice(); } }
function dent(c, o, wx, wz, dx, dz, v, scratch) {
  if (!c || !c.soft) return; const s = Math.sin(o.yaw), k = Math.cos(o.yaw), X = wx - o.x, Z = wz - o.z, S = c.S, ly = .45 + Math.random() * .35; let lx = X * k - Z * s, lz = X * s + Z * k, ix = -(dx * k - dz * s), iz = -(dx * s + dz * k); // محلي؛ الدفع للداخل
  lx = clamp(lx, -S.W / 2, S.W / 2); lz = clamp(lz, -S.L / 2, S.L / 2); const pw = scratch ? 0 : clamp(v * .0135, .02, .3), rad = scratch ? .5 : .5 + clamp(v * .03, 0, .75), dm = scratch ? .05 : clamp(v / 15, .1, 1.1); c.health = Math.max(0, (c.health ?? 1) - (scratch ? .001 : v * v * (c === car && game.mode === 'chase' ? .00015 : .0003)));
  for (const m of c.soft) {
    if (!m || !m.visible) continue; own(m); const g = m.geometry, p = g.attributes.position, a = p.array, r0 = m.userData.rest, da = g.attributes.dmg, n = g.attributes.normal.array, T = new Set();
    for (let i = 0; i < p.count; i++) {
      const j = i * 3, ex = a[j] - lx, ey = (a[j + 1] - ly) * .75, ez = a[j + 2] - lz, d = Math.sqrt(ex * ex + ey * ey + ez * ez); if (d > rad) continue; const f = (1 - d / rad) ** 1.4, q = hash2(Math.round(r0[j] * 60) + Math.round(r0[j + 1] * 60) * .37, Math.round(r0[j + 2] * 60)) - .5;
      if (pw) { const w = pw * f * (1 + q * .75); let nx = a[j] + ix * w + q * pw * .16 * f, ny = a[j + 1] - Math.abs(q) * pw * .35 * f, nz = a[j + 2] + iz * w + q * pw * .14 * f; const lim = .46, tx = nx - r0[j], ty = ny - r0[j + 1], tz = nz - r0[j + 2], tl = Math.hypot(tx, ty, tz); if (tl > lim) { nx = r0[j] + tx / tl * lim; ny = r0[j + 1] + ty / tl * lim; nz = r0[j + 2] + tz / tl * lim; } a[j] = nx; a[j + 1] = ny; a[j + 2] = nz; T.add((i / 3 | 0) * 3); }
      if (da) da.array[i] = Math.min(1.5, da.array[i] + dm * f * (.7 + q));
    }
    for (const i of T) { const j = i * 3, ux = a[j + 3] - a[j], uy = a[j + 4] - a[j + 1], uz = a[j + 5] - a[j + 2], vx = a[j + 6] - a[j], vy = a[j + 7] - a[j + 1], vz = a[j + 8] - a[j + 2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; if (x * n[j] + y * n[j + 1] + z * n[j + 2] < -l * .5) { x = -x; y = -y; z = -z; } for (let q = 0; q < 3; q++) { const e = j + q * 3; let A = n[e] * .45 + x / l * .55, B = n[e + 1] * .45 + y / l * .55, C = n[e + 2] * .45 + z / l * .55; const L = Math.hypot(A, B, C) || 1; n[e] = A / L; n[e + 1] = B / L; n[e + 2] = C / L; } }
    p.needsUpdate = true; g.attributes.normal.needsUpdate = true; if (da) da.needsUpdate = true;
  }
  if (scratch) return; const z = c.zone ||= { f: 0, b: 0, l: 0, r: 0 }, hv = v * v * .0042, F = lz / (S.L / 2), side = lx / (S.W / 2); if (F > .72) z.f += hv; else if (F < -.72) z.b += hv; if (Math.abs(side) > .6) z[side > 0 ? 'l' : 'r'] += hv;
  const wp = (x, y, zz) => [o.x + k * x + s * zz, o.y + y, o.z - s * x + k * zz];
  if (v > 7) shards(...wp(lx, 1.1, lz), o.vx, o.vz, Math.min(26, v)); if (c.kind) { if (z.f > .9) c.parts.heads.material = carMats.dead; return; }
  const off = (n, y, zz, x = 0) => { const m = c.parts[n]; if (!m || !m.visible) return; m.visible = false; flyPart(m, wp(x, y, zz), o); };
  if (z.f > .45) for (const n of side >= 0 ? ['hl'] : ['hr']) c.parts[n].material = carMats.dead; if (z.f > 1.1) { c.parts.hl.material = c.parts.hr.material = carMats.dead; off('bf', .5, S.L / 2); } else if (z.f > .5) { c.parts.bf.rotation.z = side >= 0 ? -.09 : .09; c.parts.bf.position.y = -.05; }
  if (z.b > .5) c.parts[side >= 0 ? 'tl' : 'tr'].material = carMats.dead; if (z.b > 1.1) off('br', .5, -S.L / 2); else if (z.b > .5) { c.parts.br.rotation.z = .08; c.parts.br.position.y = -.05; } if (z.l > .45) off('ml', 1.1, .8, S.W / 2); if (z.r > .45) off('mr', 1.1, .8, -S.W / 2);
}
const debris = [];
function flyPart(m, w, o) { const g = m.geometry.clone(); g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()); g.translate(-c.x, -c.y, -c.z); const q = new THREE.Mesh(g, m.material); q.castShadow = true; q.position.set(...w); q.rotation.y = o.yaw; scene.add(q); debris.push({ m: q, vx: o.vx * .6 + rr(-3, 3), vy: rr(2, 5), vz: o.vz * .6 + rr(-3, 3), r: rr(-5, 5), t: 0 }); play(pick(['mfall1', 'mfall2']), .7, 1, .6, .25); if (debris.length > 14) { scene.remove(debris.shift().m); } }
let shardM; const SH = 160, shard = { i: 0, p: [] };
function buildShards() { shardM = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.045).scale(1, .3, 1), new THREE.MeshStandardMaterial({ color: '#cfe6ea', roughness: .05, metalness: .5 }), SH); shardM.frustumCulled = false; const o = new THREE.Object3D(); o.scale.setScalar(0); o.updateMatrix(); for (let i = 0; i < SH; i++) { shardM.setMatrixAt(i, o.matrix); shard.p.push({ t: 99 }); } scene.add(shardM); }
function shards(x, y, z, vx, vz, n) { for (let i = 0; i < n; i++) { const p = shard.p[shard.i = (shard.i + 1) % SH]; Object.assign(p, { x, y, z, vx: vx * .5 + rr(-4, 4), vy: rr(1, 5), vz: vz * .5 + rr(-4, 4), r: rr(0, 6), t: 0, s: rr(.5, 1.6) }); } }
function stepDebris(dt) {
  for (const d of debris) { d.t += dt; if (d.t > 9) continue; d.vy -= 14 * dt; const p = d.m.position; p.x += d.vx * dt; p.y += d.vy * dt; p.z += d.vz * dt; d.m.rotation.x += d.r * dt; d.m.rotation.z += d.r * .6 * dt; const h = groundH(p.x, p.z) + .08; if (p.y < h) { p.y = h; if (d.vy < -2) play('mhit3', .25, rr(.8, 1.2), .3); d.vy = Math.abs(d.vy) * .3; d.vx *= .6; d.vz *= .6; d.r *= .4; if (Math.abs(d.vy) < .6) { d.r = 0; d.m.rotation.x *= .7; d.m.rotation.z *= .7; } } }
  const o = _co.s || (_co.s = new THREE.Object3D()); let ch = false; for (let i = 0; i < SH; i++) { const p = shard.p[i]; if (p.t > 12) continue; ch = true; p.t += dt; p.vy -= 13 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const h = groundH(p.x, p.z) + .03; if (p.y < h) { p.y = h; p.vy *= -.3; p.vx *= .5; p.vz *= .5; } else p.r += dt * 9; o.position.set(p.x, p.y, p.z); o.rotation.set(p.r, p.r * .7, 0); o.scale.setScalar(p.t > 12 ? 0 : p.s); o.updateMatrix(); shardM.setMatrixAt(i, o.matrix); } if (ch) shardM.instanceMatrix.needsUpdate = true;
}
function repairCar(c) {
  c.health = 1; c.zone = { f: 0, b: 0, l: 0, r: 0 }; for (const m of c.soft) if (m) { m.visible = true; m.rotation.set(0, 0, 0); m.position.set(0, 0, 0); if (m.userData.rest) { const g = m.geometry; g.attributes.position.array.set(m.userData.rest); g.attributes.normal.array.set(m.userData.nrm); g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; if (g.attributes.dmg) { g.attributes.dmg.array.fill(0); g.attributes.dmg.needsUpdate = true; } } }
  for (const k of ['hl', 'hr', 'heads']) if (c.parts[k]) c.parts[k].material = carMats.head; for (const k of ['tl', 'tr', 'tails']) if (c.parts[k]) c.parts[k].material = c.tail; c.paint.userData.u.uDirt.value = 0;
}
/* ---------- الكفرات: تآكل وتصلّخ وانفجار ---------- */
const strips = [];
function buildStrips() { for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.16, .015, .42, 1, 1, 4).translate(0, 0, -.21), new THREE.MeshStandardMaterial({ color: '#0c0c0d', roughness: .95 })); m.visible = false; m.castShadow = true; strips.push(m); } }
function tyreWear(dt, slip, th) {
  const k = game.mode === 'drift' ? .011 : .015; for (const i of [2, 3]) { if (P.ty[i] >= 1) continue; const o = P.ty[i]; P.ty[i] += k * slip * (P.sp > 3 ? 1 : .8) * (1 + (i === (P.beta > 0 ? 2 : 3) ? .15 : 0)) * dt; if (o < .6 && P.ty[i] >= .6) ui.toast('الكفرات بدت تتصلّخ!'); if (P.ty[i] > .6 && Math.random() < slip * dt * 14 * P.ty[i]) chunk(i); if (P.ty[i] >= 1) burst(i); }
}
function wheelPos(i) { const S = stats, a = i < 2 ? S.wb : -S.wb, s = (i % 2 ? -1 : 1) * (S.W / 2 - .12), x = Math.sin(P.yaw), z = Math.cos(P.yaw); return [P.x + x * a + z * s, P.y + .2, P.z + z * a - x * s]; }
function chunk(i) { const [x, y, z] = wheelPos(i); puff(x, y, z, -P.vx * .2 + rr(-3, 3), rr(2, 6), -P.vz * .2 + rr(-3, 3), .13, 0, 1, .03, .03, .035, 1, 12); }
function burst(i) { P.ty[i] = 1; const [x, y, z] = wheelPos(i); play('burst', 1, .75, .8); play('slam', .7, .8); for (let n = 0; n < 16; n++) { chunk(i); puff(x, y, z, rr(-4, 4), rr(0, 3), rr(-4, 4), .5, 3, 1.4, .8, .8, .8, .5); } ui.toast('انفجر الكفر! روح البنشر في المحطة', 4); trick('فجّر الكفر', 700, 'كفر'); crowd.crashT = 2; }
function syncTyres() { car.wheels.forEach((w, i) => { const t = P.ty[i], u = w.userData; u.t.visible = t < 1; const s = 1 - Math.max(0, t - .3) * .045; u.t.scale.set(u.t.scale.x, s, s); }); strips.forEach((m, k) => { const i = k < 4 ? 2 : 3, t = P.ty[i], on = t > .55 + (k % 4) * .1 && t < 1 || (t >= 1 && k % 4 < 2); m.visible = on; if (on) { const h = car.wheels[i].children[0], a = (k % 4) * 1.57; if (m.parent !== h) h.add(m); const R = t >= 1 ? stats.R * .72 : stats.R * .985; m.position.set((k % 2 ? .05 : -.05), Math.cos(a) * R, Math.sin(a) * R); m.rotation.set(a - .35 - Math.abs(Math.sin(game.t * 31 + k)) * .5 * Math.min(1, P.sp / 6), 0, 0); } }); }
