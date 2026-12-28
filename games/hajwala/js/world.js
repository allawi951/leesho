// العالم: التضاريس، الشارع، المباني، الجمهور، السماء
const rnd = (() => { let s = 7331; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

const SIZE = 1400, GRID = 400, CELL = SIZE / GRID, LIMIT = 670;

/* ---------- التضاريس ---------- */
function hash2(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi;
  const a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), a), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), a), b);
}
const PEAKS = [
  { x: 60, z: -480, h: 60, s: 98, name: 'طعس الجبّار' },
  { x: -340, z: -390, h: 44, s: 82, name: 'طعس الذيب' },
  { x: 370, z: -330, h: 38, s: 76, name: 'طعس العقاب' },
];
function duneProfile(t) { // ميل طويل ناعم ثم نزلة حادة
  t -= Math.floor(t);
  return t < .68 ? smooth(0, .68, t) : 1 - smooth(.68, 1, t);
}
function rawHeight(x, z) {
  const m = smooth(-35, -150, z);
  const edge = smooth(600, 700, Math.max(Math.abs(x), -z));
  let h = 0;
  if (m > 0) {
    const warp = 70 * vnoise(x * .007 + 9, z * .007) + 14 * vnoise(x * .025, z * .025);
    const u = (x * .3 - z + warp) / 104;
    const amp = 5 + 11 * vnoise(x * .009 + 40, z * .009 + 3);
    let near = 0;
    for (const p of PEAKS) near = Math.max(near, Math.exp(-((x - p.x) ** 2 + (z - p.z) ** 2) / (p.s * p.s * 1.1)));
    h += duneProfile(u) * amp * m * (1 - .85 * near) + 3 * vnoise(x * .02, z * .02) * m;
    for (const p of PEAKS) h += p.h * m * Math.exp(-((x - p.x) ** 2 + (z - p.z) ** 2) / (p.s * p.s));
  }
  if (z > -40) h += .0;
  return h + edge * 26 * (z < 0 ? 1 : smooth(0, -60, -z) * 0 );
}
const HG = new Float32Array((GRID + 1) ** 2);
for (let j = 0; j <= GRID; j++) for (let i = 0; i <= GRID; i++) HG[j * (GRID + 1) + i] = rawHeight(i * CELL - SIZE / 2, j * CELL - SIZE / 2);
function terrainH(x, z) {
  const gx = clamp((x + SIZE / 2) / CELL, 0, GRID - .001), gz = clamp((z + SIZE / 2) / CELL, 0, GRID - .001);
  const i = gx | 0, j = gz | 0, u = gx - i, v = gz - j, k = j * (GRID + 1) + i;
  const a = HG[k], b = HG[k + 1], c = HG[k + GRID + 1], d = HG[k + GRID + 2];
  return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}
const RAMPS = [
  { x: 0, z: 26, yaw: Math.PI, w: 9, l: 13, h: 3.4 },
  { x: -120, z: 28, yaw: Math.PI / 2, w: 8, l: 12, h: 2.8 },
  { x: -58, z: 200, yaw: Math.PI, w: 8, l: 12, h: 2.4 },
  { x: 130, z: 20, yaw: Math.PI * .85, w: 9, l: 14, h: 4 },
];
function rampAt(x, z) {
  for (const r of RAMPS) {
    const dx = x - r.x, dz = z - r.z, s = Math.sin(r.yaw), c = Math.cos(r.yaw);
    const f = dx * s + dz * c, l = dx * c - dz * s;
    if (f > 0 && f < r.l && Math.abs(l) < r.w / 2) { const t = f / r.l; return { r, h: r.h * t ** 1.4, g: r.h * 1.4 * t ** .4 / r.l }; }
  }
  return null;
}
function curbH(x, z) { if (z < 60 || z > 240) return 0; const sd = ringSD(x, z), d = Math.abs(sd); if (d < 13 || d > 17.6 || walkGap(x, z, sd)) return 0; return .15 * Math.min(smooth(13, 13.3, d), smooth(17.6, 17, d)); }
function groundH(x, z) { const r = rampAt(x, z); return terrainH(x, z) + (r ? r.h : 0) + curbH(x, z); }
const _grad = { x: 0, z: 0 };
function groundGrad(x, z) {
  const e = 1.8;
  _grad.x = (terrainH(x + e, z) - terrainH(x - e, z)) / (2 * e);
  _grad.z = (terrainH(x, z + e) - terrainH(x, z - e)) / (2 * e);
  const r = rampAt(x, z);
  if (r) { _grad.x += Math.sin(r.r.yaw) * r.g; _grad.z += Math.cos(r.r.yaw) * r.g; }
  return _grad;
}

/* ---------- الشارع ---------- */
const RING = { cx: 0, cz: 140, hx: 300, hz: 80, r: 50, w: 13 };
function ringSD(x, z) {
  const qx = Math.abs(x - RING.cx) - (RING.hx - RING.r), qz = Math.abs(z - RING.cz) - (RING.hz - RING.r);
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - RING.r;
}
const ST = { x: 193, z: 140, hw: 18, hl: 10, fx: 213, fz: 178 }, AL = { x: -180, w: 5.25, z0: 72, z1: 208 }; // المحطة والزقاق
const onAsphalt = (x, z) => z > 40 && (ringSD(x, z) < 17 && z > 47 || (Math.abs(x) < 126 && z > 200 && z < 270) || (Math.abs(x - 193) < 42 && Math.abs(z - 140) < 70) || (Math.abs(x - AL.x) < AL.w && Math.abs(z - 140) < 70) || Math.abs(ringSD(x, z)) < RING.w || (Math.abs(x) < 80 && Math.abs(z - 140) < 80) || !!rampAt(x, z));
const RING_LEN = 4 * (RING.hx - RING.r) + 4 * (RING.hz - RING.r) + 2 * Math.PI * RING.r;
function ringPoint(s, off = 0) { // نقطة واتجاه على مسار الشارع
  s = ((s % RING_LEN) + RING_LEN) % RING_LEN;
  const a = 2 * (RING.hx - RING.r), b = 2 * (RING.hz - RING.r), q = Math.PI * RING.r / 2, R = RING.r + off;
  const X = RING.hx - RING.r, Z = RING.hz - RING.r;
  const legs = [[a, -X, -Z, 1, 0], [b, X, -Z, 0, 1], [a, X, Z, -1, 0], [b, -X, Z, 0, -1]];
  for (const [len, x0, z0, dx, dz] of legs) {
    const nx = dz, nz = -dx; // للخارج
    if (s < len) return { x: RING.cx + x0 + dx * s + nx * R, z: RING.cz + z0 + dz * s + nz * R, yaw: Math.atan2(dx, dz) };
    s -= len;
    if (s < q) {
      const t = s / RING.r, c = Math.cos(t), n = Math.sin(t);
      const ox = nx * c + dx * n, oz = nz * c + dz * n;
      return { x: RING.cx + x0 + dx * len + ox * R, z: RING.cz + z0 + dz * len + oz * R, yaw: Math.atan2(dx * c - nx * n, dz * c - nz * n) };
    }
    s -= q;
  }
  return { x: 0, z: 60, yaw: 0 };
}

