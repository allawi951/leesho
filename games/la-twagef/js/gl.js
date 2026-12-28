// المحرك: مواد مرسومة، ظلال، مراية الماء، وطبقات الصورة النهائية (توهّج، أشعة شمس، ضبابية حركة، ACES)
import * as THREE from './three.js?v=ef3d250e';
export const { Vector2: V2, Vector3: V3, Vector4: V4, Matrix4: M4, Quaternion: QT, Color, Euler } = THREE;
export const V = (x = 0, y = 0, z = 0) => new V3(x, y, z), TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)), smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); }, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
export const col = h => new Color(h);
const SUN = new V3(.60, .72, .30).normalize();
export const G = { uT: { value: 0 }, uSunD: { value: SUN }, uNo: { value: null }, uPano: { value: null }, uClip: { value: new V4(0, 1, 0, 1e6) }, uMir: { value: null }, uMirM: { value: new M4() }, uHero: { value: V() }, uWind: { value: 1 }, uSunC: { value: new Color(1.13, 1.06, .95) }, uShC: { value: col('#6f8fd6') } };
export const post = { flash: 0, dark: 0, blur: 1, lines: 0, sat: 1, foc: V() };
export let R, scene, cam, sun, Q, tierN = 1;
export const TIERS = [{ px: 1.1, shadow: 1024, msaa: 2, blur: 0, mir: .32, rays: 10, far: 420, pano: 4096, grass: .4 }, { px: 1.5, shadow: 1536, msaa: 4, blur: 5, mir: .42, rays: 16, far: 620, pano: 6144, grass: .75 }, { px: 2, shadow: 2048, msaa: 4, blur: 8, mir: .55, rays: 24, far: 860, pano: 8192, grass: 1 }];

