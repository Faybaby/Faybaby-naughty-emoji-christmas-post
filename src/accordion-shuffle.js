const ACCORDION_DURATION=8000;
const ACCORDION_SWEEP=7100;
const ACCORDION_COLUMNS=9;
// Atlas cells follow the published cover order, then the three showcase variants.
const accordionAtlasSrc='art/150.webp';
let accordionAtlas,accordionAtlasReady;
function prepareAccordion(){
 if(accordionAtlasReady)return accordionAtlasReady;
 accordionAtlas=new Image();
 const sprite=accordionAtlas;
 accordionAtlasReady=new Promise(resolve=>{
  sprite.onload=()=>resolve(true);
  sprite.onerror=()=>{accordionAtlasReady=null;resolve(false)};
  sprite.src=accordionAtlasSrc;
 });
 return accordionAtlasReady;
}
function accordionFrame(age,count){
 const beats=Math.ceil(count/ACCORDION_COLUMNS);
 const step=Math.min(beats-.0001,Math.max(0,age)*beats/ACCORDION_SWEEP);
 const batch=Math.floor(step);
 return {batch,start:batch*ACCORDION_COLUMNS,end:Math.min((batch+1)*ACCORDION_COLUMNS,count),phase:step-batch,final:age>=ACCORDION_SWEEP};
}
function accordionEase(t){
 t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);
}
function playAccordionDeck(host,selected,solidColor){
 const tileSize=[72,96],count=covers.length+heroOnlyCovers.length;
 const board=document.createElement('canvas');
 board.className='accordion-card-stage';
 board.setAttribute('aria-hidden','true');
 const ctx=board.getContext('2d');
 if(!ctx)return null;
 host.append(board);
 const winner=selected>=0?new Image():null;
 if(winner)winner.src=covers[selected];
 const [tw,th]=tileSize;
 let width=0,height=0,job=0;
 const measure=()=>{
  const w=host.clientWidth,h=host.clientHeight;
  if(!w||!h||w===width&&h===height)return;
  width=w;height=h;
  const dpr=Math.min(2,window.devicePixelRatio||1);
  board.width=Math.round(w*dpr);board.height=Math.round(h*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
 };
 const began=performance.now();
 function paint(now){
  measure();
  const age=Math.min(ACCORDION_DURATION,Math.max(0,now-began));
  const frame=accordionFrame(age,count),span=Math.min(width*.91,height*1.6,950);
  const midY=height*.47;
  function card(id,x,y,w,h,fold,tilt,sheen=0,final=false){
   ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.transform(fold,0,sheen*.18,1,0,0);
   ctx.beginPath();
   if(ctx.roundRect)ctx.roundRect(-w/2,-h/2,w,h,Math.max(2,w*.038));
   else ctx.rect(-w/2,-h/2,w,h);
   ctx.clip();
   if(final&&winner?.complete&&winner.naturalWidth){
    ctx.drawImage(winner,-w/2,-h/2,w,h);
   }else if(id>=0&&id<count&&accordionAtlas.complete&&accordionAtlas.naturalWidth){
    ctx.drawImage(accordionAtlas,(id%ACCORDION_COLUMNS)*tw,Math.floor(id/ACCORDION_COLUMNS)*th,tw,th,-w/2,-h/2,w,h);
   }else{
    ctx.fillStyle=solidColor||'#77242b';ctx.fillRect(-w/2,-h/2,w,h);
   }
   if(sheen){ctx.fillStyle=sheen<0?'rgba(6,22,16,.25)':'rgba(255,221,150,.12)';ctx.fillRect(-w/2,-h/2,w,h)}
   ctx.lineWidth=Math.max(1,w*.02);ctx.strokeStyle='#e9c889';ctx.stroke();ctx.restore();
  }
  ctx.clearRect(0,0,width,height);
  if(!frame.final){
   const cards=frame.end-frame.start,phase=frame.phase;
   const travel=accordionEase(phase/.33)*(1-accordionEase((phase-.69)/.31));
   const w=Math.min(span/8.2,height*.23)*(1.13-.13*travel);
   const h=w*4/3;
   const shift=(frame.batch%2?1:-1)*(1-travel)*span*.14;
   const step=span/Math.max(3,cards)*(.1+.9*travel);
   for(let i=0;i<cards;i++){
    const signed=i-(cards-1)/2,direction=i%2?1:-1;
    const bend=direction*(1-.77*travel);
    const x=width/2+signed*step+shift;
    const y=midY+direction*(1-travel)*h*.22+Math.sin(phase*Math.PI*2+signed*.54)*h*.12;
    card(frame.start+i,x,y,w,h,.38+.62*travel,bend*.42+signed*.022,bend);
   }
  }else{
   const pull=accordionEase((age-ACCORDION_SWEEP)/(ACCORDION_DURATION-ACCORDION_SWEEP));
   const w=Math.min(width*.46,height*.44,264)*(.47+.53*pull);
   ctx.save();ctx.globalAlpha=1-accordionEase((pull-.81)/.19);
   card(selected,width*.5,midY+(1-pull)*height*.08,w,w*4/3,.65+.35*pull,(1-pull)*.19,0,true);
   ctx.restore();
  }
  if(age<ACCORDION_DURATION)job=requestAnimationFrame(paint);
 }
 paint(began);
 return ()=>{cancelAnimationFrame(job);board.remove()};
}
// These are choices, not a rapid triple-tap gesture.
function nextShuffleChoice(choice){
 return ({off:'on',on:'classic-return','classic-return':'accordion',accordion:'off'})[choice]||'on';
}
