// المحرك: مواد مرسومة، ظلال، مراية الماء، وطبقات الصورة النهائية (توهّج، أشعة شمس، ضبابية حركة، ACES)
import * as THREE from './three.js';
export const { Vector2: V2, Vector3: V3, Vector4: V4, Matrix4: M4, Quaternion: QT, Color, Euler } = THREE;
export const V = (x = 0, y = 0, z = 0) => new V3(x, y, z), TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)), smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); }, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
export const col = h => new Color(h);
export const SUN = new V3(.60, .72, .30).normalize();
export const G = { uT: { value: 0 }, uSunD: { value: SUN }, uNo: { value: null }, uPano: { value: null }, uClip: { value: new V4(0, 1, 0, 1e6) }, uMir: { value: null }, uMirM: { value: new M4() }, uHero: { value: V() }, uWind: { value: 1 }, uSunC: { value: new V3(1.13, 1.06, .95) }, uShC: { value: new V3(.159, .275, .672) }, uSk: { value: Array.from({ length: 11 }, () => new V3()) }, uAirC: { value: new V3() }, uAirK: { value: new V3() }, uTL: { value: new V3(1, 1, 1) }, uTS: { value: new V3(1, 1, 1) }, uWat: { value: new V4(1, 1, 1, .13) }, uLit: { value: 0 }, uSheen: { value: .5 }, uRim: { value: .5 }, uHalo: { value: .1 }, uZ: { value: new V4(1, 0, 0, 0) }, uWh: { value: [new V3(), new V3()] }, uWhC: { value: new V4(1, .2, .8, 0) } };
// بيئة وحدة: غروب فوق المدينة
const D = Math.PI / 180, ENV = { az: 24 * D, el: 10.5 * D, sun: [1.55, .82, .42], sh: [.270, .200, .470], air: [.70, .34, .30], ak: [.00026, .00036, .00052], wat: [.95, .50, .58, .62], lit: 1, sat: 1.06, sheen: 1.25, rim: 1.5, wind: 1.3, halo: .20,
  sky: [[.98, .38, .17], [.36, .17, .42], [.035, .045, .23], [.34, .10, .015], [.12, .085, .28], [.34, .16, .38], [.86, .29, .25], [1.42, .60, .24], [.92, .37, .23], [.98, .38, .34], [1, .50, .18]] };
// أوقات اليوم للفصول: نفس المدينة بإضاءة ثانية
const TIMES = { sunset: {},
  day: { az: 34 * D, el: 38 * D, sun: [1.26, 1.14, .92], sh: [.20, .30, .60], air: [.46, .66, .86], ak: [.00030, .00028, .00024], wat: [.80, 1, 1, .30], lit: .25, sat: 1.05, sheen: .8, rim: .8, halo: .08, sky: [[.56, .78, .94], [.22, .50, .88], [.05, .20, .62], [.10, .08, .04], [.34, .50, .80], [.66, .80, .98], [1.05, 1.06, 1.06], [1.30, 1.28, 1.20], [.58, .76, .94], [.60, .80, .96], [1, .96, .86]] },
  dawn: { az: -22 * D, el: 14 * D, sun: [1.34, .86, .72], sh: [.24, .24, .52], air: [.72, .48, .56], ak: [.00040, .00042, .00044], wat: [.95, .70, .80, .5], lit: .8, sat: 1.0, halo: .16, sky: [[.98, .62, .56], [.52, .40, .66], [.10, .16, .44], [.22, .10, .08], [.30, .26, .50], [.58, .42, .62], [1.02, .64, .62], [1.36, .92, .80], [.90, .60, .60], [.94, .62, .66], [1, .74, .60]] },
  night: { az: 20 * D, el: 34 * D, sun: [.50, .60, .98], sh: [.10, .11, .30], air: [.10, .14, .32], ak: [.00042, .00038, .00032], wat: [.45, .60, 1, .5], lit: 1.7, sat: 1.08, sheen: 1.1, rim: 1.2, halo: .10, sky: [[.16, .22, .48], [.06, .09, .28], [.012, .018, .09], [.04, .05, .10], [.05, .06, .18], [.12, .15, .36], [.26, .32, .62], [.50, .60, .98], [.14, .20, .46], [.16, .22, .50], [.55, .66, 1]] } };
