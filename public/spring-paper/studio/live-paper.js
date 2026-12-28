/* Each moving surface is a masked piece of the actual cut sheet.
   Work in paper units (-300..300). Z points out of the page. */
(() => {
 'use strict';
 const {sin,cos,PI}=Math, tau=2*PI;
 function smooth(a,b,t){
  const f=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return f*f*(3-2*f)
 }
 function envelope(a,b,c,d,t){return smooth(a,b,t)*(1-smooth(c,d,t))}
 function make(width,height){
  const sheet=document.createElement('canvas');
  sheet.width=Math.ceil(width);sheet.height=Math.ceil(height);
  return sheet
 }
 // Cache a small texture per articulated surface. Nothing reads pixel buffers during flight.
 function patch(src,box,bearing,side,origin,clip){
  const [x,y,w,h]=box, paper=make(w*1.5,h*1.5),g=paper.getContext('2d');
  g.save();g.scale(paper.width/w,paper.height/h);
  g.translate(-x,-y);clip(g);
  g.translate(0,origin);g.scale(side,1);g.rotate(-bearing);
  g.drawImage(src,-300,-300,600,600);g.restore();
  const shade=make(w*.28,h*.28),s=shade.getContext('2d');
  s.drawImage(paper,0,0,shade.width,shade.height);
  s.globalCompositeOperation='source-in';s.fillStyle='#601b08';s.fillRect(0,0,shade.width,shade.height);
  // The gold rim follows both the outline and all holes. It glints only on raised paper.
  const gilt=make(w,h),v=gilt.getContext('2d');
  v.drawImage(paper,0,0,w,h);v.globalCompositeOperation='source-in';
  v.fillStyle='#ffde86';v.fillRect(0,0,w,h);
  v.globalCompositeOperation='destination-out';v.globalAlpha=.83;
  v.drawImage(paper,2,2,w,h);
  return {paper,gilt,shade,x,y,w,h}
 }
 // Orthographic camera. The local basis rotates about the paper's spine, then
 // banks into the flight path. A separate yaw for each wing produces foreshortening.
 function pose(x,y,z,s,roll,yaw,pitch){
  const u=cos(roll),v=sin(roll),a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch);
  return {x,y,z,
   ex:[u*a*s,v*a*s,-b*s],
   ey:[(u*b*d-v*c)*s,(v*b*d+u*c)*s,a*d*s],
   ez:[(u*b*c+v*d)*s,(v*b*c-u*d)*s,a*c*s]}
 }
 function surface(list,texture,p,originX=0,side=1,flap=0,shine=0,opacity=1,layer=0){
  if(opacity<=.001)return;
  const ca=cos(flap)*side,sa=sin(flap);
  const vx=p.ex.map((x,i)=>x*ca+p.ez[i]*sa);
  const X=p.x+originX*(side*p.ex[0]-vx[0]),Y=p.y+originX*(side*p.ex[1]-vx[1]);
  const z=p.z+originX*(side*p.ex[2]-vx[2]);
  list.push({texture,layer,shine,opacity,x:X,y:Y,z,vx,vy:p.ey})
 }
 function paint(g,items){
  const dx=.13,dy=.27;
  // Project the animated silhouette on the underlying paper. Tilt changes the
  // penumbra and the distance between the wingtip and its shadow.
  for(const q of items){
   const {x,y,w,h,shade}=q.texture, [a,b,c]=q.vx,[d,e,f]=q.vy;
   g.save();
   g.transform(a+c*dx,b+c*dy,d+f*dx,e+f*dy,q.x+q.z*dx+1,q.y+q.z*dy+4);
   const softness=Math.min(8,Math.max(.45,.051*(q.z+c*(x+w*.5)+f*(y+h*.5))));
   g.globalAlpha=.048*q.opacity;
   for(const [i,j] of [[0,-1],[-1,0],[1,0],[0,1]])g.drawImage(shade,x+i*softness,y+j*softness,w,h);
   g.restore()
  }
  items.sort((a,b)=>a.layer-b.layer);
  for(const q of items){
   const {x,y,w,h,paper,gilt}=q.texture;
   g.save();g.transform(q.vx[0],q.vx[1],q.vy[0],q.vy[1],q.x,q.y);
   g.globalAlpha=q.opacity;g.drawImage(paper,x,y,w,h);
   if(q.shine>.01){
    g.globalAlpha=Math.min(.97,q.shine*q.opacity);g.drawImage(gilt,x,y,w,h)
   }
   g.restore()
  }
 }
 function dust(g,x,y,t,w){
  if(w<=0)return;
  g.save();g.translate(x,y);g.rotate(.6*t);g.scale(w,w);
  g.fillStyle='#cf8f2c';g.beginPath();g.moveTo(0,-1.25);
  g.quadraticCurveTo(.09,-.12,.82,0);g.quadraticCurveTo(.07,.15,0,1.25);
  g.quadraticCurveTo(-.06,.11,-.82,0);g.quadraticCurveTo(-.05,-.1,0,-1.25);
  g.fill();g.fillStyle='#fff4b8';g.beginPath();g.arc(0,0,.26,0,tau);g.fill();g.restore()
 }
 function butterfly(src,many){
  // A quarter is naturally aligned along a diagonal. Turn that butterfly upright
  // to cut the joints, then rotate it into its original quadrant on landing.
  const count=many?4:1,r=many?173:0;
  const spine=many?'M0 -151 H71 L74 -82 L47 -61 L23 -33 Q14 -17 11 7 L11 66 L8 106 L24 140 L19 173 H0Z':
      'M0 -316 H132 V-194 Q63 -159 30 -95 Q19 -37 22 26 L21 80 L28 164 V306 H0Z';
  const split=many?'Q66 8 151 4':'Q88 5 149 14 H310';
  const upper=many?'M11 7 Q14 -17 23 -33 L47 -61 L74 -82 L71 -151 H180 V4 L151 4 Q66 8 11 7Z':
     'M22 26 Q19 -37 30 -95 Q63 -159 132 -194 V-316 H310 V14 H149 Q88 5 22 26Z';
  const lower=many?'M11 7 '+split+' H180 V182 H0 V173 H19 L24 140 L8 106 L11 66Z':
     'M22 26 '+split+' V306 H28 V164 L21 80Z';
  const butterfly=[];
  for(let k=0;k<count;k++){
   const bearing=many?(k+.5)*PI/2:0;
   function part(side,box,path){
    return patch(src,box,bearing,side,r,g=>{
     if(many)g.clip(new Path2D('M0 173 L375 -202 H-375Z'));
     g.clip(new Path2D(path))
    })
   }
   const halves=[-1,1].map(side=>({
    side,
    chest:part(side,many?[-1,-146,80,322]:[-1,-301,135,602],spine),
    upper:part(side,many?[0,-139,170,160]:[0,-300,304,333],upper),
    lower:part(side,many?[0,-4,170,186]:[0,-4,304,306],lower)
   }));
   butterfly.push({k,bearing,halves})
  }
  function position(k,bearing,t){
   const q=Math.max(0,Math.min(1,(t-.035*k)/(1-.035*(count-1))));
   const lift=envelope(.028,.27,.71,.977,q);
   const bend=sin(tau*(q-.06)),turn=cos(tau*q);
   const flutter=tau*(q*(5.05+.72*q)+k*.18);
   const spread=lift*(.48+.51*cos(flutter)),size=1-lift*(many?.265:.343)+.045*lift*sin(flutter-.5);
   const arc=bearing+lift*(.44*bend+.20);
   const radius=many?r+lift*(70+14*sin(k+q*12)):0;
   const x=sin(arc)*radius+(many?0:122*lift*bend);
   const y=-cos(arc)*radius+lift*(many?-16: -65+42*turn)+10*lift*sin(flutter-.75);
   const roll=arc+lift*(many?.48*cos(k*.34+q*tau):.68*cos(q*tau-.67));
   return {x,y,q,size,roll,lift,flutter,spread,bend}
  }
  return (g,t,items)=>{
   for(const {k,bearing,halves} of butterfly){
    const {x,y,size,roll,lift,flutter,spread,bend}=position(k,bearing,t);
    // A trail tied to the actual trajectory of each abdomen, not random screen confetti.
    for(let j=0;j<(many?9:22);j++){
     const p=position(k,bearing,t-.008*j);
     const rad=(many?83:155)*p.size;
     const hue=sin(20*t+j*1.41);
     dust(g,p.x-sin(p.roll)*rad+sin(9*j)*28,p.y+cos(p.roll)*rad+cos(2*j)*18,t+j,Math.max(0,4+4*hue)*p.lift)
    }
    const p=pose(x,y,80*lift,size,roll,lift*(.21*bend+.05*sin(flutter)),lift*(.33+.11*cos(flutter)));
    for(const half of halves){
     const side=half.side,root=many?11:22;
     const angle=1.16*spread+.1*side*lift*bend;
     // The smaller hind wing trails the main wing by a fraction of each beat.
     const tail=lift*(.45+.48*cos(flutter-.56));
     surface(items,half.lower,p,root,side,tail,Math.abs(tail)*.66,1,1);
     surface(items,half.upper,p,root,side,angle,Math.abs(angle)*.7,1,2);
     surface(items,half.chest,p,0,side,0,lift*.5,1,3)
    }
   }
  }
 }
 function petals(src,design){
  const isDIY=design.v===1&&design.i===6,kind=design.i;
  const flower=!isDIY&&[1,6,7,8,12,13].includes(kind);
  const n=isDIY?design.n:(kind===8?16:8);
  const center=flower?36:0;
  const offset=flower?0:PI/n;
  const pieces=[];
  for(let i=0;i<n;i++){
   const bearing=offset+tau*i/n;
   const outer=isDIY?428:314;
   const half=Math.ceil(Math.sin(PI/n)*outer)+3;
   const tile=patch(src,[-half,-outer,2*half,outer+4],bearing,1,0,g=>{
    g.beginPath();g.moveTo(0,0);g.arc(0,0,outer,-PI/2-PI/n-.002,-PI/2+PI/n+.002);g.closePath();
    g.clip();if(center){g.beginPath();g.rect(-half,-outer,2*half,outer+4);g.moveTo(center-1,0);g.arc(0,0,center-1,0,tau,true)}
    if(center)g.clip('evenodd')
   });
   pieces.push({bearing,i,tile})
  }
  let core;
  if(center)core=patch(src,[-40,-40,80,80],0,1,0,g=>{
   g.beginPath();g.arc(0,0,center+1,0,tau);g.clip()
  });
  return (g,t,items)=>{
   const alive=envelope(0,.24,.7,.965,t);
   const bud=envelope(.025,.215,.253,.78,t);
   if(flower){
    // Gold pollen drifts from the corolla as the outer row of petals turns over.
    for(let i=0;i<40;i++){
     const a=tau*i/40+t*.4, u=t-.01*(i%14);
     const d=10+(278+47*cos(8*i))*smooth(.21,.81,u);
     dust(g,sin(a)*d,-cos(a)*d,t+i,(5+4*sin(9*i))*envelope(.31,.46,.55,.84,u))
    }
   }
   for(const p of pieces){
    const {bearing,i,tile}=p;
    const stagger=(i%n)/n;
    if(flower){
     // Three concentric rows, with a short lag between neighbouring petals.
     // The two smaller rows use the very same perforated pieces as the outer row.
     for(let row=0;row<3;row++){
      const delay=row*.134+stagger*.096+(i%2)*.027;
      const open=smooth(.152+delay,.565+delay,t);
      const raised=smooth(.008,.205,t)*(1-open),bounce=sin(open*PI);
      const opacity=row===2?1:envelope(.015,.195,.61+row*.11,.815+row*.11,t);
      const size=[.43,.705,1][row]*(1+.085*bounce-.095*raised);
      const angle=bearing+(row-2)*PI/n+raised*.3+bounce*.075;
      const bow=(row===2?1.27:1.12)*raised;
      const twist=raised*.36+sin(PI*open)*.22;
      const base=pose(0,0,raised*16,size,angle,twist,-bow);
      surface(items,tile,base,0,1,0,Math.min(.98,(2-row)*.37+.67*raised+.6*bounce),opacity,2-row)
     }
    }else{
     // Free cuts open on their actual creases, with the exact holes the player made.
     const u=t-.11*stagger, f=envelope(.02,.26,.28,.70,u);
     const wave=sin(smooth(.22,.81,u)*PI);
     const tilt=(isDIY?1.065:.43)*f;
     const angle=bearing+f*.12+wave*(isDIY?.08:.035);
     const base=pose(0,0,12*f,1+wave*.05,angle,(i%2?.29:-.29)*f,-tilt);
     surface(items,tile,base,0,1,0,.75*f+.36*wave)
    }
   }
   if(core)surface(items,core,pose(0,0,22*bud,1+.55*alive,tau*.25*bud,0,0),0,1,0,alive,1,5)
  }
 }
 function scene(src,design){
  const wings=design.i===0||design.v===2&&design.i===9;
  const draw=wings?butterfly(src,design.i===9):petals(src,design);
  return (g,t)=>{
   const items=[];draw(g,t,items);paint(g,items);
   if([1,8,12,13].includes(design.i)){
    const lift=envelope(.024,.27,.67,.92,t);
    if(lift>0){
     g.save();g.scale(lift,lift);g.rotate(lift*.72);
     for(let i=0;i<16;i++){
      g.rotate(PI/8);
      const reach=(i%2?28:38)+sin(t*14+i*.4)*5;
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(5,-15,0,-reach);
      g.strokeStyle='#ffcb67';g.lineWidth=1.5;g.stroke();
      g.beginPath();g.arc(0,-reach,i%2?3:4.5,0,tau);
      g.fillStyle=i%2?'#ffeabe':'#ffbf5d';g.fill();
     }
     g.fillStyle='#ffda7b';g.beginPath();g.arc(0,0,11,0,tau);g.fill();
     g.fillStyle='#fff3bd';g.beginPath();g.arc(-2,-2,5,0,tau);g.fill();
     g.restore()
    }
   }
  }
 }
 window.livePaper=({stage,still,source,design,finish})=>{
  const width=stage.getBoundingClientRect().width;
  if(!width||reduce.matches){finish();return ()=>{}}
  const size=Math.min(1120,Math.ceil(width*1.4*Math.min(2,devicePixelRatio||1)));
  const overlay=make(size,size),g=overlay.getContext('2d');
  let draw=scene(source,design);
  const duration=(design.i===0||design.i===9)?3540:3140;
  overlay.className='paper-performance';overlay.setAttribute('aria-hidden','true');
  stage.append(overlay);stage.classList.add('performing');
  let raf=0,start=0,ended=false;
  function end(complete){
   if(ended)return;
   ended=true;draw=null;cancelAnimationFrame(raf);overlay.remove();
   overlay.width=overlay.height=1;still.style.opacity='';stage.classList.remove('performing');
   if(complete)finish()
  }
  function frame(now){
   if(!start)start=now;
   const t=(now-start)/duration;
   if(reduce.matches||t>=1||!stage.isConnected){end(true);return}
   try{
    const alpha=envelope(0,.036,.95,1,t);
    still.style.opacity=String(1-alpha);overlay.style.opacity=String(alpha);
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,size,size);
    g.setTransform(size/840,0,0,size/840,size/2,size/2);
    draw(g,t);
    raf=requestAnimationFrame(frame)
   }catch{end(true)}
  }
  raf=requestAnimationFrame(frame);
  return ()=>end(false)
 }
})();
// A carved 吉祥 seal drawn as paths, so it also prints on systems without Chinese fonts.
window.paperSeal=(g,x,y)=>{
 g.save();g.translate(x,y);g.rotate(-.145);
 g.lineWidth=4;g.strokeStyle='#ba2a1d';g.lineJoin='round';g.lineCap='square';
 g.stroke(new Path2D('M-28 -54 L26 -54 Q31 -53 31 -49 L30 51 L-27 53 Q-31 52 -31 48 L-31 -49 Z'));
 g.stroke(new Path2D('M-21 -37 L21 -37 M0 -45 L0 -27 M-17 -27 L17 -27 M-17 -5 L-17 -19 L17 -19 L17 -5 Z M-20 4 L-14 10 M-22 15 L-10 15 Q-13 24 -23 32 M-15 24 L-15 43 M-14 25 L-8 31 M-3 4 L2 11 M18 3 L14 11 M-5 14 L21 14 M-3 23 L20 23 M-5 32 L22 32 M8 14 L8 44'));
 g.restore()
};
