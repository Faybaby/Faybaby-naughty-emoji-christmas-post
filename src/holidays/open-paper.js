// Uses the same cut sheet, fold geometry and motion as a hand-made Paper Bloom gift.
window.openHolidayPaper=(reader,id,complete)=>{
 const cut=cuts[id];
 if(!cut)return;
 const image=new Image(),stage=reader.querySelector('.ep-paper-art'),holder=stage.querySelector('.ep-leaves');
 const [still,flipping]=holder.querySelectorAll('canvas'),next=reader.querySelector('.ep-unfold'),skip=reader.querySelector('.ep-skip');
 const en=!document.documentElement.lang.startsWith('zh');
 let disposed=false,leaf,wait,automatic,finished=false;
 image.src='/spring-paper/seasonal/'+cut.slug+'.webp';
 const stop=()=>{
  disposed=true;clearTimeout(wait);clearTimeout(automatic);leaf?.destroy();
  stage.onpointerdown=stage.onpointermove=stage.onpointerup=stage.onpointercancel=next.onclick=skip.onclick=null;
  reader.classList.remove('ep-folding');
 };
 function show(){
  if(disposed)return;
  const reveal=()=>{if(!disposed)complete()};
  const open=()=>{try{begin()}catch{reveal()}};
  // Keep the envelope visible on slow connections, but never trap the message behind a failed image.
  wait=setTimeout(reveal,3500);
  function begin(){
   if(disposed)return;
   clearTimeout(wait);
   const source=canvas(1200);
   source.getContext('2d').drawImage(image,0,0,1200,1200);
   const steps=Leaf.layers(cut.n);
   reader.classList.remove('ep-opening','ep-sealed');
   reader.classList.add('ep-folding');
   skip.onclick=reveal;
   function arrived(){
    finished=true;
    next.textContent=en?'Read the card':'读贺卡';
    skip.hidden=true;
    next.onclick=reveal;
    if(!reduce.matches)automatic=setTimeout(reveal,1050);
   }
   if(reduce.matches){
    holder.style.transform='none';
    const ctx=still.getContext('2d');
    ctx.clearRect(0,0,1200,1200);ctx.drawImage(source,0,0);
    arrived();
   }else{
    skip.hidden=false;
    next.onclick=()=>leaf.open();
    leaf=Leaf.create({stage,holder,still,flipping,source,steps,level:steps.length-1,host:reader,design:{v:2,i:id},
     change({left,total}){
      next.textContent=Leaf.labelStep(left,total,en);
      clearTimeout(automatic);
      automatic=setTimeout(()=>leaf.open(),left===total?620:440);
     },
     before(){clearTimeout(automatic)},
     lift(){next.textContent=en?'Read the card':'读贺卡';next.onclick=reveal;skip.hidden=true},
     final:arrived
    });
    stage.onpointerdown=e=>{
     if(leaf.grab(e)){clearTimeout(automatic);stage.setPointerCapture(e.pointerId)}
    };
    stage.onpointermove=leaf.move;
    stage.onpointerup=stage.onpointercancel=e=>{
     leaf.release(e);
     if(leaf.ready())automatic=setTimeout(()=>leaf.open(),500);
    };
   }
   stage.onclick=()=>{if(finished)reveal()};
   reader.scrollTop=0;
   reader.querySelector('#reader-title').focus({preventScroll:true});
  }
  if(image.complete){if(image.naturalWidth)open();else reveal()}
  else{image.onload=open;image.onerror=reveal}
 }
 return {show,stop(){stage.onclick=image.onload=image.onerror=null;stop()}};
};
