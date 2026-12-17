function pickDesign(stamps){
 const grid=album.querySelector('.samples');
 const title=stamps?'Choose a stamp':'Matching sets';
 album.querySelector('h2').textContent=uiPhrase(title);
 const filters=album.querySelector('.album-filters');
 filters.hidden=stamps;
 filters.replaceChildren();
 grid.classList.toggle('postmarks',stamps);
 const selected=stamps?state.postmark:state.classic?coverCount:state.coverIndex;
 const groups={
  'All':()=>true,
  'Niu Lai':id=>id>=28&&id<=35,
  'Nailong':id=>prankScene(id)&&!(id>=28&&id<=35),
  'Animals':id=>id>=3&&id<=14||id===24||id>=44&&id<=51||[58,59,60,63].includes(id),
  'Winter':id=>!prankScene(id)&&!groups.Animals(id)
 };
 function fill(group){
  grid.replaceChildren();
  for(const b of filters.children)b.setAttribute('aria-pressed',String(b.dataset.group===group));
  function add(i){
   const classic=!stamps&&i===coverCount;
   const id=stamps||classic?null:pairedIllustration(i);
   const label=stamps?stampTitles[i]:classic?uiPhrase('Classic'):coverNames[i];
   const button=document.createElement('button');
   button.type='button';button.setAttribute('aria-label',label);
   button.title=label;
   button.setAttribute('aria-pressed',String(i===selected));
   const sample=document.createElement('span');
   if(stamps)sample.dataset.stamp=i;
   else if(classic){sample.textContent='For you';sample.className='classicWrap';sample.style.backgroundColor=coverHue(state.role,design)}
   else sample.style.backgroundImage='url("'+covers[i]+'")';
   button.append(sample);
   if(!stamps&&!applied){
    const inside=document.createElement('span');
    inside.dataset.scene=id||design;
    button.append(inside);
   }
   button.onclick=()=>{
    if(stamps)setPostmark(i);
    else choosePair(i);
    updateBookTools();
    album.close();fitVisibleText();
   };
   grid.append(button);
  }
  if(!stamps&&group==='All')add(coverCount);
  (stamps?stampTitles:coverNames).forEach((_,i)=>{
    if(stamps||groups[group](pairedIllustration(i)))add(i);
  });
  album.scrollTop=0;
 }
 if(!stamps)for(const group of Object.keys(groups)){
  const b=document.createElement('button');
  b.dataset.group=group;b.textContent=uiPhrase(group);b.onclick=()=>fill(group);
  filters.append(b);
 }
 fill('All');
 album.showModal();
 const current=grid.querySelector('[aria-pressed=true]');
 current?.focus({preventScroll:true});
 current?.scrollIntoView({block:'nearest'});
}
