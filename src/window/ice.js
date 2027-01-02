// The ice is its own layer between the courtyard and the paper. Heat is
// transient and never enters a shared layout. Work stops after the pane heals.
function frostedPane(target,reduce){
 const dim=target.width,ctx=target.getContext('2d');
 const surface=makeCanvas(dim),glass=surface.getContext('2d');
 const crystals=makeCanvas(dim),f=crystals.getContext('2d');
 const brush=makeCanvas(128),heat=brush.getContext('2d');
 const unit=dim/1000;
 let seed=20270206;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 let hot=[],drops=[],trails=[],timer=0,last=null,enabled=false,stamp=0;
 const glow=heat.createRadialGradient(64,64,4,64,64,64);
 for(const [d,a] of [[0,1],[.5,.99],[.72,.82],[.88,.32],[1,0]])glow.addColorStop(d,'rgba(0,0,0,'+a+')');
 heat.fillStyle=glow;heat.fillRect(0,0,128,128);
 function windowShape(g){
  // The new courtyard fills the glass all the way out to the four edges.
  g.beginPath();g.rect(0,0,1000,1000);g.clip()
 }
 function branch(x,y,a,length,depth){
  const count=depth===2?9:depth===1?5:3;
  let xx=x,yy=y;
  f.strokeStyle=depth===2?'#fffefaef':'#f7fdffe0';
  f.lineWidth=(depth===2?1.7:depth===1?1:.73);
  f.beginPath();f.moveTo(x,y);
  const tips=[];
  for(let i=1;i<=count;i++){
   a+=(rand()-.5)*.16;
   xx+=Math.cos(a)*length/count;yy+=Math.sin(a)*length/count;
   f.lineTo(xx,yy);
   if(depth&&i<count){
    for(const sign of [-1,1])if(rand()>.24){
     tips.push([xx,yy,a+sign*(.57+.38*rand()),length*(1-i/(count+1))*(.21+rand()*.48),depth-1])
    }
   }
  }
  f.stroke();
  for(const tip of tips)branch(...tip)
 }
 function texture(){
  f.save();f.scale(unit,unit);windowShape(f);
  for(let i=0;i<149;i++){
   const wall=i%4,t=rand(),x=wall<2?1000*t:wall===2?0:1000,y=wall>=2?1000*t:wall===0?0:1000;
   const az=[Math.PI/2,-Math.PI/2,0,Math.PI][wall]+(rand()-.5)*1.85;
   const size=34+rand()**1.7*(t<.23||t>.77?180:94);
   f.globalAlpha=.35+rand()*.5;
   branch(x,y,az,size,2)
  }
  for(let i=0;i<6000;i++){
   const x=rand()*1000,y=rand()*1000;
   if(Math.min(x,1000-x,y,1000-y)>rand()**2*310+30)continue;
   f.globalAlpha=rand()*.9;f.fillStyle='#faffff';
   f.beginPath();f.arc(x,y,.5+rand()**2*1.85,0,Math.PI*2);f.fill()
  }
  f.restore()
 }
 texture();
 // The cloth leaves a broad clear sweep across the middle. The fine wet
 // ridges belong to the ice, so a second wipe can clear those marks too.
 function wipedGlass(g,night){
  g.save();g.scale(unit,unit);
  const swipes=[[158,457,433,205,769,204],[219,521,500,336,800,279],
   [201,611,485,430,770,389],[235,663,516,549,723,481]];
  for(const [x,y,cx,cy,ex,ey] of swipes){
   const trace=(d,inset,width,alpha)=>{
    const i=inset/(ex-x);
    g.beginPath();
    g.moveTo(x+inset,y+d+(cy-y)*i*1.88);
    g.quadraticCurveTo(cx,cy+d,ex-inset*.73,ey+d+(cy-ey)*i*1.35);
    g.globalAlpha=alpha;g.lineWidth=width;g.stroke()
   };
   g.globalCompositeOperation='destination-out';g.lineCap='round';
   trace(0,41,112,.46);trace(-7,37,89,.37);
   g.lineCap='butt';
   for(let i=0;i<55;i++)trace(rand()*118-59,rand()*74,1+rand()*5,.28+rand()*.38);
   g.globalCompositeOperation='source-over';
   g.strokeStyle=night?'#c6e3f6':'#49637a';
   for(let i=0;i<42;i++){
    const offset=(rand()-.5)*118;
    trace(offset,2+rand()*139,.7+rand()*2.7,.03+rand()*.069)
   }
   g.strokeStyle='#ffffff';
   for(let i=0;i<19;i++)trace(rand()*119-60,rand()*133,.7+rand()*1.8,.09+rand()*.18)
  }
  // Small rivulets below the wipe catch light on one side of each bead.
  for(const [x,y,l] of [[278,564,160],[354,575,71],[703,494,158],[737,428,70]]){
   g.lineCap='round';
   for(const side of [-1,1]){
    g.strokeStyle=side<0?'#3d5773':'#fff';g.globalAlpha=side<0?.17:.56;
    g.lineWidth=2.4;g.beginPath();g.moveTo(x+1.5*side,y);
    g.bezierCurveTo(x+6+side,y+l*.33,x-6+side,y+l*.7,x+side*2,y+l);
    g.stroke()
   }
   g.globalAlpha=.5;g.fillStyle='#effaff';
   g.beginPath();g.ellipse(x,y+l,3,5,0,0,Math.PI*2);g.fill()
  }
  g.restore()
 }
 function prepare(photo,night,on){
  reset();enabled=on;
  glass.clearRect(0,0,dim,dim);
  if(!on||!photo.naturalWidth)return;
  glass.save();glass.scale(unit,unit);windowShape(glass);
  // A lightly diffused copy of the view gives clearing the glass a visible
  // change in focus even in the bright center. iOS also gets the noise layer.
  glass.drawImage(photo,0,0,1000,1000);
  glass.filter='blur(4px)';glass.drawImage(photo,0,0,1000,1000);
  glass.filter='none';glass.fillStyle=night?'#b4cfe947':'#f0f5f990';glass.fillRect(0,0,1000,1000);
  glass.restore();
  const pixels=glass.getImageData(0,0,dim,dim),d=pixels.data;
  for(let y=0;y<dim;y++)for(let x=0;x<dim;x++){
   const j=(y*dim+x)*4;if(!d[j+3])continue;
   const dx=x/unit,dy=y/unit;
   const edge=Math.max(0,Math.min(dx,1000-dx,dy,1000-dy)+10*Math.sin((dy+dx)/19)+6*Math.cos((dx-dy)/7));
   const alpha=(night?.25:.48)+.32*Math.exp(-edge/90)+.07*rand()+.035*Math.sin(dx*.018+dy*.05);
   const grain=(rand()+rand()-1)*12;
   for(let k=0;k<3;k++)d[j+k]+=grain;
   d[j+3]*=alpha
  }
  glass.putImageData(pixels,0,0);wipedGlass(glass,night);
  glass.drawImage(crystals,0,0);ctx.drawImage(surface,0,0)
 }
 function reset(){
  hot=[];drops=[];trails=[];last=null;cancelAnimationFrame(timer);timer=0;stamp=0;ctx.clearRect(0,0,dim,dim)
 }
 function bead(x,y,r,t){
  drops.push({x,y,r,start:t,speed:(r/4)**2*(8+rand()*17)});
  if(drops.length>48)drops.shift()
 }
 function warm(x,y,press=false){
  if(!enabled||!Number.isFinite(x+y))return;
  const now=performance.now(),radius=press?91:75;
  const dist=last?Math.hypot(x-last.x,y-last.y):Infinity;
  if(dist<6&&last.press===press)return;
  // Moving cools the previous spot. A resting hand keeps one patch clear.
  release(now);
  const n=last&&now-last.t<140&&dist<390?Math.max(1,Math.ceil(dist/17)):1;
  // Slightly offset streaks leave a brushed edge along the actual wipe.
  if(n>1&&last){
   trails.push({x0:last.x,y0:last.y,x,y,r:radius,t:now});
   if(trails.length>72)trails.shift()
  }
  for(let i=1;i<=n;i++){
   const px=last?last.x+(x-last.x)*i/n:x,py=last?last.y+(y-last.y)*i/n:y;
   hot.push({x:px,y:py,t:now,r:radius,placed:now});
   if(!reduce.matches&&(i===1&&press&&!last||rand()<.32)){
    const dir=rand()*Math.PI*2;
    bead(px+Math.cos(dir)*radius*.64,py+Math.sin(dir)*radius*.64,1.7+rand()*3.4,now)
   }
  }
  if(hot.length>260)hot.splice(0,hot.length-260);
  last={x,y,t:now,press,spot:hot[hot.length-1]};
  if(!timer)frame(now)
 }
 function release(now){
  const p=last?.spot;
  if(!p)return;
  p.t=now;
  p.r*=1+.38*Math.min(1,(now-p.placed)/1450)
 }
 function leave(){
  release(performance.now());last=null;
  if(enabled&&hot.length&&!timer)timer=requestAnimationFrame(frame)
 }
 function frame(now){
  timer=0;
  if(!enabled)return;
  if(now-stamp<30&&hot.length){timer=requestAnimationFrame(frame);return}
  stamp=now;ctx.clearRect(0,0,dim,dim);ctx.drawImage(surface,0,0);
  ctx.save();ctx.scale(unit,unit);ctx.globalCompositeOperation='destination-out';
  hot=hot.filter(p=>p===last?.spot||now-p.t<6000);
  for(const p of hot){
   const age=p===last?.spot?0:now-p.t;
   const fade=Math.min(1,(6000-age)/3600);
   const hold=p===last?.spot?1+.38*Math.min(1,(now-p.placed)/1450):1;
   const r=p.r*hold*(.64+.36*fade)*(reduce.matches?1:.7+.3*Math.min(1,(now-p.placed)/190));
   ctx.globalAlpha=fade*fade;
   ctx.drawImage(brush,p.x-r,p.y-r,r*2,r*2)
  }
  trails=trails.filter(p=>now-p.t<4600);
  for(const p of trails){
   const theta=Math.atan2(p.y-p.y0,p.x-p.x0);
   const dx=Math.sin(theta)*p.r,dy=-Math.cos(theta)*p.r;
   ctx.lineCap='round';ctx.globalAlpha=.48*Math.min(1,(4600-now+p.t)/2800);
   for(const v of [-.98,-.93,-.87,.88,.92,.985]){
    ctx.lineWidth=Math.abs(v)>.96?1.4:3;
    ctx.beginPath();ctx.moveTo(p.x0+dx*v,p.y0+dy*v);ctx.lineTo(p.x+dx*v,p.y+dy*v);ctx.stroke()
   }
  }
  ctx.globalCompositeOperation='source-over';windowShape(ctx);
  drops=drops.filter(p=>now-p.start<3950);
  for(const p of drops){
   const t=Math.max(0,(now-p.start)/1000),y=p.y+p.speed*Math.max(0,t-.35)**1.36,r=p.r;
   ctx.globalAlpha=Math.max(0,Math.min(1,t*6,(3.95-t)*.75));
   const lens=ctx.createLinearGradient(p.x,y-r,p.x,y+1.5*r);
   lens.addColorStop(0,'#304e68a8');lens.addColorStop(.4,'#fdfefe29');lens.addColorStop(.94,'#faffffed');
   ctx.beginPath();ctx.ellipse(p.x,y,r,r*1.29,0,0,Math.PI*2);ctx.fillStyle=lens;ctx.fill();
   ctx.beginPath();ctx.arc(p.x-r*.3,y-r*.48,r*.31,0,Math.PI*2);ctx.fillStyle='white';ctx.fill()
  }
  ctx.restore();
  if(hot.length>(last?1:0)||drops.length||(last&&now-last.t<1450))timer=requestAnimationFrame(frame)
 }
 return {prepare,warm,still:surface,leave}
}
