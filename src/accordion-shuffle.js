const ACCORDION_DURATION=8000;
const ACCORDION_SWEEP=7100;
const ACCORDION_DOMINO_AT=4000;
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
function accordionFrame(age){
 // Open on the entire deck. Each inhale/exhale follows the previous one without a cut.
 if(age>=ACCORDION_DOMINO_AT)return {final:age>=ACCORDION_SWEEP,domino:true,spread:1};
 const beats=[[0,1],[320,1],[1210,.22],[2150,1],[3050,.29],[ACCORDION_DOMINO_AT,1]];
 for(let i=1;i<beats.length;i++){
  const [end,b]=beats[i], [start,a]=beats[i-1];
  if(age<end)return {final:false,spread:a+(b-a)*accordionEase((age-start)/(end-start))};
 }
 return {final:true,spread:beats.at(-1)[1]};
}
function dominoAmount(age,id,count){
 const lead=age-ACCORDION_DOMINO_AT-id*2320/Math.max(1,count-1);
 return accordionEase(lead/470);
}
function accordionLayout(width,height,count,spread,age=0){
 const span=width*.94,usable=height*.78;
 let columns=1,w=0;
 for(let cols=1;cols<=count;cols++){
  const rows=Math.ceil(count/cols);
  const fit=Math.min(span/(cols+(cols-1)*.07),usable/(rows*4/3+(rows-1)*.08));
  if(fit>w){w=fit;columns=cols}
 }
 const rows=Math.ceil(count/columns),h=w*4/3,midY=height*.47;
 const pressure=1-spread;
 return Array.from({length:count},(_,id)=>{
  const row=Math.floor(id/columns),n=Math.min(columns,count-row*columns);
  const index=id%columns,col=(row%2?n-1-index:index)-(n-1)/2;
  const dx=col*w*1.07*(.25+.75*spread);
  const dy=(row-(rows-1)/2)*(h+w*.08)*(.81+.19*spread);
  const turn=(id%2?1:-1)*pressure;
  return {id,w,h,x:width/2+dx+Math.sin(row*.76+age/710)*w*.29*pressure,
   y:midY+dy+turn*h*.12,fold:1-pressure*.45,tilt:turn*.34,sheen:turn};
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
   ctx.save();ctx.translate(x,y+h*.43*fall);ctx.rotate(tilt);
   ctx.transform(fold,0,sheen*.18,.999-.84*fall,0,0);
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
   for(const tile of accordionLayout(width,height,count,frame.spread,age)){
    const fall=frame.domino?dominoAmount(age,tile.id,count):0;
    const drift=tile.w*.28*fall;
    card(tile.id,tile.x+drift,tile.y,tile.w,tile.h,tile.fold,tile.tilt+fall*.34,
     frame.domino?-fall:tile.sheen,false,fall);
   }
  }else{
   const pull=accordionEase((age-ACCORDION_SWEEP)/(ACCORDION_DURATION-ACCORDION_SWEEP));
   ctx.save();ctx.globalAlpha=1-accordionEase(pull/.54);
   for(const tile of accordionLayout(width,height,count,1,age)){
    if(tile.id!==selected)card(tile.id,tile.x+tile.w*.28,tile.y,tile.w,tile.h,tile.fold,.34,-1,false,1);
   }
   ctx.restore();
   const w=Math.min(width*.46,height*.44,264)*(.37+.63*pull);
   ctx.save();ctx.globalAlpha=accordionEase(pull/.24)*(1-accordionEase((pull-.83)/.17));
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