/* ---------- أدوات رسم ---------- */
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const IMG = {}; // صور الخامات (ambientCG, CC0)
const loadImages = () => Promise.all(Object.keys(ASSETS).filter(k => k.endsWith('.jpg')).map(k => new Promise(res => { const im = IMG[k] = new Image(); im.onload = im.onerror = res; im.src = ASSETS[k]; })));
function assetTex(n, srgb, rep = 1) { const t = new THREE.Texture(IMG[n]); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; }
function tint(geo, color) { // هندسة موحدة بلون لكل رأس، جاهزة للدمج
  const g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.position.count, c = new THREE.Color(color), a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); if (g.attributes.uv1) g.deleteAttribute('uv1');
  g.clearGroups(); return g;
}
const boxG = (w, h, d, x = 0, y = 0, z = 0, c = '#fff') => tint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c);

/* ---------- السماء والأوقات ---------- */
const TIMES = [
  { name: 'العصر', top: '#3f86c4', hor: '#ecd9b4', sun: '#fff0cf', si: 3.1, hs: '#cfe3f2', hg: '#c98f55', hi: 1.5, fog: .00095, dir: [-.6, .62, -.35], night: 0, exp: .95 },
  { name: 'المغرب', top: '#5a6da6', hor: '#ffb27a', sun: '#ffc492', si: 3.9, hs: '#c9bccb', hg: '#a58468', hi: 1.75, fog: .0011, dir: [-.78, .3, -.5], night: .22, exp: 1.12 },
  { name: 'الليل', top: '#070a1e', hor: '#2b2a4a', sun: '#9db4ff', si: 1.3, hs: '#5a68a8', hg: '#3a2c30', hi: 2.3, fog: .0013, dir: [.45, .6, -.5], night: 1, exp: 1.15 },
];
const _fw = new THREE.Vector3(), sky = { rate: 1.6, t: 1, target: 1, cur: null, storm: 0, rain: 0, mist: 0, wx: 0, flash: 0 };
const WX = ['صافي', 'غبار', 'مطر', 'ضباب'], wetU = { value: 0 };
let scene, sun, hemi, skyMesh, skyMat, terrainMat, lampPools, lampMat, windowMats = [], fireLight, fireMesh;
const statics = []; // عوائق: {x,z,r} أو {x,z,hx,hz}
const crowd = [], props = [], camels = [], pickups = [];
let crowdMesh, pickupMesh; const lampLights = [], lampSpots = [];

function applySky(dt, focus) {
  if (!sky.cur) {
    const p = TIMES[sky.t];
    sky.cur = { top: new THREE.Color(p.top), hor: new THREE.Color(p.hor), sun: new THREE.Color(p.sun), hs: new THREE.Color(p.hs), hg: new THREE.Color(p.hg), si: p.si, hi: p.hi, fog: p.fog, dir: new THREE.Vector3(...p.dir), night: p.night, exp: p.exp };
  }
  const p = TIMES[sky.target], c = sky.cur, k = 1 - Math.exp(-dt * sky.rate), col = applySky.c || (applySky.c = new THREE.Color());
  for (const q of ['top', 'hor', 'sun', 'hs', 'hg']) c[q].lerp(col.set(p[q]), k);
  for (const q of ['si', 'hi', 'fog', 'night', 'exp']) c[q] = lerp(c[q], p[q], k);
  c.dir.lerp(applySky.v || (applySky.v = new THREE.Vector3()), 0); c.dir.x = lerp(c.dir.x, p.dir[0], k); c.dir.y = lerp(c.dir.y, p.dir[1], k); c.dir.z = lerp(c.dir.z, p.dir[2], k);
  const st = sky.storm, d = applySky.d || (applySky.d = new THREE.Vector3()); d.copy(c.dir).normalize();
  const dust = col.set('#c08a55').multiplyScalar(lerp(1, .22, c.night));
  scene.fog.color.copy(c.hor).lerp(dust, st * .9); scene.fog.density = lerp(c.fog, .011, st);
  const ov = Math.max(sky.rain, sky.mist * .9), gy = applySky.g || (applySky.g = new THREE.Color()); gy.set(sky.mist > sky.rain ? '#b9b8b2' : '#77808a').multiplyScalar(lerp(1, .13, c.night) * (1 + sky.flash * 2)); scene.fog.color.lerp(gy, ov * .85); scene.fog.density = Math.max(scene.fog.density, lerp(c.fog, .0042, sky.rain), lerp(c.fog, .017, sky.mist));
  skyMat.uniforms.top.value.copy(c.top).lerp(dust, st * .9).lerp(gy, ov * .92); skyMat.uniforms.hor.value.copy(scene.fog.color);
  skyMat.uniforms.sunC.value.copy(c.sun); skyMat.uniforms.dir.value.copy(d); skyMat.uniforms.night.value = c.night; skyMat.uniforms.storm.value = Math.max(st, ov);
  sun.color.copy(c.sun); sun.intensity = c.si * (1 - st * .65) * (1 - ov * .78); hemi.color.copy(c.hs); hemi.groundColor.copy(c.hg); hemi.intensity = c.hi * (1 + ov * .25) + sky.flash * 5; if (ov > .01) { hemi.color.lerp(gy.set('#aeb8c2'), ov * .8); hemi.groundColor.lerp(gy.set('#5c5a58'), ov * .6); }
  // تثبيت خريطة الظل على شبكة حتى لا ترتجف
  const R = sun.shadow.camera.right, s = R * 2 / sun.shadow.mapSize.x * 2, fw = camera ? camera.getWorldDirection(_fw) : _fw, fx = Math.round((focus.x + fw.x * R * .45) / s) * s, fz = Math.round((focus.z + fw.z * R * .45) / s) * s;
  sun.target.position.set(fx, focus.y, fz); sun.position.set(fx + d.x * 160, focus.y + d.y * 160, fz + d.z * 160);
  skyMesh.position.set(focus.x, 0, focus.z);
  const n = smooth(.15, .8, c.night);
  lampPools.material.opacity = .32 * n; for (const L of lampLights) L.intensity = L.userData.k ? 160 : 230 * n; lampMat.emissiveIntensity = .2 + 5 * n; for (const m of windowMats) m.emissiveIntensity = 1.5 * n + .03;
}

