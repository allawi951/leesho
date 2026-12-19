(()=>{'use strict';
const trigger=document.querySelector('#play-film'),dialog=document.querySelector('#film-dialog'),video=document.querySelector('#film-player');
if(dialog&&typeof dialog.showModal==='function'){
  trigger.hidden=false;
  trigger.addEventListener('click',()=>{if(!video.getAttribute('src'))video.src=video.dataset.src;dialog.showModal();video.play().catch(()=>{});});
  dialog.addEventListener('close',()=>{video.pause();trigger.focus({preventScroll:true});});
  dialog.addEventListener('click',e=>{if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
}
const canvas=document.querySelector('#atmosphere'),cover=document.querySelector('.cover');
const quiet=matchMedia('(prefers-reduced-motion: reduce)'),small=matchMedia('(max-width:680px)');
if(!canvas||quiet.matches||small.matches)return;
try{
  const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,powerPreference:'low-power'});if(!gl)return;
  const shader=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('Renderer fallback');return s};
  const p=gl.createProgram();
  gl.attachShader(p,shader(gl.VERTEX_SHADER,`
    attribute vec3 dust;uniform float time;uniform vec2 cursor;uniform float ratio;
    varying float fade;
    void main(){float z=1.8+(dust.z+1.0)*1.55;vec2 pos=dust.xy;
    pos.x+=sin(time*.35+dust.z*8.)*.08+cursor.x*.14;
    pos.y+=cos(time*.23+dust.x*5.)*.06+cursor.y*.14;
    vec2 projection=pos/z;gl_Position=vec4(projection.x*2.9/ratio-.24,projection.y*2.9+.035,.0,1.);
    gl_PointSize=(1.0+1.8*(1.0-dust.z*.45))/z*1.65;fade=.52-z*.079;}
  `));
  gl.attachShader(p,shader(gl.FRAGMENT_SHADER,`
    precision mediump float;varying float fade;
    void main(){float d=length(gl_PointCoord-.5);float a=(1.0-smoothstep(.04,.49,d))*fade;gl_FragColor=vec4(1.0,.75,.56,a);}
  `));
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return;gl.useProgram(p);
  const data=new Float32Array(285);let s=6091;for(let i=0;i<data.length;i++){s=(s*48271)%2147483647;data[i]=(s/2147483647)*2-1;}
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  const a=gl.getAttribLocation(p,'dust');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,0,0);
  const t=gl.getUniformLocation(p,'time'),c=gl.getUniformLocation(p,'cursor'),r=gl.getUniformLocation(p,'ratio');
  let visible=true,id=0,x=0,y=0,ratio=1;
  const resize=()=>{let b=cover.getBoundingClientRect();const w=Math.max(1,Math.floor(b.width)),h=Math.max(1,Math.floor(b.height));canvas.width=w;canvas.height=h;ratio=w/h;gl.viewport(0,0,w,h);};
  const frame=(ts)=>{id=0;if(!visible||document.hidden||quiet.matches||small.matches)return;gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(t,ts*.001);gl.uniform2f(c,x,y);gl.uniform1f(r,ratio);gl.drawArrays(gl.POINTS,0,data.length/3);id=requestAnimationFrame(frame);};
  const kick=()=>{if(!id&&visible&&!document.hidden&&!small.matches&&!quiet.matches)id=requestAnimationFrame(frame);};
  new IntersectionObserver(e=>{visible=e[0].isIntersecting;kick();}).observe(cover);
  document.addEventListener('visibilitychange',kick);window.addEventListener('resize',()=>{resize();kick();},{passive:true});quiet.addEventListener('change',kick);
  cover.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;let b=cover.getBoundingClientRect();x=(e.clientX-b.left)/b.width-.5;y=.5-(e.clientY-b.top)/b.height;},{passive:true});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(id)cancelAnimationFrame(id);id=0;visible=false;canvas.hidden=true;},{once:true});
  resize();kick();
}catch{}
})();
