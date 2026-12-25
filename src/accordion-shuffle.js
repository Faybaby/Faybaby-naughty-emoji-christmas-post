const SPRING_COUNT=13,SPRING_FAN_AT=2200;
const DOMINO_RUN=1680,DOMINO_FALL=370;
const ACCORDION_DOMINO_AT=SPRING_FAN_AT+1000;
const ACCORDION_SWEEP=ACCORDION_DOMINO_AT+DOMINO_RUN+DOMINO_FALL+50;
const ACCORDION_DURATION=ACCORDION_SWEEP+900;
const ACCORDION_COUNT=63;
// Real-time beats: spring/catch, fan, domino chain, then a deliberate lift.
const ACCORDION_SCENE_MS=4550;
const ACCORDION_BEATS=[[0,0],[1450,SPRING_FAN_AT],[2210,ACCORDION_DOMINO_AT],[3670,ACCORDION_SWEEP],[ACCORDION_SCENE_MS,ACCORDION_DURATION]];
function accordionSceneAge(ms){return pacedTimeline(ACCORDION_BEATS,ms)}
const shuffleBacks=/* @embed shuffleBacks */[];
function shuffleBackFor(role){
 return {...shuffleBacks.default,...shuffleBacks[role]};
}
// Start decoding configured artwork on mode selection, before frame zero.
const backImages=new Map();
const backFont='99px Pen, serif';
function prepareAccordion(){
 document.fonts?.load(backFont,'For you').catch(()=>{});
 for(const {image} of Object.values(shuffleBacks)){
  if(!image||backImages.has(image))continue;
  const art=new Image();
  art.src=image;
  backImages.set(image,art);
 }
}

