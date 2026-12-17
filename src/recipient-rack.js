(()=>{
 const rack=document.querySelector('[data-recipient-rack]');
 if(!rack)return;
 const track=rack.querySelector('.ax-rack-track'),cards=[...rack.querySelectorAll('[data-rack-card]')];
 const prev=rack.querySelector('[data-rack-prev]'),next=rack.querySelector('[data-rack-next]');
 const count=rack.querySelector('[data-rack-count]'),controls=rack.querySelector('.ax-rack-controls');
 if(!track||!cards.length||!prev||!next||!count||!controls)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const isMouse=matchMedia('(hover: hover) and (pointer: fine)');
 let active=-1,frame=0,drag=null;
 const label=i=>String(i).padStart(2,'0');
 const update=()=>{
  const x=track.getBoundingClientRect().left;
  const stops=cards.map(c=>Math.abs(c.getBoundingClientRect().left-x));
  const index=stops.indexOf(Math.min(...stops));
  if(active!==index){active=index;count.textContent=label(index+1)+' / '+label(cards.length);}
  prev.disabled=track.scrollLeft<=3;
  next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-3;
 };
 const jump=index=>{
  const card=cards[Math.min(cards.length-1,Math.max(0,index))];
  if(!card)return;
  const newLeft=track.scrollLeft+card.getBoundingClientRect().left-track.getBoundingClientRect().left;
  track.scrollTo({left:newLeft,behavior:reduce.matches?'instant':'smooth'});
 };
 prev.addEventListener('click',()=>jump(active-1));next.addEventListener('click',()=>jump(active+1));
 track.addEventListener('keydown',ev=>{
  if(ev.target!==track||!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key))return;
  ev.preventDefault();
  jump(ev.key==='Home'?0:ev.key==='End'?cards.length-1:active+(ev.key==='ArrowRight'?1:-1));
 });
 track.addEventListener('scroll',()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update);},{passive:true});
 addEventListener('resize',update,{passive:true});
 track.addEventListener('pointerdown',e=>{
  if(!isMouse.matches||e.pointerType!=='mouse'||e.button!==0||e.target.closest('a,button,input'))return;
  drag={id:e.pointerId,start:e.clientX,left:track.scrollLeft,engaged:false};
 });
 track.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const delta=e.clientX-drag.start;
  if(!drag.engaged&&Math.abs(delta)<7)return;
  if(!drag.engaged){drag.engaged=true;track.classList.add('ax-rack-dragging');track.setPointerCapture(e.pointerId);}
  e.preventDefault();track.scrollLeft=drag.left-delta;
 });
 const halt=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const moved=drag.engaged;drag=null;
  if(!moved)return;
  track.classList.remove('ax-rack-dragging');
  if(track.hasPointerCapture(e.pointerId))track.releasePointerCapture(e.pointerId);
  update();jump(active);
 };
 ['pointerup','pointercancel','lostpointercapture','pointerleave'].forEach(name=>track.addEventListener(name,halt));
 controls.hidden=false;update();
})();