function buildWorld() {
  scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#ff9a55', .0012);
  hemi = new THREE.HemisphereLight('#fff', '#a75', 1); scene.add(hemi);
  sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 1, far: 420 }); sun.shadow.bias = -.00025; sun.shadow.normalBias = .045; sun.shadow.radius = 2.2;
  scene.add(sun, sun.target);

  skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunC: { value: new THREE.Color() }, dir: { value: new THREE.Vector3(0, 1, 0) }, night: { value: 0 }, storm: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 vP; uniform vec3 top,hor,sunC,dir; uniform float night,storm;
      float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
      float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i.xyx),h((i+vec2(1,0)).xyx),f.x),mix(h((i+vec2(0,1)).xyx),h((i+vec2(1,1)).xyx),f.x),f.y);}
      void main(){ vec3 d=normalize(vP); float e=max(d.y,0.);
        vec3 c=mix(hor,top,pow(smoothstep(0.,.62,e),.62));
        float s=max(dot(d,dir),0.); float day=1.-night;
        c+=sunC*(pow(s,7.)*.32*day+pow(s,60.)*.35)*(1.-storm);
        c+=sunC*smoothstep(mix(.9993,.9995,night),.9998,s)*mix(5.,2.2,night)*(1.-storm);
        vec2 q=d.xz/(e+.12)*1.6; float cl=n2(q*vec2(1.,3.))*.6+n2(q*vec2(2.3,7.))*.4;
        c=mix(c,mix(hor,sunC,.45)*1.05,smoothstep(.52,.85,cl)*.42*smoothstep(.03,.2,e)*(1.-smoothstep(.45,.8,e))*(1.-storm)*mix(1.,.2,night));
        vec3 g=floor(d*210.); float st=step(.9972,h(g))*smoothstep(.55,.0,length(fract(d*210.)-.5));
        c+=st*smoothstep(.45,1.,night)*smoothstep(.04,.3,e)*1.5*(1.-storm);
        gl_FragColor=vec4(c,1.); }`
  });
  skyMesh = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 24), skyMat); skyMesh.renderOrder = -1; scene.add(skyMesh);

  buildTerrain(); buildRoads(); buildCity(); buildDesert(); buildStation(); buildPlaces(); buildCrowd(); buildDolls(); buildPickups(); buildRain();
}

function buildTerrain() {
  const n = GRID + 1, pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), idx = new Uint32Array(GRID * GRID * 6);
  const a = new THREE.Color('#e0a868'), b = new THREE.Color('#c97f45'), f = new THREE.Color('#c9a578'), c = new THREE.Color();
  for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) {
    const x = i * CELL - SIZE / 2, z = j * CELL - SIZE / 2, h = HG[k];
    pos.set([x, h, z], k * 3);
    const dx = (HG[j * n + Math.min(i + 1, GRID)] - HG[j * n + Math.max(i - 1, 0)]) / (2 * CELL), dz = (HG[Math.min(j + 1, GRID) * n + i] - HG[Math.max(j - 1, 0) * n + i]) / (2 * CELL);
    const l = Math.hypot(dx, 1, dz); nor.set([-dx / l, 1 / l, -dz / l], k * 3);
    c.copy(b).lerp(a, clamp(h / 24 + .35 + vnoise(x * .02, z * .02) * .3, 0, 1)).lerp(f, smooth(-90, 10, z)); col.set([c.r, c.g, c.b], k * 3);
  }
  for (let j = 0, k = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) { const v = j * n + i; idx.set([v, v + n, v + 1, v + 1, v + n, v + n + 1], k); k += 6; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  terrainMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: .25 });
  const sC = { value: assetTex('sandC.jpg', true) }, sN = { value: assetTex('sandN.jpg') };
  terrainMat.onBeforeCompile = s => { s.uniforms.sC = sC; s.uniforms.sN = sN; s.uniforms.uWet = wetU; // تموجات الرمل قريب من السيارة
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; uniform sampler2D sC,sN; uniform float uWet; float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 sx=texture2D(sC,vW.xz*.23).rgb*.6+texture2D(sC,vW.zx*.041+.3).rgb*.4; diffuseColor.rgb*=mix(vec3(1.),sx/vec3(.33,.27,.19),.75)*(.86+.24*nn(vW.xz*.12)); diffuseColor.rgb*=1.-uWet*.42;`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness-uWet*.35;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float dd=length(vViewPosition), fa=exp(-dd*.022)*mix(.45,1.,smoothstep(0.,-60.,vW.z));
        float w=nn(vW.xz*.16)*7.+nn(vW.xz*.6)*1.8; float ph=vW.x*1.4+vW.z*4.6+w;
        vec2 gr=vec2(1.4,4.6)*cos(ph)*.055*fa;
        vec3 tn=texture2D(sN,vW.xz*.42).xyz*2.-1.; gr-=vec2(tn.x,-tn.y)*.75*exp(-dd*.045);
        normal=normalize(normal+(viewMatrix*vec4(-gr.x,0.,-gr.y,0.)).xyz); }`);
  };
  // مربعات عشان ينرسم بس اللي قدام الكاميرا
  const CH = 50, m = []; for (let cj = 0; cj < GRID; cj += CH) for (let ci = 0; ci < GRID; ci += CH) { const ix = []; let lo = 1e9, hi = -1e9; for (let j = cj; j < Math.min(GRID, cj + CH); j++) for (let i = ci; i < Math.min(GRID, ci + CH); i++) { const v = j * n + i, h = HG[v]; if (h < lo) lo = h; if (h > hi) hi = h; ix.push(v, v + n, v + 1, v + 1, v + n, v + n + 1); } const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(new THREE.BufferAttribute(new Uint32Array(ix), 1)); const w = CH * CELL / 2; q.boundingSphere = new THREE.Sphere(new THREE.Vector3(ci * CELL - SIZE / 2 + w, (lo + hi) / 2, cj * CELL - SIZE / 2 + w), Math.hypot(w, w, (hi - lo) / 2 + 3)); const M = new THREE.Mesh(q, terrainMat); M.receiveShadow = true; scene.add(M); }
  // أرض ممتدة خلف حدود الخريطة
  const far = new THREE.Mesh(new THREE.RingGeometry(690, 3000, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#c79c6c', roughness: 1 })); far.position.y = -.6; scene.add(far);
}

function roundRect(hw, hh, r) {
  const s = new THREE.Shape(); s.moveTo(-hw + r, -hh); s.lineTo(hw - r, -hh); s.absarc(hw - r, -hh + r, r, -Math.PI / 2, 0); s.lineTo(hw, hh - r); s.absarc(hw - r, hh - r, r, 0, Math.PI / 2);
  s.lineTo(-hw + r, hh); s.absarc(-hw + r, hh - r, r, Math.PI / 2, Math.PI); s.lineTo(-hw, -hh + r); s.absarc(-hw + r, -hh + r, r, Math.PI, Math.PI * 1.5); return s;
}
let asphaltMat;
function buildRoads() {
  const tex = assetTex('aspC.jpg', true, 1 / 4), nt = assetTex('aspN.jpg', false, 1 / 4);
  asphaltMat = new THREE.MeshStandardMaterial({ map: tex, normalMap: nt, normalScale: new THREE.Vector2(.9, .9), color: '#d8d7da', roughness: .86, metalness: 0, envMapIntensity: .7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  asphaltMat.onBeforeCompile = s => { // بقع وتشققات وبرك مطر
    s.uniforms.uWet = wetU; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; uniform float uWet; float gPu; float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float a1=nn(vW.xz*.07),a2=nn(vW.xz*.6),a3=nn(vW.xz*vec2(.25,.03)+7.); diffuseColor.rgb*=(.66+.5*a1)*(.86+.22*a2); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.25,.16),smoothstep(.62,.95,nn(vW.xz*.045+3.))*.35*(1.-uWet));
      float ck=abs(nn(vW.xz*.42+nn(vW.xz*1.3)*.9)-.5); diffuseColor.rgb*=mix(.74,1.,smoothstep(0.,.01,ck)+step(.6,a3)*.0); gPu=uWet*smoothstep(.48,.66,a1*.6+a2*.4+uWet*.12); diffuseColor.rgb*=mix(1.,.68,uWet)*mix(1.,.75,gPu);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(roughness,.24,uWet),.03,gPu);')
      .replace('#include <normal_fragment_maps>', 'vec3 n0=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,n0,gPu*.95));');
  };
  const flat = (shape, mat, y, segs = 20) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(shape, segs).rotateX(-Math.PI / 2), mat); m.position.set(RING.cx, y, RING.cz); m.receiveShadow = true; scene.add(m); return m; };
  const { hx, hz, r, w } = RING, ringShape = (o, i) => { const s = roundRect(hx + o, hz + o, r + o); s.holes.push(roundRect(hx + i, hz + i, r + i)); return s; };
  flat(ringShape(w, -w), asphaltMat, .04);
  const pl = new THREE.Shape(); pl.moveTo(-80, -68); pl.lineTo(80, -68); pl.lineTo(80, 68); pl.lineTo(-80, 68); pl.closePath(); flat(pl, asphaltMat, .05); for (const [x, hx] of [[193, 42], [AL.x, AL.w]]) { const q = new THREE.Shape(); q.moveTo(x - hx, -70); q.lineTo(x + hx, -70); q.lineTo(x + hx, 70); q.lineTo(x - hx, 70); q.closePath(); flat(q, asphaltMat, .045); }
  { const pv = new THREE.MeshStandardMaterial({ map: paverTex().clone(), roughness: .9, color: '#c9c2b6', polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); pv.map.repeat.set(.5, .5); pv.map.needsUpdate = true; flat(roundRect(hx - 13, hz - 13, r - 13), pv, .02); const q = new THREE.Shape(); q.moveTo(-126, -128); q.lineTo(126, -128); q.lineTo(126, -92.8); q.lineTo(-126, -92.8); q.closePath(); flat(q, asphaltMat, .042); }
  const white = new THREE.MeshStandardMaterial({ color: '#e9e4d8', roughness: .8, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), yellow = white.clone(); yellow.color.set('#e8b11f');
  flat(ringShape(w - .5, w - .75), yellow, .07); flat(ringShape(-w + .75, -w + .5), yellow, .07); for (const a of [-.32, .14]) flat(ringShape(a + .18, a), yellow, .07);
  const dash = new THREE.InstancedMesh(new THREE.PlaneGeometry(.2, 3.4).rotateX(-Math.PI / 2), white, 420), M = new THREE.Object3D(); let k = 0;
  for (const off of [-6.4, 6.4]) for (let s = 0; s < RING_LEN && k < 420; s += 10) { const p = ringPoint(s, off); M.position.set(p.x, .075, p.z); M.rotation.y = p.yaw; M.updateMatrix(); dash.setMatrixAt(k++, M.matrix); }
  dash.count = k; dash.receiveShadow = true; scene.add(dash);
  // دائرة الخمسات وسط الساحة
  const circle = (r1, r2, mat) => { const m = new THREE.Mesh(new THREE.RingGeometry(r1, r2, 72).rotateX(-Math.PI / 2), mat); m.position.set(0, .08, 140); m.receiveShadow = true; scene.add(m); };
  circle(21, 21.6, white); circle(8.6, 9, yellow);
  const txt = new THREE.Mesh(new THREE.PlaneGeometry(26, 9).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ transparent: true, roughness: .9, polygonOffset: true, polygonOffsetFactor: -4, map: canvasTex(1024, 360, (g, w, h) => { g.fillStyle = 'rgba(240,235,222,.85)'; g.font = '260px Lalezar, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText('ساحة الهجولة', w / 2, h / 2, w - 30); }) }));
  txt.position.set(0, .09, 180); txt.rotation.y = Math.PI; scene.add(txt);

  // المنطات
  const stripes = canvasTex(256, 256, (g, w) => { g.fillStyle = '#f2ede2'; g.fillRect(0, 0, w, w); g.fillStyle = '#c4162c'; for (let i = -4; i < 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 32, 0); g.lineTo(i * 64 + 32 + 128, w); g.lineTo(i * 64 + 128, w); g.fill(); } }, true);
  for (const p of RAMPS) {
    const N = 10, v = [], uv = [], ix = [];
    for (let i = 0; i <= N; i++) { const t = i / N, y = p.h * t ** 1.4 + .06, z = t * p.l; v.push(-p.w / 2, y, z, p.w / 2, y, z, -p.w / 2, -.3, z, p.w / 2, -.3, z); uv.push(0, t * 2, 2, t * 2, 0, 0, 0, 0); }
    for (let i = 0; i < N; i++) { const a = i * 4, b = a + 4; ix.push(a, b, a + 1, a + 1, b, b + 1, a, a + 2, b, b, a + 2, b + 2, a + 1, b + 1, a + 3, b + 1, b + 3, a + 3); }
    const e = N * 4; ix.push(e, e + 2, e + 1, e + 1, e + 2, e + 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: stripes, roughness: .7, side: THREE.DoubleSide })); m.position.set(p.x, terrainH(p.x, p.z), p.z); m.rotation.y = p.yaw; m.castShadow = m.receiveShadow = true; scene.add(m);
  }
}

function signMesh(text, w, h, bg, fg) {
  const t = canvasTex(512, Math.round(512 * h / w), (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(10, 10, W - 20, H - 20); g.fillStyle = fg; g.font = `${H * .62}px Lalezar, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText(text, W / 2, H * .54, W - 50); });
  const m = new THREE.MeshStandardMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: .1, roughness: .6 }); windowMats.push(m);
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, .3), m);
}
function buildCity() {
  const mkWin = (wall, dark, sty) => { // واجهة 1024: لياسة حقيقية، شبابيك غائرة، مكيفات، كشّات
    let s = 11 + sty * 97; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, cells = [...Array(16)].map(() => ({ on: r() > .5, ac: r() > .55, cu: r(), bal: r() > .8, c: ['#ffcf87', '#ffe2b0', '#ffb765', '#e8efff'][(r() * 4) | 0] }));
    const each = f => cells.forEach((c, i) => f(c, (i % 4) * 256, (i / 4 | 0) * 256));
    const col = (g, w) => {
      g.fillStyle = wall; g.fillRect(0, 0, w, w); g.globalCompositeOperation = 'multiply'; for (let i = 0; i < 4; i++) g.drawImage(IMG['concC.jpg'], (i % 2) * 512, (i / 2 | 0) * 512, 512, 512); g.globalCompositeOperation = 'screen'; g.globalAlpha = .33; g.fillStyle = wall; g.fillRect(0, 0, w, w); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      each((c, x, y) => {
        g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(x, y + 246, 256, 4); const px = x + 66, py = y + 48, W = 124, H = sty === 1 ? 156 : 136; g.fillStyle = dark; g.fillRect(px - 12, py - 12, W + 24, H + 26); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(px - 16, py + H + 10, W + 32, 9); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(px - 14, py + H + 19, W + 28, 7);
        const q = g.createLinearGradient(px, py, px + W * .6, py + H); q.addColorStop(0, '#1c242b'); q.addColorStop(.5, '#4d5f6b'); q.addColorStop(1, '#171d22'); g.fillStyle = q; g.fillRect(px, py, W, H); g.fillStyle = `rgba(230,215,190,${.15 + c.cu * .4})`; g.fillRect(px, py, W * (.18 + c.cu * .2), H); g.fillRect(px + W * .8, py, W * .2, H); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(px, py, W, 9); g.fillRect(px, py, 7, H); g.fillStyle = '#d9d4c8'; g.fillRect(px + W / 2 - 3, py, 6, H); g.fillRect(px, py + H * .3, W, 4);
        if (c.bal) { g.fillStyle = 'rgba(40,32,26,.9)'; g.fillRect(px - 22, py + H - 46, W + 44, 6); for (let i = 0; i < 15; i++) g.fillRect(px - 22 + i * 12, py + H - 46, 3, 58); } else if (c.ac) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 12, y + 190, 46, 40); g.fillStyle = '#d5d3cc'; g.fillRect(x + 8, y + 184, 46, 38); g.fillStyle = '#77787a'; g.beginPath(); g.arc(x + 31, y + 203, 14, 0, 7); g.fill(); g.fillStyle = 'rgba(70,50,30,.25)'; g.fillRect(x + 20, y + 222, 6, 34); }
      });
    }, lit = (g, w) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, w); each((c, x, y) => { if (!c.on) return; const q = g.createRadialGradient(x + 128, y + 80, 8, x + 128, y + 110, 110); q.addColorStop(0, c.c); q.addColorStop(1, '#7a4c1e'); g.fillStyle = q; g.fillRect(x + 66, y + 48, 124, sty === 1 ? 156 : 136); g.fillStyle = '#000'; g.fillRect(x + 125, y + 48, 6, 156); }); }, bm = (g, w) => { g.fillStyle = '#999'; g.fillRect(0, 0, w, w); each((c, x, y) => { g.fillStyle = '#222'; g.fillRect(x + 66, y + 48, 124, sty === 1 ? 156 : 136); g.fillStyle = '#eee'; g.fillRect(x + 50, y + (sty === 1 ? 214 : 194), 156, 9); g.fillStyle = '#555'; g.fillRect(x, y + 246, 256, 4); }); };
    const m = new THREE.MeshStandardMaterial({ map: canvasTex(1024, 1024, col, true), emissiveMap: canvasTex(512, 512, (g) => { g.scale(.5, .5); lit(g, 1024); }, true), bumpMap: canvasTex(512, 512, g => { g.scale(.5, .5); bm(g, 1024); }, true), bumpScale: 3, emissive: '#fff', emissiveIntensity: 0, roughness: .88, envMapIntensity: .5 });
    windowMats.push(m); return m;
  };
  const walls = [mkWin('#f0dcb8', '#8f7a58', 0), mkWin('#dcbb90', '#7d6242', 1), mkWin('#fbf3e4', '#a3947a', 2), mkWin('#d3a583', '#78523a', 3)];
  const roof = new THREE.MeshStandardMaterial({ color: '#b99c78', roughness: 1 });
  const add = (x, z, w, d, h, solid = true) => {
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [0, 0], [0, 0], [w, h], [w, h]];
    for (let i = 0; i < 24; i++) { const f = dims[(i / 4) | 0]; uv.setXY(i, uv.getX(i) * Math.max(1, Math.round(f[0] / 4)) / 4, uv.getY(i) * Math.max(1, Math.round(f[1] / 4)) / 4); }
    const wm = walls[(rnd() * 4) | 0], m = new THREE.Mesh(g, [wm, wm, roof, roof, wm, wm]); m.position.set(x, h / 2, z); m.castShadow = m.receiveShadow = true; scene.add(m);
    const p = new THREE.Mesh(new THREE.BoxGeometry(w + .6, .9, d + .6), roof); p.position.set(x, h + .1, z); p.castShadow = true; scene.add(p);
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1.8, 12), new THREE.MeshStandardMaterial({ color: '#e8e4da' })); tank.position.set(x + w * .25, h + 1.4, z - d * .2); scene.add(tank);
    if (solid) statics.push({ x, z, hx: w / 2, hz: d / 2 }); if (h < 26 && z < 300 && Math.abs(x - AL.x) > 22) { const q = shopFront(w + .3, 3.9, d + .3); q.position.set(x, 1.95, z); q.receiveShadow = true; scene.add(q); }
  };
  for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) for (const z of [100, 124, 156, 180]) {
    const x = sx * (112 + i * 27); if (Math.abs(x) > 262 || rnd() < .12 || (x > 150 && x < 236) || (x < -150 && x > -210)) continue;
    add(x, z, 15 + rnd() * 6, 13 + rnd() * 5, 7 + rnd() * 9);
  }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) add(AL.x + s * (AL.w + 8.2), 98.5 + i * 41.5, 16, 41, 11 + ((i * 5 + s * 3 + 9) % 8)); // جدران الزقاق
  for (let i = 0; i < 22; i++) if (Math.abs(-315 + i * 30) > 135 && Math.abs(-315 + i * 30 + 188) > 30) add(-315 + i * 30, 262 + rnd() * 8, 18 + rnd() * 7, 16 + rnd() * 6, 9 + rnd() * 16);
  for (let i = 0; i < 26; i++) add(-460 + i * 37, 330 + rnd() * 60, 20 + rnd() * 12, 20, 18 + rnd() * 34);
  // أبراج الأفق
  for (let i = 0; i < 34; i++) add(-620 + i * 38 + rnd() * 14, 470 + rnd() * 140, 22 + rnd() * 14, 24, 40 + rnd() * 95, true);
  { // برج بفتحة علوية
    const s = new THREE.Shape(); s.moveTo(-26, 0); s.quadraticCurveTo(-24, 130, -13, 230); s.lineTo(13, 230); s.quadraticCurveTo(24, 130, 26, 0); s.closePath();
    const o = new THREE.Path(); o.moveTo(-9, 218); o.quadraticCurveTo(-11, 180, 0, 166); o.quadraticCurveTo(11, 180, 9, 218); o.closePath(); s.holes.push(o);
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 14, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: '#7e93a6', metalness: .6, roughness: .3 })); m.position.set(90, 0, 520); scene.add(m);
  }
  // محلات تطل على الشارع والساحة
  const shops = [['بنشر الطعوس', '#c4162c', '#fff'], ['بقالة السعادة', '#14683f', '#fff'], ['شاورما الدوار', '#f0b323', '#5a1010'], ['شاهي جمر', '#5a1c14', '#ffd9a0'], ['مغسلة اللمعة', '#1f6fa8', '#fff'], ['زينة سيارات', '#1d1d20', '#ff5a4a'], ['مطعم المندي', '#7a1f1f', '#ffe8c2'], ['مخبز تميس', '#e9d8b4', '#6a2a12']];
  shops.forEach(([t, b, f], i) => { if (![0, 6, 7].includes(i)) return; const s = signMesh(t, 13, 3.2, b, f); s.position.set(-255 + i * 73, 6.4, 250.9); s.rotation.y = Math.PI; scene.add(s); });
  // أعمدة الإنارة
  const pole = THREE.mergeGeometries([tint(new THREE.CylinderGeometry(.12, .2, 10, 8).translate(0, 5, 0), '#8a8c90'), boxG(.14, .14, 3.2, 0, 9.9, 1.5, '#8a8c90')]);
  const lamp = new THREE.BoxGeometry(.5, .16, 1.1).translate(0, 9.8, 3);
  const spots = []; for (let s = 0; s < RING_LEN; s += 38) { const p = ringPoint(s, 15.5); if (p.z < 60 && p.x > -20 && p.x < 20) continue; if (rampAt(p.x, p.z)) continue; spots.push([p.x, p.z, p.yaw + Math.PI / 2]); }
  for (const x of [-79, 79]) for (const z of [92, 124, 156, 188]) spots.push([x, z, x < 0 ? Math.PI / 2 : -Math.PI / 2]);
  lampMat = new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#ffd9a0', emissiveIntensity: 1 });
  const P = new THREE.InstancedMesh(pole, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .5 }), spots.length), Lm = new THREE.InstancedMesh(lamp, lampMat, spots.length), o = new THREE.Object3D();
  const glow = canvasTex(128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,214,150,.75)'); r.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  lampPools = new THREE.InstancedMesh(new THREE.PlaneGeometry(26, 26).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 }), spots.length);
  for (const q of spots) for (const [a, b] of [[-76, 9], [0, 10], [84, 8]]) if (q[1] > 215 && Math.abs(q[0] - a) < b) q[0] = a + (q[0] < a ? -b : b);
  spots.forEach(([x, z, y], i) => { o.position.set(x, 0, z); o.rotation.y = y; o.updateMatrix(); P.setMatrixAt(i, o.matrix); Lm.setMatrixAt(i, o.matrix); o.position.set(x + Math.sin(y) * 3, .12, z + Math.cos(y) * 3); o.updateMatrix(); lampPools.setMatrixAt(i, o.matrix); statics.push({ x, z, r: .2 }); lampSpots.push([x + Math.sin(y) * 3, 9.6, z + Math.cos(y) * 3]); });
  for (let i = 0; i < 4; i++) { const L = new THREE.SpotLight('#ffd3a0', 0, 34, 1.15, .8, 1.5); scene.add(L, L.target); lampLights.push(L); }
  P.castShadow = true; scene.add(P, Lm, lampPools);
  // حواجز الساحة
  const bs = new THREE.Shape(); bs.moveTo(-.35, 0); bs.lineTo(.35, 0); bs.lineTo(.14, .4); bs.lineTo(.1, .95); bs.lineTo(-.1, .95); bs.lineTo(-.14, .4); bs.closePath();
  const bg = new THREE.ExtrudeGeometry(bs, { depth: 3.9, bevelEnabled: false }).translate(0, 0, -1.95), bars = [];
  for (const x of [-81.5, 81.5]) { for (let z = 84; z <= 196; z += 4) bars.push([x, z, 0]); statics.push({ x, z: 140, hx: .34, hz: 58, h: .95 }); }
  const B = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ roughness: .8 }), bars.length), cc = new THREE.Color();
  bars.forEach(([x, z, y], i) => { o.position.set(x, 0, z); o.rotation.y = y; o.updateMatrix(); B.setMatrixAt(i, o.matrix); B.setColorAt(i, cc.set(i % 2 ? '#f0ebe0' : '#c4162c')); }); B.castShadow = true; scene.add(B);
}