// One hand-to-hand riffle. Take one or two leaves at a time, preserving
// order within each packet. Each slot records its original ticket.
function accordionDraw(random=Math.random){
 const count=ACCORDION_COUNT;
 const cut=Math.floor(count*(.45+.1*random())),deck=[];
 let a=0,b=cut,left=random()<.5;
 while(deck.length<count){
  const takeLeft=b===count||a<cut&&left;
  const run=random()<.72?1:2;
  for(let j=0;j<run&&(takeLeft?a<cut:b<count);j++)deck.push(takeLeft?a++:b++);
  left=!left;
 }
 // A uniform slot in any permutation gives a uniform ticket. Jitter within
 // its interval so the cover odds need not be a multiple of 1/63.
 const slot=Math.floor(random()*count);
 return {cut,deck,slot,roll:(deck[slot]+random())/count};
}
function accordionEase(t){
 t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);
}
const accordionMix=(a,b,t)=>a+(b-a)*t;
const accordionRamp=(ms,start,end)=>accordionEase((ms-start)/(end-start));
// Monotone Hermite interpolation keeps speed continuous at each authored beat,
// unlike a hard change of playback rate. The reverse maps sound cues to the same clock.
function pacedTimeline(beats,ms){
 const n=beats.length-1;if(ms<=beats[0][0])return beats[0][1];if(ms>=beats[n][0])return beats[n][1];
 const sec=i=>(beats[i+1][1]-beats[i][1])/(beats[i+1][0]-beats[i][0]);
 const slope=i=>i===0?sec(0):i===n?sec(n-1):2*sec(i-1)*sec(i)/(sec(i-1)+sec(i));
 let i=0;while(ms>beats[i+1][0])i++;
 const [x0,y0]=beats[i],[x1,y1]=beats[i+1],d=x1-x0,t=(ms-x0)/d,t2=t*t,t3=t2*t;
 return (2*t3-3*t2+1)*y0+(t3-2*t2+t)*d*slope(i)+(-2*t3+3*t2)*y1+(t3-t2)*d*slope(i+1);
}
function pacedRealTime(beats,age){
 let lo=beats[0][0],hi=beats[beats.length-1][0];
 if(age<=beats[0][1])return lo;if(age>=beats[beats.length-1][1])return hi;
 for(let n=0;n<20;n++){const m=(lo+hi)/2;if(pacedTimeline(beats,m)<age)lo=m;else hi=m}
 return (lo+hi)/2;
}
// The draw still shuffles 63 tickets. Track one real ticket per visible
// group, including the exact chosen ticket. The last card caught is on top
// of the right stack, ready to lead the fan without a second throw.
function springDeck(draw){
 return Array.from({length:SPRING_COUNT},(_,id)=>{
  const low=Math.floor(id*ACCORDION_COUNT/SPRING_COUNT);
  const high=Math.floor((id+1)*ACCORDION_COUNT/SPRING_COUNT);
  const slot=draw.slot>=low&&draw.slot<high?draw.slot:Math.floor((low+high)/2);
  const rank=SPRING_COUNT-1-id;
  const start=430+rank*110+Math.sin(rank*1.41)*14;
  return {id,slot,ticket:draw.deck[slot],rank,start,end:start+347+Math.cos(rank*1.72)*13};
 });
}
function dominoAmount(age,id,count){
 const lead=age-ACCORDION_DOMINO_AT-id*DOMINO_RUN/Math.max(1,count-1);
 const t=Math.max(0,Math.min(1,lead/DOMINO_FALL));
 return t*(.48+.52*t);
}
function accordionLayout(width,height,count){
 const h=Math.min(width*.426,height*.39);
 const reach=h*.74,cardWidth=h*.315;
 const span=Math.min(width*.91,cardWidth+reach+(count-1)*reach*.74);
 const pitch=(span-cardWidth-reach)/(count-1);
 return Array.from({length:count},(_,id)=>({
  id,x:(width-span+cardWidth)/2+pitch*id,y:height*.47,w:cardWidth,h,
  reach,pitch,turn:1,tilt:0
 }));
}
function accordionCamera(age,tiles,width,height){
 const h=tiles[0].h;
 const close=accordionRamp(age,310,1080)*(1-accordionRamp(age,1080,2050));
 const run=age-ACCORDION_DOMINO_AT;
 const track=accordionRamp(run,-470,730)*(1-accordionRamp(run,730,DOMINO_RUN+DOMINO_FALL));
 const zoom=1+.105*close+(Math.min(2.3,height*.67/h)-1)*track;
 const follow=accordionRamp(run,-140,1930);
 const target=accordionMix(tiles[0].x,tiles.at(-1).x,follow)+h*.14;
 const focus=accordionMix(width/2,target,track);
 return {zoom,x:width/2-focus*zoom,y:height*.47*(1-zoom)-h*.03*track};
}
// A card under thumb pressure bows before release. While airborne it
// straightens, rolls towards the camera, then bounces against the palm.
// All motion is a function of elapsed time, including when frames are missed.
function springPose(leaf,age,width,height,rail){
 const {start,end,rank}=leaf,last=SPRING_COUNT-1;
 const u=rank/last;
 const portrait=accordionRamp(height/width,.78,1.83);
 const palmH=Math.min(width*.405,height*.356),palmW=palmH*.75;
 const margin=palmW*.67+width*.053;
 const carry=accordionRamp(age,0,405);
 const drift=Math.sin(u*Math.PI);
 const high=height*(.423-.165*portrait),low=height*(.568+.12*portrait);
 const catchX=width-margin;
 const depth=1-u;
 const squeeze=accordionRamp(age,start-165,start);
 const t=Math.max(0,Math.min(1,(age-start)/(end-start)));
 // Mostly ballistic. No eased stop mid-flight or slow dissolve between poses.
 const flight=t*.83+.17*accordionEase(t),arc=4*t*(1-t);
 const rebound=Math.sin(Math.PI*accordionRamp(age,end,end+96));
 const leftHand=carry*(1-flight);
 const homeX=accordionMix(width*.5,margin,carry);
 const homeY=accordionMix(height*.47,high,carry);
 const homeAngle=accordionMix(-.12,-.29,carry);
 const grip=depth-.5,landing=u-.5;
 const push=Math.sin(t*Math.PI*2)*arc;
 const bow=.067*squeeze*(1-accordionRamp(t,0,.35))-.026*push+.018*rebound;
 let x=accordionMix(homeX+palmW*(grip*.064+.06*squeeze),catchX+palmW*.064*landing,flight);
 let y=accordionMix(homeY-palmH*grip*.075,low-palmH*landing*.075,flight);
 const lift=palmH*(.24+.10*drift+.022*Math.sin(rank*2));
 x+=palmW*(.18*arc*portrait+.024*rebound);
 y-=arc*lift+palmH*(.033*rebound+.017*squeeze*(1-t));
 // Roll around the long edge. Shortening is projection, not a face swap.
 let tilt=accordionMix(homeAngle+grip*.054,.14+.054*landing,flight);
 tilt+=push*.29+arc*.095+.085*rebound;
 const heightScale=1+.47*(1-carry)+arc*(.055+.047*Math.sin(rank*2.8));
 const h=palmH*heightScale;
 const w=palmW*heightScale*(1-arc*(.25+.10*Math.sin(rank*1.87))-.105*leftHand);
 const order=t===0?depth:t===1?u:2+t;
 const pose={x,y,w,h,order,tilt,bow,edge:h*.055*arc,arc,flight:t,rank};
 const fanAge=age-SPRING_FAN_AT;
 if(fanAge<0)return pose;

 // The catching hand spreads the finished pack from its right pivot into
 // a fan. A travelling bend straightens one leaf at a time onto the rail.
 const f=leaf.id/last,open=accordionRamp(fanAge,f*157,490+f*105);
 const align=accordionRamp(fanAge,480+f*120,840+f*145);
 const angle=(f-.5)*1.26;
 const fanH=Math.min(height*.39,width*.405);
 const fanX=width*.5+Math.sin(angle)*width*(.55-.145*portrait);
 const fanY=height*.426+(1-Math.cos(angle))*fanH*.89;
 const blend=(a,b,c)=>accordionMix(accordionMix(a,b,open),c,align);
 return {...pose,x:blend(x,fanX,rail.x),y:blend(y,fanY,rail.y),
  w:blend(w,fanH*.75,rail.w),h:blend(h,fanH,rail.h),
  tilt:blend(tilt,angle,0),edge:blend(0,0,rail.h*.15),
  bow:blend(0,.028*Math.sin(f*7+age*.009),0)};
}

