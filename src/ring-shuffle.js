// A single 68-card ribbon. Store the ink on each leaf once, including the
// one which will be lifted out. Rotation or a resize never deals a new hand.
const BLIND_DRAW_COUNT=68,RING_LIFT_MS=3140,BLIND_SHUFFLE_MS=RING_LIFT_MS+1660;
// Give the circle time to form, then isolate and lift the winning card.
const RING_SCENE_MS=3550;
const RING_BEATS=[[0,0],[1180,1880],[2020,RING_LIFT_MS],[3220,RING_LIFT_MS+1550],[RING_SCENE_MS,BLIND_SHUFFLE_MS]];
function ringSceneAge(ms){return pacedTimeline(RING_BEATS,ms)}
function ringCueTime(age){return pacedRealTime(RING_BEATS,age)}
function ringLayout(width,height){
 const reserve=Math.max(68,height*.05+56);
 const top=Math.max(12,height*.035),bottom=height-reserve;
 return {cx:width/2,cy:Math.min(height/2-27,(top+bottom)/2),
  r:Math.min(width*.405,(bottom-top)*.42),full:Math.min(width*.76,474,height*.50),
  finalY:height/2-27};
}
function ringPose(slot,ms,layout,winner){
 const {cx,cy,r,full,finalY}=layout;
 const phase=slot/BLIND_DRAW_COUNT,arc=2*Math.PI;
 // The hand moves around the table, dropping consecutive leaves along its
 // path. Each one brakes as it leaves the packet, then turns to face out.
 const release=accordionRamp(ms,170+phase*1250,630+phase*1250);
 const rest=accordionRamp(ms,0,660);
 const fan=accordionRamp(ms,130,1620);
 const separate=accordionRamp(ms,1670,2210);
 const orbit=accordionRamp(ms,0,RING_LIFT_MS);
 const age=ms-RING_LIFT_MS;
 // Pick the shortest wrist turn toward each radial orientation, without
 // crossing the angle discontinuity as a card passes twelve o’clock.
 const relative=(slot-winner)/BLIND_DRAW_COUNT;
 const angle=arc*(relative-Math.round(relative));
 const theta=angle+(orbit-1)*2.35-(1-release)*1.08;
 const distance=r*(.68+.32*rest)*release;
 const loose=Math.sin(release*Math.PI);
 const handX=cx+r*.13*Math.sin(fan*5.2);
 const handY=cy+r*(.6-.71*rest);
 const spread=r*(.23-.152*separate);
 const w=accordionMix(r*(.77-.54*rest),spread,release);
 const x=accordionMix(handX,cx,release)+distance*Math.sin(theta);
 const y=accordionMix(handY,cy,release)-distance*Math.cos(theta);
 const tilt=accordionMix(.2*phase-.19,angle+.23*(1-separate),release)
  +release*((orbit-1)*2.35)-loose*.24;
 if(slot===winner){
  const lift=accordionRamp(age,0,340);
  const draw=accordionRamp(age,230,1120),close=accordionRamp(age,760,1550);
  return {x:accordionMix(x,cx,draw)+Math.sin(draw*Math.PI)*r*.24,
   y:accordionMix(y+r*.105*lift,finalY,draw),
   w:accordionMix(w+r*.25*lift,full,close)+r*.29*Math.sin(draw*Math.PI),
   tilt:tilt-.13*Math.sin(draw*Math.PI),opacity:accordionRamp(ms,0,155)};
 }
 const exit=240+Math.abs(angle)/Math.PI*430;
 const fall=accordionRamp(age,exit,exit+640);
 return {x:x+(x-cx)*fall*.36,y:y+(y-cy)*fall*.36+r*.13*fall,
  w:w*(1-.57*fall),tilt:tilt+.55*fall,opacity:accordionRamp(ms,0,155)*(1-fall)};
}

