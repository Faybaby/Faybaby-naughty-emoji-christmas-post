let pickedHeroCard=null,pickedHeroTimer=null,heroPairAnimating=false,heroCoverOrder=null;
let centerCardTapTimes=[],centerCardLayerMotion=null,heroCoverRevision=0;
function centerTripleTap(now,times){
 const recent=times.filter(t=>now-t>=0&&now-t<=740);
 if(recent.length&&now-recent[recent.length-1]>340)recent.length=0;
 recent.push(now);
 return {times:recent.length===3?[]:recent,toggle:recent.length===3};
}
function resetCenterCardLayer(mail){
 heroCoverRevision++;
 centerCardTapTimes=[];centerCardLayerMotion?.cancel();centerCardLayerMotion=null;
 if(mail)delete mail.dataset.centerBehind;
}
function toggleCenterCardLayer(mail,btn){
 clearPickedHeroCard();
 centerCardLayerMotion?.cancel();
 const back=!Object.hasOwn(mail.dataset,'centerBehind');
 if(back)mail.dataset.centerBehind='';
 else delete mail.dataset.centerBehind;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&typeof btn.firstElementChild?.animate==='function'){
  centerCardLayerMotion=btn.firstElementChild.animate([
   {translate:'0 '+(back?'-4px':'5px')},
   {translate:'0 0'}
  ],{duration:180,easing:'ease-out'});
 }
}
function exchangeCoverSlots(order,a,b){
 const copy=order.slice();[copy[a],copy[b]]=[copy[b],copy[a]];return copy;
}
function coverPairPulseFrames(side){
 return Array.from({length:13},(_,i)=>{
  const beat=i%4, raised=side===0?beat===1:beat===3;
  return {offset:i/12,transform:raised?'translateY(-19%) scale(1.025)':'translateY(0) scale(1)'};
 });
}
function clearPickedHeroCard(){
 clearTimeout(pickedHeroTimer);pickedHeroTimer=null;
 pickedHeroCard=null;
 for(const img of fan)img.parentElement.setAttribute('aria-pressed','false');
}
function heroCoverTitle(i){
 const source=String(heroCoverSource(i));
 if(/(?:^|\/)141(?:\.webp)?$/.test(source))return 'Blue character series';
 if(/(?:^|\/)142(?:\.webp)?$/.test(source))return 'Pink character series';
 return coverNames[i]??heroOnlyCovers[i-covers.length]?.name;
}
function heroCenterPinned(group){
 const center=heroCoverTitle(group[2])||'';
 return center.startsWith('Christmas Zombie')||
  (center.startsWith('Little Cow')&&group.slice(0,2).some(i=>heroCoverTitle(i)?.startsWith('Little Yellow')));
}
function installHeroPairSelection(mail){
 const buttons=[...mail.querySelectorAll('.mini-slot')];
 for(const [second,btn] of buttons.entries())btn.addEventListener('click',async e=>{
  e.stopPropagation();
  if(heroPairAnimating)return;
  if(second===2&&(pickedHeroCard===null||pickedHeroCard===2)&&e.detail!==0){
   const tap=centerTripleTap(performance.now(),centerCardTapTimes);
   centerCardTapTimes=tap.times;
   if(tap.toggle){toggleCenterCardLayer(mail,btn);return}
  }else centerCardTapTimes=[];
  if(second===2&&heroCenterPinned(heroCoverGroups[heroCoverGroup]))return;
  if(pickedHeroCard===second){clearPickedHeroCard();return}
  if(pickedHeroCard===null){
   pickedHeroCard=second;btn.setAttribute('aria-pressed','true');
   pickedHeroTimer=setTimeout(()=>{clearPickedHeroCard()},5000);
   return;
  }
  const first=pickedHeroCard,pair=[buttons[first],btn],runRevision=heroCoverRevision;
  clearTimeout(pickedHeroTimer);heroPairAnimating=true;
  btn.setAttribute('aria-pressed','true');mail.dataset.pairMotion='';
  const motions=[];
  function animate(el,frames,options){
   const motion=el.animate(frames,options);motions.push(motion);return motion.finished;
  }
  try{
   const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
   if(!reduce&&typeof btn.animate==='function'){
    await Promise.all(pair.map((slot,i)=>animate(slot.firstElementChild,coverPairPulseFrames(i),{duration:930,easing:'ease-in-out'})));
    const base=pair.map(slot=>getComputedStyle(slot).transform);
    await Promise.all(pair.map((slot,i)=>animate(slot,[
     {transform:base[i]},
     {offset:.45,transform:'translateY('+(i===0?-17:9)+'px) '+base[1-i]},
     {transform:base[1-i]}
    ],{duration:335,easing:'cubic-bezier(.25,.72,.25,1)',fill:'forwards'})));
   }
   if(heroCoverRevision!==runRevision||!heroCoversActive)return;
   heroCoverOrder=exchangeCoverSlots(heroCoverOrder||heroCoverGroups[heroCoverGroup],first,second);
   paintHeroCovers();
  }catch{
   // An interrupted animation must not leave a card floating above its slot.
  }finally{
   for(const motion of motions)motion.cancel();
   delete mail.dataset.pairMotion;
   heroPairAnimating=false;clearPickedHeroCard();
  }
 });
}
