// المدينة: عمارات بشبابيك مضاءة، شوارع فيها سيارات، لوحات نيون، وسطح البطلة.
// المتر هو الوحدة، والبطلة عند نقطة الأصل على سطح ارتفاعه ROOF، ووجهها لجهة سالب Z.
import * as THREE from './three.js';
import { district, STAGE } from './district.js';
import { scene, mat, prop, ink, V, TAU, clamp, lerp, part, merge, box, cyl, sph, tor, tube, cv } from './gl.js';

export const ROOF = 62, RAIL = 1.0;
const RAD = Math.PI / 180;
export const at = (d, az, y) => V(Math.sin(az * RAD) * d, y, -Math.cos(az * RAD) * d);
// الأسطح اللي توقف عليها الأهداف: مسافة، زاوية، ارتفاع، عرض، عمق
export const SPOTS = {
  B: { d: 300, az: 7, y: 45, w: 34, l: 28 },
  D: { d: 300, az: -3, y: 40, w: 32, l: 28 }, E: { d: 400, az: -13, y: 38, w: 44, l: 34 }, F: { d: 500, az: 9.5, y: 57, w: 34, l: 34 }, G: { d: 300, az: 17, y: 44, w: 30, l: 26 } };
for (const k in SPOTS) SPOTS[k].p = at(SPOTS[k].d, SPOTS[k].az, SPOTS[k].y);
// أسطح المهمات بالترتيب من القريب للبعيد: نقطة الوقوف قدّام السطح
const sp = (k, dz) => ({ x: SPOTS[k].p.x, y: SPOTS[k].y + .05, z: SPOTS[k].p.z + dz });
export const ROOFS = { D: sp('D', 1), B: sp('B', 9), G: sp('G', 8), E: sp('E', 8), F: sp('F', 12), A: { x: 0, y: 48, z: -446 }, C: { x: 184, y: 54, z: -448 }, H: { x: 46, y: 50, z: -541 }, L: { x: -46, y: 46, z: -540 }, J: { x: 92, y: 56, z: -585 }, K: { x: -92, y: 53, z: -629 }, M: { x: -184, y: 78, z: -631 } };
export const blocks = [];   // صناديق العمارات، نحتاجها لتصادم الطلقة

let seed = 90210; const rs = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const t = seed / 2147483647; return b === undefined ? t * a : a + t * (b - a); };
const part3 = (w, h, d, c, x, y, z, o = {}) => part(box(w, h, d), c, { at: [x, y, z], ...o });

const FACADE = `
 float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }`;
