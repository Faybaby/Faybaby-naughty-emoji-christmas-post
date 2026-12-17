// Animate the final approach during the three-second window. Real taps stay live
// for the whole countdown and the same answer handler serves both input paths.
function startQuizCountdown(box,host,target){
 stopChoice?.();
 if(!target)return;
 const clock=document.createElement('div'),bar=document.createElement('i'),label=document.createElement('span');
 clock.className='choice-clock';bar.setAttribute('aria-hidden','true');
 clock.append(bar,label);box.querySelector('strong').after(clock);
 box.classList?.add('choosing');
 const duration=3000;
 let remaining=duration,last=null,frame=0,closed=false,displayed=0,pointer=null;
 function clearPointer(){
   if(!pointer)return;
   pointer.remove();pointer=null;
   target.classList.remove('assisted');
 }
 function movePointer(){
   if(remaining>680||!target.getBoundingClientRect||reduced.matches){clearPointer();return}
   if(!pointer){
     const panel=box.parentElement;
     const rect=target.getBoundingClientRect(),bounds=panel.getBoundingClientRect();
     if(rect.top<bounds.top||rect.bottom>bounds.bottom){
       panel.scrollTop+=(rect.top+rect.bottom-bounds.top-bounds.bottom)/2;
     }
     pointer=document.createElement('div');
     pointer.className='demo-pointer';pointer.setAttribute('aria-hidden','true');
     pointer.innerHTML='<svg viewBox="0 0 30 35"><path fill="#192d28" stroke="#fffef0" stroke-width="2.2" stroke-linejoin="round" d="M2 2 L25 18 L14.8 19.5 L21 30 L15.3 33 L9.5 22 L2.7 29 Z"/></svg>';
     host.append(pointer);
   }
   const rect=target.getBoundingClientRect();
   const u=Math.min(1,(680-remaining)/515),t=u*u*(3-2*u);
   const destX=rect.left+rect.width*.83,destY=rect.top+rect.height*.57;
   const fromX=Math.min(innerWidth-34,rect.right+42);
   const arc=Math.sin(Math.PI*t);
   const x=fromX+(destX-fromX)*t-21*arc;
   const y=destY+(destY>innerHeight*.54?-1:1)*Math.min(112,innerHeight*.27)*(1-t)-9*arc;
   const scale=remaining>165?1:1-.25*Math.sin(Math.PI*remaining/165);
   pointer.style.opacity=String(Math.min(1,(680-remaining)/90));
   pointer.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scale+')';
   if(remaining<=195)target.classList.add('assisted');
   if(remaining<=165)pointer.classList.add('down');
 }
 function paint(){
   const seconds=Math.max(1,Math.ceil(remaining/1000));
   if(seconds!==displayed){displayed=seconds;quizLabel(label,'Auto-pick in '+seconds+'s')}
   clock.style.setProperty('--remaining',String(Math.max(0,remaining)/duration));
   movePointer();
 }
 function reset(){last=null;remaining=duration;paint()}
 function restartOnWrong(event){
   const answer=event.target.closest('button.pick');
   if(answer&&answer!==target)reset();
 }
 function visibilityChanged(){last=null}
 function stop(){
   if(closed)return;
   closed=true;cancelAnimationFrame(frame);
   box.removeEventListener('click',restartOnWrong,true);
   document.removeEventListener('xmas-language-change',reset);
   document.removeEventListener('visibilitychange',visibilityChanged);
   clearPointer();box.classList?.remove('choosing');clock.remove();
   if(stopChoice===stop)stopChoice=null;
 }
 function tick(now){
   if(closed)return;
   if(!box.isConnected||!target.isConnected||!host.open||target.disabled||!box.getClientRects().length){stop();return}
   if(document.hidden||document.documentElement?.hasAttribute('data-language-open')){
     last=null;clearPointer();
   }else{
     if(last!==null)remaining-=Math.max(0,now-last);
     last=now;
     if(remaining<=0){
       stop();target.dataset.autoPicked='true';target.click();return;
     }
     paint();
   }
   frame=requestAnimationFrame(tick);
 }
 box.addEventListener('click',restartOnWrong,true);
 document.addEventListener('xmas-language-change',reset);
 document.addEventListener('visibilitychange',visibilityChanged);
 stopChoice=stop;
 paint();
 frame=requestAnimationFrame(tick);
}
