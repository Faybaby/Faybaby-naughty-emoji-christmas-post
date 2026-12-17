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
// Count pairs of opposite strokes. The first stroke can start in either direction.
function heroTouchStep(state,x,y,now,threshold){
 const dx=x-state.x;
 if(now-state.at>4200||now-state.started>15000||Math.abs(y-state.y)>Math.max(35,Math.abs(dx)*.85))
  return {x,y,at:now,started:now,legs:0,direction:0};
 if(state.direction&&Math.sign(dx)===-state.direction)return {...state,x,y};
 if(Math.abs(dx)<threshold)return state;
 const legs=state.legs+1;
 return {x,y,at:now,started:state.started,legs,direction:-Math.sign(dx),next:legs===6};
}
function installHeroCoverGesture(mail){
 let sweep=null,drag=null,swallowClick=false,quietUntil=0;
 const status=mail.querySelector('[data-hero-touch-status]');
 let touch=null,progress=null,resetTimer=null,lastTouch=-Infinity;
 const phrases={en:['Swipe back and forth','Set changed'],zh:['左右来回滑','已换一组'],ja:['左右にスワイプ','カードを入れ替えました'],es:['Desliza a ambos lados','Grupo cambiado']};
 function showTouch(rounds,changed=false){
  if(!status)return;
  const lang=document.documentElement?.lang?.split('-')[0]||'en';
  const [swipe,done]=phrases[lang]||phrases.en;
  const label=changed?done:swipe+' · '+rounds+'/3';
  if(status.textContent!==label)status.textContent=label;
 }
 function resetTouch(){touch=null;progress=null;clearTimeout(resetTimer);showTouch(0)}
 const size=()=>Math.max(23,Math.min(51,mail.clientWidth*.092));
 const threshold=()=>Math.max(18,Math.min(31,Math.round(mail.clientWidth*.061)));
 const sample=(items,id)=>Array.from(items||[]).find(t=>t.identifier===id);
 mail.addEventListener('contextmenu',e=>{if(performance.now()-lastTouch<1500)e.preventDefault()});
 mail.addEventListener('touchstart',e=>{
  if(!heroCoversActive||document.hidden||e.touches.length!==1||e.target.closest('#hero-wax-shuffle')){resetTouch();return}
  const point=e.touches[0],now=performance.now();
  lastTouch=now;swallowClick=false;
  mail.setAttribute('data-touch-seen','');
  clearTimeout(resetTimer);
  const keep=progress&&now-progress.at<=4200&&now-progress.started<=15000;
  touch={id:point.identifier,x:point.clientX,y:point.clientY,horizontal:false,fired:false};
  progress={x:touch.x,y:touch.y,at:now,started:keep?progress.started:now,legs:keep?progress.legs:0,direction:keep?progress.direction:0};
  showTouch(Math.floor(progress.legs/2));
 },{passive:true});
 document.addEventListener('touchmove',e=>{
  if(!touch)return;
  if(e.touches.length!==1||!heroCoversActive||document.hidden){resetTouch();return}
  const point=sample(e.touches,touch.id);
  if(!point)return;
  const x=point.clientX,y=point.clientY,dx=Math.abs(x-touch.x),dy=Math.abs(y-touch.y);
  lastTouch=performance.now();
  if(!touch.horizontal){
   if(dy>=9&&dy>dx*1.1){resetTouch();return}
   if(dx<8||dx<=dy)return;
   touch.horizontal=true;swallowClick=true;
  }
  if(e.cancelable)e.preventDefault();
  if(touch.fired||!progress)return;
  progress=heroTouchStep(progress,x,y,lastTouch,threshold());
  showTouch(Math.floor(progress.legs/2));
  if(progress.next){
   touch.fired=true;progress=null;
   switchHeroGroupByMouse(()=>showTouch(3,true));
  }
 },{passive:false});
 document.addEventListener('touchend',e=>{
  if(!touch||!sample(e.changedTouches,touch.id))return;
  lastTouch=performance.now();
  if(touch.horizontal&&e.cancelable)e.preventDefault();
  if(!touch.horizontal)progress=null;
  touch=null;clearTimeout(resetTimer);
  resetTimer=setTimeout(()=>{progress=null;showTouch(0)},4200);
 },{passive:false});
 document.addEventListener('touchcancel',resetTouch);
 mail.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.pointerType!=='mouse'||e.target.closest('#hero-wax-shuffle'))return;
  swallowClick=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY};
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
 document.addEventListener('pointercancel',e=>{finish(e);if(e.pointerType==='mouse')sweep=null});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)resetTouch()});
 window.addEventListener('blur',()=>{sweep=null;drag=null;swallowClick=false;resetTouch()});
 mail.addEventListener('click',e=>{
  if(!swallowClick||!e.detail)return;
  swallowClick=false;e.preventDefault();e.stopImmediatePropagation();
 },true);
 for(const card of mail.querySelectorAll('.mini-slot'))card.title='Move the mouse right, then left to see the next set. No click needed.';
}
