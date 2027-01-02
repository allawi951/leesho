// مولّد من ali/v3/interaction.js (tools/build_en.py)
(()=>{'use strict';
const dialog=document.getElementById('film-dialog'),film=document.getElementById('film-player');
const trigger=document.getElementById('play-film'),preview=document.getElementById('proof-motion'),toggle=document.getElementById('motion-toggle');
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
let activeTrigger, visible=false, pausedByViewer=false, startedByViewer=false, usingActual=true;
const compact=matchMedia('(max-width:680px)'), staticMode=new URLSearchParams(location.search).get('static')==='1';
const canAuto=()=>!compact.matches&&!navigator.connection?.saveData&&!staticMode;
function pausePreview(){if(preview)preview.pause();}
function sync(){
  if(!preview||!toggle)return;
  if(usingActual&&visible&&!document.hidden&&!dialog?.open&&!pausedByViewer&&!motionQuery.matches&&!staticMode&&(startedByViewer||canAuto())){
    if(!preview.getAttribute('src'))preview.src=preview.dataset.src;
    preview.muted=true;
    preview.play().catch(()=>{preview.classList.remove('is-playing');toggle.textContent='Play preview';});
  }else pausePreview();
}
if(preview&&toggle){
  toggle.hidden=motionQuery.matches||staticMode;
  preview.addEventListener('playing',()=>{preview.classList.add('is-playing');toggle.textContent='Pause preview';toggle.setAttribute('aria-pressed','true');});
  preview.addEventListener('pause',()=>{toggle.textContent='Play preview';toggle.setAttribute('aria-pressed','false');});
  preview.addEventListener('error',()=>{toggle.hidden=true;preview.classList.remove('is-playing');});
  toggle.addEventListener('click',()=>{startedByViewer=true;pausedByViewer=!preview.paused;sync();});
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();},{threshold:.2}).observe(preview.parentElement);
  else visible=true;
  motionQuery.addEventListener?.('change',()=>{toggle.hidden=motionQuery.matches;if(motionQuery.matches)preview.classList.remove('is-playing');sync();});
  compact.addEventListener?.('change',sync);
  document.addEventListener('visibilitychange',sync);
}
const choices=document.querySelector('.hook-options');
if(choices){
  const still=document.querySelector('.proof-alternative'), real=document.querySelector('.proof-media');
  const title=document.getElementById('hook-title'), note=document.getElementById('hook-note');
  for(const button of choices.querySelectorAll('button')){
    button.addEventListener('click',()=>{
      const actual=button.dataset.hook==='actual';
      if(actual===usingActual)return;
      usingActual=actual;
      for(const item of choices.querySelectorAll('button')) item.setAttribute('aria-pressed',String(item===button));
      still.hidden=actual;real.hidden=!actual;
      title.textContent=actual?'The actual opening · The Burger Spy':'Alternative opening · hypothetical example';
      note.textContent=actual?'I opened with a spy watching a competitor’s queue. Instead of telling you "the burger is great", I made you ask: what do they have?':'It opens with the product and its ingredients. Clear, but there’s no secret to carry you into the next shot.';
      sync();
    });
  }
  choices.hidden=false;
}
if(dialog&&film&&typeof dialog.showModal==='function'){
  function open(e){if(e.type==='click'&&(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0))return;e.preventDefault();activeTrigger=e.currentTarget;if(!film.getAttribute('src'))film.src=film.dataset.src;pausePreview();dialog.showModal();film.play().catch(()=>{});}
  document.querySelectorAll('[data-open-film]').forEach(a=>a.addEventListener('click',open));
  trigger.hidden=false;trigger.addEventListener('click',open);
  dialog.addEventListener('close',()=>{film.pause();activeTrigger?.focus({preventScroll:true});sync();});
  dialog.addEventListener('click',e=>{if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
}
})();