// Same Great Vibes lettering, pressed spine and double gold rule as .bound.
// Keep this texture separate from the face revealed by showCover.
function accordionBack({color,image},width=540){
 const paper=document.createElement('canvas');
 paper.width=width;paper.height=width*4/3;
 const c=paper.getContext('2d');
 if(!c)return null;
 c.scale(width/540,width/540);
 // Cream, lemon and sage papers need darker foil for legible lettering.
 const rgb=parseInt(color.slice(1),16);
 const light=!image&&(.2126*(rgb>>16)+.7152*(rgb>>8&255)+.0722*(rgb&255)>145);
 const crease=c.createLinearGradient(10,0,28,0);
 crease.addColorStop(0,'#02040042');
 crease.addColorStop(.32,'transparent');
 crease.addColorStop(.44,'#fff4d545');
 crease.addColorStop(.56,'#02040030');
 crease.addColorStop(1,'transparent');
 function print(art){
  c.fillStyle=color;c.fillRect(0,0,540,720);
  if(art?.naturalWidth){
   const scale=Math.max(540/art.naturalWidth,720/art.naturalHeight);
   const w=art.naturalWidth*scale,h=art.naturalHeight*scale;
   c.drawImage(art,270-w/2,360-h/2,w,h);
  }else{
   c.fillStyle=light?'#493217':'#ffe1a6';c.font=backFont;c.textAlign='center';
   const text=c.measureText('For you');
   const offset=(text.actualBoundingBoxAscent-text.actualBoundingBoxDescent)/2;
   c.fillText('For you',270,360+offset);
  }
  c.fillStyle=crease;c.fillRect(10,10,18,700);
  c.lineWidth=3.3;c.strokeStyle=light?'#805821':'#ebc884';
  for(const pad of [1.65,8.25]){
   c.beginPath();
   if(c.roundRect)c.roundRect(pad,pad,540-2*pad,720-2*pad,[2,8,8,2]);
   else c.rect(pad,pad,540-2*pad,720-2*pad);
   c.stroke();
  }
 }
 const art=backImages.get(image);
 print(art);
 if(art&&!art.complete)art.addEventListener('load',()=>print(art),{once:true});
 if(document.fonts&&!document.fonts.check(backFont,'For you')){
  document.fonts.load(backFont,'For you').then(()=>print(art)).catch(()=>{});
 }
 return paper;
}

