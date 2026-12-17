// A positive sweep arms the gesture. A leftward return finishes it.
// Accept a continuous zig-zag or two drags, but never an ordinary click.
function heroGestureStep(state,dx,dy,now,threshold){
 const right=state.rightUntil>now;
 if(Math.abs(dx)<threshold||Math.abs(dy)>Math.abs(dx)*.66)return {rightUntil:right?state.rightUntil:0,next:false};
 if(dx>0)return {rightUntil:now+2600,next:false};
 return {rightUntil:0,next:right};
}
function installHeroCoverGesture(mail){
 let drag=null,armed={rightUntil:0},swallowClick=false;
 const size=()=>Math.max(34,Math.min(65,mail.clientWidth*.12));
 const clear=()=>{
  drag=null;heroCoverStrip.style.translate='';mail.removeAttribute('data-cover-drag');
 };
 mail.addEventListener('pointerdown',e=>{
  swallowClick=false;
  if(e.button!==0||e.pointerType!=='mouse'||!e.target.closest('.mini-slot'))return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,segment:e.clientX,segmentY:e.clientY,done:false};
  clearInterval(heroCoverTimer);heroCoverTimer=null;
 });
 document.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId||drag.done)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)){
   swallowClick=true;mail.setAttribute('data-cover-drag','');
   heroCoverStrip.style.translate=Math.max(-22,Math.min(22,dx*.28))+'px';
  }
  const now=performance.now();
  if(armed.rightUntil>now&&e.clientX>drag.segment){drag.segment=e.clientX;drag.segmentY=e.clientY}
  const sx=e.clientX-drag.segment,sy=e.clientY-drag.segmentY;
  if(Math.abs(sx)<size()||Math.abs(sy)>Math.abs(sx)*.66)return;
  armed=heroGestureStep(armed,sx,sy,now,size());
  drag.segment=e.clientX;drag.segmentY=e.clientY;
  if(!armed.next)return;
  drag.done=true;heroCoverStrip.style.translate='';
  switchHeroGroupByMouse();
 });
 const finish=e=>{
  if(drag?.id!==e.pointerId)return;
  clear();syncHeroCoverTimer();
 };
 document.addEventListener('pointerup',finish);
 document.addEventListener('pointercancel',finish);
 window.addEventListener('blur',()=>{if(drag){clear();armed={rightUntil:0};syncHeroCoverTimer()}});
 mail.addEventListener('click',e=>{
  if(!swallowClick||!e.detail)return;
  swallowClick=false;e.preventDefault();e.stopImmediatePropagation();
 },true);
 for(const card of mail.querySelectorAll('.mini-slot'))card.title='Select two cards to swap them. Drag right, then left for the next set.';
}
