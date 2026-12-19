(()=>{'use strict';
if(!('IntersectionObserver' in window))return;
const nav=[...document.querySelectorAll('.case-index a')];
const observed=[...document.querySelectorAll('.case-row')];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const seen=new WeakSet(), showing=new Set();
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(!entry.isIntersecting){showing.delete(entry.target);continue;}
    showing.add(entry.target);
    if(!seen.has(entry.target)){seen.add(entry.target);if(!motion.matches)entry.target.classList.add('is-arriving');}
  }
  const current=observed.find(row=>showing.has(row));
  for(const link of nav){
    if(link.hash.slice(1)===current?.id)link.setAttribute('aria-current','true');
    else link.removeAttribute('aria-current');
  }
},{rootMargin:'-8% 0px -28% 0px',threshold:.24});
observed.forEach(row=>observer.observe(row));
})();
