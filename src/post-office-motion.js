(()=>{
 const guide=document.getElementById('ax-home-guide');
 if(!guide)return;
 const tour=guide.querySelector('[data-post-tour]');
 if(tour){
  const track=tour.querySelector('.ax-tour-track'),tabs=[...tour.querySelectorAll('[data-tour-tab]')],panels=[...tour.querySelectorAll('[data-tour-panel]')];
  const activate=(index,focus=false)=>{
   tabs.forEach((tab,i)=>{
    const active=i===index;
    tab.setAttribute('aria-selected',String(active));
    tab.tabIndex=active?0:-1;
    panels[i].hidden=!active;
   });
   if(focus){tour.dataset.playing='true';tabs[index].focus();}
  };
  if(tabs.length===3&&panels.length===3){
   track.setAttribute('role','tablist');
   tabs.forEach((tab,i)=>{
    tab.setAttribute('role','tab');
    panels[i].setAttribute('role','tabpanel');
    panels[i].setAttribute('aria-labelledby',tab.id);
    tab.addEventListener('click',()=>activate(i,true));
    tab.addEventListener('keydown',event=>{
     const index=({ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3,Home:0,End:2})[event.key];
     if(index===undefined)return;
     event.preventDefault();
     activate(index,true);
    });
   });
   activate(0);
   tour.dataset.enhanced='true';
   track.hidden=false;
  }
 }
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if('IntersectionObserver' in window&&!reduce){
  const observer=new IntersectionObserver(items=>items.forEach(entry=>{
   if(!entry.isIntersecting)return;
   entry.target.classList.add('ax-arrived');
   if(entry.target.id==='how-it-works'&&tour)tour.dataset.playing='true';
   observer.unobserve(entry.target);
  }),{threshold:.12});
  guide.querySelectorAll('.ax-section,.ax-footer').forEach(el=>observer.observe(el));
 }else if(tour&&!reduce){tour.dataset.playing='true';}
})();
