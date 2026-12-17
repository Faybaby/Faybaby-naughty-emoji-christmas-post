const ACCORDION_DURATION=8000;
const ACCORDION_SWEEP=7100;
const ACCORDION_DOMINO_AT=5000;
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
function accordionEase(t){
 t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);
}
const ACCORDION_BEATS=[
 // Milliseconds, open width, horizontal travel. The rail itself never wobbles.
 [0,1,0],[180,1,0],[980,.21,-.29],[1140,.21,-.29],
 [1990,1,0],[2130,1,0],[2980,.21,.29],[3140,.21,.29],
 [4000,1,0],[4390,.73,0],[4800,1,0],[ACCORDION_DOMINO_AT,1,0]
];
function accordionFrame(age){
 if(age>=ACCORDION_DOMINO_AT)return {final:age>=ACCORDION_SWEEP,domino:true,spread:1,pan:0};
 for(let i=1;i<ACCORDION_BEATS.length;i++){
  const [end,width,right]=ACCORDION_BEATS[i], [start,base,left]=ACCORDION_BEATS[i-1];
  if(age<end){
   const t=accordionEase((age-start)/(end-start));
   return {final:false,spread:base+(width-base)*t,pan:left+(right-left)*t};
  }
 }
 return {final:false,spread:1,pan:0};
}
function dominoAmount(age,id,count){
 const lead=age-ACCORDION_DOMINO_AT-id*1680/Math.max(1,count-1);
 return accordionEase(lead/370);
}
function accordionLayout(width,height,count,spread,pan=0){
 // One strip, never rows. The cards overlap like the leaves of an accordion.
 const span=width*.94,w=Math.min(width*.23,height*.30,178),h=w*4/3;
 const midY=height*.47,pressure=1-spread;
 const step=(span-w)/Math.max(1,count-1)*(.10+.90*spread);
 const panLimit=Math.max(0,(span-w-(count-1)*step)/2);
 const midX=width*.5+Math.max(-panLimit,Math.min(pan*width,panLimit));
 return Array.from({length:count},(_,id)=>{
  const column=id-(count-1)/2,turn=(id%2?1:-1)*pressure;
  return {id,w,h,x:midX+column*step,y:midY,
   fold:1-pressure*.42,tilt:0,sheen:turn};
 });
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
  const frame=accordionFrame(age);
  const midY=height*.47;
  function card(id,x,y,w,h,fold,tilt,sheen=0,final=false,fall=0){
   const depth=Math.cos(fall*1.47);
   ctx.save();
   // Tilt in depth around the bottom edge, not sideways around the card center.
   ctx.translate(x,y+h*(1-depth)/2);ctx.rotate(tilt);
   ctx.transform(fold,0,0,depth,0,0);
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
  const tiles=accordionLayout(width,height,count,frame.spread,frame.pan);
  const sweep=frame.domino?accordionEase((age-ACCORDION_DOMINO_AT)/2100):0;
  const ground=midY+(tiles[0]?.h||0)/2;
  if(width&&height){
   const beam=ctx.createRadialGradient(width*.5,midY,0,width*.5,midY,Math.max(width*.54,height*.25));
   beam.addColorStop(0,'rgba(152,116,61,.20)');
   beam.addColorStop(.58,'rgba(54,100,69,.13)');
   beam.addColorStop(1,'rgba(31,66,49,0)');
   ctx.fillStyle=beam;ctx.fillRect(0,0,width,height);
   const seam=ctx.createLinearGradient(0,ground,width,ground);
   seam.addColorStop(0,'rgba(224,182,114,0)');
   seam.addColorStop(.5,'rgba(224,182,114,.36)');
   seam.addColorStop(1,'rgba(224,182,114,0)');
   ctx.fillStyle=seam;ctx.fillRect(0,ground+1,width,1);
  }
  if(!frame.final){
   for(const tile of tiles){
    const fall=frame.domino?dominoAmount(age,tile.id,count):0;
    ctx.save();
    if(frame.domino)ctx.globalAlpha=1-.92*accordionEase((fall-.60)/.40);
    card(tile.id,tile.x,tile.y,tile.w,tile.h,tile.fold,0,
     frame.domino?-fall:tile.sheen,false,fall);
    ctx.restore();
   }
   if(frame.domino&&width&&sweep<1){
    const lead=width*(.05+.90*sweep);
    const glow=ctx.createRadialGradient(lead,ground,0,lead,ground,Math.max(14,width*.055));
    glow.addColorStop(0,'rgba(247,204,134,.35)');
    glow.addColorStop(1,'rgba(247,204,134,0)');
    ctx.fillStyle=glow;ctx.fillRect(lead-width*.07,ground-14,width*.14,28);
   }
  }else{
   const pull=accordionEase((age-ACCORDION_SWEEP)/(ACCORDION_DURATION-ACCORDION_SWEEP));
   const w=Math.min(width*.54,height*.44,280)*(.54+.46*pull);
   ctx.save();ctx.globalAlpha=accordionEase(pull/.24)*(1-accordionEase((pull-.91)/.09));
   card(selected,width*.5,midY+(1-pull)*height*.08,w,w*4/3,.65+.35*pull,0,0,true);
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
