// The gallery plays only when visible. Direct recording links still work without JS.
(()=>{
 const section=document.querySelector('#card-films');
 if(!section)return;
 const track=section.querySelector('.ax-film-track'),sets=[...track.children];
 const prev=section.querySelector('[data-film-prev]'),next=section.querySelector('[data-film-next]');
 const count=section.querySelector('[data-film-count]');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const number=n=>String(n).padStart(2,'0');
 let active=-1;
 const illustrated=sets.map(set=>set.querySelector('.ax-film--illustrated'));
 const inline=document.createElement('video');
 inline.className='ax-film-inline';
 inline.muted=inline.defaultMuted=true;
 inline.playsInline=true;
 inline.preload='none';
 inline.setAttribute('aria-hidden','true');
 inline.hidden=true;
 const toggle=document.createElement('button');
 toggle.type='button';
 toggle.className='ax-film-auto';
 const toggleIcon=document.createElement('span');
 toggleIcon.setAttribute('aria-hidden','true');
 toggle.append(toggleIcon);
 const syncButton=()=>{
  toggleIcon.textContent=finished?'↻':running?'Ⅱ':'▶︎';
  toggle.setAttribute('aria-label',finished?'Replay animations':running?'Pause automatic playback':'Play animations');
  toggle.title=toggle.getAttribute('aria-label');
 };
 let enabled=!reduce.matches&&!navigator.connection?.saveData;
 let visible=false,finished=false,running=false,inlineIndex=-1,request=0,wanted=null;
 let cinematic=false;
 const pauseInline=()=>{request++;running=false;inline.pause();syncButton()};
 function resumeInline(){
  if(!enabled||!visible||finished||cinematic||document.hidden||active<0||wanted!==null&&wanted!==active){
   pauseInline();return;
  }
  if(inlineIndex!==active){
   inlineIndex=active;
   const link=illustrated[active];
   const poster=link.querySelector('img');
   poster.after(inline);
   inline.poster=poster.src;
   inline.hidden=false;
   inline.src=link.href;
  }
  if(running)return;
  running=true;syncButton();
  const current=++request;
  inline.play()?.catch(()=>{
   if(current!==request)return;
   enabled=false;running=false;syncButton();
  });
 }
 inline.addEventListener('error',()=>{
  enabled=false;inline.hidden=true;pauseInline();
 });
 inline.addEventListener('ended',()=>{
  if(!enabled||!visible||cinematic||inlineIndex!==active||!inline.ended)return;
  if(active===sets.length-1){finished=true;pauseInline();return}
  show(active+1,true,true);
 });
 toggle.addEventListener('click',()=>{
  if(running&&!finished){enabled=false;pauseInline();return}
  enabled=true;
  if(finished){finished=false;inlineIndex=-1;show(0,true,true)}
  resumeInline();
 });
 section.querySelector('.ax-films-controls').prepend(toggle);
 syncButton();
 if(typeof IntersectionObserver==='function'){
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting&&entry.intersectionRatio>=.18;resumeInline()},
   {threshold:.18,rootMargin:'0px'}).observe(track);
 }else{enabled=false;visible=true;syncButton()}
 reduce.addEventListener('change',()=>{if(reduce.matches){enabled=false;pauseInline()}});
 document.addEventListener('visibilitychange',resumeInline);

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
  if(wanted===index)wanted=null;
  resumeInline();
 }
 function show(index,automatic=false,instant=false){
  if(!sets[index])return;
  if(!automatic){finished=false;wanted=null}
  if(index!==active){wanted=index;pauseInline()}
  track.scrollTo({left:sets[index].offsetLeft-sets[0].offsetLeft,behavior:instant||reduce.matches?'instant':'smooth'});
  if(instant)update();
 }
 track.addEventListener('pointerdown',()=>{wanted=null},{passive:true});
 track.addEventListener('wheel',()=>{wanted=null},{passive:true});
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

 // A shared link to the box walkthrough should land on the right slide, paused.
 function followBoxLink(){
  if(location.hash!=='#film-title-box')return;
  enabled=false;pauseInline();
  show(sets.findIndex(set=>set.querySelector('#film-title-box')),false,true);
  section.scrollIntoView({block:'start',behavior:'instant'});
 }
 window.addEventListener('hashchange',followBoxLink);
 if(document.readyState==='complete')followBoxLink();
 else window.addEventListener('load',followBoxLink,{once:true});

 section.querySelector('.ax-try-box')?.addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  const pick=document.querySelector('.hero-pager button:nth-child(2)');
  if(!pick)return;
  event.preventDefault();
  pick.click();
  pick.focus({preventScroll:true});
  document.querySelector('#screen-hero').scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
 });
 const player=section.querySelector('dialog');
 if(!player?.showModal)return;
 const video=player.querySelector('video'),fallback=player.querySelector('[data-film-fallback]');
 let cinemaIndex=-1,edition='';
 function loadCinema(link){
  const title=link.closest('.ax-film-set').getAttribute('aria-labelledby')+' '+link.querySelector('[data-film-name]').id;
  video.setAttribute('aria-describedby',link.getAttribute('aria-describedby'));
  player.setAttribute('aria-labelledby',title);
  video.setAttribute('aria-labelledby',title);
  fallback.href=link.href;
  fallback.hidden=true;
  video.replaceChildren();
  video.poster=link.dataset.poster||link.querySelector('img').src;
  if(link.classList.contains('ax-set-guide')){
   for(const [lang,label] of [['en','English'],['zh-CN','简体中文'],['ja','日本語'],['es','Español']]){
    const track=document.createElement('track');
    track.kind=lang==='en'?'captions':'subtitles';
    track.srclang=lang;
    track.label=label;
    track.src='/gameplay/box-sharing.'+lang+'.vtt';
    track.default=lang!=='en'&&lang===document.documentElement.lang;
    video.append(track);
   }
  }
  video.src=link.href;
  // Native controls stay available if the platform requires another tap.
  video.play()?.catch(()=>{});
 }
 // WebKit can skip a default track added to a reused player.
 video.addEventListener('loadedmetadata',()=>{
  const selected=video.querySelector('track[default]');
  if(selected&&![...video.textTracks].some(track=>track.mode==='showing'))selected.track.mode='showing';
 });
 video.addEventListener('ended',()=>{
  if(!player.open||!video.ended||!edition||cinemaIndex>=sets.length-1)return;
  cinemaIndex++;
  show(cinemaIndex,true,true);
  loadCinema(sets[cinemaIndex].querySelector('.ax-film--'+edition));
 });
 for(const link of section.querySelectorAll('[data-recording]')){
  link.setAttribute('aria-haspopup','dialog');
  link.addEventListener('click',event=>{
   if(event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
   event.preventDefault();
   cinemaIndex=sets.indexOf(link.closest('.ax-film-set'));
   edition=link.classList.contains('ax-set-guide')?'':link.classList.contains('ax-film--classic')?'classic':'illustrated';
   cinematic=true;pauseInline();
   video.muted=document.querySelector('.xmas-sfx')?.getAttribute('aria-pressed')==='false';
   player.showModal();
   loadCinema(link);
  });
 }
 video.addEventListener('error',()=>{if(player.open)fallback.hidden=false});
 player.addEventListener('click',event=>{if(event.target===player)player.close()});
 player.addEventListener('close',()=>{
  video.pause();
  video.replaceChildren();
  video.removeAttribute('src');
  video.removeAttribute('poster');
  video.load();
  cinematic=false;resumeInline();
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&player.open)video.pause()});
})();
