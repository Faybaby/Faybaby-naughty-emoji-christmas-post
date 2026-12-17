// One play of the site's synthesized music box. A shared link never starts audio.
function createSnowMusic({play,mute,status,src}){
 const playLabel=play.querySelector('[data-label]');
 const muteLabel=mute.querySelector('[data-label]');
 let track=null,playing=false,muted=false,attempt=0;

 function refresh(){
  playLabel.textContent=playing?'Pause music':'Play music';
  muteLabel.textContent=muted?'Unmute':'Mute';
  play.setAttribute('aria-pressed',String(playing));
  mute.setAttribute('aria-pressed',String(muted));
  play.setAttribute('aria-label',playLabel.textContent);
  mute.setAttribute('aria-label',muteLabel.textContent+' music');
 }
 function pause(){
  attempt++;
  playing=false;
  track?.pause();
  refresh();
 }
 function stop(){
  pause();
  if(track){
   const old=track;
   track=null;
   old.removeAttribute('src');
   old.load();
   old.remove();
  }
  status.textContent='';
 }
 function failed(){
  stop();
  status.textContent='Music is unavailable. Try again or enjoy the card without sound.';
 }
 function prepare(){
  const audio=document.createElement('audio');
  audio.hidden=true;
  audio.preload='none';
  audio.muted=muted;
  audio.setAttribute('playsinline','');
  audio.addEventListener('error',()=>{if(audio===track)failed()});
  audio.addEventListener('pause',()=>{
   if(audio===track&&audio.paused&&playing)pause();
  });
  document.body.appendChild(audio);
  audio.src=src;
  return audio;
 }

 play.addEventListener('click',event=>{
  if(!event.isTrusted||document.hidden)return;
  if(playing){pause();return}
  status.textContent='';
  const id=++attempt;
  playing=true;
  refresh();
  try{
   // Keep play() in the original tap for iOS. Ignore cancelled requests on pause or navigation.
   if(!track)track=prepare();
   track.play()?.catch(()=>{if(attempt===id)failed()});
  }catch{failed()}
 });
 mute.addEventListener('click',()=>{
  muted=!muted;
  if(track)track.muted=muted;
  refresh();
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 window.addEventListener('pagehide',stop);
 refresh();
 return {stop};
}
