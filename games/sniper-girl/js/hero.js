// البطلة: شعر أبيض بذيل حصان وسماعة، ووقفتين: تصويب، ووقفة القائمة والبندقية بيدينها.
import * as THREE from './three.js';
import { prop, ink, mat, V, M4, TAU, clamp, lerp, smooth, damp, part, merge, cyl, tor } from './gl.js';
import { Figure, LOOK, P0, noise1 } from './figure.js';
import { HOLD } from './rifle.js';
// ذيل الحصان: خصل مدببة تنبت من ربطة خلف الراس
function ponytail(lock) { const P = [], N = [], H = [], I = [], n = 16, k = 7; let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647 * 2 - 1;
  for (let c = 0; c < (lock ? 3 : 17); c++) { const a = c / 17 * TAU, sp = c ? .035 + .05 * Math.abs(r()) : 0, ln = .62 + r() * .10, w = c ? .036 + r() * .007 : .05, ph = r() * 3, ox = Math.cos(a) * sp, oy = Math.sin(a) * sp, b = P.length / 3, at = q => lock ? V(lock * (.006 * c + .018 * Math.sin(q * 2.6 + c)), -q * (.27 - c * .05), -.012 * c - .030 * Math.sin(q * 3)) : V(ox * (.25 + q * 1.5) + Math.sin(q * 5 + ph) * .012, .05 * Math.sin(q * 3.14) * (1 - q) + oy * (.25 + q) - q * q * ln * .78 - q * .05, .10 * Math.sin(Math.min(1, q * 2.2) * 1.57) + q * ln * .30);
    for (let i = 0; i <= n; i++) { const q = i / n, p = at(q), d = at(q + .01).sub(p).normalize(), x = V(1, 0, 0).addScaledVector(d, -d.x).normalize(), y = d.clone().cross(x), R = (lock ? .017 : w) * Math.pow(Math.sin(Math.min(1, q * 3 + .18) * 1.57), .7) * Math.pow(1 - q, .55) + .0006; for (let j = 0; j < k; j++) { const t = j / k * TAU, m = x.clone().multiplyScalar(Math.cos(t)).addScaledVector(y, Math.sin(t) * .7); P.push(p.x + m.x * R, p.y + m.y * R, p.z + m.z * R); N.push(m.x, m.y, m.z); H.push(q, ph); if (i) { const u = b + i * k + j, v = b + i * k + (j + 1) % k; I.push(u - k, v - k, u, v - k, v, u); } } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aH', new THREE.Float32BufferAttribute(H, 2)); g.setIndex(I); return g; }
const TAILV = 'vH=aH; float q=aH.x*aH.x*uA; p.x+=(sin(uT*3.1-aH.x*4.+aH.y)*.035+sin(uT*7.3-aH.x*9.+aH.y*2.)*.012+.10)*q; p.y+=(sin(uT*2.3-aH.x*3.+aH.y)*.03+.12)*q; p.z+=sin(uT*4.1-aH.x*5.+aH.y)*.03*q;';

// ذيل حصان لأي شخصية: لون، وقوة الحركة، وخصلتين قدّام
export function addTail(f, col, locks = true, sc = 1) {
    const tm = a => [mat({ name: 'tail', u: hm(col, a), ...TM }), mat({ name: 'tailInk', side: THREE.BackSide, u: hm(col, a), ...KM })], hm = (c, a = 1) => ({ uC: { value: new Color3(c) }, uA: { value: a } }), TM = { vd: 'attribute vec2 aH; varying vec2 vH; uniform float uA;', vs: TAILV, fd: 'varying vec2 vH; uniform vec3 uC;', fs: 'vec3 n=normalize(vN),v=normalize(cameraPosition-vW); float l=smoothstep(-.05,.05,dot(n,uSunD))*shd(); float st=no(vec2(vH.y*3.+n.x*.35,vH.x*.25)).b; vec3 a=uC*mix(.72,1.12,smoothstep(.42,.58,st)); vec3 c=a*mix(vec3(.62,.56,.80)*mix(vec3(1.),uTS,.4),uSunC*1.12,l); float ve=1.-max(dot(n,v),0.); c+=(a*.8+.06)*uSunC*smoothstep(.5,.75,ve)*uRim*.5; o=vec4(air(c,vW),1.);' }, KM = { vd: 'attribute vec2 aH; varying vec2 vH; uniform float uA;', vs: TAILV + 'p+=n*.0016;', fd: 'uniform vec3 uC;', fs: 'o=vec4(air(uC*.10,vW),1.);' }, [TA, KA] = tm(1), [TL, KL] = tm(.28), T = new THREE.Mesh(ponytail(), TA), K = new THREE.Mesh(T.geometry, KA);
    const loc = !locks ? [] : [-1, 1].flatMap(s => { const g = ponytail(s); return [T, K].map(m => { const q = new THREE.Mesh(g, m === T ? TL : KL); q.position.set(s * .089, 1.515, -.052); q.scale.set(1, 1, .8); return q; }); });
    for (const m of [T, K]) m.position.set(0, 1.585, .105); for (const m of [T, K, ...loc]) { m.frustumCulled = false; m.castShadow = m === T; f.head.add(m); if (m === T || m === K) m.scale.setScalar(sc); }
}
class Color3 extends THREE.Color { }
const AN = .1007;
export class Hero extends Figure {
  constructor() { super({ print: 1, solo: 1, hair: 'boy' }); addTail(this, LOOK[6]); this.t = 0; this.kick = 0; this.h1 = V(); this.touchT = -4;
    const hs = [part(tor(.128, .009, 8, 26, Math.PI), '#20263a', { at: [0, 1.525, .012], r: .4 }), part(tor(.030, .013, 8, 18), '#ff4f63', { at: [0, 1.59, .118], rot: [.5, 0, 0] })]; for (const s of [-1, 1]) hs.push(part(cyl(.036, .036, .026, 20), '#20263a', { at: [s * .118, 1.505, .012], rot: [0, 0, Math.PI / 2], r: .4 }), part(cyl(.024, .024, .030, 20), '#38cfff', { at: [s * .121, 1.505, .012], rot: [0, 0, Math.PI / 2], e: .9 }));
    for (const m of [prop, ink]) { const q = new THREE.Mesh(this.hs ||= merge(hs), m); q.frustumCulled = false; this.head.add(q); } }
  mood(m) { this.moT.x = m === 'happy' ? 1 : .1; this.moT.y = m === 'aim' ? .22 : 0; }
  shoot() { this.kick = 1; }
  // r = البندقية (بإحداثيات الجذر)، idle = وقفة القائمة
  update(dt, r, idle) { this.blink(dt); const t = this.t; this.kick = damp(this.kick, 0, 9, dt); const k = this.kick, br = Math.sin(t * 1.7) * .006, T = P0(), at = v => v.clone().applyMatrix4(r.matrix), di = v => v.clone().transformDirection(r.matrix); T.fast = 1;
    // كل كم ثانية تحط يدها على السماعة وترجعها
    this.touchT += dt; if (this.touchT > 7) this.touchT = -5; const h = idle ? smooth(clamp(this.touchT / .55)) * (1 - smooth(clamp((this.touchT - 2.6) / .6))) : 0;
    if (idle) Object.assign(T, { hx: -.02, hy: .925, hp: -.02, hyaw: -.14, hr: .045, sp: .02 + br, sy: .05, sr: -.045, cp: .03, cy: .05, cr: -.02, nx: .02 + Math.sin(t * .7) * .025, ny: .10 + Math.sin(t * .45) * .14, nr: -.04 - h * .10, Lx: -.12, Ly: AN, Lz: .04, Rx: .15, Ry: AN, Rz: -.06, Lyaw: .22, Ryaw: -.40 });
    else Object.assign(T, { hx: -.05, hy: .80 + br, hz: .40 + k * .05, hp: .46 - k * .10, hyaw: -.62, sp: .10, sy: .20, cp: .04 - k * .06, cy: .26, nx: -.42 - k * .10, ny: .22, nr: -.17, Lx: -.20, Ly: AN, Lz: .14, Rx: .24, Ry: AN, Rz: .78, Lyaw: .12, Ryaw: -.62, Rp: -.25 });
    const L = at(HOLD.L), R = at(HOLD.R), E = V(-.150, 1.53, -.02), F1 = di(V(.86, .10, -.50)), F2 = V(.12, .92, .10), P1 = di(V(0, 1, 0)), P2 = V(1, -.1, .1); if (h > 0) { L.lerp(E.applyMatrix4(this.head.matrix), h); L.x -= Math.sin(h * Math.PI) * .10; L.z -= Math.sin(h * Math.PI) * .10; }
    T.lx = L.x; T.ly = L.y; T.lz = L.z; T.rx = R.x; T.ry = R.y; T.rz = R.z; T.Lh = { F: F1.lerp(F2, h).normalize(), P: P1.lerp(P2, h).normalize() }; T.Rh = { F: di(V(-.22, -.30, -1)), P: di(V(-1, 0, .22)) }; T.Lg = lerp(.62, .18, h); T.Rg = .92; T.Lp0 = idle ? V(-.75, -.6, lerp(.25, -.1, h)) : V(-.45, -.9, .15); T.Rp0 = idle ? V(.8, -.45, .45) : V(.62, -.72, .30);
    this.pose(T, dt);
    const gu = 1 + .35 * noise1(t * 3.1) + .2 * noise1(t * 7.7), wv = V(.05, .012, .022).multiplyScalar(gu); this.h1.addScaledVector(V().copy(wv).sub(this.hv), 90 * Math.min(dt, .03)).multiplyScalar(Math.exp(-7 * dt)); this.hv.addScaledVector(this.h1, Math.min(dt, .03)); this.hairU.value.copy(this.hv).clampLength(0, .1); this.hair2.value.copy(this.hv).multiplyScalar(1.25).clampLength(0, .12); this.clo.value.set(.012 * gu, .003, .010 * gu); }
}
// وقفة القائمة: البندقية مايلة قدّام الصدر والفوهة لفوق
export const REST = new M4().makeBasis(V(.10, .04, -1).normalize(), V(.64, .765, .10).normalize(), V(.765, -.64, .05).normalize()).setPosition(.135, 1.055, -.235);