function paintRingLight(ctx,ms,{cx,cy,r}){
 const age=ms-RING_LIFT_MS;
 const lit=accordionRamp(ms,400,1830)*(1-accordionRamp(age,100,1050));
 if(!lit)return;
 ctx.save();ctx.translate(cx,cy);
 const glow=ctx.createRadialGradient(0,0,0,0,0,r*1.26);
 glow.addColorStop(0,'#ffc66c23');glow.addColorStop(.55,'#fff6a108');glow.addColorStop(1,'#efd28700');
 ctx.globalAlpha=lit;ctx.fillStyle=glow;ctx.fillRect(-r*1.3,-r*1.3,r*2.6,r*2.6);
 ctx.rotate(ms*.00014);
 ctx.strokeStyle=ctx.fillStyle='#ffe5a3';
 for(const [radius,alpha] of [[.8,.34],[.84,.18],[1.155,.35]]){
  ctx.globalAlpha=lit*alpha;ctx.lineWidth=.8;ctx.beginPath();ctx.arc(0,0,radius*r,0,2*Math.PI);ctx.stroke();
 }
 function star(x,y,size){
  ctx.beginPath();ctx.moveTo(x,y-size);
  ctx.lineTo(x+size*.19,y-size*.19);ctx.lineTo(x+size*.8,y);ctx.lineTo(x+size*.19,y+size*.19);
  ctx.lineTo(x,y+size);ctx.lineTo(x-size*.19,y+size*.19);ctx.lineTo(x-size*.8,y);
  ctx.lineTo(x-size*.19,y-size*.19);ctx.closePath();ctx.fill();
 }
 const ticks=48;
 for(let n=0;n<ticks;n++){
  ctx.globalAlpha=lit*(.6+.36*Math.sin(ms*.004+n*11));
  if(n%6===0)star(0,-r*.8,r*.034);
  else ctx.fillRect(-.78,-r*.754,1.56,1.56);
  ctx.rotate(2*Math.PI/ticks);
 }
 ctx.globalAlpha=.91*lit*(1-accordionRamp(age,20,400));
 // The same eight-point compass as the engraved cover, standing still
 // while the dots and the paper move around it.
 ctx.rotate(-ms*.00014);
 const size=r*(.31+.045*accordionRamp(ms,1780,2480));
 ctx.lineWidth=Math.max(.8,r*.004);
 ctx.beginPath();ctx.arc(0,0,size*.68,0,2*Math.PI);ctx.stroke();
 ctx.beginPath();
 for(let j=0;j<16;j++){
  const radius=j%2?size*.21:j%4?size*.58:size;
  ctx.lineTo(Math.cos(j*Math.PI/8)*radius,Math.sin(j*Math.PI/8)*radius);
 }
 ctx.closePath();ctx.stroke();
 star(0,0,size*.25);
 ctx.restore();
}

function setBlindDrawRing(key,exportFrame=null){
 const stage=document.createElement('canvas'),ctx=stage.getContext('2d');
 const style=shuffleBackFor(key),ink=exportFrame?.ink??backInk(key),pickedBack=exportFrame?accordionBack({...style,color:ink}):revealBack(key,ink);
 if(!ctx||!pickedBack)return null;
 // Any position may supply the winning leaf. This draw only places
 // the saved card and cannot change the gift in a received link.
 const winner=Math.floor(Math.random()*BLIND_DRAW_COUNT);
 const shades=dealShuffleInks(style,coverInks,BLIND_DRAW_COUNT,winner,ink);
 const textures=shuffleTextures(style,shades,winner,pickedBack,135);
 const cards=Array.from({length:BLIND_DRAW_COUNT},(_,slot)=>({
  slot,back:slot===winner?pickedBack:textures[slot]
 }));
 if(cards.some(card=>!card.back))return null;
 stage.setAttribute('aria-hidden','true');
 if(!exportFrame)drawStack.append(stage);
 let job,layout,width,height;
 const began=performance.now();
 function frame(now){
  const ms=ringSceneAge(now-began);
  if(!exportFrame&&ms<BLIND_SHUFFLE_MS)job=requestAnimationFrame(frame);
  if(!exportFrame&&document.hidden)return;
  const w=exportFrame?.width??innerWidth,h=exportFrame?.height??innerHeight;
  if(width!==w||height!==h){
   width=w;height=h;layout=ringLayout(width,height);
   const ratio=exportFrame?1:Math.min(devicePixelRatio||1,2,Math.sqrt(2600000/(width*height)));
   stage.width=Math.round(width*ratio);stage.height=Math.round(height*ratio);
   ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  ctx.clearRect(0,0,width,height);
  paintRingLight(ctx,ms,layout);
  // Paint the selected leaf last once it lifts out of the ring.
  for(let n=cards.length-1;n>=0;n--){
   const card=ms<RING_LIFT_MS?n:(winner+n)%cards.length;
   const {slot,back}=cards[card];
   const {x,y,w,tilt,opacity}=ringPose(slot,ms,layout,winner);
   if(opacity<=0)continue;
   const h=w*4/3;
   ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.globalAlpha=opacity;
   if(slot===winner&&ms>=RING_LIFT_MS){
    const lift=accordionRamp(ms,RING_LIFT_MS,RING_LIFT_MS+440);
    ctx.shadowColor='#01080973';ctx.shadowOffsetY=18*lift;ctx.shadowBlur=25*lift;
    ctx.fillStyle='#e5c18a';ctx.fillRect(-w/2+2*lift,-h/2+2*lift,w,h);
    ctx.shadowColor='transparent';
   }else{
    ctx.fillStyle='#020f1399';ctx.fillRect(-w/2+.8,-h/2+1.4,w,h);
   }
   ctx.drawImage(back,-w/2,-h/2,w,h);
   // Keep a fine gilt edge even when an entire card spans only a few pixels.
   if(w<90){
    ctx.lineWidth=Math.min(1.05,w*.048);
    ctx.strokeStyle='#ffe0a2e6';ctx.strokeRect(-w/2,-h/2,w,h);
   }
   ctx.restore();
  }
 }
 if(!exportFrame)frame(began);
 const stop=()=>{cancelAnimationFrame(job);stage.remove()};
 stop.back=pickedBack;
 if(exportFrame){stop.canvas=stage;stop.paint=ms=>frame(began+ms)}
 return stop;
}