function palmGeo() {
  const parts = []; let x = 0;
  for (let i = 0; i < 7; i++) { parts.push(tint(new THREE.CylinderGeometry(.2, .27, 1.05, 7).translate(x, .5 + i, 0), i % 2 ? '#8a6544' : '#775538')); x += .05; }
  for (let i = 0; i < 13; i++) {
    const a = i / 13 * 6.283 * 2, up = i < 6 ? .55 : .1, g = new THREE.PlaneGeometry(.75, 3.6, 2, 6), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const t = (p.getY(k) + 1.8) / 3.6, w = p.getX(k) * Math.sin(Math.PI * (t * .85 + .12)); p.setXYZ(k, w, Math.sin(t * 1.6) * up * 2 - t * t * 1.9 - Math.abs(w) * .4, t * 3.2); }
    g.computeVertexNormals(); parts.push(tint(g.rotateY(a).translate(x, 7, 0), i % 2 ? '#5d7a35' : '#4a692c'));
  }
  return THREE.mergeGeometries(parts);
}
function buildDesert() {
  const o = new THREE.Object3D(), vc = (r = .9) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: r, side: THREE.DoubleSide });
  const palms = [];
  for (let s = 19; s < RING_LEN; s += 38) { const p = ringPoint(s, 18.5); if (p.z > 220 && Math.abs(p.x) < 118) continue; if (p.z > 60 || Math.abs(p.x) > 60) palms.push([p.x, p.z]); }
  for (let i = 0; i < 14; i++) { const a = rnd() * 6.28, r = 16 + rnd() * 12; palms.push([-190 + Math.cos(a) * r, -8 + Math.sin(a) * r * .55]); }
  const pm = new THREE.InstancedMesh(palmGeo(), vc(), palms.length);
  palms.forEach(([x, z], i) => { o.position.set(x, terrainH(x, z) - .1, z); o.rotation.y = rnd() * 6; o.scale.setScalar(.85 + rnd() * .4); o.updateMatrix(); pm.setMatrixAt(i, o.matrix); statics.push({ x, z, r: .4 }); }); pm.castShadow = true; scene.add(pm);
  // شجيرات وصخور
  const bush = THREE.mergeGeometries([...Array(9)].map((_, i) => tint(new THREE.ConeGeometry(.1, 1.1, 4).translate(0, .5, 0).rotateZ(.75).rotateY(i * .7), i % 2 ? '#7d7a45' : '#93884f')));
  const bm = new THREE.InstancedMesh(bush, vc(), 320); for (let i = 0; i < 320; i++) { const x = (rnd() - .5) * 1200, z = 36 - rnd() * 620; o.position.set(x, terrainH(x, z), z); o.rotation.y = rnd() * 6; o.scale.setScalar(.6 + rnd()); o.updateMatrix(); bm.setMatrixAt(i, o.matrix); } scene.add(bm);
  o.scale.setScalar(1);
  buildCamp();
  // أعلام القمم
  for (const p of PEAKS) { const g = new THREE.Group(), y = terrainH(p.x, p.z), s = signMesh(p.name, 6, 1.7, '#f4eee0', '#a01226'); s.position.y = 3.4; const l = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 3.4), new THREE.MeshStandardMaterial({ color: '#6b4a2e' })); l.position.y = 1.7; g.add(s, l); g.position.set(p.x + 7, y - .6, p.z); g.rotation.y = 0; scene.add(g); }
  // جمال
  const hide = '#c79a63', dk = '#a67a48', body = THREE.mergeGeometries([
    tint(new THREE.SphereGeometry(.75, 12, 9).scale(.72, .75, 1.45).translate(0, 1.95, 0), hide), tint(new THREE.SphereGeometry(.5, 10, 8).scale(.7, .85, .9).translate(0, 2.55, -.05), dk),
    tint(new THREE.CylinderGeometry(.16, .26, 1.3, 8).rotateX(.75).translate(0, 2.35, 1.4), hide), tint(new THREE.CylinderGeometry(.14, .16, .8, 8).translate(0, 3.05, 1.82), hide), tint(new THREE.SphereGeometry(.24, 8, 7).scale(.75, .75, 1.5).translate(0, 3.42, 2.02), hide),
    boxG(1.12, .12, .8, 0, 2.62, -.05, '#a01226'), boxG(1.16, .8, .55, 0, 2.2, -.05, '#a01226')]);
  const leg = tint(new THREE.CylinderGeometry(.13, .09, 1.7, 7).translate(0, -.8, 0), dk), cm = vc();
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Group(), b = new THREE.Mesh(body, cm); b.castShadow = true; g.add(b); const legs = [[-.3, .8], [.3, .8], [-.3, -.8], [.3, -.8]].map(([x, z]) => { const l = new THREE.Mesh(leg, cm); l.position.set(x, 1.7, z); l.castShadow = true; g.add(l); return l; });
    const s = i > 6 ? .62 : .9 + rnd() * .2; g.scale.setScalar(s); scene.add(g); camels.push({ g, legs, x: 215 + rnd() * 40, z: -5 - rnd() * 35, yaw: rnd() * 6, sp: 0, t: rnd() * 9, scared: 0 });
  }
  // أغراض تنضرب: أقماع وكراسي وبراميل
  const cone = THREE.mergeGeometries([tint(new THREE.ConeGeometry(.26, .8, 12).translate(0, .42, 0), '#f05a1a'), tint(new THREE.CylinderGeometry(.14, .185, .18, 12).translate(0, .46, 0), '#fff'), boxG(.6, .06, .6, 0, .03, 0, '#d94c12')]);
  const chair = THREE.mergeGeometries([boxG(.5, .05, .5, 0, .45, 0), boxG(.5, .55, .05, 0, .75, -.24), ...[[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]].map(([x, z]) => boxG(.05, .45, .05, x, .22, z)), boxG(.05, .05, .5, .24, .65, 0), boxG(.05, .05, .5, -.24, .65, 0)]);
  const barrel = THREE.mergeGeometries([tint(new THREE.CylinderGeometry(.36, .36, 1, 14).translate(0, .5, 0), '#c4162c'), tint(new THREE.CylinderGeometry(.375, .375, .22, 14).translate(0, .5, 0), '#f3eee2')]);
  const pmats = vc(.6), put = (g, x, z, pts, nm) => { const m = new THREE.Mesh(g, pmats); m.castShadow = true; m.position.set(x, groundH(x, z), z); scene.add(m); props.push({ m, x, z, pts, nm, v: null, home: [x, z] }); };
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; put(cone, Math.cos(a) * 9.5, 140 + Math.sin(a) * 9.5, 60, 'قمع'); }
  for (let i = 0; i < 10; i++) put(cone, -240 + i * 14, 220 + (i % 2 ? 4 : -4), 60, 'قمع');
  for (let i = 0; i < 9; i++) put(barrel, 262 + (i % 3) * 1, 60 + ((i / 3) | 0) * 1, 90, 'برميل');
  for (let i = 0; i < 12; i++) put(chair, -170 + (i % 6) * 1.3, 8 + ((i / 6) | 0) * 1.6, 80, 'كرسي');
}
function buildCamp() {
  const cx = -190, cz = -8, y = terrainH(cx, cz);
  const st = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#2a1c18'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#efe4cd' : '#a01226'; g.fillRect(i * 32 + 8, 0, 9, h); } }, true);
  const s = new THREE.Shape(); s.moveTo(-6, 0); s.lineTo(-5.5, 2); s.lineTo(0, 3.8); s.lineTo(5.5, 2); s.lineTo(6, 0); s.lineTo(5.6, 0); s.lineTo(5.2, 1.8); s.lineTo(0, 3.5); s.lineTo(-5.2, 1.8); s.lineTo(-5.6, 0); s.closePath();
  st.repeat.set(.15, .2);
  const tent = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 6, bevelEnabled: false }), new THREE.MeshStandardMaterial({ map: st, roughness: 1, side: THREE.DoubleSide })); tent.position.set(cx, y, cz - 10); tent.castShadow = tent.receiveShadow = true; scene.add(tent); statics.push({ x: cx, z: cz - 7, hx: 6.3, hz: 3.4 });
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(9, 5).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: canvasTex(256, 144, (g, w, h) => { g.fillStyle = '#8f1224'; g.fillRect(0, 0, w, h); g.strokeStyle = '#efdcb4'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#efdcb4' : '#1d1512'; g.save(); g.translate(38 + i * 36, h / 2); g.rotate(.785); g.fillRect(-14, -14, 28, 28); g.restore(); } }), roughness: 1 })); rug.position.set(cx, y + .08, cz - .5); rug.receiveShadow = true; scene.add(rug);
  const logs = new THREE.Mesh(THREE.mergeGeometries([...Array(6)].map((_, i) => tint(new THREE.CylinderGeometry(.09, .11, 1.3, 6).rotateZ(1.25).translate(.3, .2, 0).rotateY(i * 1.05), '#4a2f1d'))), new THREE.MeshStandardMaterial({ vertexColors: true })); logs.position.set(cx + 1, y, cz + 6); scene.add(logs);
  fireMesh = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.6, 9, 1, true).translate(0, .8, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 1.7, .35), transparent: true, opacity: .8, side: THREE.DoubleSide })); fireMesh.position.copy(logs.position); scene.add(fireMesh);
  fireLight = new THREE.PointLight('#ff8a3a', 60, 40, 1.6); fireLight.position.set(cx + 1, y + 1.8, cz + 6); scene.add(fireLight);
}

