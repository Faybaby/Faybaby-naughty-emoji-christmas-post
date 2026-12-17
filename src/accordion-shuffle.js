const ACCORDION_DURATION=8000;
const ACCORDION_SWEEP=7100;
const ACCORDION_DOMINO_AT=5000;
const ACCORDION_COUNT=63;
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

// Two packet cuts. Take one or two leaves at a time, preserving order within
// each packet. Each pass records where the physical cards go for the renderer.
function accordionDraw(random=Math.random){
 const count=ACCORDION_COUNT;
 let deck=Array.from({length:count},(_,id)=>id);
 function riffle(){
  const cut=Math.floor(count*(.45+.1*random()));
  let a=0,b=cut,left=random()<.5;
  const next=[],dest=[];
  while(next.length<count){
   const takeLeft=b===count||a<cut&&left;
   const run=random()<.72?1:2;
   for(let j=0;j<run&&(takeLeft?a<cut:b<count);j++){
    const i=takeLeft?a++:b++;
    dest[i]=next.length;
    next.push(deck[i]);
   }
   left=!left;
  }
  deck=next;
  return {cut,dest};
 }
 const passes=[riffle(),riffle()];
 // A uniform slot in any permutation gives a uniform ticket. Jitter within
 // its interval to preserve the exact 30% boundary even with 63 cards.
 const slot=Math.floor(random()*count);
 return {passes,slot,roll:(deck[slot]+random())/count};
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
const accordionMix=(a,b,t)=>a+(b-a)*t;
const accordionRamp=(ms,start,end)=>accordionEase((ms-start)/(end-start));
const DOMINO_RUN=1680,DOMINO_FALL=370;
function dominoAmount(age,id,count){
 const lead=age-ACCORDION_DOMINO_AT-id*DOMINO_RUN/Math.max(1,count-1);
 // Initial push, acceleration under gravity, then a short, hard contact.
 const t=Math.max(0,Math.min(1,lead/DOMINO_FALL));
 return t*(.48+.52*t);
}
function accordionLayout(width,height,count,spread,pan=0,age=0){
 const span=width*.94,midY=height*.47,pressure=1-spread;
 const n=count-1,panels=Math.max(3,Math.min(9,Math.round(span/(height*.32))));
 const w=Math.min(width*.345,height*.32),h=w*4/3;
 const turn=accordionRamp(age,4190,4840);
 // The exposed widths add up to one ribbon. Move the gaps between leaves
 // as the bellows close. A different leaf leads each fold on release.
 const faces=new Array(count).fill(0);
 const shift=accordionRamp(age,810,1300)-2*accordionRamp(age,2750,3300);
 for(let i=0;i<panels;i++){
  const pos=i*n/(panels-1);
  const key=Math.round(pos),offset=Math.min(4,Math.floor(n/(panels-1)*.38));
  const next=i===0||i===panels-1?key:key+Math.sign(shift)*offset;
  faces[key]+=1-Math.abs(shift);
  faces[next]+=Math.abs(shift);
 }
 const length=span*(.09+.91*spread);
 const center=width/2+pan*width;
 const open=length*(.72-.3*pressure);
 const pitch=(span-w*.34-h*.72)/n;
 let x=center-length/2;
 // Neighbouring leaves press together in sequence instead of moving as a block.
 const wave=Math.sin(Math.PI*spread)*.36;
 const phase=age<2000?1:-1;
 let crest=0;
 return faces.map((face,id)=>{
  const u=id/n;
  const gap=face*open/panels+(1-face)*(length-open)/(count-panels);
  const exposed=gap*(1+wave*phase*(2*u-1));
  x+=exposed;
  const edge=width*.03+w*.34+pitch*id;
  const right=accordionMix(x,edge,turn);
  const panelWidth=exposed+(1-face)*Math.min(exposed*.75,w*.05);
  const size=accordionMix(panelWidth,w*.34,turn);
  const before=crest;
  crest=face+(1-face)*Math.max(0,crest-(panels-1)/(count-panels));
  const relief=(.085+.085*pressure)*(1-turn);
  return {id,x:right-size/2,y:midY,w:size,h,tilt:0,fold:1-pressure*.6,
   face,turn,near:(crest-.5)*relief,far:(before-.5)*relief,
   reach:h*.72,pitch};
 });
}
// Track the rail in world coordinates. Keep the focal leaf in frame on narrow screens.
function accordionCamera(age,tiles,width,height){
 const last=tiles.length-1,h=tiles[0].h;
 const close=Math.min(3.05,.615*height/h,1.48*width/h);
 const beat=(start,peak,end)=>accordionRamp(age,start,peak)*(1-accordionRamp(age,peak,end));
 const left=beat(100,1080,2070),right=beat(2140,3140,4040);
 const track=beat(4370,5730,7000);
 const zoom=1+(close-1)*(left+.69*right)+(Math.min(3.1,height*.67/h)-1)*track;
 const follow=accordionRamp(age,4850,6900);
 const target=accordionMix(tiles[0].x,tiles[last].x,follow)+h*.1;
 const middle=(tiles[0].x-tiles[0].w/2+tiles[last].x+tiles[last].w/2)/2;
 const focus=accordionMix(width*.5+(middle-width*.5)*.84,target,track);
 return {zoom,x:width/2-focus*zoom,y:height*.47*(1-zoom)-h*.03*track};
}

// Same Great Vibes lettering, pressed spine and double gold rule as .bound.
// Keep this texture separate from the face revealed by showCover.
function accordionBack({color,image}){
 const paper=document.createElement('canvas');
 paper.width=540;paper.height=720;
 const c=paper.getContext('2d');
 if(!c)return null;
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
   c.fillStyle='#ffe1a6';c.font=backFont;c.textAlign='center';
   const text=c.measureText('For you');
   const offset=(text.actualBoundingBoxAscent-text.actualBoundingBoxDescent)/2;
   c.fillText('For you',270,360+offset);
  }
  c.fillStyle=crease;c.fillRect(10,10,18,700);
  c.lineWidth=3.3;c.strokeStyle='#ebc884';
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

// Riffle the two packets on opposite arcs, then tuck each leaf into its new slot.
function accordionCut(tiles,pass,t,direction){
 if(t<=0||t>=1)return tiles;
 const start=tiles[0],end=tiles.at(-1);
 const center=(start.x-start.w/2+end.x+end.w/2)/2;
 const moving=tiles.map((tile,i)=>{
  const destination=pass.dest[i],side=i<pass.cut?-1:1;
  const depth=(side<0?i/pass.cut:(i-pass.cut)/(tiles.length-pass.cut));
  const release=destination/tiles.length;
  const gather=accordionRamp(t,depth*.09,.38);
  const drop=accordionRamp(t,.43+.27*release,.75+.25*release);
  const amount=gather*(1-drop),offset=side*direction;
  const anchor=t<.42?tile:tiles[destination];
  const h=tile.h;
  const stackX=center+h*(side*.31+(depth-.5)*.17);
  return {...anchor,
   x:accordionMix(anchor.x,stackX,amount),
   y:anchor.y+h*amount*(offset*.112-depth*.052),
   w:accordionMix(anchor.w,h*.62,amount),
   near:anchor.near*Math.max(0,1-amount*4),far:anchor.far*Math.max(0,1-amount*4),
   face:accordionMix(anchor.face,1,amount),tilt:offset*.145*amount,
   order:accordionMix(t<.42?i:destination,(offset<0?32:0)+depth*31,amount)};
 });
 // Under a flush packet, draw just the exposed strips of paper. The
 // neighbour closer to the viewer covers the rest, even as both rotate.
 for(let i=1;i<moving.length;i++){
  const tile=moving[i],front=moving[i-1];
  if(i===pass.cut||tile.near||tile.far||front.near||front.far)continue;
  const pad=2+Math.abs(tile.tilt-front.tilt)*tile.h;
  const dx=front.x-tile.x,dy=front.y-tile.y;
  const cosine=Math.cos(tile.tilt),sine=Math.sin(tile.tilt);
  const x=dx*cosine+dy*sine,y=dy*cosine-dx*sine;
  const l=Math.max(0,x+(tile.w-front.w)/2+pad);
  const r=Math.max(0,-x+(tile.w-front.w)/2+pad);
  const top=Math.max(0,y+pad),bottom=Math.max(0,-y+pad);
  if(l+r<tile.w*.8&&top+bottom<tile.h*.5)
   tile.trim=[l/tile.w,r/tile.w,top/tile.h,bottom/tile.h];
 }
 return moving.sort((a,b)=>a.order-b.order);
}
function dominoPose(tile,age,count){
 const t=dominoAmount(age,tile.id,count);
 // Match the very first contact to the projected gap, even on a phone.
 const first=dominoAmount(ACCORDION_DOMINO_AT+DOMINO_RUN/(count-1),0,count);
 const contact=Math.asin(Math.min(.22,tile.pitch/tile.reach));
 const correction=(contact-first*Math.PI/2)*Math.min(1,t/first)*(1-accordionRamp(t,first,.38));
 const angle=t*Math.PI/2+correction;
 const elapsed=age-ACCORDION_DOMINO_AT-tile.id*DOMINO_RUN/(count-1)-DOMINO_FALL;
 const impact=accordionRamp(elapsed,-60,0)*(1-accordionRamp(elapsed,0,140));
 const rebound=elapsed>0&&elapsed<110?Math.sin(elapsed*Math.PI/110)*.032:0;
 return {lean:tile.reach*Math.sin(angle),rise:tile.h*(Math.cos(angle)+rebound),
  edge:tile.h*.15*tile.turn,impact};
}

function playAccordionDeck(host,draw,style){
 const board=document.createElement('canvas');
 board.className='accordion-card-stage';
 board.setAttribute('aria-hidden','true');
 const ctx=board.getContext('2d'),back=accordionBack(style);
 if(!ctx||!back)return null;
 host.append(board);
 const count=ACCORDION_COUNT;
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
  const w=host.clientWidth,h=host.clientHeight;
  if(!w||!h||w===width&&h===height)return;
  width=w;height=h;
  const dpr=Math.min(2,window.devicePixelRatio||1,Math.sqrt(pixelBudget/(w*h)));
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
 function leaf(tile,pose,shine){
  const {x,y,w,h,near,far,tilt,face,turn}=tile;
  const {lean,rise,edge,impact}=pose;
  ctx.save();ctx.translate(x,y);ctx.rotate(tilt);
  ctx.translate(-w/2,(h-edge)/2);
  // Local coordinates are fractions of a card. Rotate the top to the right
  // around a fixed, receding foot. The resting leaf still has visible depth.
  ctx.transform(w,edge,-lean,rise,0,0);
  if(tile.trim){
   const [l,r,t,b]=tile.trim;
   const strip=(x,y,w,h)=>{
    if(w&&h)ctx.drawImage(back,x*back.width,y*back.height,w*back.width,h*back.height,x,y-1,w,h);
   };
   strip(0,0,l,1);strip(1-r,0,r,1);
   strip(0,0,1,t);strip(0,1-b,1,b);
   ctx.restore();return;
  }
  const spine=turn===0&&face<.08;
  const flat=near===0&&far===0;
  const rim=Math.max(near,far);
  if(!flat){
   ctx.beginPath();
   ctx.moveTo(0,-1-far);ctx.lineTo(1,-1-near);
   ctx.lineTo(1,near);ctx.lineTo(0,far);ctx.closePath();
   ctx.clip();
  }
  if(flat&&w>h*.44){
   // The book block projects below and to the right of the cover.
   ctx.fillStyle='#b9a17a';ctx.fillRect(.012,-.99,1,1);
   ctx.fillStyle='#faedce';ctx.fillRect(.007,-.994,1,1);
  }
  if(spine){
   ctx.fillStyle=style.color;
   ctx.fillRect(0,-1.15,1,1.3);
  }else{
   ctx.drawImage(back,0,-1-rim,1,1+rim*2);
  }
  if(!flat&&face>.55){
   const shade=ctx.createLinearGradient(0,-1,1,-.89);
   shade.addColorStop(0,'#04000766');
   shade.addColorStop(.7,'#0c020808');
   shade.addColorStop(1,'#ffc87526');
   ctx.fillStyle=shade;ctx.fillRect(0,-1.15,1,1.3);
  }
  if(shine>0||impact>0){
   ctx.fillStyle='rgba(255,224,136,'+(shine*.21+impact*.4)+')';
   ctx.fillRect(0,-1-rim,1,1+rim*2);
  }
  ctx.restore();
  if(!flat){
   ctx.lineWidth=Math.max(.48,h*.0035);
   ctx.strokeStyle=spine?'#d0ac71':'#f5cf8a';ctx.stroke();
  }
 }
 const sounds=[[735,'pleat'],[1180,'fan'],[2735,'pleat'],[3180,'fan'],[4210,'pleat'],[4460,'fan'],[7100,'lift']];
 function foley(age){
  for(const [at,cue] of sounds)if(lastAge<at&&age>=at&&age-at<90)xmasSfx.cue(cue);
  const hit=ms=>Math.floor((ms-ACCORDION_DOMINO_AT-DOMINO_FALL)*(count-1)/(3*DOMINO_RUN));
  if(hit(age)>=0&&hit(age)<=Math.floor((count-1)/3)&&hit(age)>hit(lastAge))xmasSfx.cue('domino');
  lastAge=age;
 }
 const began=performance.now();
 function paint(now){
  const age=Math.min(ACCORDION_DURATION,Math.max(0,now-began));
  // A single slow frame (resize, tab switch) shouldn't change the resolution.
  const delta=age-lastAge;
  slowFrames=delta>38&&delta<180?slowFrames+1:0;
  if(slowFrames===5&&board.width*board.height>560000&&age<6800){
   pixelBudget=520000;width=0;
  }
  measure();
  if(age<ACCORDION_DURATION)job=requestAnimationFrame(paint);
  if(!width||!height)return;
  const frame=accordionFrame(age);
  let tiles=accordionLayout(width,height,count,frame.spread,frame.pan,age);
  const camera=accordionCamera(age,tiles,width,height);
  const {h,y}=tiles[0],ground=y+h/2;
  tiles=accordionCut(tiles,draw.passes[0],(age-570)/1000,1);
  tiles=accordionCut(tiles,draw.passes[1],(age-2570)/1000,-1);
  const pull=accordionRamp(age,ACCORDION_SWEEP,7760);
  const fade=accordionRamp(age,7800,8000);
  ctx.clearRect(0,0,width,height);
  dust(age,camera);
  ctx.save();
  ctx.translate(camera.x,camera.y);ctx.scale(camera.zoom,camera.zoom);
  ctx.globalAlpha=1-accordionRamp(age,7090,7540);
  const first=tiles[0],last=tiles.at(-1);
  const end=last.x+last.w/2+dominoAmount(age,count-1,count)*last.reach;
  const start=first.x-first.w/2;
  glow((start+end)/2,ground,(end-start)*.65,h*.21,-.96);
  glow((start+end)/2,ground+h*.08,(end-start)*.68,h*.32,.17);
  const wave=age<2130?age/1550-.14:1.14-(age-2130)/1550;
  for(let i=count-1;i>=0;i--){
   const tile=tiles[i];
   if(frame.final&&i===draw.slot)continue;
   if(frame.domino){
    // Cull the parts of the run outside the tracking shot.
    const left=camera.x+camera.zoom*(tile.x-tile.w/2);
    if(left>width||left+camera.zoom*(tile.w+tile.reach)<0)continue;
   }
   const pose=dominoPose(tile,age,count);
   const shine=Math.max(0,1-6*Math.abs(i/(count-1)-wave));
   if(frame.domino&&i>0&&pose.rise===h&&dominoAmount(age,i-1,count)===0){
    // Standing neighbours occlude all but the leading bevel and right edge.
    const sliver=Math.min(1,(tile.pitch+1)/tile.w);
    const cap=pose.edge*sliver+1;
    ctx.save();ctx.translate(tile.x-tile.w/2,ground-pose.edge/2);
    ctx.transform(tile.w,pose.edge,0,h,0,0);
    ctx.drawImage(back,0,0,back.width,back.height*cap/h,0,-1,1,cap/h);
    ctx.drawImage(back,back.width*(1-sliver),0,back.width*sliver,back.height,1-sliver,-1,sliver,1);
    ctx.restore();
    continue;
   }
   leaf(tile,pose,shine);
   if(shine>.5&&tile.face===1&&!tile.tilt){
    glint(tile.x+tile.w/2,tile.y-h*(.5+tile.near),h*.055*(shine-.5)*2);
   }
  }
  if(frame.domino&&!frame.final){
   const u=(age-ACCORDION_DOMINO_AT-DOMINO_FALL)/DOMINO_RUN;
   const hot=first.x+first.reach+Math.max(0,Math.min(1,u))*(last.x-first.x);
   const intensity=accordionRamp(u,-.06,0)*(1-accordionRamp(u,.98,1.03));
   glow(hot,ground,h*.56,h*.2,.55*intensity);
   glint(hot,ground-h*.06,h*.028*intensity);
  }
  ctx.restore();
  if(frame.final){
   const source=tiles[draw.slot],pose=dominoPose(source,age,count);
   const size=Math.min(width*.64,height*.49);
   const arch=Math.sin(Math.PI*pull);
   const x=accordionMix(source.x,width/2,pull);
   const cy=accordionMix(ground,height*.47,pull)-arch*height*.11+fade*height*.06;
   const w=accordionMix(source.w,size,pull)*(1-.38*fade);
   const rise=size*4/3*pull*(1-.38*fade);
   ctx.globalAlpha=1-fade;
   glow(x,cy,size*pull+1,size*pull+1,.64);
   for(let i=0;i<18;i++){
    const angle=i*2.4,distance=size*pull*(.7+.26*Math.sin(i*13));
    const spark=accordionRamp(age,7240+i*18,7500+i*18)*(1-accordionRamp(age,7770,7970));
    glint(x+Math.cos(angle)*distance,cy+Math.sin(angle)*distance*1.18,size*.024*spark);
   }
   leaf({...source,x,y:cy-(h-rise)/2,w,tilt:-.15*arch},
    {lean:pose.lean*(1-pull),rise,edge:pose.edge*(1-pull),impact:0},arch);
   glint(x+w/2,cy-rise/2,size*.055*accordionRamp(age,7640,7770));
   ctx.globalAlpha=1;
  }
  foley(age);
 }
 paint(began);
 return ()=>{cancelAnimationFrame(job);board.remove()};
}
// These are choices, not a rapid triple-tap gesture.
function nextShuffleChoice(choice){
 return ({off:'on',on:'classic-return','classic-return':'accordion',accordion:'off'})[choice]||'on';
}
