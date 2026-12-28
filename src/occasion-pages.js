// Progressive enhancement. Without this script every note and writing example
// is readable, and each cover still links directly to the main editor.
(()=>{
 const root=document.querySelector('.season-page');
 if(!root)return;
 const one=selector=>root.querySelector(selector);
 const all=selector=>[...root.querySelectorAll(selector)];
 const live=one('.season-announce');
 const saved=history.state?.occasion;
 const fan=one('.season-fan'),prints=all('[data-print]');
 const starts=all('[data-start]'),stamps=all('[data-stamp]'),paperStart=one('[data-paper-start]');
 const topics=all('[data-lesson]'),examples=all('.season-example');
 const filters=all('[data-filter]'),notes=all('[data-group]'),more=one('.season-more');
 const initialCount=filters.length-1;
 let front=0,lesson=0,filter=-1,expanded=false;
 function remember(){
  // Store only the public choices on this history entry, never a personal note.
  try{history.replaceState({...history.state,occasion:{front,lesson,filter,expanded}},'')}catch{}
 }
 function choose(index){
  front=(index+prints.length)%prints.length;
  const name=prints[front].dataset.name;
  prints.forEach((link,i)=>{
   const place=['front','right','left'][(i-front+prints.length)%prints.length];
   link.dataset.place=place;
   link.setAttribute('aria-label',paperStart?'Fold and cut '+link.dataset.name:place==='front'?'Use '+name+' in the editor':'Select '+link.dataset.name+' cover');
  });
  one('[data-print-name]').textContent=name;
  one('[data-position]').textContent=(front+1)+' / '+prints.length;
  if(paperStart){paperStart.href=prints[front].getAttribute('href');return}
  const stamp=prints[front].querySelector('img').getAttribute('src');
  stamps.forEach(img=>img.src=stamp);
  for(const link of starts){
   const url=new URL(link.href);
   if(front)url.searchParams.set('print',front);
   else url.searchParams.delete('print');
   link.href=url.pathname+url.search+url.hash;
  }
 }
 function move(delta){
  choose(front+delta);
  remember();
 }
 if(prints.length){
 all('[data-move]').forEach(button=>button.addEventListener('click',()=>move(Number(button.dataset.move))));
 one('.season-showcase').addEventListener('keydown',event=>{
  if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
  if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
  event.preventDefault();
  move(event.key==='ArrowRight'?1:-1);
  if(fan.contains(event.target))prints[front].focus({preventScroll:true});
 });
 // Let vertical page scroll and pinch zoom take precedence over changing covers.
 let touch=null,blockClick=false;
 fan.addEventListener('pointerdown',event=>{
  blockClick=false;
  touch=event.isPrimary&&event.button===0?{x:event.clientX,y:event.clientY,id:event.pointerId}:null;
 });
 fan.addEventListener('pointercancel',()=>{touch=null});
 fan.addEventListener('pointerup',event=>{
  if(touch?.id!==event.pointerId)return;
  const dx=event.clientX-touch.x,dy=event.clientY-touch.y;
  touch=null;
  if(Math.abs(dx)<35||Math.abs(dx)<=Math.abs(dy)*1.5)return;
  blockClick=true;
  move(dx<0?1:-1);
 });
 fan.addEventListener('click',event=>{
  if(blockClick&&event.detail){event.preventDefault();blockClick=false;return}
  const link=event.target.closest('[data-print]');
  if(!link||paperStart||link===prints[front]||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  choose(Number(link.dataset.print));remember();
 });
 }
 function showLesson(index){
  lesson=index;
  topics.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  examples.forEach((example,i)=>example.hidden=i!==index);
 }
 topics.forEach((button,i)=>button.addEventListener('click',()=>{showLesson(i);remember()}));
 function filterNotes(group,open,announce=true){
  filter=group;expanded=open;
  let count=0;
  for(const button of filters)button.setAttribute('aria-pressed',String(Number(button.dataset.filter)===group));
  notes.forEach((note,i)=>{
   note.hidden=group===-1?(!open&&i>=initialCount):Number(note.dataset.group)!==group;
   if(!note.hidden)count++;
  });
  more.hidden=group!==-1;
  more.setAttribute('aria-expanded',String(open));
  more.querySelector('span').textContent=open?'Show fewer':'Show all '+notes.length;
  if(announce)live.textContent='Showing '+count+' of '+notes.length+' messages.';
 }
 filters.forEach(button=>button.addEventListener('click',()=>{
  const group=Number(button.dataset.filter);
  filterNotes(group,group===-1);remember();
 }));
 more.addEventListener('click',event=>{
  filterNotes(-1,!expanded);
  remember();
  if(expanded){
   if(!event.detail)notes[initialCount].querySelector('a').focus();
  }else if(one('.season-filters').getBoundingClientRect().top<0){
   one('#occasion-wishes').scrollIntoView({block:'start'});
  }
 });
 for(const button of all('[data-copy]')){
  const message=button.closest('li').querySelector('.season-message');
  const label=button.querySelector('span');
  let timer;
  button.addEventListener('click',async()=>{
   clearTimeout(timer);
   try{
    await navigator.clipboard.writeText(message.textContent);
    button.dataset.copied='';
    label.textContent='Copied';
    live.textContent='Message copied.';
   }catch{
    const range=document.createRange();
    range.selectNodeContents(message);
    const selection=window.getSelection();
    selection.removeAllRanges();selection.addRange(range);
    label.textContent='Select & copy';
    live.textContent='Message selected. Use the Copy command on your device.';
   }
   timer=setTimeout(()=>{delete button.dataset.copied;label.textContent='Copy'},2600);
  });
  button.hidden=false;
 }
 const returned=location.hash.match(/^#paper=(14|15|16)$/);
 const returnIndex=returned?prints.findIndex(link=>link.getAttribute('href').endsWith('#start='+returned[1])):-1;
 if(prints.length)choose(returnIndex>=0?returnIndex:prints[saved?.front]?saved.front:0);
 if(returnIndex>=0){remember();history.replaceState(history.state,'',location.pathname+location.search)}
 showLesson(topics[saved?.lesson]?saved.lesson:0);
 filterNotes(filters.some(b=>Number(b.dataset.filter)===saved?.filter)?saved.filter:-1,!!saved?.expanded,false);
 if(one('.season-switch'))one('.season-switch').hidden=false;one('.season-topics').hidden=one('.season-filters').hidden=false;
 root.classList.add('season-ready');
})();
