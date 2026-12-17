// Only a click on a recording may fetch a movie. The links also work
// directly if native dialogs or JavaScript are unavailable.
(()=>{
 const section=document.querySelector('#card-films');
 if(!section)return;
 const track=section.querySelector('.ax-film-track'),sets=[...track.children];
 const prev=section.querySelector('[data-film-prev]'),next=section.querySelector('[data-film-next]');
 const count=section.querySelector('[data-film-count]');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const number=n=>String(n).padStart(2,'0');
 let active=-1;
 function update(){
  const step=sets[1].offsetLeft-sets[0].offsetLeft;
  if(!step)return;
  const index=Math.min(sets.length-1,Math.max(0,Math.round(track.scrollLeft/step)));
  if(index===active)return;
  if(sets[active]?.contains(document.activeElement))track.focus({preventScroll:true});
  active=index;
  sets.forEach((set,i)=>{set.inert=i!==index});
  count.textContent=number(index+1)+' / '+number(sets.length);
  prev.setAttribute('aria-disabled',String(index===0));
  next.setAttribute('aria-disabled',String(index===sets.length-1));
 }
 function show(index){
  if(!sets[index])return;
  track.scrollTo({left:sets[index].offsetLeft-sets[0].offsetLeft,behavior:reduce.matches?'instant':'smooth'});
 }
 prev.addEventListener('click',()=>show(active-1));
 next.addEventListener('click',()=>show(active+1));
 track.addEventListener('keydown',event=>{
  if(event.ctrlKey||event.metaKey||event.altKey)return;
  const index={ArrowLeft:active-1,ArrowRight:active+1,Home:0,End:sets.length-1}[event.key];
  if(index===undefined)return;
  event.preventDefault();
  show(index);
 });
 // Touch and trackpad gestures use native scroll snapping, including vertical page scroll.
 track.addEventListener('scroll',update,{passive:true});
 if(typeof ResizeObserver==='function')new ResizeObserver(update).observe(track);
 section.querySelector('.ax-films-controls').hidden=false;
 update();

 const player=section.querySelector('dialog');
 if(!player?.showModal)return;
 const video=player.querySelector('video'),fallback=player.querySelector('[data-film-fallback]');
 for(const link of section.querySelectorAll('[data-recording]')){
  link.setAttribute('aria-haspopup','dialog');
  link.addEventListener('click',event=>{
   if(event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
   event.preventDefault();
   const title=link.closest('.ax-film-set').getAttribute('aria-labelledby')+' '+link.querySelector('[data-film-name]').id;
   video.setAttribute('aria-describedby',link.getAttribute('aria-describedby'));
   player.setAttribute('aria-labelledby',title);
   video.setAttribute('aria-labelledby',title);
   fallback.href=link.href;
   fallback.hidden=true;
   video.poster=link.querySelector('img').src;
   video.src=link.href;
   video.muted=document.querySelector('.xmas-sfx')?.getAttribute('aria-pressed')==='false';
   player.showModal();
   // On platforms that require another gesture the native controls remain.
   video.play()?.catch(()=>{});
  });
 }
 video.addEventListener('error',()=>{if(player.open)fallback.hidden=false});
 player.addEventListener('click',event=>{if(event.target===player)player.close()});
 player.addEventListener('close',()=>{
  video.pause();
  video.removeAttribute('src');
  video.load();
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&player.open)video.pause()});
})();