// ===== نويز متكرر: يغذّي الفرشاة في كل المواد =====
function noise() {
  const N = 256, d = new Uint8Array(N * N * 4), lat = (P, seed) => { const g = new Float32Array(P * P); let s = seed; for (let i = 0; i < g.length; i++) { s = (s * 16807 + 11) % 2147483647; g[i] = s / 2147483647; } return (x, y) => { x *= P / N; y *= P / N; const a = Math.floor(x), b = Math.floor(y), f = smooth(x - a), h = smooth(y - b), q = (i, j) => g[((j % P + P) % P) * P + (i % P + P) % P]; return lerp(lerp(q(a, b), q(a + 1, b), f), lerp(q(a, b + 1), q(a + 1, b + 1), f), h); }; };
  const L = [4, 8, 16, 32, 64, 128].map((p, i) => lat(p, 77 + i * 991)), pts = []; for (let i = 0; i < 90; i++) pts.push([rnd(N), rnd(N)]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, a = L.map(f => f(x, y)); let w = 1e9; for (const p of pts) { const dx = Math.abs(p[0] - x), dy = Math.abs(p[1] - y), u = Math.min(dx, N - dx), v = Math.min(dy, N - dy); w = Math.min(w, u * u + v * v); }
    d[i] = 255 * (a[0] * .5 + a[1] * .26 + a[2] * .14 + a[3] * .1); d[i + 1] = 255 * clamp(1 - Math.sqrt(w) / 19); d[i + 2] = 255 * (a[2] * .5 + a[3] * .28 + a[4] * .22); d[i + 3] = 255 * (a[4] * .5 + a[5] * .5); }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
// ===== قالب المواد =====
export const HEAD = `
 uniform float uT,uWind; uniform vec3 uSunD,uSunC,uShC,uHero; uniform sampler2D uNo,uPano; uniform vec4 uClip; varying vec3 vW,vN;
 const float PI_=3.14159265; vec4 no(vec2 p){ return texture2D(uNo,p); }
 vec3 pal(vec3 c){ return pow(c,vec3(2.2)); }`;
const FHEAD = `
 // تشتّت رايلي: الأزرق يتشتت أكثر، فالبعيد يزرق مثل الطبيعة
 vec3 air(vec3 c,vec3 w){ float d=distance(w,cameraPosition); vec3 b=1.-exp(-d*vec3(.00017,.00036,.00074)); return c*(1.-b*.92)+vec3(.24,.52,.86)*b; }
 vec3 skyBase(vec3 d){ float h=clamp(d.y,0.,1.); vec3 c=mix(vec3(.26,.58,.92),vec3(.016,.125,.58),1.-exp(-h*7.5)); c=mix(c,vec3(.006,.045,.30),smoothstep(.22,.85,h)); return c+vec3(.10,.13,.10)*exp(-h*16.); }
 vec4 pano(vec3 d){ float e=asin(clamp(d.y,-1.,1.)); return texture2D(uPano,vec2(atan(d.x,-d.z)/6.2831853+.5,(e+.035)/.90)); }
 vec3 sky(vec3 d){ vec3 c=skyBase(d); float h=max(d.y,0.);
  vec2 p=d.xz/(h+.10); float a=no(p*vec2(.052,.020)+uT*.0006).r, q=no(p*vec2(.34,.115)).b, q2=no(p*vec2(.62,.21)+.3).b; float w=smoothstep(.43,.50,a*.55+q*.45)*smoothstep(.44,.50,q2)*smoothstep(.40,.47,q); w=w*.8+.6*smoothstep(.52,.57,q)*smoothstep(.36,.46,a); c=mix(c,vec3(.30,.56,1.0),clamp(w,0.,1.)*.55*smoothstep(.04,.20,h));
  if(d.y<.88&&d.y>-.04){ vec2 jt=vec2(no(p*1.7+d.xy*9.).b,no(d.xy*13.+p).b)-.5; vec4 k=pano(normalize(d+vec3(jt*.006,0.))); float t=k.r/max(k.a,.004); vec3 s=mix(vec3(.13,.31,.72),vec3(.30,.51,.92),smoothstep(.18,.24,t)); s=mix(s,vec3(.66,.82,1.08),smoothstep(.36,.43,t)); s=mix(s,vec3(1.75,1.76,1.74),smoothstep(.52,.60,t)); s=mix(s,vec3(.50,.76,1.05),.50*exp(-h*15.)); c=mix(c,s,smoothstep(.35,.65,k.a)); }
  float sn=max(dot(d,uSunD),0.); return c+vec3(1.,.93,.78)*(pow(sn,420.)*2.6+pow(sn,18.)*.10); }
 #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS>0
  float shd(){ DirectionalLightShadow q=directionalLightShadows[0]; return getShadow(directionalShadowMap[0],q.shadowMapSize,q.shadowIntensity,q.shadowBias,q.shadowRadius,vDirectionalShadowCoord[0]); }
 #else
  float shd(){ return 1.; }
 #endif
 // إضاءة أنمي: نور دافئ وظل أزرق بحافة واضحة
 vec3 toon(vec3 a,float l){ return a*mix(uShC*.62,uSunC*1.12,l); }
 // خامة فيزيائية للمعدن والدهان: لمعة GGX مع انعكاس السماء
 vec3 pbr(vec3 a,vec3 n,vec3 v,float r,float m,float s){ float nl=dot(n,uSunD); vec3 h=normalize(v+uSunD); float al=r*r, a2=al*al, nh=max(dot(n,h),0.), nv=max(dot(n,v),.02); float D=a2/(3.14*pow(nh*nh*(a2-1.)+1.,2.)), k=al*.5, g=1./((max(nl,0.)*(1.-k)+k)*(nv*(1.-k)+k)*4.+1e-3); vec3 f0=mix(vec3(.04),a,m), F=f0+(1.-f0)*pow(1.-max(dot(v,h),0.),5.), Fe=f0+(max(vec3(1.-r),f0)-f0)*pow(1.-nv,5.);
  vec3 c=toon(a*(1.-m*.75),smoothstep(-.02,.06,nl)*s); vec3 rf=reflect(-v,n); vec3 e=mix(sky(vec3(rf.x,abs(rf.y)+.02,rf.z)),vec3(.42,.58,.80),r); return c+uSunC*D*g*F*max(nl,0.)*s*2.+e*Fe*(1.-r*.6); }`;
export function mat({ name, vd = '', vs = '', va = '', fd = '', fs, u = {}, def = {}, side = THREE.FrontSide, trans = false, atest = 0, map = null, depthWrite, po, a2c }) {
  const m = new THREE.ShaderMaterial({ name, side, transparent: trans, lights: true, defines: def, depthWrite: depthWrite ?? !trans, uniforms: {} , vertexShader: `#include <common>
#include <shadowmap_pars_vertex>
${HEAD}\n${vd}\nvoid main(){ vec3 p=position,n=normal; ${vs}
 mat4 M=modelMatrix;
 #ifdef USE_INSTANCING
  M=modelMatrix*instanceMatrix;
 #endif
 vec4 wp=M*vec4(p,1.); vN=normalize(mat3(M)*n); ${va} vW=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp;
 #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS>0
  vDirectionalShadowCoord[0]=directionalShadowMatrix[0]*vec4(vW+vN*.035,1.);
 #endif
}`, fragmentShader: `#include <common>
#include <packing>
#include <shadowmap_pars_fragment>
${HEAD}\n${FHEAD}\n${fd}\nvoid main(){ if(dot(vW,uClip.xyz)+uClip.w<0.) discard; vec4 o=vec4(1.); ${fs} gl_FragColor=o; }` });
  const L = {}; for (const k in THREE.UniformsLib?.lights || LIGHTS) L[k] = { value: null, properties: LIGHTS[k].properties }; Object.assign(m.uniforms, structuredCloneU(LIGHTS), G, u); if (atest) { m.alphaTest = atest; m.map = map; } if (a2c) m.alphaToCoverage = true; if (po) { m.polygonOffset = true; m.polygonOffsetFactor = po; m.polygonOffsetUnits = po; } return m;
}
// الحد الأدنى من متغيرات الإضاءة اللي يطلبها المحرك
const LIGHTS = Object.fromEntries(['ambientLightColor', 'lightProbe', 'directionalLights', 'directionalLightShadows', 'directionalShadowMatrix', 'spotLights', 'spotLightShadows', 'spotLightMatrix', 'spotLightMap', 'pointLights', 'pointLightShadows', 'pointShadowMatrix', 'hemisphereLights', 'rectAreaLights', 'ltc_1', 'ltc_2', 'sunLights', 'sunLightShadows', 'sunShadowMatrix', 'sunShadowCascade'].map(k => [k, { value: [] }])), structuredCloneU = L => Object.fromEntries(Object.keys(L).map(k => [k, { value: [] }]));

// ===== طبقات الصورة =====
const fs = (f, u, d = {}) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, defines: d, uniforms: u, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 v; uniform sampler2D t;' + f });
let main, mir, rays, bl = [], mats, quad, qs, qc, prev = new M4(), mcam, first = true; export let pxScale = 1;
export function init(canvas, tier) {
  R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }); R.autoClear = true; R.info.autoReset = false; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(66, 1, .12, 6500); cam.layers.enable(1); mcam = new THREE.PerspectiveCamera(66, 1, .12, 6500); mcam.layers.set(1);
  sun = new THREE.DirectionalLight('#fff', 1); sun.castShadow = true; sun.shadow.bias = -.0006; sun.shadow.radius = 1.6; const c = sun.shadow.camera; c.near = 1; c.far = 260; scene.add(sun, sun.target); sun.layers.enable(1); shadowSize(34); G.uNo.value = noise();
  quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; qs = new THREE.Scene(); qs.add(quad); qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const px = { value: new V2() };
  mats = { down: fs('uniform vec2 px; uniform float first; vec3 g(vec2 o){ return min(texture2D(t,v+o*px).rgb,vec3(12.)); } void main(){ vec3 c=g(vec2(0.))*.25; c+=(g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.125; c+=(g(vec2(-2.,0.))+g(vec2(2.,0.))+g(vec2(0.,2.))+g(vec2(0.,-2.)))*.0625; if(first>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(1.0,2.4,l); } gl_FragColor=vec4(c,1.); }', { t: { value: null }, px, first: { value: 0 } }),
    up: fs('uniform vec2 px; uniform sampler2D b; void main(){ vec3 c=vec3(0.); for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++) c+=texture2D(t,v+vec2(i,j)*px*1.2).rgb*(i==0?2.:1.)*(j==0?2.:1.); gl_FragColor=vec4(c/16.*.85+texture2D(b,v).rgb,1.); }', { t: { value: null }, b: { value: null }, px }),
    rays: fs('uniform sampler2D dep; uniform vec2 sp; uniform float k; void main(){ vec2 s=(sp-v)/float(N)*.8; float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00583)))); vec2 p=v+s*j; vec3 c=vec3(0.); float w=1.; for(int i=0;i<N;i++){ vec2 q=clamp(p,.002,.998); float sk=step(.9999,texture2D(dep,q).r); vec3 x=texture2D(t,q).rgb; c+=x*sk*smoothstep(.55,1.1,dot(x,vec3(.33)))*w; w*=.95; p+=s; } gl_FragColor=vec4(c/float(N)*k*vec3(1.,.95,.84),1.); }', { t: { value: null }, dep: { value: null }, sp: { value: new V2() }, k: { value: 0 } }),
    fin: fs(`uniform sampler2D dep,b1,ry; uniform mat4 iVP,pVP; uniform vec3 foc,cp; uniform float bk,time,flash,dark,sat,asp,sl;
     vec3 aces(vec3 c){ c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c; vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.4329510)+.238081; return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.); }
     void main(){ vec3 c=texture2D(t,v).rgb;
     #if BL>0
      float d=texture2D(dep,v).r; vec4 w=iVP*vec4(vec3(v,d)*2.-1.,1.); w/=w.w; vec3 o=w.xyz-foc; float keep=smoothstep(1.1,1.7,length(o*vec3(1.,.8,1.))); vec4 a=pVP*w; vec2 vel=(v-(a.xy/a.w*.5+.5))*bk*keep; float ll=length(vel*vec2(asp,1.)); vel*=min(1.,.035/max(ll,1e-5));
      if(ll>.0008&&a.w>.1){ float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00583))))-.5; vec3 s=c; for(int i=1;i<=BL;i++) s+=texture2D(t,v+vel*((float(i)+j)/float(BL)-.5)).rgb; c=s/float(BL+1); }
     #endif
      c+=texture2D(b1,v).rgb*.10+texture2D(ry,v).rgb; c=mix(c,vec3(1.6),flash); vec2 z=(v-.5)*vec2(min(asp,1.3),1.); c*=1.-dot(z,z)*.30; c=aces(c*1.62); float l=dot(c,vec3(.2126,.7152,.0722)); c=clamp(mix(vec3(l),c,1.10*sat),0.,1.); c*=1.-dark;
      if(sl>0.){ vec2 k=(v-vec2(.5,.5))*vec2(asp,1.); float an=atan(k.y,k.x),rr=length(k)/length(vec2(asp,1.)*.5),h=fract(sin(floor(an*40.)*91.7+floor(time*14.)*37.1)*43758.5),q=abs(fract(an*40.)-.5)*2.; c=mix(c,vec3(1.),step(.76,h)*smoothstep(.9,.2,q+(1.-rr)*.9)*smoothstep(.70+h*.16,1.,rr)*sl*.6); }
      c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c)); c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)*.005; gl_FragColor=vec4(c,1.); }`, { t: { value: null }, dep: { value: null }, b1: { value: null }, ry: { value: null }, iVP: { value: new M4() }, pVP: { value: prev }, foc: { value: post.foc }, cp: { value: V() }, bk: { value: 0 }, time: G.uT, flash: { value: 0 }, dark: { value: 0 }, sat: { value: 1 }, asp: { value: 1 }, sl: { value: 0 } }) };
  setTier(tier); addEventListener('resize', resize);
}
let shS = 34; export function shadowSize(s) { shS = s; const c = sun.shadow.camera; c.left = c.bottom = -s; c.right = c.top = s; c.updateProjectionMatrix(); }
export function setTier(n) { tierN = n; Q = TIERS[n]; sun.shadow.mapSize.set(Q.shadow, Q.shadow); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } mats.rays.defines = { N: Q.rays }; mats.fin.defines = { BL: Q.blur }; mats.rays.needsUpdate = mats.fin.needsUpdate = true; resize(); }
export function setScale(s) { pxScale = s; resize(); }
export function resize() {
  R.setPixelRatio(Math.min(devicePixelRatio || 1, Q.px) * pxScale); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); const z = R.getDrawingBufferSize(new V2()), o = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  main?.dispose(); main?.depthTexture?.dispose(); mir?.dispose(); bl.forEach(b => b.dispose()); rays?.dispose(); main = new THREE.WebGLRenderTarget(z.x, z.y, { type: THREE.HalfFloatType, samples: Q.msaa, depthTexture: new THREE.DepthTexture(z.x, z.y, THREE.UnsignedIntType) }); mir = new THREE.WebGLRenderTarget(Math.max(8, z.x * Q.mir | 0), Math.max(8, z.y * Q.mir | 0), { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); G.uMir.value = mir.texture;
  bl = []; let x = z.x, y = z.y; for (let i = 0; i < 5; i++) { x = Math.max(2, x >> 1); y = Math.max(2, y >> 1); bl.push(new THREE.WebGLRenderTarget(x, y, o), new THREE.WebGLRenderTarget(x, y, o)); } rays = new THREE.WebGLRenderTarget(z.x >> 2, z.y >> 2, o); first = true;
}
const pass = (m, rt) => { quad.material = m; R.setRenderTarget(rt); R.render(qs, qc); }, sp = V(), t1 = V(), t2 = V(), t3 = V(), vp = new M4();
export const plane = { p: V(), n: V(0, 1, 0), on: true };
export function frame(dt) {
  R.info.reset(); G.uT.value += dt; const st = sun.target.position; const tex = shS * 2 / Q.shadow; st.set(Math.round(st.x / tex) * tex, st.y, Math.round(st.z / tex) * tex); sun.position.copy(SUN).multiplyScalar(130).add(st); cam.updateMatrixWorld();
  if (plane.on) { // المراية: نفس المشهد من كاميرا مقلوبة تحت سطح الماء
    const n = plane.n, refl = (v, o) => { const k = 2 * v.dot(n); return o.copy(v).addScaledVector(n, -k); }; t1.copy(cam.position).sub(plane.p); refl(t1, mcam.position).add(plane.p); cam.getWorldDirection(t2); refl(t2, t3); mcam.up.set(0, 1, 0).applyQuaternion(cam.quaternion); mcam.up.addScaledVector(n, -2 * mcam.up.dot(n)); mcam.lookAt(t1.copy(mcam.position).add(t3)); mcam.projectionMatrix.copy(cam.projectionMatrix); mcam.projectionMatrixInverse.copy(cam.projectionMatrixInverse); mcam.updateMatrixWorld();
    G.uMirM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mcam.projectionMatrix).multiply(mcam.matrixWorldInverse); G.uClip.value.set(n.x, n.y, n.z, .03 - n.dot(plane.p)); G.uMir.value = null; const au = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.setRenderTarget(mir); R.render(scene, mcam); R.shadowMap.autoUpdate = au; G.uMir.value = mir.texture; G.uClip.value.set(0, 1, 0, 1e6); }
  R.setRenderTarget(main); R.render(scene, cam);
  const d = mats.down, n = bl.length / 2; for (let i = 0; i < n; i++) { const s = i ? bl[i * 2 - 2] : main; d.uniforms.t.value = s.texture; d.uniforms.px.value.set(1 / s.width, 1 / s.height); d.uniforms.first.value = i ? 0 : 1; pass(d, bl[i * 2]); }
  let last = bl[n * 2 - 2]; for (let i = n - 2; i >= 0; i--) { const u = mats.up.uniforms; u.t.value = last.texture; u.b.value = bl[i * 2].texture; u.px.value.set(1 / last.width, 1 / last.height); pass(mats.up, bl[i * 2 + 1]); last = bl[i * 2 + 1]; }
  sp.copy(SUN).applyQuaternion(cam.quaternion.clone().invert()); const ru = mats.rays.uniforms, fz = Math.max(.25, -sp.z), k = cam.projectionMatrix.elements; ru.sp.value.set(clamp(sp.x / fz * k[0] * .5 + .5, -.6, 1.6), clamp(sp.y / fz * k[5] * .5 + .5, -.6, 1.7)); ru.k.value = .05 + .16 * clamp(-sp.z); ru.t.value = main.texture; ru.dep.value = main.depthTexture; pass(mats.rays, rays);
  vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); const f = mats.fin.uniforms; f.t.value = main.texture; f.dep.value = main.depthTexture; f.b1.value = last.texture; f.ry.value = rays.texture; f.iVP.value.copy(vp).invert(); if (first) prev.copy(vp); f.bk.value = first ? 0 : post.blur * clamp(.012 / Math.max(dt, .004), .3, 1.4); f.flash.value = post.flash; f.dark.value = post.dark; f.sat.value = post.sat; f.asp.value = cam.aspect; f.sl.value = post.lines; pass(mats.fin, null); prev.copy(vp); first = false;
}
export const cut = () => { first = true; };