function dominoPose(tile,age,count){
 const t=dominoAmount(age,tile.id,count);
 // Match the very first contact to the projected gap, even on a phone.
 const first=dominoAmount(ACCORDION_DOMINO_AT+DOMINO_RUN/(count-1),0,count);
 const contact=Math.asin(Math.min(.98,tile.pitch/tile.reach));
 const angle=t<first?contact*t/first:accordionMix(contact,Math.PI/2,(t-first)/(1-first));
 const elapsed=age-ACCORDION_DOMINO_AT-tile.id*DOMINO_RUN/(count-1)-DOMINO_FALL;
 const impact=accordionRamp(elapsed,-60,0)*(1-accordionRamp(elapsed,0,140));
 const rebound=elapsed>0&&elapsed<110?Math.sin(elapsed*Math.PI/110)*.032:0;
 return {lean:tile.reach*Math.sin(angle),rise:tile.h*(Math.cos(angle)+rebound),
  edge:tile.h*.15*tile.turn,impact};
}

function springColors(style){
 // A supplied illustration is itself a complete back, not a tint mask.
 return style.image?[style.color]:[...new Set([style.color,...(style.colors||[])])];
}
// Deal only after selecting the gift. The full ring can hold all print inks
// plus eight classic backs. Short hands sample these colours without replacement.
// Keep nearby reds, greens and blues apart when several choices are available.
function dealShuffleInks(style,prints,count,winner,ink,random=Math.random){
 if(style.image)return Array(count).fill(style.color);
 const classics=springColors(style);
 const hand=Array(count);
 hand[winner]=ink??classics[Math.floor(random()*classics.length)];
 const pool=[...new Set([...prints,...classics])].filter(color=>color!==hand[winner]);
 // Reserve room for a saved classic colour outside the current palette.
 if(count>=prints.length)pool.splice(count-1);
 function distance(a,b){
  const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);
  return ((x>>16)-(y>>16))**2+((x>>8&255)-(y>>8&255))**2+((x&255)-(y&255))**2;
 }
 for(let n=1;n<count;n++){
  const slot=(winner+n)%count,prev=hand[(slot+count-1)%count];
  if(!pool.length)pool.push(...classics);
  let best=0,score=-1;
  for(let attempt=0;attempt<6;attempt++){
   const i=Math.floor(random()*pool.length);
   const d=distance(prev,pool[i]);
   if(d>score){best=i;score=d}
   if(score>=135**2)break;
  }
  hand[slot]=pool.splice(best,1)[0];
 }
 return hand;
}