const FACADE_FS = `
 vec3 n=normalize(vN),v=normalize(cameraPosition-vW); float ty=floor(vF.w+.5),sd=floor(vF.z*997.+.5)/997.; vec3 base=sd<.2?vec3(.42,.34,.44):sd<.4?vec3(.56,.42,.42):sd<.6?vec3(.30,.32,.46):sd<.8?vec3(.62,.52,.48):vec3(.34,.27,.38);
 float s=shd(),nl=smoothstep(-.02,.06,dot(n,uSunD))*s; vec3 c;
 if(ty>2.5){ vec2 g=vF.xy/2.4; vec2 f=abs(fract(g)-.5),w=fwidth(g); float ln=smoothstep(.5-w.x*1.5-.02,.5,f.x)+smoothstep(.5-w.y*1.5-.02,.5,f.y); vec3 a=base*.9*(.9+.2*no(vF.xy*.05).b); c=toon(a*(1.-.25*clamp(ln,0.,1.)*(1.-smoothstep(.2,.8,max(w.x,w.y)))),nl); }
 else { vec2 cs=ty<.5?vec2(3.4,3.3):ty<1.5?vec2(2.1,3.7):vec2(5.6,3.5); vec2 lo=ty<.5?vec2(.22,.24):ty<1.5?vec2(.05,.10):vec2(.06,.32),hi=ty<.5?vec2(.78,.80):ty<1.5?vec2(.95,.93):vec2(.94,.80);
  vec2 g=vF.xy/cs,id=floor(g),f=fract(g),w=max(fwidth(g),vec2(.001)); vec2 e=smoothstep(lo-w,lo+w,f)*(1.-smoothstep(hi-w,hi+w,f)); float fd=1.-smoothstep(.30,.95,max(w.x,w.y)); float m=mix((hi.x-lo.x)*(hi.y-lo.y),e.x*e.y,fd);
  float h=hs(id+sd*91.),h2=hs(id*1.7+sd*37.+3.),lit=step(ty>.5&&ty<1.5?.76:.60,h);
  vec3 a=base*(.92+.16*no(vF.xy*.03).b); float ledge=(1.-smoothstep(.0,.05+w.y,f.y))*fd; a*=1.+ledge*.35; a*=1.-.28*(1.-smoothstep(.05,.13,f.y))*step(.05,f.y)*fd;
  c=toon(a,nl); c+=a*vec3(.55,.20,.10)*exp(-vF.y*.045)*1.3;
  vec3 rf=reflect(-v,n); vec3 gl=mix(uSk[0]*.55,uSk[1]*.7,smoothstep(.0,.35,abs(rf.y)))*.55+uSunC*pow(max(dot(rf,uSunD),0.),24.)*1.6; gl*=.75+.5*h2; gl+=vec3(.12)*smoothstep(.02,.0,abs(fract(f.x*.5+f.y*.35+h2)-.5)-.05)*fd;
  vec3 wm=h2<.62?vec3(1.75,1.02,.42):h2<.82?vec3(1.55,1.30,.95):h2<.92?vec3(.55,1.15,1.40):vec3(1.5,.55,.85); vec2 q=(f-lo)/(hi-lo); float cur=h2<.5?smoothstep(.30+h2*.3,.34+h2*.3,abs(q.x-.5)):smoothstep(.45,.50,q.y)*step(.7,h2); wm*=mix(1.,.62,cur*fd)*(.62+.5*q.y); wm*=mix(1.,.35,(1.-smoothstep(.05,.08,abs(q.x-.25-h2*.4)))*step(q.y,.55)*step(.75,hs(id+7.))*fd);
  vec3 win=mix(gl,wm*.92,lit); float mu=smoothstep(.03+w.x,.0+w.x*.5,abs(q.x-.5))*step(ty,.5)*fd; win=mix(win,a*.35,mu); c=mix(c,win,m); }
 o=vec4(air(c,vW),1.);`;

const GROUND_FS = `
 vec2 p=vW.xz; vec2 g=(p+23.)/46.,c=(fract(g)-.5)*46.; vec2 id=floor(g); vec2 dl=23.-abs(c); vec3 a=vec3(.10,.085,.13); vec3 e=vec3(0.);
 float rx=1.-smoothstep(5.6,6.2,dl.x),rz=1.-smoothstep(5.6,6.2,dl.y); float road=max(rx,rz); a=mix(vec3(.20,.16,.21),a,road);
 float fw=fwidth(p.x)+fwidth(p.y); float dash=step(.5,fract(p.y*.16))*(1.-smoothstep(.12,.2+fw,dl.x))*rx*(1.-rz)+step(.5,fract(p.x*.16))*(1.-smoothstep(.12,.2+fw,dl.y))*rz*(1.-rx); a+=dash*.45;
 for(int k=0;k<2;k++){ float al=k==0?p.y:p.x,ac=k==0?c.x:c.y,rd=k==0?floor((p.x)/46.+1.):floor((p.y)/46.+1.); float sg=ac>0.?-1.:1.; float of=23.-abs(ac); float dr=k==0?sg:-sg; float t=al*dr-uT*(9.+4.*fract(rd*.37)); float cl=floor(t/11.),h=fract(sin(cl*17.3+rd*71.7+sg*5.)*4375.5); float on=step(.42,h); vec2 q=vec2((fract(t/11.)-.5)*11.,of-2.7); float d=length(q*vec2(.55,1.)); vec3 L=dr>0.?vec3(2.4,.30,.22):vec3(2.2,1.9,1.4); e+=L*on*(exp(-d*d*1.6)*1.3+exp(-d*.55)*.10)*(k==0?rx:rz); }
 float lamp=exp(-pow(length(vec2(dl.x-7.,mod(p.y,23.)-11.5)),2.)*.05)+exp(-pow(length(vec2(dl.y-7.,mod(p.x,23.)-11.5)),2.)*.05); e+=vec3(1.1,.52,.20)*lamp*.55;
 o=vec4(air(toon(a,shd()*.5)+e+a*vec3(.5,.22,.12),vW),1.);`;

