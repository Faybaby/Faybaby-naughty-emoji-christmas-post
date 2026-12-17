// One continuous right-to-left return stroke, with or without a mouse button.
function heroGestureStep(state,x,y,now,threshold){
 if(!state||now-state.at>3400)return {x,y,at:now,right:false};
 if(!state.right){
  if(x<state.x||Math.abs(y-state.y)>Math.max(26,Math.abs(x-state.x)*.64))return {x,y,at:now,right:false};
  if(x-state.x>=threshold)return {x,y,at:now,right:true};
  return state;
 }
 if(x>state.x)return {x,y,at:now,right:true};
 if(Math.abs(y-state.y)>Math.max(26,Math.abs(x-state.x)*.64))return {x,y,at:now,right:false};
 if(state.x-x>=threshold)return {x,y,at:now,right:false,next:true};
 return state;
}
function installHeroCoverGesture(mail){
 let sweep=null,drag=null,swallowClick=false,quietUntil=0;
 const size=()=>Math.max(23,Math.min(51,mail.clientWidth*.092));
 mail.addEventListener('pointerdown',e=>{
  swallowClick=false;
  if(e.button!==0||e.pointerType!=='mouse'||e.target.closest('#hero-wax-shuffle'))return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY};
 });
 document.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||!heroCoversActive||document.hidden)return;
  const held=drag?.id===e.pointerId;
  if(e.buttons&&!held)return;
  if(held&&Math.abs(e.clientX-drag.x)>9)swallowClick=true;
  const now=performance.now();
  let x=e.clientX;
  if(!held&&!mail.contains(e.target)){
   const r=mail.getBoundingClientRect();
   if(!sweep||e.clientY<r.top-10||e.clientY>r.bottom+10||x<r.left-26){sweep=null;return}
   if(x>r.right+26){
    if(!sweep.right||now-sweep.at>3400){sweep=null;return}
    x=r.right+26;
   }
  }
  if(now<quietUntil)return;
  sweep=heroGestureStep(sweep,x,e.clientY,now,size());
  if(!sweep.next)return;
  if(held)swallowClick=true;
  sweep=null;quietUntil=now+420;
  switchHeroGroupByMouse();
 });
 const finish=e=>{if(drag?.id===e.pointerId)drag=null};
 document.addEventListener('pointerup',finish);
 document.addEventListener('pointercancel',e=>{finish(e);sweep=null});
 window.addEventListener('blur',()=>{sweep=null;drag=null;swallowClick=false});
 mail.addEventListener('click',e=>{
  if(!swallowClick||!e.detail)return;
  swallowClick=false;e.preventDefault();e.stopImmediatePropagation();
 },true);
 for(const card of mail.querySelectorAll('.mini-slot'))card.title='Move the mouse right, then left to see the next set. No click needed.';
}