export function setEnv(k = 'sunset') { const E = { ...ENV, ...TIMES[k] }, L = G.uSunC.value, S = G.uShC.value; SUN.set(Math.sin(E.az) * Math.cos(E.el), Math.sin(E.el), -Math.cos(E.az) * Math.cos(E.el)); L.set(...E.sun); S.set(...E.sh); G.uAirC.value.set(...E.air); G.uAirK.value.set(...E.ak); G.uSk.value.forEach((o, i) => o.set(...E.sky[i])); G.uTL.value.set(L.x / 1.13, L.y / 1.06, L.z / .95); G.uTS.value.set(S.x / .159, S.y / .275, S.z / .672); G.uWat.value.set(...E.wat); G.uLit.value = E.lit; G.uSheen.value = E.sheen; G.uRim.value = E.rim; G.uHalo.value = E.halo; G.uWind.value = E.wind; G.uZ.value.set(0, 0, 0, 1); post.envSat = E.sat; }
export const post = { flash: 0, dark: 0, blur: 1, lines: 0, sat: 1, foc: V() };
export let R, scene, cam, sun, Q, tierN = 1;
export const TIERS = [{ px: 1.3, shadow: 1024, sr: 26, amb: 260, msaa: 2, blur: 0, mir: .32, rays: 10, far: 420, pano: 4096, grass: .4 }, { px: 1.8, shadow: 2048, sr: 36, amb: 700, msaa: 4, blur: 5, mir: .42, rays: 16, far: 620, pano: 6144, grass: .75 }, { px: 2, shadow: 3072, sr: 46, amb: 1500, msaa: 4, blur: 8, mir: .55, rays: 24, far: 860, pano: 8192, grass: 1 }];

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
 uniform float uT,uWind,uLit,uSheen,uRim,uHalo; uniform vec3 uSunD,uSunC,uShC,uHero,uSk[11],uAirC,uAirK,uTL,uTS; uniform vec4 uWat,uZ; uniform sampler2D uNo,uPano; uniform vec4 uClip; varying vec3 vW,vN;
 const float PI_=3.14159265; vec4 no(vec2 p){ return texture2D(uNo,p); }
 vec3 pal(vec3 c){ return pow(c,vec3(2.2)); }`;
const FHEAD = `
 // تشتّت رايلي: الأزرق يتشتت أكثر، فالبعيد يزرق مثل الطبيعة
 vec3 air(vec3 c,vec3 w){ float d=distance(w,cameraPosition); vec3 b=1.-exp(-d*uAirK); float k=max(dot(normalize(w-cameraPosition),uSunD),0.); return c*(1.-b*.92)+(uAirC+uSunC*pow(k,6.)*uHalo*1.6)*b; }
 vec3 tint(float l){ return mix(uTS,uTL,l); }
 vec3 skyBase(vec3 d){ float h=clamp(d.y,0.,1.); vec3 c=mix(uSk[0],uSk[1],1.-exp(-h*7.5)); c=mix(c,uSk[2],smoothstep(.22,.85,h)); return c+uSk[3]*exp(-h*16.); }
 vec4 pano(vec3 d){ float e=asin(clamp(d.y,-1.,1.)); return texture2D(uPano,vec2(atan(d.x,-d.z)/6.2831853+.5,(e+.035)/.90)); }
 vec3 sky(vec3 d){ vec3 c=skyBase(d); float h=max(d.y,0.);
  vec2 p=d.xz/(h+.10); float a=no(p*vec2(.052,.020)+uT*.0006).r, q=no(p*vec2(.34,.115)).b, q2=no(p*vec2(.62,.21)+.3).b; float w=smoothstep(.43,.50,a*.55+q*.45)*smoothstep(.44,.50,q2)*smoothstep(.40,.47,q); w=w*.8+.6*smoothstep(.52,.57,q)*smoothstep(.36,.46,a); c=mix(c,uSk[9],clamp(w,0.,1.)*.55*smoothstep(.04,.20,h));
  if(d.y<.88&&d.y>-.04){ vec2 jt=vec2(no(p*1.7+d.xy*9.).b,no(d.xy*13.+p).b)-.5; vec4 k=pano(normalize(d+vec3(jt*.006,0.))); float t=k.r/max(k.a,.004); vec3 s=mix(uSk[4],uSk[5],smoothstep(.18,.24,t)); s=mix(s,uSk[6],smoothstep(.36,.43,t)); s=mix(s,uSk[7],smoothstep(.52,.60,t)); s+=uSk[10]*pow(max(dot(d,uSunD),0.),9.)*uHalo*(.4+t); s=mix(s,uSk[8],.50*exp(-h*15.)); c=mix(c,s,smoothstep(.35,.65,k.a)); }
  float sn=max(dot(d,uSunD),0.); return c+uSk[10]*(smoothstep(.99955,.99975,sn)*5.*smoothstep(.12,.32,uHalo)+pow(sn,420.)*2.6+pow(sn,18.)*uHalo+pow(sn,4.)*uHalo*.35); }
 #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS>0
  float shd(){ DirectionalLightShadow q=directionalLightShadows[0]; vec4 k=vDirectionalShadowCoord[0]; vec2 e=abs(k.xy/k.w-.5)*2.; return mix(getShadow(directionalShadowMap[0],q.shadowMapSize,q.shadowIntensity,q.shadowBias,q.shadowRadius,k),1.,smoothstep(.80,.98,max(e.x,e.y))); }
 #else
  float shd(){ return 1.; }
 #endif
 // إضاءة أنمي: نور دافئ وظل أزرق بحافة واضحة
 vec3 toon(vec3 a,float l){ return a*mix(uShC*.62,uSunC*1.12,l); }
 // خامة فيزيائية للمعدن والدهان: لمعة GGX مع انعكاس السماء
 vec3 pbr(vec3 a,vec3 n,vec3 v,float r,float m,float s){ float nl=dot(n,uSunD); vec3 h=normalize(v+uSunD); float al=r*r, a2=al*al, nh=max(dot(n,h),0.), nv=max(dot(n,v),.02); float D=a2/(3.14*pow(nh*nh*(a2-1.)+1.,2.)), k=al*.5, g=1./((max(nl,0.)*(1.-k)+k)*(nv*(1.-k)+k)*4.+1e-3); vec3 f0=mix(vec3(.04),a,m), F=f0+(1.-f0)*pow(1.-max(dot(v,h),0.),5.), Fe=f0+(max(vec3(1.-r),f0)-f0)*pow(1.-nv,5.);
  vec3 c=toon(a*(1.-m*.75),smoothstep(-.02,.06,nl)*s); vec3 rf=reflect(-v,n); vec3 e=mix(sky(vec3(rf.x,abs(rf.y)+.02,rf.z)),uSk[8]*.72,r); return c+uSunC*D*g*F*max(nl,0.)*s*2.+e*Fe*(1.-r*.6); }`;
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
    fin: fs(`uniform vec2 px; uniform sampler2D dep,b1,ry; uniform mat4 iVP,pVP; uniform vec3 foc,cp; uniform float bk,time,flash,dark,sat,asp,sl;
     vec3 aces(vec3 c){ c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c; vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.4329510)+.238081; return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.); }
     void main(){ vec3 c=texture2D(t,v).rgb;
     { vec3 a=texture2D(t,v+vec2(px.x,0.)).rgb,b=texture2D(t,v-vec2(px.x,0.)).rgb,e=texture2D(t,v+vec2(0.,px.y)).rgb,f=texture2D(t,v-vec2(0.,px.y)).rgb; vec3 lo=min(c,min(min(a,b),min(e,f))),hi=max(c,max(max(a,b),max(e,f))); c=clamp(c+(c*4.-a-b-e-f)*.16,lo*.94,hi*1.05); }
     #if BL>0
      float d=texture2D(dep,v).r; vec4 w=iVP*vec4(vec3(v,d)*2.-1.,1.); w/=w.w; vec3 o=w.xyz-foc; float keep=smoothstep(1.1,1.7,length(o*vec3(1.,.8,1.))); vec4 a=pVP*w; vec2 vel=(v-(a.xy/a.w*.5+.5))*bk*keep; float ll=length(vel*vec2(asp,1.)); vel*=min(1.,.035/max(ll,1e-5));
      if(ll>.0008&&a.w>.1){ float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00583))))-.5; vec3 s=c; for(int i=1;i<=BL;i++) s+=texture2D(t,v+vel*((float(i)+j)/float(BL)-.5)).rgb; c=s/float(BL+1); }
     #endif
      c+=texture2D(b1,v).rgb*.10+texture2D(ry,v).rgb; c=mix(c,vec3(1.6),flash); vec2 z=(v-.5)*vec2(min(asp,1.3),1.); c*=1.-dot(z,z)*.30; c=aces(c*1.62); float l=dot(c,vec3(.2126,.7152,.0722)); c=clamp(mix(vec3(l),c,1.10*sat),0.,1.); c*=1.-dark;
      if(sl>0.){ vec2 k=(v-vec2(.5,.5))*vec2(asp,1.); float an=atan(k.y,k.x),rr=length(k)/length(vec2(asp,1.)*.5),h=fract(sin(floor(an*40.)*91.7+floor(time*14.)*37.1)*43758.5),q=abs(fract(an*40.)-.5)*2.; c=mix(c,vec3(1.),step(.76,h)*smoothstep(.9,.2,q+(1.-rr)*.9)*smoothstep(.70+h*.16,1.,rr)*sl*.6); }
      c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c)); c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)*.005; gl_FragColor=vec4(c,1.); }`, { t: { value: null }, dep: { value: null }, b1: { value: null }, ry: { value: null }, iVP: { value: new M4() }, pVP: { value: prev }, px: { value: new V2() }, foc: { value: post.foc }, cp: { value: V() }, bk: { value: 0 }, time: G.uT, flash: { value: 0 }, dark: { value: 0 }, sat: { value: 1 }, asp: { value: 1 }, sl: { value: 0 } }) };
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
const lr = V(), lu = V();   // نثبت الظل على شبكته من جهة الشمس عشان ما يرجف إذا تحركت الكاميرا
export function frame(dt) {
  R.info.reset(); G.uT.value += dt; const st = sun.target.position; const tex = shS * 2 / Q.shadow; { lr.set(SUN.z, 0, -SUN.x).normalize(); lu.crossVectors(SUN, lr); const a = st.dot(lr), b = st.dot(lu); st.addScaledVector(lr, Math.round(a / tex) * tex - a).addScaledVector(lu, Math.round(b / tex) * tex - b); } sun.position.copy(SUN).multiplyScalar(130).add(st); cam.updateMatrixWorld();
  if (plane.on) { // المراية: نفس المشهد من كاميرا مقلوبة تحت سطح الماء
    const n = plane.n, refl = (v, o) => { const k = 2 * v.dot(n); return o.copy(v).addScaledVector(n, -k); }; t1.copy(cam.position).sub(plane.p); refl(t1, mcam.position).add(plane.p); cam.getWorldDirection(t2); refl(t2, t3); mcam.up.set(0, 1, 0).applyQuaternion(cam.quaternion); mcam.up.addScaledVector(n, -2 * mcam.up.dot(n)); mcam.lookAt(t1.copy(mcam.position).add(t3)); mcam.projectionMatrix.copy(cam.projectionMatrix); mcam.projectionMatrixInverse.copy(cam.projectionMatrixInverse); mcam.updateMatrixWorld();
    G.uMirM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mcam.projectionMatrix).multiply(mcam.matrixWorldInverse); G.uClip.value.set(n.x, n.y, n.z, .03 - n.dot(plane.p)); G.uMir.value = null; const au = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.setRenderTarget(mir); R.render(scene, mcam); R.shadowMap.autoUpdate = au; G.uMir.value = mir.texture; G.uClip.value.set(0, 1, 0, 1e6); }
  R.setRenderTarget(main); R.render(scene, cam);
  const d = mats.down, n = bl.length / 2; for (let i = 0; i < n; i++) { const s = i ? bl[i * 2 - 2] : main; d.uniforms.t.value = s.texture; d.uniforms.px.value.set(1 / s.width, 1 / s.height); d.uniforms.first.value = i ? 0 : 1; pass(d, bl[i * 2]); }
  let last = bl[n * 2 - 2]; for (let i = n - 2; i >= 0; i--) { const u = mats.up.uniforms; u.t.value = last.texture; u.b.value = bl[i * 2].texture; u.px.value.set(1 / last.width, 1 / last.height); pass(mats.up, bl[i * 2 + 1]); last = bl[i * 2 + 1]; }
  sp.copy(SUN).applyQuaternion(cam.quaternion.clone().invert()); const ru = mats.rays.uniforms, fz = Math.max(.25, -sp.z), k = cam.projectionMatrix.elements; ru.sp.value.set(clamp(sp.x / fz * k[0] * .5 + .5, -.6, 1.6), clamp(sp.y / fz * k[5] * .5 + .5, -.6, 1.7)); ru.k.value = .05 + .16 * clamp(-sp.z); ru.t.value = main.texture; ru.dep.value = main.depthTexture; pass(mats.rays, rays);
  vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); const f = mats.fin.uniforms; f.t.value = main.texture; f.px.value.set(1 / main.width, 1 / main.height); f.dep.value = main.depthTexture; f.b1.value = last.texture; f.ry.value = rays.texture; f.iVP.value.copy(vp).invert(); if (first) prev.copy(vp); f.bk.value = first ? 0 : post.blur * clamp(.012 / Math.max(dt, .004), .3, 1.4); f.flash.value = post.flash; f.dark.value = post.dark; f.sat.value = post.sat * (post.envSat || 1); f.asp.value = cam.aspect; f.sl.value = post.lines; pass(mats.fin, null); prev.copy(vp); first = false;
}
export const cut = () => { first = true; };

// ===== أدوات الأشكال =====
export function part(g, c, o = {}) { g = g.index ? g.toNonIndexed() : g.clone(); const n = g.attributes.position.count, k = new Color(c), a = new Float32Array(n * 3), m = new Float32Array(n * 4); for (let i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; m[i * 4] = o.r ?? .8; m[i * 4 + 1] = o.m ?? 0; m[i * 4 + 2] = o.e ?? 0; m[i * 4 + 3] = o.p ?? 0; }
  const t = o.mat || new M4().compose(V(...(o.at || [0, 0, 0])), new QT().setFromEuler(new Euler(...(o.rot || [0, 0, 0]), o.ord || 'XYZ')), V(...(Array.isArray(o.s) ? o.s : [o.s || 1, o.s || 1, o.s || 1]))); g.applyMatrix4(t); const r = new THREE.BufferGeometry(); r.setAttribute('position', g.attributes.position); r.setAttribute('normal', g.attributes.normal); r.setAttribute('color', new THREE.BufferAttribute(a, 3)); r.setAttribute('aM', new THREE.BufferAttribute(m, 4)); return r; }
export function merge(L, keys = [['position', 3], ['normal', 3], ['color', 3], ['aM', 4]]) { L = L.flat(9); const n = L.reduce((s, g) => s + g.attributes.position.count, 0), r = new THREE.BufferGeometry(); for (const [k, z] of keys) { const a = new Float32Array(n * z); let o = 0; for (const g of L) { a.set(g.attributes[k].array, o); o += g.attributes.position.count * z; } r.setAttribute(k, new THREE.BufferAttribute(a, z)); } return r; }
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 14, open = false) => new THREE.CylinderGeometry(a, b, h, n, 1, open), sph = (r, a = 18, b = 14) => new THREE.SphereGeometry(r, a, b), cap = (r, h, a = 6, b = 14) => new THREE.CapsuleGeometry(r, h, a, b), tor = (r, t, a = 8, b = 28, arc = TAU) => new THREE.TorusGeometry(r, t, a, b, arc), tube = (pts, r, n = 16, k = 7) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), n, r, k);
export const cv = (w, h, f, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = o.lin ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 8; if (o.rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
// aM.w: مع النسخ المتكررة = نوع الدهان (.25 جدار، .5 قرميد، .75 مظلة)، وبدونها = كمية الثلج
const PVS = `vC=color; vM=aM; vS=aM.w;
#ifdef USE_INSTANCING_COLOR
 vS=instanceColor.r; if(aM.w>.1){ float k=floor(fract(instanceColor.g*(aM.w<.3?1.:aM.w<.6?3.7:7.3))*5.); vec3 q=aM.w<.3?(k<1.?vec3(.86,.80,.69):k<2.?vec3(.80,.60,.40):k<3.?vec3(.62,.74,.78):k<4.?vec3(.90,.86,.80):vec3(.78,.50,.42)):aM.w<.6?(k<1.?vec3(.10,.15,.26):k<2.?vec3(.42,.12,.07):k<3.?vec3(.09,.20,.20):k<4.?vec3(.16,.15,.19):vec3(.36,.17,.08)):(k<1.?vec3(.74,.09,.07):k<2.?vec3(.04,.36,.42):k<3.?vec3(.88,.42,.05):k<4.?vec3(.12,.22,.56):vec3(.20,.42,.14)); vC*=q; }
