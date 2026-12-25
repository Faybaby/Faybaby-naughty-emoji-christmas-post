// Silent browser-local export: selected opening, actual cover, then the finished card.
const cardVideoTypes=['video/mp4;codecs=avc1.42001f','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];
const cardVideoLength=8500;
function cardVideoTiming(opening){
 const mode=['ring','shuffle','sleigh','direct'].includes(opening)?opening:'envelope';
 const intro=mode==='sleigh'?SLEIGH_MS:mode==='ring'?RING_SCENE_MS:mode==='shuffle'?ACCORDION_SCENE_MS:mode==='direct'?0:ENVELOPE_MS;
 const hold=mode==='direct'?1200:mode==='sleigh'?1450:1850; // Same cover stage as the friend preview.
 return {mode,intro,hold,duration:intro+hold+cardVideoLength-1340};
}
function cardVideoProgress(ms){
 const clamp=x=>Math.max(0,Math.min(1,x));
 const slide=clamp((ms-380)/980),turn=clamp((ms-660)/680);
 const sketch=Math.max(-1,ms-1420);
 const reveal=clamp((ms-5250)/1120);
 return {slide:slide*slide*(3-2*slide),turn,sketch,reveal:reveal*reveal*(3-2*reveal)};
}
function cardVideoFormats(recorder){
 if(!recorder)return [];
 return cardVideoTypes.filter(type=>!recorder.isTypeSupported||recorder.isTypeSupported(type));
}
async function loadCardVideoCover(data){
 const image=new Image();
 if(data.classic){
  const source=document.querySelector('#jacket .tarot-engraving');
  const definitions=document.getElementById('classic-etching')?.parentElement;
  if(!source||!definitions)throw Error('cover');
  const front=source.cloneNode(true);
  front.setAttribute('width','360');front.setAttribute('height','480');
  front.setAttribute('color','#ffe1a6');
  front.removeAttribute('class');
  front.prepend(definitions.cloneNode(true));
  image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(front));
  await Promise.all([image.decode(),document.fonts.load('72px Pen')]);
 }else{
  if(!covers[data.coverIndex])throw Error('cover');
  image.src=covers[data.coverIndex];
  await image.decode();
 }
 return image;
}
function paintCardVideoFront(g,image,w,h,classic,label){
 g.drawImage(image,-w/2,-h/2,w,h);
 if(!classic)return;
 // Keep the finished cover present across the entire hold. Scale the foil
 // and title with the horizontal flip, not with the squashed width alone.
 const scaleX=w/360,scaleY=h/480;
 g.save();g.scale(scaleX,scaleY);
 g.strokeStyle='#ebc884';g.lineWidth=2;
 g.strokeRect(-177,-237,354,474);g.strokeRect(-173,-233,346,466);
 g.font='68px Pen, serif';g.textAlign='center';g.textBaseline='middle';
 g.fillStyle='#ffe1a6';g.fillText(label,0,0,310);
 g.restore();
}
// Project the classic envelope's same arrival, flap, rise and release beats
// into the export canvas. The original role-specific foil trajectories are reused.
function paintVideoEnvelope(g,ms,width,height,back,ink,key){
 const t=ms/ENVELOPE_MS,e=accordionRamp,m=accordionMix;
 const w=Math.min(width*.76,height*.58,380),h=w*.62;
 const centerX=width/2,centerY=height/2-16;
 const arrival=e(t,0,.21),settle=e(t,.21,.31);
 const depart=e(t,.58,.94),flap=Math.cos(Math.PI*.97*e(t,.29,.49));
 const size=m(.68,1.035,arrival)-.035*settle;
 const seal=e(t,.28,.36);
 const finalW=Math.min(width*.76,474,height*.50);
 const lift=e(t,.44,.69),fly=e(t,.69,.94);
 const shade=g.createLinearGradient(-w/2,-h/2,w/2,h/2);
 shade.addColorStop(0,'#f7d4a1');shade.addColorStop(.17,ink);shade.addColorStop(1,'#28171d');
 const sceneX=centerX-w*.06*(1-arrival),sceneY=centerY+h*.30*(1-arrival);
 function polygon(points,color,stroke){
  g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  g.closePath();g.fillStyle=color;g.fill();
  if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke()}
 }
 function shell(){
  g.translate(sceneX,sceneY+h*1.29*depart);
  g.rotate((-.174*(1-arrival)+.035*(arrival-settle)+.087*depart));g.scale(size,size);
  g.globalAlpha=arrival*(1-e(t,.74,.94));
 }
 g.save();shell();
 g.shadowColor='#061211a8';g.shadowBlur=21;g.shadowOffsetY=11;g.fillStyle=shade;
 g.beginPath();g.roundRect(-w/2,-h/2,w,h,8);g.fill();g.shadowColor='transparent';
 polygon([[-w/2,-h/2],[w/2,-h/2],[0,-h/2+h*.60*flap]],shade,'#ffe694aa');
 g.restore();
 if(back&&t>=.39){
  const bw=finalW*(.30+.135*lift+.565*fly),bh=bw*4/3;
  const rise=m(height*.19,11,fly)*lift;
  g.save();g.globalAlpha=e(t,.39,.44);g.translate(centerX,centerY-rise);
  g.rotate(-.122*lift*(1-fly));
  g.drawImage(back,-bw/2,-bh/2,bw,bh);g.restore();
 }
 g.save();shell();
 polygon([[-w/2,-h/2],[0,h*.10],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],shade,'#ffe69480');
 polygon([[-w/2,h/2],[0,-h*.09],[w/2,h/2]],shade);
 g.globalAlpha*=1-seal;g.translate(0,h*.035-19*seal);g.scale(1+.18*e(t,.21,.28)-.53*seal,1+.18*e(t,.21,.28)-.53*seal);
 g.fillStyle='#782c2d';g.strokeStyle='#edbd7e';g.lineWidth=1.5;
 g.beginPath();g.arc(0,0,Math.max(12,w*.067),0,Math.PI*2);g.fill();g.stroke();
 g.font=Math.round(w*.087)+'px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffe4ac';g.fillText('✶',0,0);
 g.restore();
 const role=Math.max(0,ROLE_KEYS.indexOf(key));
 const snow=key==='coworker';
 for(let n=0;n<(snow?152:104);n++){
  const q=(ms*ENVELOPE_RATE-745-(n*29%145))/1430;
  if(q<=0||q>=1)continue;
  const point=snow?workSnowPoint(n,q,width,height):classicFoilPoint(role,n/104,q);
  const [x,y]=snow?point:[point[0]*Math.min(width*.78,840),point[1]*Math.min(height*.68,600)];
  const r=1.5+(n%7)*.6;
  g.globalAlpha=Math.min(1,q*6,(1-q)*5)*.88;
  g.fillStyle=snow?'#e8f3ff':['#ffe4ac','#ff9b9d','#f7e8c4','#cde6d9'][n%4];
  if(snow){g.font=Math.round(r*3.4)+'px system-ui';g.textAlign='center';g.fillText('❄',centerX+x,height*.44+y)}
  else {g.beginPath();g.ellipse(centerX+x,height*.44+y,r,r*.68,q*3,0,Math.PI*2);g.fill()}
 }
 g.globalAlpha=1;
}
async function renderCardVideo(data,signal,progress){
 const ctor=globalThis.MediaRecorder;
 const formats=cardVideoFormats(ctor);
 if(!formats.length||!HTMLCanvasElement.prototype.captureStream)throw Error('unsupported');
 const plan=cardVideoTiming(data.opening);
 prepareAccordion();
 const skin=shuffleBackFor(data.k);
 const texture=backImages.get(skin.image);
 const [card,cover]=await Promise.all([makePicture(data,true,false,true),loadCardVideoCover(data),texture?.decode().catch(()=>{})]);
 const ink=(data.classic?data.classicColor||classicHue(data.k):coverInks[data.coverIndex])||skin.color;
 if(signal.aborted)throw new DOMException('Cancelled','AbortError');
 const W=card.base.width,H=card.base.height,scale=Math.min(1,1180/Math.max(W,H));
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d',{alpha:false});
 const cw=Math.round(W*scale),ch=Math.round(H*scale),margin=Math.round(Math.max(cw,ch)*.06);
 canvas.width=Math.ceil((cw+2*margin)/2)*2;canvas.height=Math.ceil((ch+2*margin)/2)*2;
 const ow=canvas.width,oh=canvas.height;
 // Work in the same logical viewport scale as the interactive reveal;
 // composite the opening onto the larger movie canvas.
 const stageScale=Math.min(1,800/Math.max(ow,oh));
 const stage={width:Math.round(ow*stageScale),height:Math.round(oh*stageScale),ink};
 const animator=plan.mode==='sleigh'?playSleigh(data.k,stage):plan.mode==='ring'?setBlindDrawRing(data.k,stage):
  plan.mode==='shuffle'?playAccordionDeck(null,accordionDraw(),skin,ink,stage):null;
 if(['sleigh','ring','shuffle'].includes(plan.mode)&&!animator)throw Error('opening');
 const back=animator?.back||accordionBack({...skin,color:ink});
 const classicTitle=document.querySelector('#jacket .classicType')?.textContent||'For you';
 const coverW=Math.min(stage.width*.76,474,stage.height*.50)/stageScale;
 const coverH=coverW*4/3;
 const paper=document.createElement('canvas');paper.width=W;paper.height=H;
 const pg=paper.getContext('2d');
 const backdrop=g.createRadialGradient(ow*.53,oh*.40,0,ow*.50,oh*.55,Math.hypot(ow,oh)*.62);
 backdrop.addColorStop(0,'#24554a');backdrop.addColorStop(1,'#071d1b');
 const palette=['#ffe4ac','#ffe5d0','#f8faf5','#bbdbd3','#e78e86'];
 const dots=Array.from({length:126},(_,i)=>({x:(i*271%1321)/1321,y:(i*461%991)/991,
  speed:.028+(i%7)*.008,r:1.3+(i%5)*.67,c:palette[i%palette.length],phase:i*.49}));
 function snowfall(ms,front){
  for(let i=front?90:0;i<(front?dots.length:90);i++){
   const d=dots[i],t=ms/1000,y=((d.y+t*d.speed)%1)*oh,x=d.x*ow+Math.sin(t*.9+d.phase)*(front?23:12);
   g.globalAlpha=front?.25+(i%4)*.055:.40+(i%5)*.09;
   g.fillStyle=d.c;g.beginPath();g.arc(x,y,d.r,0,Math.PI*2);g.fill();
  }
  g.globalAlpha=1;
 }
 function frame(ms){
  g.fillStyle=backdrop;g.fillRect(0,0,ow,oh);snowfall(ms,false);
  if(ms<plan.intro){
   if(animator){animator.paint(ms);g.drawImage(animator.canvas,0,0,ow,oh)}
   else {
    g.save();g.scale(ow/stage.width,oh/stage.height);
    paintVideoEnvelope(g,ms,stage.width,stage.height,back,ink,data.k);g.restore();
   }
   snowfall(ms,true);return;
  }
  const elapsed=ms-plan.intro;
  if(elapsed<plan.hold){
   const flip=plan.mode==='direct'?1:accordionRamp(elapsed,0,plan.mode==='sleigh'?800:1050);
   const size=Math.max(.026,Math.abs(Math.cos(Math.PI*flip)));
   const w=coverW*size,h=coverH;
   g.save();g.translate(ow/2,oh/2-27/stageScale);g.rotate(-.047*Math.sin(flip*Math.PI));
   g.shadowColor='#061211ba';g.shadowBlur=25;g.shadowOffsetY=13;
   g.fillStyle=data.classicColor||ink;
   g.beginPath();g.roundRect(-w/2,-h/2,w,h,Math.min(10,w/4));g.fill();
   g.shadowColor='transparent';g.clip();
   if(flip<.5)g.drawImage(back,-w/2,-h/2,w,h);
   else paintCardVideoFront(g,cover,w,h,data.classic,classicTitle);
   g.restore();snowfall(ms,true);return;
  }
  const {sketch,reveal}=cardVideoProgress(elapsed-plan.hold+1340);
  g.save();
  const unfold=accordionRamp(elapsed-plan.hold,0,420);
  g.translate(ow/2,oh/2);g.globalAlpha=.4+.6*unfold;
  const squash=.65+.35*unfold;
   if(sketch>=0)card.sketch?.paint(sketch);
   pg.drawImage(card.base,0,0);
   card.seal?.draw(pg,Math.max(0,sketch)+360);
   pg.save();pg.beginPath();pg.rect(0,0,W,card.secretBox.minY);pg.clip();pg.drawImage(card.ink,0,0);pg.restore();
   if(reveal>0){
    const top=Math.floor(card.secretBox.minY);
    pg.save();pg.beginPath();pg.rect(0,top,W*reveal,H-top);pg.clip();pg.drawImage(card.ink,0,0);pg.restore();
   }
   g.shadowColor='#061211ba';g.shadowBlur=28;g.shadowOffsetY=13;
   g.drawImage(paper,-cw*squash/2,-ch/2,cw*squash,ch);
  g.restore();snowfall(ms,true);
 }
 frame(0);
 const stream=canvas.captureStream(30);
 try{
  let recorder,pending;
  for(const mimeType of formats){
   try{
    const candidate=new ctor(stream,{mimeType,videoBitsPerSecond:3200000});
    const chunks=[];
    candidate.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
    candidate.start(250);
    recorder=candidate;pending=chunks;break;
   }catch{}
  }
  if(!recorder)throw Error('unsupported');
  return await new Promise((resolve,reject)=>{
   let raf=0,start,finished=false,deadline,last=-100;
   function dispose(){
    cancelAnimationFrame(raf);clearTimeout(deadline);
    signal.removeEventListener('abort',abort);document.removeEventListener('visibilitychange',visibility);
   }
   function fail(err){
    if(finished)return;
    finished=true;dispose();
    if(recorder.state!=='inactive')recorder.stop();
    reject(err);
   }
   const abort=()=>fail(new DOMException('Cancelled','AbortError'));
   const visibility=()=>{if(document.hidden)fail(Error('background'))};
   recorder.onerror=()=>fail(Error('encoding'));
   recorder.onstop=()=>{
    if(finished)return;
    finished=true;dispose();
    const type=(recorder.mimeType||pending[0]?.type||'').split(';')[0];
    if(!pending.length||!/^video\/(mp4|webm)$/.test(type)){reject(Error('encoding'));return}
    resolve(new Blob(pending,{type}));
   };
   signal.addEventListener('abort',abort,{once:true});
   document.addEventListener('visibilitychange',visibility);
   function tick(now){
    if(finished)return;
    if(start==null)start=now;
    const elapsed=now-start;
    try{
     if(elapsed-last>=1000/34||elapsed>=plan.duration){
      frame(Math.min(elapsed,plan.duration));last=elapsed;progress(Math.min(100,Math.round(100*elapsed/plan.duration)));
     }
     if(elapsed>=plan.duration){if(recorder.state!=='inactive')recorder.stop();return}
     raf=requestAnimationFrame(tick);
    }catch(e){fail(e)}
   }
   deadline=setTimeout(()=>fail(Error('encoding')),plan.duration+10000);
   if(signal.aborted){abort();return}
   if(document.hidden){visibility();return}
   raf=requestAnimationFrame(tick);
  });
 }finally{
  for(const track of stream.getTracks())track.stop();
  animator?.();
  if(animator)animator.canvas.width=1;
  paper.width=canvas.width=1;
 }
}
