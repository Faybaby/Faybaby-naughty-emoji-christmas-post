// The two waves start at the broken seal. Drag slows horizontal travel;
// each piece has its own apex and gravity, independent of screen aspect.
function foilFlight(i,t){
 const side=i%2?1:-1,far=i%5!==0,depth=(i*61%97)/96;
 const reach=far?.22+.35*((i*79%113)/112):.08+.25*depth;
 const peak=.23+.24*((i*47%89)/88);
 const time=t*(2+.8*((i*17%67)/66));
 const drift=.023*Math.sin(i+t*(4+depth*5))*Math.min(1,t*6);
 return {x:.5+side*reach*(1-Math.exp(-4*t))+drift,
  y:.50-peak*time*(2-time)+.034*Math.sin(t*9+i)*t};
}
function playBurstFoil(ice){
 const canvas=document.createElement('canvas');
 const ctx=canvas.getContext('2d');
 if(!ctx)return;
 canvas.className='seal-foil';
 canvas.setAttribute('aria-hidden','true');
 motes.prepend(canvas);
 const count=innerWidth<600?180:288;
 const palette=ice?['#edfaff','#83c8fc','#c6defd','#86bfe5','#fff2c6']:
  ['#f9c45f','#f37176','#83d4b3','#fce4a6','#e3aa53','#f6f0db','#be92c7'];
 const start=performance.now();
 let w=0,h=0;
 function paint(now){
  const ms=(now-start)*ENVELOPE_RATE;
  if(!canvas.isConnected||reduced.matches||ms>2400){canvas.remove();return}
  requestAnimationFrame(paint);
  if(ms<694||document.hidden)return;
  if(w!==innerWidth||h!==innerHeight){
   w=innerWidth;h=innerHeight;
   const dpr=Math.min(devicePixelRatio||1,1.65,Math.sqrt(1700000/(w*h)));
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
   ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  ctx.clearRect(0,0,w,h);
  const unit=Math.min(w,h,800)/600;
  for(let i=0;i<count;i++){
   const delay=696+(i%3?0:248)+i*37%147;
   const t=(ms-delay)/(1170+i*29%234);
   if(t<0||t>=1)continue;
   const {x,y}=foilFlight(i,t);
   const size=(3.8+i*53%82/10)*unit;
   const spin=Math.cos(i+t*(11+i%17)),glint=spin>.91;
   const ribbon=i%4===0;
   ctx.save();
   ctx.translate(w*x,h*y);
   ctx.rotate(i+5*t*(i%2?1:-1));
   ctx.scale(.14+.86*Math.abs(spin),1);
   ctx.globalAlpha=Math.min(1,t*16,(1-t)*4)*(t>.46&&Math.abs(x-.5)<.15?.36:.96);
   ctx.fillStyle=glint?'#fff7db':palette[i%palette.length];
   if(ribbon){
    ctx.beginPath();ctx.moveTo(-.35*size,-size);ctx.quadraticCurveTo(.65*size,0,-.35*size,size);
    ctx.lineTo(.08*size,size);ctx.quadraticCurveTo(1.08*size,0,.08*size,-size);ctx.fill();
   }else if(i%7===0){
    ctx.beginPath();ctx.arc(0,0,size*.38,0,Math.PI*2);ctx.fill();
   }else ctx.fillRect(-size*.31,-size*.5,size*.62,size);
   ctx.restore();
  }
 }
 requestAnimationFrame(paint);
}