#endif
`;
export let prop, ink, foe; const mkProp = ex => mat({ name: 'prop', vd: 'attribute vec3 color; attribute vec4 aM; varying vec3 vC; varying vec4 vM; varying float vS;', vs: PVS, fd: 'varying vec3 vC; varying vec4 vM; varying float vS;', fs: `vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec3 v=normalize(cameraPosition-vW); float s=shd(); vec3 b=vC; float sn=vS>.01?vS*smoothstep(.30,.52,n.y+(no(vW.xz*.35).b-.5)*.5):0.; b=mix(b,vec3(.84,.88,.97),sn); vec3 c=vM.x>.75||sn>.5?toon(b,smoothstep(-.02,.05,dot(n,uSunD))*s):pbr(b,n,v,vM.x,vM.y,s);
     c=mix(c,mix(vec3(.36,.48,.84),vec3(1.0,.95,.93)*uSunC*.9,smoothstep(-.02,.10,dot(n,uSunD))*s),step(.5,sn));
     if(vM.z>=0.) c+=vC*vM.z; else if(vM.z>-1.5){ vec3 q=floor(vW*vec3(.42,.36,.42)); float h=fract(sin(dot(q,vec3(12.9,78.2,37.7)))*437.5); c=mix(c,vec3(1.95,1.12,.44)*mix(.55,1.1,h),uLit*step(.22,h)); } else c+=vC*(vM.z<-2.5?1.1+uLit*1.2:.15+uLit*2.4);
     ${ex}o=vec4(air(c,vW),1.);`, side: THREE.DoubleSide });
export function common() {
  prop = mkProp(''); foe = mkProp('c=c*1.22+vC*.10; c+=vec3(1.5,.42,.20)*pow(1.-max(dot(n,v),0.),2.6)*.95;');   // الأهداف لها حافة مضيئة عشان تبان من بعيد
  ink = mat({ name: 'ink', vs: 'p+=n*.006;', fs: 'o=vec4(air(vec3(.012,.016,.05),vW),1.);', side: THREE.BackSide });
}
