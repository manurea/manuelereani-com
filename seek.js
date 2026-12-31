'use strict';
(() => {
 const film=document.querySelector('.screen video');
 for (const tag of document.querySelectorAll('span[data-second]')) {
   const jump=document.createElement('button');
   jump.type='button';
   jump.textContent=tag.textContent;
   jump.setAttribute('aria-label','Play from '+tag.textContent);
   jump.onclick=()=>{
     film.currentTime=Number(tag.dataset.second);
     film.scrollIntoView({block:'center',behavior:'instant'});
     film.focus({preventScroll:true});
     film.play().catch(()=>{ /* Native controls and the direct file link remain available. */ });
   };
   tag.replaceWith(jump);
 }
})();
