(() => {
'use strict';
const canvas=document.createElement('canvas');
canvas.id='snow-canvas';
canvas.setAttribute('aria-hidden','true');
document.body.prepend(canvas);
const ctx=canvas.getContext('2d');
if(!ctx)return;
const homeScreen=location.pathname==='/'?document.getElementById('screen-hero'):null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const root=document.documentElement;
const palette={
 night:{far:'rgba(24,68,52,.42)',near:'rgba(13,42,32,.88)',ridge:'rgba(57,103,81,.56)',detail:'rgba(106,154,131,.18)',snow:'rgba(250,245,232,.78)',flake:'rgb(247,244,228)',glow:'#fff0bf',fog:'rgba(9,30,22,.88)',mist:'rgba(72,125,108,.09)'},
 day:{far:'rgba(195,211,200,.48)',near:'rgba(156,178,163,.72)',ridge:'rgba(172,195,181,.88)',detail:'rgba(101,139,120,.23)',snow:'rgba(255,255,255,.92)',flake:'rgb(101,143,124)',glow:'#ffffff',fog:'rgba(244,236,220,.88)',mist:'rgba(245,244,224,.26)'}
};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const bleed=18, band=148, cap=5.8;
let W=0,H=0,D=1,N=0,p,far,near,profile,depth,flakes=[],sparks=[],dust=[];
let raf=0,last=0,t=0,shake=null,nearShift=0,farShift=0,goal=0,resizeRaf=0;
let fog,mist;
function seed(value){
 return ()=>{value=(Math.imul(1664525,value)+1013904223)>>>0;return value/4294967296;};
}
// Each tier curls down near its outer tip, then tapers back into the trunk.
const tiers=[
 [.20,.36,.105,.31],[.35,.53,.202,.46],[.49,.70,.304,.61],[.64,.90,.415,.79]
];
function outline(tree){
 const {x,h,b,w,lean,phase,crown}=tree;
 const pt=(side,xn,y)=>[x+lean*(1-y)+side*w*xn,b-h+h*y];
 function side(s){
  const points=[pt(s,0,0)];let cur=points[0];
  const shoulder=s===1?.91+.16*Math.sin(phase):.97+.15*Math.cos(phase*1.2);
  const curve=(c1,c2,end,steps=6)=>{
   for(let j=1;j<=steps;j++){const f=j/steps,a=1-f;points.push([
    a*a*a*cur[0]+3*a*a*f*c1[0]+3*a*f*f*c2[0]+f*f*f*end[0],
    a*a*a*cur[1]+3*a*a*f*c1[1]+3*a*f*f*c2[1]+f*f*f*end[1]
   ]);}
   cur=end;
  };
  tiers.forEach(([join,tip,reach,returnY],i)=>{
   const skew=Math.sin(phase+i*1.9+s)*.043;
   const wide=reach*shoulder*(1+.19*Math.cos(phase+i*2+s))*(.94+crown*(3-i)*.10);
   curve(pt(s,wide*.28,join-.09),pt(s,wide*.65,tip-.079+skew),pt(s,wide*.94,tip+skew));
   curve(pt(s,wide*1.09,tip+.025+skew),pt(s,wide*.78,tip+.057+skew),pt(s,wide*.58,tip+.015+skew),4);
   curve(pt(s,wide*.45,returnY+.04),pt(s,wide*.30,returnY),pt(s,wide*.26,returnY),4);
  });
  points.push(pt(s,.065,.965),pt(s,.046,1.06));return points;
 }
 return [...side(1),...side(-1).reverse()];
}
function silhouette(points){
 const path=new Path2D();
 points.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));
 path.closePath();return path;
}
function trace(points){
 for(let i=0;i<points.length;i++){
  let [a,u]=points[i],[b,v]=points[(i+1)%points.length];
  if(b<a){[a,b]=[b,a];[u,v]=[v,u];}
  if(b-a<.01){const k=Math.round(a);if(k>=0&&k<N)profile[k]=Math.min(profile[k],u,v);continue;}
  for(let k=Math.max(0,Math.ceil(a));k<=Math.min(N-1,Math.floor(b));k++){
   profile[k]=Math.min(profile[k],u+(v-u)*(k-a)/(b-a));
  }
 }
}
function layer(isNear){
 const sheet=document.createElement('canvas');
 sheet.width=Math.ceil(N*D);sheet.height=Math.ceil(band*D);
 const c=sheet.getContext('2d');c.setTransform(D,0,0,D,0,0);
 const rng=seed(isNear?10587:34217), mobile=W<520, scale=mobile?.85:1, trees=[];
 let x=-18;
 while(x<N+28){
  const side=Math.pow(Math.abs(clamp((x-bleed)/W,0,1)*2-1),1.85);
  const clustered=.5+.5*Math.sin(x*.092+side*4+(isNear?1:6));
  const height=(isNear?44:38)+(isNear?73:62)*side+(rng()-.24)*(isNear?16:24)+clustered*side*11;
  const crown=rng(),h=clamp(height*scale*(rng()<.26?.76:1),31,129),width=h*(.66+crown*.50);
  trees.push({x,h,w:width,b:band+1+rng()*7,lean:(rng()-.48)*h*.17,phase:rng()*17,crown});
  x+=Math.max(mobile?12:15,width*(.34+rng()*.42)+(clustered<.3?8:0));
 }
 const tone=c.createLinearGradient(0,band-125,0,band);
 tone.addColorStop(0,isNear?p.ridge:p.far);tone.addColorStop(.58,isNear?p.near:p.far);tone.addColorStop(1,isNear?p.near:p.far);
 // One compound fill avoids dark seams where nearby tree silhouettes touch.
 const grove=new Path2D();
 for(const tree of trees){const points=outline(tree);grove.addPath(silhouette(points));if(isNear)trace(points);}
 c.fillStyle=tone;c.fill(grove);
 if(isNear){
  c.save();c.clip(grove);c.strokeStyle=p.detail;c.lineWidth=.7;c.lineCap='round';
  for(const tr of trees){
   const y=tr.b-tr.h;c.beginPath();
   tiers.forEach(([join,tip,reach],i)=>{
    for(const side of [-1,1]){
     const mid=tr.x+tr.lean*(1-join),height=y+tr.h*(join+.11), span=tr.w*reach*side;
     c.moveTo(mid,height);c.quadraticCurveTo(mid+span*.55,height+4,mid+span*.77,y+tr.h*(tip+.032));
     for(let k=1;k<=3;k++){
      const frac=.27+k*.12,xx=mid+span*frac,yy=height+(tip-join-.1)*tr.h*frac;
      c.moveTo(xx,yy);c.lineTo(xx+side*(3+i),yy-2-k*.5);
     }
    }
   });
   c.stroke();
  }
  c.restore();
 }
 return sheet;
}
const color=()=>palette[root.dataset.xmasTheme==='day'?'day':'night'];
function makeLandscape(){
 p=color();profile=new Float32Array(N).fill(band);far=layer(false);near=layer(true);
 fog=ctx.createLinearGradient(0,H-55,0,H);
 fog.addColorStop(0,'transparent');fog.addColorStop(.54,p.fog.replace('.88','.32'));fog.addColorStop(1,p.fog);
 mist=ctx.createLinearGradient(0,H-115,0,H-8);
 mist.addColorStop(0,'transparent');mist.addColorStop(.55,p.mist);mist.addColorStop(1,'transparent');
}
function makeFlake(f={},randomY=false){
 f.x=Math.random()*W;f.y=randomY?Math.random()*H:-8-Math.random()*38;
 f.v=21+Math.random()*32;f.vx=(Math.random()-.5)*12;f.phase=Math.random()*6.3;
 f.r=.55+Math.random()*1.35;f.alpha=.22+Math.random()*.49;
 f.classic={gate:Math.random(),r:.8+Math.random()*2.1,alpha:.15+Math.random()*.45,
  vy:(.22+Math.random()*.55)*60,vx:(Math.random()-.5)*.35*60};
 return f;
}
function size(){
 const rect=canvas.getBoundingClientRect();
 const nextW=Math.max(1,Math.round(rect.width)),nextH=Math.max(1,Math.round(rect.height));
 const nextD=Math.min(window.devicePixelRatio||1,2);
 if(nextW===W&&nextH===H&&nextD===D)return;
 const oldW=W,oldH=H,oldDepth=depth;
 W=nextW;H=nextH;D=nextD;N=W+bleed*2;
 canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);
 ctx.setTransform(D,0,0,D,0,0);
 depth=new Float32Array(N).fill(.8);
 if(oldDepth&&Math.abs(oldW-W)<2)depth.set(oldDepth);
 const count=W<520?50:76;
 if(!flakes.length)flakes=Array.from({length:count},()=>makeFlake({},true));
 else{
  flakes.forEach(f=>{f.x*=W/oldW;f.y*=H/oldH;});
  flakes.length=Math.min(flakes.length,count);
  while(flakes.length<count)flakes.push(makeFlake({},true));
 }
 makeLandscape();draw(0);
}
function targetScroll(){
 const span=document.scrollingElement.scrollHeight-root.clientHeight;
 goal=span>0?clamp(window.scrollY/span,0,1):0;
}
const sample=x=>clamp(Math.round(x+bleed-nearShift),0,N-1);
function waver(i){
 if(!shake)return 0;
 const d=Math.abs(i-shake.i)/90,age=t-shake.start;
 return d>=1||age>=.45?0:5.7*Math.sin(age*38)*(1-age/.45)**2*(.5+.5*Math.cos(Math.PI*d));
}
function surface(i){return H-band+profile[i]+waver(i);}
function settle(i,f){
 for(let j=-7;j<=7;j++){
  const k=i+j;
  if(k<0||k>=N||Math.abs(profile[k]-profile[i])>7)continue;
  depth[k]=Math.min(cap,depth[k]+(.55+f.r*.35)*(.5+.5*Math.cos(Math.PI*j/8)));
 }
 if(sparks.length<38)sparks.push({i,age:0,r:f.r});
}
// The old homepage's two smooth cycles, now sharing the forest's collision layer.
function classicSnow(ms,gate){
 const swell=(1-Math.cos(2*Math.PI*ms/20000))/2;
 const gust=(1-Math.cos(2*Math.PI*ms/15600))/2;
 return {size:.68+.74*swell,fade:clamp((.54+.46*swell-gate)/.18,0,1),speed:.48+1.56*gust};
}
function draw(dt){
 t+=dt;
 if(shake&&t-shake.start>=.45)shake=null;
 const quiet=reduced.matches;
 const home=!!homeScreen&&!homeScreen.classList.contains('hidden');
 const ms=t*1000;
 const homeCount=Math.min(60,Math.max(24,Math.floor(W/26)));
 if(!quiet&&dt){
  nearShift+=(goal*8-nearShift)*Math.min(1,dt*7);
  farShift+=(-goal*6-farShift)*Math.min(1,dt*7);
  for(let index=0;index<flakes.length;index++){
   const f=flakes[index],c=f.classic;
   const bell=home?classicSnow(ms,c.gate):null;
   const size=home?c.r*bell.size:f.r;
   if(home){
    f.x+=c.vx*(.65+.35*bell.speed)*dt;f.y+=c.vy*bell.speed*dt;
   }else{
    f.x+=(f.vx+Math.sin(t*1.45+f.phase)*12)*dt;f.y+=f.v*dt;
   }
   if(f.x<-8)f.x=W+8;else if(f.x>W+8)f.x=-8;
   const i=sample(f.x);
   if(profile[i]<band-5&&f.y+size>=surface(i)-depth[i]){
    if(!home||(index<homeCount&&bell.fade>.1))settle(i,home?{r:size}:f);
    makeFlake(f);
   }else if(f.y>H+5)makeFlake(f);
  }
 }
 ctx.clearRect(0,0,W,H);
 ctx.drawImage(far,farShift-bleed,H-band,N,band);
 ctx.fillStyle=mist;ctx.fillRect(0,H-115,W,115);
 const left=nearShift-bleed;
 if(!shake)ctx.drawImage(near,left,H-band,N,band);
 else{
  const s=Math.max(0,Math.floor(shake.i-90)),e=Math.min(N,Math.ceil(shake.i+90));
  const strip=(x,end,y)=>{if(end>x)ctx.drawImage(near,x*D,0,(end-x)*D,near.height,left+x,y,end-x,band);};
  strip(0,s,H-band);
  for(let k=s;k<e;k+=2)strip(k,Math.min(k+2,e),H-band+waver(k+1));
  strip(e,N,H-band);
 }
 // Draw separate rounded snow caps, not straight bridges down the tree edges.
 ctx.fillStyle=p.snow;
 for(let k=0;k<N;){
  if(profile[k]>band-12){k++;continue;}
  const start=k;
  while(k+1<N&&profile[k+1]<band-12&&Math.abs(profile[k+1]-profile[k])<5.2)k++;
  if(k>start){
   ctx.beginPath();
   for(let i=start;i<=k;i++){
    const shape=quiet?3:depth[i],taper=Math.min(1,(i-start+.65)/2.4,(k-i+.65)/2.4);
    const frost=(.80+.20*Math.sin(i*.29))*((i>start&&Math.abs(profile[i]-profile[i-1])>2.8)?.69:1);
    const x=i+left,y=surface(i)-shape*taper*frost;
    if(i===start)ctx.moveTo(x,y);else ctx.lineTo(x,y);
   }
   for(let i=k;i>=start;i--)ctx.lineTo(i+left,surface(i)+.38);
   ctx.closePath();ctx.fill();
  }
  k++;
 }
 if(!quiet){
  const homeDay=home&&p===palette.day;
  ctx.fillStyle=home?(homeDay?'rgb(184,171,141)':'rgb(251,247,239)'):p.flake;
  for(let i=0;i<(home?homeCount:flakes.length);i++){
   const f=flakes[i];
   if(f.y<0)continue;
   const old=home?classicSnow(ms,f.classic.gate):null;
   const alpha=home?f.classic.alpha*old.fade*(homeDay?.46:1):f.alpha;
   if(alpha<=0)continue;
   ctx.globalAlpha=alpha;ctx.beginPath();ctx.arc(f.x,f.y,home?f.classic.r*old.size:f.r,0,6.284);ctx.fill();
  }
  for(let i=sparks.length-1;i>=0;i--){
   const s=sparks[i];s.age+=dt;
   if(s.age>.35){sparks.splice(i,1);continue;}
   ctx.globalAlpha=(1-s.age/.35)*.43;ctx.fillStyle=p.glow;
   const x=left+s.i,y=surface(s.i)-depth[s.i];
   ctx.beginPath();ctx.ellipse(x,y,2.1+s.r,1+s.r*.48,0,0,6.284);ctx.fill();
  }
  for(let i=dust.length-1;i>=0;i--){
   const s=dust[i];s.age+=dt;
   if(s.age>s.life){dust.splice(i,1);continue;}
   s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=45*dt;
   ctx.globalAlpha=.76*(1-s.age/s.life);
   ctx.fillStyle=p.glow;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,6.284);ctx.fill();
  }
 }
 ctx.globalAlpha=1;ctx.fillStyle=fog;ctx.fillRect(0,H-55,W,55);
}
function tick(ms){
 raf=0;if(document.hidden||reduced.matches)return;
 if(!last||ms-last>=30){draw(last?Math.min(.05,(ms-last)/1000):0);last=ms;}
 raf=requestAnimationFrame(tick);
}
function sync(){
 if(raf)cancelAnimationFrame(raf);
 raf=0;last=0;
 if(reduced.matches){nearShift=farShift=0;shake=null;sparks=[];dust=[];}
 if(document.hidden)return;
 draw(0);
 if(!reduced.matches)raf=requestAnimationFrame(tick);
}
const noShake='button,a,input,select,textarea,summary,label,video,audio,dialog,[role="dialog"],[role="button"],[role="link"],[tabindex],[contenteditable],.stationery-card,.hero-envelope,.heroCoverFan,#hero-wax-shuffle,.card-menu,#editorDock';
document.addEventListener('pointerdown',e=>{
 if(reduced.matches||!e.isPrimary||e.button!==0||document.querySelector('dialog[open]')||
     e.composedPath().some(el=>el instanceof Element&&el.closest(noShake)))return;
 const bounds=canvas.getBoundingClientRect();
 const x=e.clientX-bounds.left,y=e.clientY-bounds.top;
 const i=sample(x);
 if(y<surface(i)-20||y>H||profile[i]>band-12||shake)return;
 shake={i,start:t};
 const eligible=[];
 for(let k=Math.max(0,i-90);k<=Math.min(N-1,i+90);k++){
  if(profile[k]>band-12)continue;
  const w=.5+.5*Math.cos(Math.PI*Math.abs(k-i)/90);
  if(w>.12){
   eligible.push(k);
   depth[k]*=1-.64*w;
  }
 }
 for(let j=0;j<16&&eligible.length;j++){
  const k=eligible[Math.floor(Math.random()*eligible.length)];
  dust.push({x:k+nearShift-bleed,y:surface(k)-depth[k],vx:(Math.random()-.5)*72,vy:-12-Math.random()*45,
   r:.6+Math.random()*1.35,age:0,life:.65+Math.random()*.5});
 }
 if(dust.length>48)dust.splice(0,dust.length-48);
}, {passive:true});
const resized=()=>{if(!resizeRaf)resizeRaf=requestAnimationFrame(()=>{resizeRaf=0;size();targetScroll();});};
window.addEventListener('resize',resized,{passive:true});
window.addEventListener('scroll',targetScroll,{passive:true});
window.visualViewport?.addEventListener('resize',resized,{passive:true});
document.addEventListener('visibilitychange',sync);
reduced.addEventListener('change',sync);
new MutationObserver(()=>{if(color()!==p){makeLandscape();sync();}}).observe(root,{attributes:true,attributeFilter:['data-xmas-theme']});
size();targetScroll();sync();
})();
