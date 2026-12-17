// Use the real answer button, so automatic and manual choices follow the same rules.
function startQuizCountdown(box,host,target){
 stopChoice?.();
 if(!target)return;
 const clock=document.createElement('div'),bar=document.createElement('i'),label=document.createElement('span');
 clock.className='choice-clock';bar.setAttribute('aria-hidden','true');
 clock.append(bar,label);box.querySelector('strong').after(clock);
 const duration=3000;
 let remaining=duration,last=null,frame=0,closed=false,displayed=0;
 function paint(){
  const seconds=Math.max(1,Math.ceil(remaining/1000));
  if(seconds!==displayed){displayed=seconds;quizLabel(label,'Auto-pick in '+seconds+'s')}
  clock.style.setProperty('--remaining',String(Math.max(0,remaining)/duration));
 }
 function reset(){last=null;remaining=duration;paint()}
 function restartOnWrong(event){
  const answer=event.target.closest('button.pick');
  if(answer&&answer!==target)reset();
 }
 function restartOnLanguage(event){
  if(event.target.matches?.('.xmas-language'))reset();
 }
 function visibilityChanged(){last=null}
 function stop(){
  if(closed)return;
  closed=true;cancelAnimationFrame(frame);
  box.removeEventListener('click',restartOnWrong,true);
  box.removeEventListener('change',restartOnLanguage);
  document.removeEventListener('visibilitychange',visibilityChanged);
  clock.remove();
  if(stopChoice===stop)stopChoice=null;
 }
 function tick(now){
  if(closed)return;
  if(!box.isConnected||!target.isConnected||!host.open||target.disabled||!box.getClientRects().length){stop();return}
  if(document.hidden){last=null}
  else{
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
 box.addEventListener('change',restartOnLanguage);
 document.addEventListener('visibilitychange',visibilityChanged);
 stopChoice=stop;
 paint();
 frame=requestAnimationFrame(tick);
}
