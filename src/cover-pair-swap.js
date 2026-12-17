let pickedHeroCard=null,pickedHeroTimer=null,heroPairAnimating=false,heroCoverOrder=null;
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
function installHeroPairSelection(mail){
 const buttons=[...mail.querySelectorAll('.mini-slot')];
 for(const [second,btn] of buttons.entries())btn.addEventListener('click',async e=>{
  e.stopPropagation();
  if(heroPairAnimating)return;
  stopHeroCoverSlide();
  if(pickedHeroCard===second){clearPickedHeroCard();syncHeroCoverTimer();return}
  if(pickedHeroCard===null){
   pickedHeroCard=second;btn.setAttribute('aria-pressed','true');syncHeroCoverTimer();
   pickedHeroTimer=setTimeout(()=>{clearPickedHeroCard();syncHeroCoverTimer()},5000);
   return;
  }
  const first=pickedHeroCard,pair=[buttons[first],btn],runGroup=heroCoverGroup;
  clearTimeout(pickedHeroTimer);heroPairAnimating=true;syncHeroCoverTimer();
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
   if(heroCoverGroup!==runGroup||!heroCoversActive)return;
   heroCoverOrder=exchangeCoverSlots(heroCoverOrder||heroCoverGroups[heroCoverGroup],first,second);
   paintHeroCovers();
  }catch{
   // An interrupted animation must not leave a card floating above its slot.
  }finally{
   for(const motion of motions)motion.cancel();
   delete mail.dataset.pairMotion;
   heroPairAnimating=false;clearPickedHeroCard();syncHeroCoverTimer();
  }
 });
}