// ===== أدوات الأشكال =====
export function part(g, c, o = {}) { g = g.index ? g.toNonIndexed() : g.clone(); const n = g.attributes.position.count, k = new Color(c), a = new Float32Array(n * 3), m = new Float32Array(n * 4); for (let i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; m[i * 4] = o.r ?? .8; m[i * 4 + 1] = o.m ?? 0; m[i * 4 + 2] = o.e ?? 0; m[i * 4 + 3] = o.p ?? 0; }
  const t = o.mat || new M4().compose(V(...(o.at || [0, 0, 0])), new QT().setFromEuler(new Euler(...(o.rot || [0, 0, 0]), o.ord || 'XYZ')), V(...(Array.isArray(o.s) ? o.s : [o.s || 1, o.s || 1, o.s || 1]))); g.applyMatrix4(t); const r = new THREE.BufferGeometry(); r.setAttribute('position', g.attributes.position); r.setAttribute('normal', g.attributes.normal); r.setAttribute('color', new THREE.BufferAttribute(a, 3)); r.setAttribute('aM', new THREE.BufferAttribute(m, 4)); return r; }
export function merge(L, keys = [['position', 3], ['normal', 3], ['color', 3], ['aM', 4]]) { L = L.flat(9); const n = L.reduce((s, g) => s + g.attributes.position.count, 0), r = new THREE.BufferGeometry(); for (const [k, z] of keys) { const a = new Float32Array(n * z); let o = 0; for (const g of L) { a.set(g.attributes[k].array, o); o += g.attributes.position.count * z; } r.setAttribute(k, new THREE.BufferAttribute(a, z)); } return r; }
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 14, open = false) => new THREE.CylinderGeometry(a, b, h, n, 1, open), sph = (r, a = 18, b = 14) => new THREE.SphereGeometry(r, a, b), cap = (r, h, a = 6, b = 14) => new THREE.CapsuleGeometry(r, h, a, b), tor = (r, t, a = 8, b = 28, arc = TAU) => new THREE.TorusGeometry(r, t, a, b, arc), tube = (pts, r, n = 16, k = 7) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), n, r, k);
export const cv = (w, h, f, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = o.lin ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 8; if (o.rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
export let prop, ink; export function common() {
  prop = mat({ name: 'prop', vd: 'attribute vec3 color; attribute vec4 aM; varying vec3 vC; varying vec4 vM;', vs: 'vC=color; vM=aM;\n#ifdef USE_INSTANCING_COLOR\n vC*=mix(vec3(1.),instanceColor.rgb,aM.w);\n#endif\n', fd: 'varying vec3 vC; varying vec4 vM;', fs: 'vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec3 v=normalize(cameraPosition-vW); float s=shd(); vec3 c=vM.x>.75?toon(vC,smoothstep(-.02,.05,dot(n,uSunD))*s):pbr(vC,n,v,vM.x,vM.y,s); c+=vC*vM.z; o=vec4(air(c,vW),1.);', side: THREE.DoubleSide });
  ink = mat({ name: 'ink', vs: 'p+=n*.006;', fs: 'o=vec4(air(vec3(.012,.016,.05),vW),1.);', side: THREE.BackSide });
}
