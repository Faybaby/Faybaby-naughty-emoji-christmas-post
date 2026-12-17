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
// A touch round trip is a measured right stroke followed by a measured left stroke.
function heroTouchStep(state,x,y,now,threshold){
 if(now-state.at>2200||now-state.started>11000||Math.abs(y-state.y)>Math.max(28,Math.abs(x-state.x)*.65))
  return {x,y,at:now,started:now,rounds:0,left:false};
 const delta=x-state.x;
 if(state.left&&delta<=-threshold){
  const rounds=state.rounds+1;
  return {x,y,at:now,started:state.started,rounds,left:false,next:rounds===3};
 }
 if(!state.left&&delta>=threshold)return {...state,x,y,at:now,left:true};
 if(state.left?delta>0:delta<0)return {...state,x,y};
 return state;
}
function installHeroCoverGesture(mail){
 let sweep=null,drag=null,swallowClick=false,quietUntil=0;
 let finger=null,touchProgress=null;
 const resetTouch=()=>{finger=null;touchProgress=null};
 const size=()=>Math.max(23,Math.min(51,mail.clientWidth*.092));
 mail.addEventListener('pointerdown',e=>{
  swallowClick=false;
  if(e.pointerType==='touch'){
   if(!e.isPrimary||!heroCoversActive||document.hidden){resetTouch();return}
   if(e.target.closest('#hero-wax-shuffle')){resetTouch();return}
   const now=performance.now(),keep=touchProgress&&now-touchProgress.at<=2200&&now-touchProgress.started<=11000;
   swallowClick=false;
   finger={id:e.pointerId,x:e.clientX,y:e.clientY,fired:false};
   touchProgress={x:e.clientX,y:e.clientY,at:now,started:keep?touchProgress.started:now,rounds:keep?touchProgress.rounds:0,left:keep?touchProgress.left:false};
   return;
  }
  if(e.button!==0||e.pointerType!=='mouse'||e.target.closest('#hero-wax-shuffle'))return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY};
 });
 document.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'){
   if(finger?.id!==e.pointerId||finger.fired||!heroCoversActive||document.hidden||!touchProgress)return;
   if(Math.abs(e.clientX-finger.x)>12)swallowClick=true;
   touchProgress=heroTouchStep(touchProgress,e.clientX,e.clientY,performance.now(),Math.max(29,Math.round(size()*1.05)));
   if(touchProgress.next){finger.fired=true;touchProgress=null;switchHeroGroupByMouse()}
   return;
  }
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
 const finish=e=>{if(drag?.id===e.pointerId)drag=null;if(finger?.id===e.pointerId)finger=null};
 document.addEventListener('pointerup',finish);
 document.addEventListener('pointercancel',e=>{finish(e);sweep=null;if(e.pointerType==='touch')resetTouch()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)resetTouch()});
 window.addEventListener('blur',()=>{sweep=null;drag=null;swallowClick=false;resetTouch()});
 mail.addEventListener('click',e=>{
  if(!swallowClick||!e.detail)return;
  swallowClick=false;e.preventDefault();e.stopImmediatePropagation();
 },true);
 for(const card of mail.querySelectorAll('.mini-slot'))card.title='Move the mouse right, then left to see the next set. No click needed.';
}