/* ---------- الدلال الذهبية ---------- */
function buildPickups() {
  const pr = [[0, 0], [.42, 0], [.5, .1], [.44, .42], [.22, .72], [.18, .86], [.3, 1], [.24, 1.08], [.1, 1.2], [.05, 1.36], [0, 1.42]].map(a => new THREE.Vector2(...a));
  const g = THREE.mergeGeometries([tint(new THREE.LatheGeometry(pr, 16), '#fff'), tint(new THREE.TorusGeometry(.32, .05, 6, 12, 3.4).rotateZ(-1.7).translate(-.38, .62, 0), '#fff'), tint(new THREE.ConeGeometry(.13, .75, 7).rotateZ(-1.05).translate(.5, .82, 0), '#fff')]);
  pickupMesh = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: '#ffc13a', metalness: .95, roughness: .22, emissive: '#7a4300', emissiveIntensity: .5 }), 24); pickupMesh.frustumCulled = false; scene.add(pickupMesh);
  const spots = [[-290, 140], [290, 140], [0, 222], [-60, 150], [60, 130], [-140, 58], [215, -20], [-190, 14]];
  for (const p of PEAKS) spots.push([p.x, p.z + 6]);
  while (spots.length < 24) { const x = (rnd() - .5) * 1000, z = -90 - rnd() * 480; if (spots.every(s => Math.hypot(s[0] - x, s[1] - z) > 90)) spots.push([x, z]); }
  spots.forEach(([x, z]) => pickups.push({ x, z, on: true, back: 0 }));
}

