// Only a click on a recording may fetch a movie. The links also work
// directly if native dialogs or JavaScript are unavailable.
(()=>{
 const section=document.querySelector('#card-films');
 const player=section?.querySelector('dialog');
 if(!player?.showModal)return;
 const video=player.querySelector('video'),fallback=player.querySelector('[data-film-fallback]');
 for(const link of section.querySelectorAll('[data-recording]')){
  link.setAttribute('aria-haspopup','dialog');
  link.addEventListener('click',event=>{
   if(event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
   event.preventDefault();
   const title=link.querySelector('[data-film-name]').id;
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