// Only the winning card needs a full-size canvas for the close-up and flip.
function shuffleTextures(style,shades,winner,pickedBack,width){
 const cache=new Map([[shades[winner],pickedBack]]);
 return shades.map(color=>{
  if(!cache.has(color))cache.set(color,accordionBack({...style,color},width));
  return cache.get(color);
 });
}
function playAccordionDeck(host,draw,style,winnerInk=null,exportFrame=null){
 const board=document.createElement('canvas');
 board.className='accordion-card-stage';
 board.setAttribute('aria-hidden','true');
 const ctx=board.getContext('2d');
 const deck=springDeck(draw),count=deck.length;
 const winner=deck.findIndex(leaf=>leaf.slot===draw.slot);
 if(!ctx)return null;
 const shades=dealShuffleInks(style,coverInks,count,winner,winnerInk);
 const pickedBack=accordionBack({...style,color:shades[winner]});
 const backs=shuffleTextures(style,shades,winner,pickedBack,324);
 if(backs.some(back=>!back))return null;
 const castShadow=document.createElement('canvas');
 castShadow.width=198;castShadow.height=248;
 const shade=castShadow.getContext('2d');
 shade.shadowColor='#08050ac9';shade.shadowBlur=16;
 shade.shadowOffsetX=256;shade.fillStyle='#110301d0';shade.fillRect(24-256,24,150,200);
 if(!exportFrame)host.append(board);
 // Cache the soft light texture. A scaled sprite is cheaper than shading the
 // whole viewport with several independent radial gradients on every frame.
 function lightTexture(color){
  const light=document.createElement('canvas');
  light.width=light.height=160;
  const c=light.getContext('2d');
  const g=c.createRadialGradient(80,80,0,80,80,80);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');
  c.fillStyle=g;c.fillRect(0,0,160,160);
  return light;
 }
 const light=lightTexture('#ffe3a0'),shadow=lightTexture('#010509');
 let width=0,height=0,job=0,lastAge=-1;
 let pixelBudget=2200000,slowFrames=0;
 function measure(){
  const w=exportFrame?.width??host.clientWidth,h=exportFrame?.height??host.clientHeight;
  if(!w||!h||w===width&&h===height)return;
  width=w;height=h;
  const dpr=exportFrame?1:Math.min(2,window.devicePixelRatio||1,Math.sqrt(pixelBudget/(w*h)));
  board.width=Math.round(w*dpr);board.height=Math.round(h*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
 }
 function glow(x,y,w,h,opacity){
  const alpha=ctx.globalAlpha;
  ctx.globalAlpha=alpha*Math.abs(opacity);
  ctx.drawImage(opacity>0?light:shadow,x-w,y-h,2*w,2*h);
  ctx.globalAlpha=alpha;
 }
 function dust(age,camera){
  const depth=camera.x+width*(camera.zoom-1)/2;
  glow(width*.5+depth*.24,height*.38,width*.69,height*.58,.17);
  for(let i=1;i<=94;i++){
   const layer=i%5===0?.44:.13;
   const x=((i*.56984029+depth*layer/width+2)%1)*width;
   const y=((i*.75487766-age/30000*(.45+layer)+1)%1)*height;
   const r=(1+Math.sin(i*17))*.75+.35;
   ctx.globalAlpha=.46+.31*Math.sin(age/680+i);
   if(layer>.4){
    const size=r*camera.zoom*9;
    glow(x,y,size,size,.39);
   }else{
    ctx.fillStyle='#ffdf98';ctx.beginPath();ctx.arc(x,y,r*.7,0,2*Math.PI);ctx.fill();
   }
  }
  ctx.globalAlpha=1;
 }
 function glint(x,y,r){
  if(r<.5)return;
  glow(x,y,r*2.4,r*2.4,.63);
  ctx.save();ctx.translate(x,y);ctx.scale(r,r);
  ctx.beginPath();ctx.moveTo(0,-1.3);
  for(let k=0;k<4;k++){
   ctx.quadraticCurveTo(.07,-.07,1.3,0);
   ctx.rotate(Math.PI/2);
  }
  ctx.fillStyle='#fff4d4';ctx.fill();ctx.restore();
 }
 // Shade the curved sheet in horizontal bands. Adjacent bands share a
 // tangent at their join. Only the cards under tension need subdivision.
 function springLeaf(pose,back){
  const {x,y,w,h,tilt,bow,arc,edge}=pose;
  ctx.save();
  ctx.translate(x,y);ctx.rotate(tilt);
  ctx.transform(1,edge/w,0,1,0,0);
  const bend=h*bow,steps=Math.abs(bend)>.45?14:1;
  const offset=t=>4*bend*t*(1-t);
  const shadowOffset=h*(.014+.043*arc);
  ctx.drawImage(castShadow,-w*.66+h*.012,-h*.62+shadowOffset,w*1.32,h*1.24);
  for(let i=0;i<steps;i++){
   const v=i/steps,dx=offset(v),dy=h/steps;
   ctx.save();ctx.translate(-w/2+dx,-h/2+h*v);
   ctx.transform(1,0,(offset((i+1)/steps)-dx)/dy,1,0,0);
   ctx.fillStyle='#efd8a4';
   ctx.fillRect(.9,1,w,dy+.5);
   ctx.drawImage(back,0,v*back.height,back.width,back.height/steps,0,0,w,dy+(i+1<steps?.65:0));
   ctx.restore();
  }
  if(arc>.02||steps>1){
   const sheen=ctx.createLinearGradient(0,-h*.5,w*.26,h*.5);
   sheen.addColorStop(0,'#fff2c42a');sheen.addColorStop(.35,'#fff0c000');
   sheen.addColorStop(.76,'#1d030521');sheen.addColorStop(1,'#300f0e0d');
   ctx.beginPath();ctx.moveTo(-w*.5,-h*.5);ctx.lineTo(w*.5,-h*.5);
   ctx.quadraticCurveTo(w*.5+2*bend,0,w*.5,h*.5);
   ctx.lineTo(-w*.5,h*.5);ctx.quadraticCurveTo(-w*.5+2*bend,0,-w*.5,-h*.5);
   ctx.fillStyle=sheen;ctx.fill();
  }
  ctx.restore();
 }
 function dominoLeaf(tile,pose,shine,back){
  const {x,y,w,h,tilt}=tile;
  const {lean,rise,edge,impact}=pose;
  ctx.save();ctx.translate(x,y);ctx.rotate(tilt);
  ctx.translate(-w/2,(h-edge)/2);
  ctx.transform(w,edge,-lean,rise,0,0);
  ctx.drawImage(back,0,-1,1,1);
  if(shine>0||impact>0){
   ctx.fillStyle='rgba(255,224,136,'+(shine*.21+impact*.34)+')';
   ctx.fillRect(0,-1,1,1);
  }
  ctx.restore();
 }
 const sounds=[[250,'pleat'],[SPRING_FAN_AT+150,'fan'],[ACCORDION_DOMINO_AT-300,'pleat'],[ACCORDION_SWEEP,'lift']];
 for(const leaf of deck){
  sounds.push([leaf.start+18,'flick']);
  sounds.push([ACCORDION_DOMINO_AT+leaf.id*DOMINO_RUN/(count-1)+DOMINO_FALL,'domino']);
 }
 function foley(age){
  for(const [at,cue] of sounds)if(lastAge<at&&age>=at&&age-at<85)xmasSfx.cue(cue);
  lastAge=age;
 }
 const began=performance.now();let lastFrame=began;
 function paint(now){
  const age=accordionSceneAge(now-began);
  const delta=now-lastFrame;lastFrame=now;
  slowFrames=delta>38&&delta<180?slowFrames+1:0;
  if(slowFrames===5&&board.width*board.height>650000&&age<ACCORDION_SWEEP-300){
   pixelBudget=650000;width=0;
  }
  measure();
  if(!exportFrame&&age<ACCORDION_DURATION)job=requestAnimationFrame(paint);
  if(!width||!height)return;
  const tiles=accordionLayout(width,height,count);
  const camera=accordionCamera(age,tiles,width,height);
  const {h,y}=tiles[0],ground=y+h/2;
  const liftAge=age-ACCORDION_SWEEP;
  const pull=accordionRamp(liftAge,0,690);
  ctx.clearRect(0,0,width,height);
  dust(age,camera);
  ctx.save();
  ctx.translate(camera.x,camera.y);ctx.scale(camera.zoom,camera.zoom);
  if(age<ACCORDION_DOMINO_AT){
   const poses=deck.map(leaf=>({...springPose(leaf,age,width,height,tiles[leaf.id]),id:leaf.id}));
   poses.sort((a,b)=>a.order-b.order);
   const fan=accordionRamp(age,SPRING_FAN_AT-20,ACCORDION_DOMINO_AT-240);
   glow(width*.5,ground,width*.51,h*.22,-.58*fan);
   for(const pose of poses)springLeaf(pose,backs[pose.id]);
  }else{
   ctx.globalAlpha=1-accordionRamp(liftAge,0,450);
   const first=tiles[0],last=tiles.at(-1);
   const end=last.x+last.w/2+dominoAmount(age,count-1,count)*last.reach;
   const start=first.x-first.w/2;
   glow((start+end)/2,ground,(end-start)*.65,h*.21,-.75);
   for(let i=count-1;i>=0;i--){
    if(age>=ACCORDION_SWEEP&&i===winner)continue;
    const tile=tiles[i],pose=dominoPose(tile,age,count);
    dominoLeaf(tile,pose,0,backs[i]);
   }
   const u=(age-ACCORDION_DOMINO_AT-DOMINO_FALL)/DOMINO_RUN;
   const hot=first.x+first.reach+Math.max(0,Math.min(1,u))*(last.x-first.x);
   const intensity=accordionRamp(u,-.06,0)*(1-accordionRamp(u,.98,1.03));
   glow(hot,ground,h*.56,h*.2,.55*intensity);
   glint(hot,ground-h*.06,h*.028*intensity);
  }
  ctx.restore();
  if(age>=ACCORDION_SWEEP){
   const source=tiles[winner],pose=dominoPose(source,age,count);
   const size=Math.min(width*.76,474,height*.50);
   const arch=Math.sin(Math.PI*pull);
   const x=accordionMix(source.x,width/2,pull);
   const cy=accordionMix(ground,height*.5-27,pull)-arch*height*.118;
   const w=accordionMix(source.w,size,pull);
   const rise=size*4/3*pull;
   glow(x,cy,size*pull+1,size*pull+1,.51);
   for(let i=0;i<14;i++){
    const angle=i*2.4,distance=size*pull*(.69+.24*Math.sin(i*13));
    const spark=accordionRamp(liftAge,100+i*18,390+i*18)*(1-accordionRamp(liftAge,670,890));
    glint(x+Math.cos(angle)*distance,cy+Math.sin(angle)*distance*1.18,size*.027*spark);
   }
   dominoLeaf({...source,x,y:cy-(h-rise)/2,w,tilt:-.21*arch},
    {lean:pose.lean*(1-pull),rise,edge:pose.edge*(1-pull),impact:0},arch,backs[winner]);
   glint(x+w/2,cy-rise/2,size*.053*accordionRamp(liftAge,490,620)*(1-accordionRamp(liftAge,700,870)));
  }
  if(!exportFrame)foley(age);
 }
 if(!exportFrame)paint(began);
 const stop=()=>{cancelAnimationFrame(job);board.remove()};
 stop.back=backs[winner];
 if(exportFrame){stop.canvas=board;stop.paint=ms=>paint(began+ms)}
 stop.color=style.image?null:shades[winner];
 return stop;
}
// These are choices, not a rapid triple-tap gesture.
function nextShuffleChoice(choice){
 return ({random:'sleigh',sleigh:'ring',ring:'envelope',envelope:'shuffle'})[choice]||'random';
}
