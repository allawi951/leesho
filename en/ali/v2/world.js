// مولّد من ali/v2/world.js (tools/build_en.py)
const works=[
  ['Before the premiere / The editing room','Ali <em>Almail.</em>','I turn an idea into a shot, a story or something you can try.','#archive','See my work','↓'],
  ['Motion / 01','The Burger<br><em>Spy.</em>','The product is the last thing you see. The first thing you notice is the spy.','#case-1','See how it was made','↓'],
  ['Story and identity / 02','Noor and the<br><em>Little Seed.</em>','A story in Arabic and English. The idea: the child becomes the hero of the tale.','#case-2','Open the story','↓'],
  ['Digital experiences / 03','A menu that<br><em>keeps going.</em>','From browsing to choosing the order, without having to hunt for the next step.','#case-3','Try the app','↓'],
  ['Game design / 04','Stack the<br><em>Order.</em>','Learn by playing. The first order is easy, and the pressure grows with time.','#case-4','Play now','↓']
];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const $=id=>document.getElementById(id);
const buttons=[...document.querySelectorAll('[data-stop]')], canvas=$('world'), booth=$('booth');
let active=0, onStation=()=>{}, screenAnimation;
const select=(n)=>{
  active=(n+works.length)%works.length;
  const [tag,title,text,href,label,arrow]=works[active];
  $('showcopy').dataset.view=String(active);
  $('tag').textContent=tag;
  $('scene-title').innerHTML=title;
  $('scene-about').textContent=text;
  $('scene-link').href=href;
  $('scene-link').textContent=label+' '+arrow;
  $('counter').textContent=String(active).padStart(2,'0');
  $('film-stack').dataset.station=String(active);
  $('film-image').src=active===2?'../../../hikayah/noor/assets/img/cover.webp':'../../../media/nuwaiser-spy.jpg';
  $('frame-mark').textContent=['01 / FRAME STUDY','01 / FRAME STUDY','02 / STORY STUDY','03 / INTERFACE STUDY','04 / GAME STUDY'][active];
  for(const btn of buttons) btn.setAttribute('aria-pressed',String(+btn.dataset.stop===active));
  if(!reduced.matches&&$('showcopy').animate){
    screenAnimation?.cancel();
    screenAnimation=$('showcopy').animate([{opacity:.45,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:360,easing:'ease-out'});
  }
  onStation(active);
};
for(const btn of buttons)btn.addEventListener('click',()=>select(+btn.dataset.stop));
booth.addEventListener('keydown',e=>{ if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return; e.preventDefault();select(e.key==='Home'?0:e.key==='End'?4:active+(e.key==='ArrowLeft'?-1:1));buttons[active].focus({preventScroll:true}); });
booth.hidden=false;
const fallback=()=>{canvas.hidden=true;canvas.parentElement.classList.remove('has-webgl')};;
try {if(reduced.matches||new URLSearchParams(location.search).get('static')==='1'){fallback();}else{const T=await import('../../../ali/v2/vendor/three.module.min.js'); activateWorld(T);}} catch(e) { console.warn('WebGL unavailable; editorial gallery active',e);fallback(); }
function activateWorld(T){
  const stage=canvas.parentElement, renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor('#100d12',1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
  const scene=new T.Scene();
  scene.background=new T.Color('#100e13');scene.fog=new T.FogExp2('#120f15',.043);
  const camera=new T.PerspectiveCamera(48,1,.1,115);
  scene.add(new T.AmbientLight('#746581',1.20));
  const colors=['#f9aa60','#ec9769','#fbe1a2','#6ce0c2','#aaa9ff'];
  const artwork=['../../../media/nuwaiser-spy.jpg','../../../media/nuwaiser-spy.jpg','../../../hikayah/noor/assets/img/cover.webp',null,null];
  const floor=new T.Mesh(new T.PlaneGeometry(27,102),new T.MeshStandardMaterial({color:'#242129',metalness:.42,roughness:.48}));floor.rotation.x=-Math.PI/2;floor.position.set(0,-.02,-29);scene.add(floor);
  const grid=new T.GridHelper(94,94,'#646067','#544952');grid.scale.x=.27;grid.position.set(0,0,-29);grid.material.transparent=true;grid.material.opacity=.26;scene.add(grid);
  const geometry=new T.BoxGeometry(1,1,1);
  const mat=(color,metalness=.4)=>new T.MeshStandardMaterial({color,roughness:.33,metalness});
  const black=mat('#312c38'), copper=mat('#694832',.72), panel=mat('#201b26',.25);
  const emissive=(c,opacity=1)=>new T.MeshBasicMaterial({color:c,opacity,transparent:opacity<1});
  function box(parent,m,x,y,z,w,h,d){const o=new T.Mesh(geometry,m);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o}
  function textureArt(i){
    const cn=document.createElement('canvas');cn.width=900;cn.height=600;const ctx=cn.getContext('2d');ctx.fillStyle=['#261c23','#302622','#3a2c2c','#132f31','#282444'][i];ctx.fillRect(0,0,900,600);
    const accent=colors[i];
    ctx.lineWidth=3;ctx.strokeStyle=accent;ctx.strokeRect(40,40,820,520);
    ctx.fillStyle=accent;ctx.font='bold 23px monospace';ctx.textAlign='left';ctx.fillText('ALI ALMAIL     /     CUT '+String(i).padStart(2,'0'),70,90);
    const cx=610,cy=320;
    if(i===0){
      ctx.save();ctx.translate(cx,cy);ctx.rotate(-.24);for(let n=1;n<12;n++){ctx.strokeStyle='rgba(253,174,105,'+(.18+n*.022)+')';ctx.beginPath();ctx.ellipse(0,0,74+n*17,24+n*12,n*.09,.17,Math.PI*1.92);ctx.stroke();}ctx.restore();
      ctx.fillStyle='#fce4bd';ctx.font='bold 105px Arial';ctx.fillText('BEFORE',60,310);ctx.fillText('THE CUT',60,418);
    }else if(i===3||i===4){
      ctx.strokeStyle=accent;ctx.lineWidth=6;
      if(i===3){ctx.strokeRect(570,136,170,320);for(let j=0;j<6;j++){ctx.fillStyle=j%2?'#4d9c8c':accent;ctx.fillRect(590,174+j*42,99-j*4,13);}}
      else{for(let j=0;j<6;j++){ctx.fillStyle=j%2?'#f2b572':accent;ctx.fillRect(500+j*16,375-j*37,260-j*34,17);}}
      ctx.fillStyle=accent;ctx.font='bold 84px Arial';ctx.fillText(i===3?'MENU':'ORDER',78,310);ctx.font='bold 47px monospace';ctx.fillText(i===3?'QR / DEMO':'RUSH / GAME',80,395);
    }
    const tx=new T.CanvasTexture(cn);tx.colorSpace=T.SRGBColorSpace;return tx;
  }
  const loader=new T.TextureLoader();
  const groups=[];
  for(let i=0;i<5;i++){
    const g=new T.Group();g.position.z=-15*i;scene.add(g);groups.push(g);const accent=colors[i], glow=emissive(accent), low=emissive(accent,.32);
    box(g,panel,-3.8,2.5,-5.9,10,5,.55);
    box(g,black,0,2.6,-6.05,26,5.3,.45);
    // Five recessed studio sets, each with distinctive warm physical framing.
    box(g,copper,-3.55,.15,-3.45,7.3,.27,4.8);
    box(g,black,-3.55,.33,-3.45,7.0,.105,4.5);
    box(g,low,-3.55,.37,-1.16,7.0,.032,.044);
    box(g,low,-7.02,.37,-3.45,.044,.032,4.5);
    box(g,low,-.08,.37,-3.45,.044,.032,4.5);
    for(const x of [-8.15,.63]){
      box(g,black,x,2.57,-3.85,.41,5.14,.55);
      box(g,glow,x,2.66,-3.54,.045,4.15,.018);
      box(g,low,x+.19,2.65,-3.54,.02,3.4,.018);
    }
    box(g,black,-3.75,5.05,-3.85,9.15,.55,.70);
    box(g,glow,-3.75,4.83,-3.52,8.42,.042,.018);
    for(let j=0;j<5;j++)box(g,panel,1.4+j*.43,2.7,-4.7+j*.15,.18,5.2,.35);
    const artMat=new T.MeshBasicMaterial({map:textureArt(i),toneMapped:false});
    const art=new T.Mesh(new T.PlaneGeometry(5.5,3.24),artMat);
    art.position.set(-3.63,2.60,-5.18);g.add(art);
    if(artwork[i]) loader.load(artwork[i],(tex)=>{
      tex.colorSpace=T.SRGBColorSpace;const ar=tex.image.width/tex.image.height, frame=5.5/3.24;
      if(ar<frame){tex.repeat.y=ar/frame;tex.offset.y=(1-tex.repeat.y)*.52;}else{tex.repeat.x=frame/ar;tex.offset.x=(1-tex.repeat.x)*.5;}
      artMat.map.dispose();artMat.map=tex;artMat.needsUpdate=true;request();
    },undefined,()=>{});
    box(g,black,-3.63,2.6,-5.31,5.65,3.39,.115);
    for(const x of [-5.45,-1.82])box(g,copper,x,.76,-5.32,.13,.78,.13);
    const warm=new T.PointLight(accent,104,19,2);warm.position.set(-3.8,4.1,-.9);g.add(warm);
    const lamp=new T.PointLight('#bab8ee',47,11,2);lamp.position.set(.95,2.35,-1.8);g.add(lamp);
    const ring=new T.Mesh(new T.TorusGeometry(1.36,.013,8,58),emissive(accent,.44));ring.rotation.x=-Math.PI/2;ring.position.set(-3.65,.4,-2.3);g.add(ring);
  }
  let raf=0, start=0, from=0, to=0, position=0, duration=0, width=0, height=0, mx=0,my=0,px=0,py=0;
  const request=()=>{if(!raf)raf=requestAnimationFrame(draw)};
  function format(){const r=stage.getBoundingClientRect();width=Math.max(1,Math.floor(r.width));height=Math.max(1,Math.floor(r.height));renderer.setPixelRatio(Math.min(devicePixelRatio,width<720?1.35:1.75));renderer.setSize(width,height,false);camera.aspect=width/height;camera.fov=width<720?64:49;camera.updateProjectionMatrix();request();}
  function draw(ts){raf=0;let t=duration?Math.min(1,(ts-start)/duration):1;if(t<0)t=0;const state=t*t*(3-2*t);position=from+(to-from)*state;const dz=-15*position,mobile=width<=720;
    groups.forEach((g,i)=>{g.visible=Math.abs(i-position)<1.33});
    px+=(mx-px)*.19;py+=(my-py)*.19;
    camera.position.set(mobile?-3.6+px*.3:-8.5+px*.55,mobile?3.84+py*.18:3.03+py*.20,4.45+dz+Math.sin(t*Math.PI)*1.0);
    camera.lookAt(mobile?-3.6:-7,mobile?1.13:2.38,-5.3+dz);
    renderer.render(scene,camera);
    if(!canvas.hidden) stage.classList.add('has-webgl');
    if(t<1||Math.abs(mx-px)+Math.abs(my-py)>.012)request();
  }
  onStation=(n)=>{from=position;to=n;start=performance.now();duration=reduced.matches?0: Math.min(1250,800+Math.abs(to-from)*130);request();};
  let timer;const resize=()=>{clearTimeout(timer);timer=setTimeout(format,40)};window.addEventListener('resize',resize,{passive:true});
  stage.addEventListener('pointermove',e=>{if(reduced.matches||e.pointerType!=='mouse')return;const r=stage.getBoundingClientRect();mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5;request();},{passive:true});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(raf)cancelAnimationFrame(raf);onStation=()=>{};fallback();},{once:true});
  format();onStation(active);
}