let facM, P, N, F, I;
function slab(x, z, w, l, y0, y1, sd, ty) {      // صندوق عمارة: أربع واجهات وسطح
  const X = w / 2, Z = l / 2, h = y1 - y0, quad = (pts, n, uv, t) => { const b = P.length / 3; pts.forEach((p, i) => { P.push(...p); N.push(...n); F.push(uv[i][0], uv[i][1], sd, t); }); I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  const side = (ax, az, bx, bz, nx, nz, len) => quad([[ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az]], [nx, 0, nz], [[0, y0], [len, y0], [len, y1], [0, y1]], ty);
  side(x - X, z + Z, x + X, z + Z, 0, 1, w); side(x + X, z - Z, x - X, z - Z, 0, -1, w); side(x + X, z + Z, x + X, z - Z, 1, 0, l); side(x - X, z - Z, x - X, z + Z, -1, 0, l);
  quad([[x - X, y1, z + Z], [x + X, y1, z + Z], [x + X, y1, z - Z], [x - X, y1, z - Z]], [0, 1, 0], [[0, 0], [w, 0], [w, l], [0, l]], 3); blocks.push([x - X, x + X, y0, y1, z - Z, z + Z]); void h;
}
// أغراض السطح: حافة، مكيفات، خزان، غرفة درج، هوائي
function roofKit(x, y, z, w, l, o, clear) {
  const g = o, c = ['#6b5a72', '#7d6670', '#575a78'][rs(3) | 0], X = w / 2, Z = l / 2;
  g.push(part3(w + .5, 1.0, .5, c, x, y + .5, z + Z), part3(w + .5, 1.0, .5, c, x, y + .5, z - Z), part3(.5, 1.0, l, c, x - X, y + .5, z), part3(.5, 1.0, l, c, x + X, y + .5, z));
  const spot = () => { const a = rs() < .5 ? -1 : 1; return [x + a * rs(X * .5, X * .78), z - rs(.1, .7) * Z]; };
  for (let i = 0, n = 2 + rs(3) | 0; i < n; i++) { const [a, b] = spot(); if (clear && Math.abs(a - x) < 7) continue; g.push(part3(2.2, 1.5, 1.8, '#b9b4c4', a, y + .75, b), part(cyl(.6, .6, .12, 12), '#3a3550', { at: [a, y + 1.56, b] }), part3(1.7, .9, .06, '#4b4562', a, y + .75, b + .92)); }
  if (!clear) { const [a, b] = spot(); if (rs() < .5) g.push(part(cyl(1.5, 1.5, 2.6, 14), '#8a6a62', { at: [a, y + 3, b] }), part(new THREE.ConeGeometry(1.7, .9, 14), '#5d4654', { at: [a, y + 4.7, b] }), ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(q => part3(.16, 1.8, .16, '#4a3d50', a + q[0], y + .9, b + q[1]))); else g.push(part3(4, 3, 4.6, c, a, y + 1.5, b), part3(4.5, .3, 5.1, '#4a4060', a, y + 3.1, b), part3(1.1, 2, .1, '#ffd08a', a, y + 1.1, b + 2.33, { e: .7 })); }
  if (rs() < .6) { const [a, b] = spot(), h = rs(4, 9); g.push(part(cyl(.05, .09, h, 6), '#4a4560', { at: [a, y + h / 2, b] }), part(sph(.16, 8, 6), '#ff4a55', { at: [a, y + h, b], e: 2.4 })); for (let i = 1; i < 4; i++) g.push(part3(1.2 - i * .2, .05, .05, '#4a4560', a, y + h * (.5 + i * .14), b)); }
}
const SIGN = [['NOVA', '#ff5c8a'], ['ORBIT', '#4fe0ff'], ['قمر', '#ffd45c'], ['HALO', '#b48cff'], ['24H', '#63ffb0'], ['PIXEL', '#ff8a4f'], ['ECHO', '#4fb8ff'], ['نجمة', '#ff6fd0'], ['SKY BAR', '#ffb14f'], ['RAMEN', '#ff5a4a'], ['LUNA', '#8ff0ff'], ['METRO', '#ffe06a'], ['BANK', '#ffe9a8'], ['GOLD', '#ffc93a'], ['HOTEL', '#ff8fb0'], ['CAFE', '#7dffd0'], ['روضة', '#ff9a4f']];
function signs(list) {
  const W = 1024, H = 1024, cw = W / 4, ch = H / 5, t = cv(W, H, c => { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle'; SIGN.forEach(([s, k], i) => { const x = (i % 4 + .5) * cw, y = ((i / 4 | 0) + .5) * ch; c.save(); c.translate(x, y); c.strokeStyle = k; c.lineWidth = 7; c.shadowColor = k; c.shadowBlur = 22; c.strokeRect(-cw * .42, -ch * .37, cw * .84, ch * .74); c.font = (s.length > 5 ? 62 : 84) + 'px Lalezar'; c.fillStyle = '#fff'; c.fillText(s, 0, 8); c.shadowBlur = 0; c.globalAlpha = .55; c.fillStyle = k; c.fillText(s, 0, 8); c.restore(); }); });
  const p = [], n = [], u = [], ix = []; list.forEach(([x, y, z, w, k], i) => { const h = w * .62, b = i * 4, a = k % 4 / 4, d = 1 - ((k / 4 | 0) + 1) / 5; p.push(x - w / 2, y - h / 2, z, x + w / 2, y - h / 2, z, x + w / 2, y + h / 2, z, x - w / 2, y + h / 2, z); for (let j = 0; j < 4; j++) n.push(0, 0, 1); u.push(a, d + .016, a + .25, d + .016, a + .25, d + .184, a, d + .184); ix.push(b, b + 1, b + 2, b, b + 2, b + 3); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('aU', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix);
  const m = new THREE.Mesh(g, mat({ name: 'sign', u: { uS: { value: t } }, vd: 'attribute vec2 aU; varying vec2 vU;', vs: 'vU=aU;', fd: 'varying vec2 vU; uniform sampler2D uS;', fs: 'vec3 t=texture2D(uS,vU).rgb; float k=.92+.08*sin(uT*9.+vW.x); o=vec4(air(vec3(.03,.025,.06)+t*2.1*k,vW),1.);' })); m.frustumCulled = false; scene.add(m);
}
export function buildCity() {
  P = []; N = []; F = []; I = []; const kit = [], sg = [], S = Object.values(SPOTS), eye = ROOF + 1.4;
  const fits = (x, z, w, l) => S.every(s => Math.abs(s.p.x - x) > (s.w + w) / 2 + 3 || Math.abs(s.p.z - z) > (s.l + l) / 2 + 3) && (Math.abs(x) > 14 + w / 2 || Math.abs(z - 6) > 14 + l / 2);
  const cap = (x, z, w, l) => { let m = 1e9; for (const s of S) for (let t = .06; t < 1.45; t += .02) { const px = s.p.x * t, pz = s.p.z * t; if (Math.abs(px - x) < w / 2 + 9 && Math.abs(pz - z) < l / 2 + 7) m = Math.min(m, lerp(eye, s.y, Math.min(t, 1)) - (t > 1 ? 1 : 5)); } return m; };
  for (const s of S) { slab(s.p.x, s.p.z, s.w, s.l, 0, s.y, rs(), rs(3) | 0); roofKit(s.p.x, s.y, s.p.z, s.w, s.l, kit, true); }
  slab(0, 6, 20, 16.6, 0, ROOF - .05, .3, 0);
  const put = (x, z, C) => { const d = Math.hypot(x, z), az = Math.abs(Math.atan2(x, -z)) / RAD, w = rs(.58, .76) * C, l = rs(.58, .76) * C; if (!fits(x, z, w, l) || Math.abs(x) < STAGE.x1 + w / 2 + 2 && z + l / 2 > STAGE.back - 2 && z - l / 2 < STAGE.z1 + 2) return; let h = rs(20, 54); const far = d > 560, side = az > 24; if ((far || side) && d > 90 && rs() < (far ? .34 : .4)) h = rs(70, far ? 185 : 135); if (z > 30) h = rs(24, 120); if (d < 170 && z < 0) h = Math.min(h, 44); const m = cap(x, z, w, l); if (h > m) h = m - rs(0, 6); if (z < 0 && z > STAGE.z1 - 40 && Math.abs(x) - w / 2 < 26 - z * .55) h = Math.min(h, 58 * (1 + (z - l / 2) / 150) - rs(0, 5)); if (h < 9) return; const sd = rs(), ty = h > 65 ? 1 + (rs() < .4 ? 1 : 0) : rs(3) | 0;
    if (h > 85) { const a = h * rs(.55, .75); slab(x, z, w, l, 0, a, sd, ty); slab(x, z, w * .74, l * .74, a, h, sd, ty); if (rs() < .6) { const q = rs(14, 30); kit.push(part(cyl(.12, .5, q, 6), '#4a4560', { at: [x, h + q / 2, z] }), part(sph(.7, 8, 6), '#ff4a55', { at: [x, h + q, z], e: 2.6 })); } } else { slab(x, z, w, l, 0, h, sd, ty); if (d < 430 && z < 20) roofKit(x, h, z, w, l, kit); }
    if (z < -60 && d < 720 && h > 26 && rs() < .30) sg.push([x + rs(-.15, .15) * w, h - rs(5, 9), z + l / 2 + .4, rs(9, 14), rs(12) | 0]); };
  for (let i = -20; i <= 20; i++) for (let j = -9; j <= 17; j++) { const x = i * 46, z = -j * 46; if (Math.hypot(x, z) < 800) put(x, z, 46); }
  for (let i = -15; i <= 15; i++) for (let j = 6; j <= 15; j++) { const x = i * 92, z = -j * 92; if (Math.hypot(x, z) >= 830) put(x, z, 84); }
  district(slab, sg); for (const s of [['B', 1], ['D', 8], ['G', 10]]) { const q = SPOTS[s[0]]; sg.push([q.p.x, q.y - 7, q.p.z + q.l / 2 + .4, 13, s[1]]); } signs(sg);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(F, 4)); g.setIndex(I);
  facM = mat({ name: 'facade', vd: 'attribute vec4 aF; varying vec4 vF;', vs: 'vF=aF;', fd: 'varying vec4 vF;' + FACADE, fs: FACADE_FS }); const m = new THREE.Mesh(g, facM); m.frustumCulled = false; m.receiveShadow = true; scene.add(m);   // العمارات ما ترمي ظل عشان الشارع يبقى مضيء والناس واضحين
  const k = new THREE.Mesh(merge(kit), prop); k.castShadow = k.receiveShadow = true; k.frustumCulled = false; scene.add(k);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(3000, 2100).rotateX(-Math.PI / 2), mat({ name: 'ground', fs: GROUND_FS })); gr.position.set(0, .4, -480); gr.frustumCulled = false; scene.add(gr);
  ownRoof();
}
// سطح البطلة: بلاط، درابزين، كراتين، إضاءة معلقة، ونبتة
function ownRoof() {
  const Y = ROOF, g = [], b = (w, h, d, c, x, y, z, o) => g.push(part3(w, h, d, c, x, Y + y, z, o));
  b(20, .3, 16.4, '#5a4c62', 0, -.15, 6.1); for (let i = -9; i < 10; i += 1) for (let j = -1; j < 14; j++) { const k = (i * 7 + j * 13 & 7) / 7; b(.96, .05, .96, k > .7 ? '#8b7680' : k > .3 ? '#806c7a' : '#776474', i + .5 - .5, .02, j + .1); }
  b(20.4, RAIL - .1, .34, '#6d5a70', 0, (RAIL - .1) / 2, -1.0); b(20.6, .12, .52, '#a58c92', 0, RAIL - .05, -1.0); for (const s of [-1, 1]) { b(.34, RAIL - .1, 15.4, '#6d5a70', s * 10, (RAIL - .1) / 2, 6.6); b(.52, .12, 15.6, '#a58c92', s * 10, RAIL - .05, 6.6); } for (let i = -9; i <= 9; i += 3) b(.5, RAIL - .1, .5, '#5f4e64', i, (RAIL - .1) / 2, -1.02);
  b(1.5, .5, .75, '#39415c', 1.75, .3, -.25, { r: .5 }); b(1.52, .06, .77, '#ff4f63', 1.75, .45, -.25); b(.7, .36, .5, '#7a5a42', 1.6, .75, -.22); b(.72, .05, .1, '#c9a070', 1.6, .93, -.22);
  b(4.2, 3, 3.6, '#75616f', -6.4, 1.5, 10); b(4.6, .25, 4, '#4a4060', -6.4, 3.1, 10); b(1.2, 2.1, .1, '#ffcf8a', -5.6, 1.1, 8.16, { e: .8 }); b(2.2, 1.5, 1.6, '#b9b4c4', 6.5, .8, 8.2); g.push(part(cyl(.55, .55, .1, 14), '#3a3550', { at: [6.5, Y + 1.6, 8.2] }));
  g.push(part(cyl(1.5, 1.5, 2.4, 18), '#8a6a62', { at: [7, Y + 3.4, 12] }), part(new THREE.ConeGeometry(1.7, .9, 18), '#5d4654', { at: [7, Y + 5, 12] })); for (const q of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b(.18, 2.4, .18, '#4a3d50', 7 + q[0], 1.2, 12 + q[1]);
  const p0 = [-9.6, 3.6, -.8], p1 = [9.6, 3.6, -.8]; for (const p of [p0, p1]) b(.09, 3.7, .09, '#3d3450', p[0], 1.85, p[2]);
  for (const [A, B] of [[p0, [-6, 3.2, 8.2]], [p1, [5.6, 4.4, 11]]]) { const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([lerp(A[0], B[0], t), Y + lerp(A[1], B[1], t) - Math.sin(t * Math.PI) * .8, lerp(A[2], B[2], t)]); } g.push(part(tube(pts, .012, 24, 4), '#2a2438')); pts.slice(1, -1).forEach((p, i) => g.push(part(sph(.065, 10, 8), i % 2 ? '#ffca7a' : '#ffe2b0', { at: [p[0], p[1] - .09, p[2]], e: 2 }))); }
  for (const [x, z, s] of [[-2.6, -.35, 1], [-3.3, -.3, .7], [4.2, -.3, .9]]) { g.push(part(cyl(.22 * s, .16 * s, .36 * s, 12), '#c4694a', { at: [x, Y + .2 * s, z] })); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = .16 * s; g.push(part(sph(1, 8, 6), i % 2 ? '#3f8a5c' : '#5aa564', { at: [x + Math.cos(a) * r, Y + (.55 + .16 * (i % 3)) * s, z + Math.sin(a) * r], s: [.15 * s, .17 * s, .15 * s] })); } }
  const G = merge(g); for (const m of [prop, ink]) { const q = new THREE.Mesh(G, m); q.castShadow = m === prop; q.receiveShadow = true; scene.add(q); }
}
// أول عمارة تصدمها الطلقة عند هالنقطة
export const inBlock = p => { for (const b of blocks) if (p.x > b[0] && p.x < b[1] && p.y > b[2] && p.y < b[3] && p.z > b[4] && p.z < b[5]) return true; return p.y < .4; };
void clamp; void tor;