/* ---------- المحطة ---------- */
function buildStation() {
  const { x, z } = ST, wh = new THREE.MeshStandardMaterial({ color: '#f1efe9', roughness: .45 }), red = new THREE.MeshStandardMaterial({ color: '#b3121f', roughness: .4 }), add = (g, m, a, b, c, sh = true) => { const q = new THREE.Mesh(g, m); q.position.set(a, b, c); q.castShadow = sh; q.receiveShadow = true; scene.add(q); return q; };
  add(new THREE.BoxGeometry(36, .9, 20), wh, x, 6.5, z); add(new THREE.BoxGeometry(36.2, .42, 20.2), red, x, 6.42, z);
  const pan = new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff4e0', emissiveIntensity: 1 }); windowMats.push(pan); for (const a of [-12, 0, 12]) for (const b of [-5.5, 5.5]) { const p = add(new THREE.BoxGeometry(3, .08, 1), pan, x + a, 6.02, z + b, false); p.receiveShadow = false; } lampSpots.push([x - 8, 5.9, z], [x + 8, 5.9, z]);
  for (const s of [-1, 1]) { const sg = signMesh('محطة الهجولة', 11, 1.1, '#b3121f', '#fff'); sg.position.set(x, 6.6, z + s * 10.1); sg.rotation.y = s > 0 ? 0 : Math.PI; scene.add(sg); }
  const curb = new THREE.MeshStandardMaterial({ map: assetTex('concC.jpg', true), color: '#cfc8ba', roughness: .9 });
  for (const s of [-1, 1]) {
    const ix = x + s * 9.5; add(new THREE.BoxGeometry(1.5, .22, 11), curb, ix, .13, z); statics.push({ x: ix, z, hx: .75, hz: 5.5, h: .22 });
    for (const t of [-1, 1]) {
      add(new THREE.CylinderGeometry(.24, .24, 6, 16), wh, ix, 3.1, z + t * 4.7); statics.push({ x: ix, z: z + t * 4.7, r: .26, h: 6 });
      add(new THREE.BoxGeometry(.75, 1.75, 1), red, ix, 1.1, z + t * 2); add(new THREE.BoxGeometry(.79, .5, .8), new THREE.MeshStandardMaterial({ color: '#0f1a18', emissive: '#58ffc0', emissiveIntensity: .25, roughness: .2 }), ix, 1.5, z + t * 2, false); add(new THREE.BoxGeometry(.8, .16, 1.04), wh, ix, 2.03, z + t * 2); statics.push({ x: ix, z: z + t * 2, hx: .38, hz: .5, h: 2 });
      for (const q of [-1, 1]) { const c = new THREE.CatmullRomCurve3([[.4, 1.35, .3], [.62, .9, .32], [.58, .5, .1], [.42, .95, -.2]].map(v => new THREE.Vector3(v[0] * q, v[1], v[2]))); add(new THREE.TubeGeometry(c, 14, .025, 6), new THREE.MeshStandardMaterial({ color: '#111', roughness: .6 }), ix, .1, z + t * 2); }
      add(new THREE.CylinderGeometry(.09, .09, .9, 10), new THREE.MeshStandardMaterial({ color: '#e8b11f' }), ix, .6, z + t * 5.9); statics.push({ x: ix, z: z + t * 5.9, r: .1, h: .9 });
    }
  }
  const shop = (cz, hz, t, b, f) => { add(new THREE.BoxGeometry(12, 5, hz * 2), new THREE.MeshStandardMaterial({ map: assetTex('plasC.jpg', true, 2), color: '#e9dcc3', roughness: .9 }), 228, 2.5, cz); add(new THREE.BoxGeometry(12.6, .5, hz * 2 + .6), red, 228, 5.1, cz); statics.push({ x: 228, z: cz, hx: 6, hz }); const s = signMesh(t, 9, 1.4, b, f); s.position.set(221.8, 4.1, cz); s.rotation.y = -Math.PI / 2; scene.add(s); };
  shop(140, 15, 'بقالة المحطة', '#14683f', '#fff'); shop(178, 9, 'بنشر وسمكرة', '#e8b11f', '#2b100f');
  const gl = new THREE.MeshStandardMaterial({ color: '#1b2a30', roughness: .08, metalness: .6, emissive: '#ffe2b0', emissiveIntensity: .1 }); windowMats.push(gl); for (let i = -2; i <= 2; i++) add(new THREE.BoxGeometry(.1, 2.6, 4.6), gl, 221.95, 1.5, 140 + i * 5.2, false); add(new THREE.BoxGeometry(.1, 3.2, 6), new THREE.MeshStandardMaterial({ color: '#2c2a29', roughness: .9 }), 221.95, 1.6, 178, false);
  const tg = wheelParts(.36, 0, 1).t, tm = new THREE.InstancedMesh(tg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), 20), o = new THREE.Object3D(); for (let i = 0; i < 20; i++) { o.position.set(220.8, .14 + (i % 5) * .25, 171.5 + (i / 5 | 0) * .85 + (i > 9 ? 9.5 : 0)); o.rotation.z = 1.57; o.updateMatrix(); tm.setMatrixAt(i, o.matrix); } tm.castShadow = true; scene.add(tm); statics.push({ x: 220.8, z: 172, hx: .4, hz: .9, h: 1.4 }, { x: 220.8, z: 183, hx: .4, hz: .9, h: 1.4 });
  const mk = new THREE.Mesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ transparent: true, roughness: .9, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, map: canvasTex(512, 512, (g, w) => { g.strokeStyle = '#f0b323'; g.lineWidth = 18; g.setLineDash([60, 34]); g.strokeRect(20, 20, w - 40, w - 40); g.fillStyle = '#f0b323'; g.font = '120px Lalezar, sans-serif'; g.textAlign = 'center'; g.fillText('بنشر', w / 2, 240); g.font = '62px Lalezar, sans-serif'; g.fillText('وقّف وصلّح', w / 2, 340); }) })); mk.position.set(ST.fx, .1, ST.fz); mk.rotation.y = -Math.PI / 2; mk.receiveShadow = true; scene.add(mk);
  for (const s of [-1, 1]) { const g = signMesh('زقاق الشجعان', 9.5, 1.5, '#17181c', '#f0b323'); g.position.set(AL.x, 6.4, 140 + s * 62); g.rotation.y = s > 0 ? 0 : Math.PI; scene.add(g); }
}
/* ---------- المطر ---------- */
let rainM;
function buildRain() {
  const n = 2600, p = new Float32Array(n * 6), e = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = rnd() * 40, y = rnd() * 22, z = rnd() * 40; p.set([x, y, z, x, y, z], i * 6); e[i * 2 + 1] = 1; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('e', new THREE.BufferAttribute(e, 1));
  rainM = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, c: { value: new THREE.Vector3() }, a: { value: 0 }, li: { value: new THREE.Color(1, 1, 1) } }, vertexShader: 'attribute float e; uniform float t; uniform vec3 c; varying float vA; void main(){ vec3 p=position; p.y-=t*21.; p.x+=t*2.5; p=mod(p-c,vec3(40.,22.,40.))-vec3(20.,8.,20.)+c; p.y+=e*.62; p.x-=e*.07; vA=1.-e*.8; vec4 m=viewMatrix*vec4(p,1.); vA*=smoothstep(.6,3.,-m.z); gl_Position=projectionMatrix*m; }', fragmentShader: 'uniform float a; uniform vec3 li; varying float vA; void main(){ gl_FragColor=vec4(li,vA*a*.42); }' })); rainM.frustumCulled = false; rainM.visible = false; rainM.renderOrder = 6; scene.add(rainM);
}
