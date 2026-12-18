// A silent, browser-local clip. It includes the real card art, not a screen recording.
const cardVideoTypes=['video/mp4;codecs=avc1.42001f','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];
const cardVideoLength=8500;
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
function loadCardVideoCover(data){
 if(data.classic||!covers[data.coverIndex])return Promise.resolve(null);
 const image=new Image();image.src=covers[data.coverIndex];
 return image.decode().then(()=>image,()=>null);
}
async function renderCardVideo(data,signal,progress){
 const ctor=globalThis.MediaRecorder;
 const formats=cardVideoFormats(ctor);
 if(!formats.length||!HTMLCanvasElement.prototype.captureStream)throw Error('unsupported');
 const [card,cover]=await Promise.all([makePicture(data,true,false,true),loadCardVideoCover(data)]);
 if(signal.aborted)throw new DOMException('Cancelled','AbortError');
 const W=card.base.width,H=card.base.height,scale=Math.min(1,1180/Math.max(W,H));
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d',{alpha:false});
 const cw=Math.round(W*scale),ch=Math.round(H*scale),margin=Math.round(Math.max(cw,ch)*.06);
 canvas.width=Math.ceil((cw+2*margin)/2)*2;canvas.height=Math.ceil((ch+2*margin)/2)*2;
 const ow=canvas.width,oh=canvas.height;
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
  const {slide,turn,sketch,reveal}=cardVideoProgress(ms);
  g.fillStyle=backdrop;g.fillRect(0,0,ow,oh);snowfall(ms,false);
  g.save();
  g.translate(ow/2,oh/2+(1-slide)*oh*.055);g.rotate(-.035*(1-slide));
  const squash=Math.max(.035,Math.abs(Math.cos(Math.PI*turn)));
  if(turn<.5){
   const h=Math.min(ch*.87,cw*.75),w=h*.75*squash;
   g.shadowColor='#061211ba';g.shadowBlur=25;g.shadowOffsetY=13;
   g.fillStyle=data.classicColor||'#a8293c';
   g.beginPath();g.roundRect(-w/2,-h/2,w,h,Math.min(12,w/4));g.fill();
   g.shadowBlur=0;g.shadowOffsetY=0;
   if(cover)g.drawImage(cover,-w/2,-h/2,w,h);
   else {
    g.strokeStyle='#ffe0a5';g.lineWidth=2;g.stroke();
    g.fillStyle='#f9dfad';g.textAlign='center';g.textBaseline='middle';
    g.font=Math.max(4,Math.round(w*.07))+'px Georgia, serif';g.fillText('NORTH POLE POST',0,0,w*.84);
   }
  }else{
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
  }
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
     if(elapsed-last>=1000/34||elapsed>=cardVideoLength){
      frame(Math.min(elapsed,cardVideoLength));last=elapsed;progress(Math.min(100,Math.round(100*elapsed/cardVideoLength)));
     }
     if(elapsed>=cardVideoLength){if(recorder.state!=='inactive')recorder.stop();return}
     raf=requestAnimationFrame(tick);
    }catch(e){fail(e)}
   }
   deadline=setTimeout(()=>fail(Error('encoding')),18000);
   if(signal.aborted){abort();return}
   if(document.hidden){visibility();return}
   raf=requestAnimationFrame(tick);
  });
 }finally{
  for(const track of stream.getTracks())track.stop();
  paper.width=canvas.width=1;
 }
}
