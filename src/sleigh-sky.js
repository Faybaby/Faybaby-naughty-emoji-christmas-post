// Two painted planes. Rebuild only on resize, with the same hills and cottages.
function makeSleighSky(w,h,ratio){
 const u=Math.min(w,h),moonX=.69*w,moonY=.215*h,r=.098*u,drift=.085*u;
 const scale=Math.min(ratio,2,Math.sqrt(1900000/(w*h)));
 let g,seed=12525;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function layer(width,height,y=0){
  const c=document.createElement('canvas');
  c.width=Math.ceil(width*scale);c.height=Math.ceil(height*scale);
  g=c.getContext('2d');g.scale(c.width/width,c.height/height);g.translate(0,-y);
  return c;
 }
 function gradient(p,colors){
  colors.forEach((c,i)=>p.addColorStop(i/(colors.length-1),c));
  return p;
 }
 function dot(x,y,size,c){
  g.fillStyle=c;g.beginPath();g.arc(x,y,size,0,Math.PI*2);g.fill();
 }
 function glow(x,y,size,...colors){
  dot(x,y,size,gradient(g.createRadialGradient(x,y,0,x,y,size),colors));
 }
 function shape(c,...a){
  g.fillStyle=c;g.beginPath();g.moveTo(a[0],a[1]);
  for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);
  g.closePath();g.fill();
 }
 const lights=[];
 const sky=layer(w,h);
 g.fillStyle=gradient(g.createLinearGradient(0,0,0,h),['#07172e','#113451','#125057','#66908b','#234548']);
 g.fillRect(0,0,w,h);
 // Northern lights in translucent washes, with a clear flight path below.
 // A single gradient per strip avoids quantization from stacking faint fills.
 g.save();g.setTransform(1,0,0,1,0,0);
 for(let i=0;i<sky.width;i++){
  const x=i/sky.width;
  const y=(.16+.058*Math.sin(5.9*x+.33)+.012*Math.sin(10*x))*sky.height;
  const alpha=.21+.045*Math.cos(x*15)+.01*Math.sin(x*173);
  const light=g.createLinearGradient(0,y-.23*sky.height,0,y+.047*sky.height);
  light.addColorStop(0,'#3998df00');
  light.addColorStop(.66,'rgba(70,233,196,'+alpha+')');
  light.addColorStop(.83,'rgba(61,231,192,'+alpha*.57+')');
  light.addColorStop(1,'#5eeccd00');
  g.fillStyle=light;g.fillRect(i,0,1,sky.height*.31);
 }
 g.restore();
 for(let i=0;i<Math.min(700,w*h/1150);i++){
  const x=rand()*w,y=rand()*.64*h;
  dot(x,y,.25+rand()*.75,i%3?'#dbfff6a8':'#ffd692cb');
 }
 glow(moonX,moonY,r*3.4,'#ffedb971','#f8dda620','#ffdc8e00');
 for(const n of [1.12,1.26,1.55])dot(moonX,moonY,r*n,'#ffdc9410');
 glow(moonX,moonY,r,'#fffef0','#fff1c2','#f7cc82','#fff7d0');
 for(let i=0;i<38;i++){
  const a=rand()*6.28,d=rand()*.8*r;
  dot(moonX+d*Math.cos(a),moonY+d*Math.sin(a),r*(.02+.1*rand()),'#bf823218');
 }
 for(let j=0;j<2;j++){
  const base=h*(.785+.04*j);
  for(let x=-.14*u;x<w+.3*u;x+=u*(.14+.1*rand())){
   const y=base-u*(.07+rand()*.11+.05*Math.cos(x/w*6.28)),a=(base-y)*1.4;
   shape(j?'#1c444e':'#416171',x-a,base,x,y,x+a,base);
   shape(j?'#295460':'#527582',x-a,base,x,y,x-.1*a,base);
   shape(j?'#689190':'#9eb5b3',x-a*.63,y+a*.45,x,y,x+a*.46,y+.33*a,x+.11*a,y+.13*a,x+.09*a,y+.2*a,x-.04*a,y+.1*a,x-.32*a,y+.3*a,x-.25*a,y+.2*a);
  }
 }
 function pine(x,y,s,far){
  g.save();g.translate(x,y);g.scale(s/100,s/100);
  g.fillStyle='#112931';g.fillRect(-2,-48,4,48);
  for(let j=4;j>=0;j--){
   const b=-67+14*j,a=10+j*3;
   shape(far?'#214349':'#092b34',0,b-33,a*.62,b-12,a,b,a*.52,b-2,a*.65,b+2,-a*.3,b,-a,b+2,-a*.68,b-10);
   if(!far)shape('#85afb7',0,b-33,a*.53,b-15,a*.85,b-6,a*.2,b-11,0,b-9,-a*.25,b-12,-a*.92,b-3);
   shape(far?'#50787d':'#d0e5e4',0,b-33,a*.54,b-14,0,b-21,-a*.3,b-15,-a*.8,b-9);
  }
  g.restore();
 }
 for(let i=0;i<w/u*84;i++)pine(rand()*w,.83*h-rand()*u*.04,(.04+rand()*.102)*u,true);
 function bank(y,height,color){
  g.fillStyle=color;g.beginPath();g.moveTo(0,y);
  g.bezierCurveTo(.32*w,y-height,.77*w,y+height,w+drift,y);
  g.lineTo(w+drift,h);g.lineTo(0,h);g.fill();
 }
 bank(.802*h,.066*u,'#97b7c6');
 function cottage(x,y,s,tower){
  g.save();g.translate(x,y);g.scale(s/60,s/60);
  glow(0,-9,61,'#ffa54472','#ff9b2f00');
  const green=rand()>.57;
  g.fillStyle=green?'#164451':'#613a36';g.fillRect(-22,-23,43,24);
  if(!tower){
   g.fillRect(11,-52,5,22);g.fillStyle='#e4efed';g.fillRect(10,-54,7,3);
   for(let i=0;i<4;i++)dot(13-i*i,-59-i*6,i*1.4+2,'#eff9fa30');
  }
  shape(green?'#276369':'#9c5032',-22,-22,-7,-40,8,-22,8,1,-22,1);
  shape('#1a343f',-28,-20,-8,-44,11,-44,27,-20,6,-20,-8,-36);
  shape('#eff5ec',-29,-20,-9,-47,12,-47,29,-22,8,-22,-8,-40,-23,-21);
  if(tower){
   g.fillStyle='#88503c';g.fillRect(-15,-69,15,28);
   shape('#113a43',-19,-66,-8,-99,4,-66);
   shape('#e4f4f3',-19,-66,-8,-99,-14,-66);
   dot(-8,-99,2.3,'#ffefae');glow(-8,-99,12,'#ffd367ad','#ffd36700');
   dot(-8,-57,4,'#ffdc75');
  }
  for(const a of [-15,-3,14]){
   glow(a,-10,13,'#ffae35ac','#ff8c3100');
   g.fillStyle='#ffeb9b';g.fillRect(a-3,-15,5,9);
   g.fillStyle='#903c2766';g.fillRect(a-1,-15,.8,9);g.fillRect(a-3,-12,5,.85);
   if(a===-15)lights.push([x+a*s/60,y-s/6]);

  }
  dot(-8,-26,2.5,'#ffdb76');
  g.restore();
 }
 for(let i=-1;i<w/u*7;i++)cottage(w*.5+(i-Math.floor(w/u*3.5))*.15*u,.813*h,.107*u,false);
 bank(.841*h,-.056*u,'#ccdfdf');
 for(let i=-Math.ceil(w/u*2);i<=w/u*2;i++){
  cottage(w*.52+i*.225*u,.85*h,(.154+rand()*.06)*u,i===0);
 }
 const front=layer(w+drift,h*.5,h*.5);
 bank(.86*h,.10*u,gradient(g.createLinearGradient(0,.84*h,0,h),['#e4eee9','#86a9bd','#3b6176']));
 for(const side of [0,1]){
  for(let i=0;i<6;i++){
   const d=(.25-i*.045)*u,x=side?w+drift-d:d;
   const base=h*(.89+.012*i),size=(.11+i*.043+rand()*.05)*u;
   pine(x,base,size,false);
   if(i===4)for(let j=0;j<16;j++){
    const tx=x+Math.cos(j*.98)*size*(.03+.007*j),ty=base-size*(.83-j*.04);
    glow(tx,ty,u*.013,'#ffe880ad','#ffb85600');dot(tx,ty,.0027*u,'#fff1a4');
   }
  }
 }
 bank(.956*h,-.093*u,'#48687e');
 return function paintSky(ctx,t){
  ctx.save();
  ctx.drawImage(sky,0,0,w,h);
  const opacity=ctx.globalAlpha;
  ctx.fillStyle='#fffab8';
  lights.forEach(([x,y],i)=>{
   ctx.globalAlpha=opacity*(.45+.4*Math.sin(i*36+10*t));
   ctx.beginPath();ctx.arc(x,y,u*.004,0,Math.PI*2);ctx.fill();
  });
  ctx.globalAlpha=opacity;
  ctx.drawImage(front,-drift*t,.5*h,w+drift,.5*h);
  ctx.fillStyle='#fff2c5';
  for(let i=0;i<20;i++){
   const x=w*(i*.618%1),y=h*(.025+i*.1437%.556);
   const a=(.55+.43*Math.sin(i*8+13*t))*u*.008;
   ctx.fillRect(x-a,y-.45,a*2,.9);ctx.fillRect(x-.45,y-1.4*a,.9,2.8*a);
  }
  ctx.restore();
 };
}
