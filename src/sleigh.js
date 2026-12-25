// North Pole night mail. Live playback and the movie renderer use the same clock.
// All figures are drawn in the sleigh's local coordinate system, facing right.
const SLEIGH_MS=2600;
function playSleigh(key,exportFrame=null){
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
 const back=exportFrame?accordionBack({...shuffleBackFor(key),color:exportFrame.ink}):revealBack(key);
 if(!g||!back)return null;
 const {sin,cos,PI}=Math,step=accordionRamp,mix=accordionMix;
 const paths=new Map();
 function shape(d,fill,stroke,n=1){
  if(!paths.has(d))paths.set(d,new Path2D(d));
  const path=paths.get(d);
  if(fill){g.fillStyle=fill;g.fill(path)}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=n;g.stroke(path)}
 }
 function oval(x,y,rx,ry,c,tilt=0){
  g.beginPath();g.ellipse(x,y,rx,ry,tilt,0,PI*2);g.fillStyle=c;g.fill();
 }
 function shade(y,h,...colors){
  const grad=g.createLinearGradient(0,y,0,y+h);
  colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));return grad;
 }
 function glow(x,y,r,c){
  const light=g.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,c);light.addColorStop(1,c.slice(0,7)+'00');
  oval(x,y,r,r,light);
 }
 function star(x,y,r){
  g.save();g.translate(x,y);g.scale(r,r);
  shape('M0-1Q.08-.1 .77 0Q.08.1 0 1Q-.08.1-.77 0Q-.08-.1 0-1','#fff3c4');
  g.restore();
 }
 const gilt='#d9b176',cream='#f4e5cc',dark='#392d2a',red='#8f302a';
 function bell(x,y,r){
  oval(x,y,r,r,'#aa5d23');oval(x,y-r*.15,r*.91,r*.84,gilt);
  oval(x-1,y-r*.47,.36*r,.21*r,cream);oval(x,y+r*.43,.22*r,.25*r,'#6c3619');
 }
 // Each leg swings at the shoulder/hip and flexes at the knee or hock.
 function leg(x,y,phase,front,near){
  const angle=sin(phase),fold=(1+cos(phase))*.5;
  const fur=near?'#98623b':'#624534';
  g.save();g.translate(x,y);
  g.rotate((front?-.53:.54)+angle*.84);
  shape('M-12-2 Q-12 14 -4 32 Q0 36 5 31 Q14 5 11-2Z',fur);
  g.translate(0,30);g.rotate((front?1:-1)*(.1+fold*1.22));
  shape('M-5-1 Q-4-6 5-2 L3.7 27H-3Z',fur);
  shape('M-4 21L4 20L4 27L-4 28Z','#e2c79f');
  shape('M-4 27H4L9 35Q6 37-5 36Z',dark);
  g.restore();
 }
 function deer(phase,lead){
  leg(-29,6,phase+1.1,false,false);leg(31,6,phase+3.9,true,false);
  shape('M-38-7Q-57-25-66-23Q-61 0-38 4',cream);
  shape('M-42-11Q-61-19-65-23Q-60-8-41 0','#b5723c');
  shape('M-47 3Q-47-24-12-20C25-14 25-25 36-49L57-39C48-12 58 18 25 23Q8 23-9 17Q-47 30-47 3Z',
   shade(-30,56,'#d5a274','#9e613c','#bb895a'),'#e9c498',1.1);
  shape('M-12 10Q25 17 42-35L55-30Q55-6 45 10Q29 31-12 15Z','#e4c49a');
  for(let n=0;n<22;n++){const x=-40+(n*17%50),y=-17+(n*11%19);shape('M'+x+' '+y+'q3 -1 5 0',null,n%3?'#81513666':'#e3bb8677',.65)}
  leg(-31,5,phase,false,true);leg(30,6,phase+PI,true,true);
  shape('M25-28L55-15L56-5L20-18Z',red,gilt,2);
  bell(48,-8,5);bell(37,-13,4);
  g.save();g.translate(45,-46);g.rotate(.08*sin(phase+.6));
  for(const x of [-13,7]){
   g.save();g.translate(x,0);
   shape('M2-11Q-13-29-11-51M-10-39Q-24-44-24-56M-7-29Q-28-26-35-43M-23-32L-25-40M-10-39L-2-49',null,'#bfb094',2.8);
   g.restore();
  }
  shape('M-8-8Q-24-29-41-19Q-33 2-13 2','#a66e46','#d9b78e',1);
  shape('M-13-5L-35-17Q-28-5-13-5','#d8a281');
  shape('M-18 0Q-19-24 0-24Q15-26 23-6L36-2Q43 14 21 18Q-19 24-18 0Z',
   shade(-23,43,'#dcaf83','#a16d47'),'#deba91',1);
  shape('M24-6Q14-3 8 7Q1 13-10 13Q15 28 33 13Q43 5 36-3Z',cream);
  shape('M16 9Q21 11 26 8',null,'#77503c',1);
  oval(7,-6,2.8,3.4,'#342c29');oval(7.5,-7,.9,1,'#fff2d3');shape('M3-11Q8-14 13-10',null,'#79513b',.75);
  if(lead)glow(35,-3,19,'#d9864880');
  oval(35,-3,5.8,5.0,lead?'#b44b35':'#4b3431');oval(33,-5,1.4,1.1,'#edcfa1');
  g.restore();
 }
 function present(x,y,angle,c){
  g.save();g.translate(x,y);g.rotate(angle);
  g.fillStyle=c;g.fillRect(-22,-24,44,48);g.fillRect(-25,-27,50,12);
  shape('M0 24V-27M-23-17H23',null,gilt,5);
  shape('M0-27C-26-28-13-49 0-27C22-47 22-25 0-27',null,gilt,3.4);g.restore();
 }
 function santa(t){
  const beat=t*PI*8;
  // The waving sleeve and cap move independently of the cabin.
  present(-94,-32,-.32,'#287366');present(-57,-42,.15,'#db6a37');
  shape('M-103 19Q-126-16-101-38Q-89-49-68-41Q-34-37-21 18Z',shade(-44,65,'#a06b46','#64382e'),gilt,2);
  g.save();g.translate(-7,-9);g.rotate(.035*sin(beat));
  shape('M-51 28Q-47-60-8-56Q44-58 55 23Z',shade(-51,82,'#bd4b3e','#752b2c'));
  shape('M-32-47C-89-36-85-78-115-52Q-96-84-65-68Q-51-59-32-57','#a33730');
  g.save();g.translate(-35,-18);g.rotate(.03+.25*sin(beat));
  shape('M-10 10Q-51-9-60-37L-37-50Q-14-26 11-13Z','#a84738','#74342c',1.2);
  g.translate(-49,-43);g.rotate(-.38+.25*sin(beat));
  shape('M-10-3Q-19-21-3-29Q10-32 11-15Q20-23 21-14Q22-6 12-1Z','#315b4b',gilt,1.2);
  oval(0,0,17,8,cream);g.restore();
  // Curled hat, wool trim, spectacles and layered whiskers.
  g.save();g.translate(0,-74+2*sin(beat));g.rotate(-.08+.055*cos(beat));
  oval(-2,3,44,38,'#e7c7a2');
  shape('M-41-20Q-34-62 2-58Q22-56 33-33L39-16Z',shade(-58,44,'#bb4d40','#80332c'));
  shape('M11-53Q-35-80-69-32Q-42-41-20-24Z','#a7473b');
  oval(-66,-31+4*sin(beat),13,13,cream);
  oval(3,1,34,31,'#dfab80');
  shape('M-38-11Q-52-10-38-29Q-8-44 34-28Q49-13 35-10Q4-23-38-11Z',cream);
  oval(-19,9,10,7,'#bd775e');oval(27,8,8,6,'#bd775e');
  shape('M-20-4Q-12-11-6-6M14-6Q23-10 26-4',null,cream,4);
  for(const x of [-11,19]){
   oval(x,1,3,4,dark);oval(x+1,0,1,1,'white');
   g.beginPath();g.arc(x,7,9,0,2*PI);g.strokeStyle='#916849';g.lineWidth=1.6;g.stroke();
  }
  shape('M-36-3Q-30 20-3 15Q26 20 36 3Q50 29 30 38Q24 61-3 57Q-30 64-41 37Q-67 35-70 14Q-51 24-49 2Z',
   shade(0,59,'#f5ecd9','#e8d4af','#bc9f79'));
  for(let i=0;i<16;i++){const x=-42+i*4.8,y=23+Math.sin(i*.43)*5;shape('M'+x+' '+y+'q-2 9 2 17',null,'#967f6450',.7)}
  shape('M-9 22Q9 44 19 20Z','#7d3932');
  shape('M5 14Q-8 6-29 21Q-22 30 4 20Q24 34 37 18Q23 22 5 14Z','#f4e9d3');
  oval(5,11,10,7.5,'#bb7358');oval(3,8,4,1.7,'#e4ad81');
  g.restore();
  shape('M17-14Q40-17 63-30L75-10Q55 11 15 13Z','#92352f');
  oval(70,-18,12,18,cream,-.38);oval(85,-24,15,12,'#2c574b',-.32);oval(82,-32,6,7,'#476c57');
  g.restore();
  // Bent brass runners and the carved, lacquered sleigh.
  shape('M-73 39L-91 76M62 40Q38 76 78 76M-138 70Q-122 76-94 76H83Q142 74 130 46Q122 33 112 47Q110 55 118 54',null,'#b46a2c',8);
  shape('M-73 39L-91 74M62 40Q38 74 78 74M-138 68Q-122 74-94 74H83Q142 72 130 44Q122 31 112 45',null,gilt,4);
  shape('M-134-24Q-110-29-81-10C-16 35 60 24 93-4Q107-19 118-7Q126 1 110 8Q121 2 110-1Q97 53 57 54H-56Q-94 50-107 17Z',
   shade(-25,80,'#b75a46','#923830','#56272b'),gilt,3);
  shape('M-99-2Q-14 54 87 12Q74 45 47 45H-50Q-80 43-99-2Z',null,'#cba16d',1.5);
  shape('M-81 15Q-49 39-29 33M69 25Q52 35 19 35',null,'#c38b5b',1);
  shape('M-77 15Q-58 29-41 21Q-30 13-23 27M78 15Q57 30 40 23Q28 14 23 28',null,'#c6a36f',1.2);
  star(-5,34,10);star(-28,31,4);star(22,34,4);
  for(let i=0;i<13;i++){const x=-65+i*10;shape('M'+x+' 42l3 2',null,'#e6c98870',.7)}
  bell(113,9,6);
 }
 let w,h,sky,job;
 const began=performance.now();
 function frame(ms){
  const t=Math.min(1,Math.max(0,ms/SLEIGH_MS));
  const width=exportFrame?.width??innerWidth,height=exportFrame?.height??innerHeight;
  if(w!==width||h!==height){
   w=width;h=height;
   const ratio=exportFrame?1:Math.min(devicePixelRatio||1,2,Math.sqrt(2300000/(w*h)));
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
   g.setTransform(ratio,0,0,ratio,0,0);g.lineCap=g.lineJoin='round';
   sky=makeSleighSky(w,h,ratio);
  }
  g.clearRect(0,0,w,h);
  const scale=Math.min(w/820,h/540,1.42);
  // Ease into a readable broadside, then climb away, leaving the mail behind.
  function team(q){
   const x=w*(.49+.49*(q-.39)-.76*(1-step(q,-.10,.32))+1.03*step(q,.52,.94));
   const y=h*(.47+.09*(1-step(q,0,.35))-.28*step(q,.45,1))+scale*6*sin(15*q);
   return [x,y];
  }
  const [x,y]=team(t),fade=1-step(t,.74,.99);
  g.save();g.globalAlpha=fade;sky(g,t);
  for(let i=0;i<72;i++){
   const snowY=((i*.32611+t*(.09+.038*(i%6)))%1)*h;
   oval((i*.61803%1)*w+6*sin(8*t+i),snowY,.45+i%3*.35,.45+i%3*.35,'#e8e7ce87');
  }
  if(t<.94){
   for(let i=0;i<45;i++){
    const age=(i*.691+t*3.4)%1,[px,py]=team(t-.21*age);
    const dx=px-(235+age*(i%9)*14)*scale,dy=py+(78+sin(i*16)*42*age+68*age*age)*scale;
    const r=(2+i%7)*scale*(1-age);
    glow(dx,dy,3*r,'#d7b47560');star(dx,dy,r*.7);
   }
   g.save();g.translate(x,y);g.scale(scale,scale);g.rotate(-.05-.27*step(t,.47,.88));
   const stride=t*PI*10,mid=4+10*sin(stride),lead=-13+10*sin(stride+1.7);
   for(const offset of [0,5]){
    g.beginPath();g.moveTo(-78,-30+offset);g.quadraticCurveTo(-19,14+offset,89,mid-16+offset);
    g.quadraticCurveTo(154,4+offset,262,lead-15+offset);
    g.strokeStyle=offset?'#a7392a':gilt;g.lineWidth=offset?2:3;g.stroke();
   }
   g.save();g.translate(-166,0);santa(t);g.restore();
   g.save();g.translate(45,mid);deer(stride,false);g.restore();
   g.save();g.translate(230,lead);deer(stride+1.7,true);g.restore();g.restore();
  }
  g.restore();
  if(t<.48)return;
  const fly=step(t,.48,.97),rise=sin(PI*fly);
  const [sx,sy]=team(.48),cx=mix(sx-139*scale,w/2,fly)+rise*scale*60;
  const cy=mix(sy+18*scale,h/2-27,fly)+Math.min(.17*h,145)*rise;
  const bw=mix(scale*54,Math.min(w*.76,474,h*.5),fly),bh=bw*4/3;
  g.save();g.translate(cx,cy);g.rotate(.35*(1-fly)-rise*.46);g.globalAlpha=step(t,.48,.54);
  glow(0,0,bh*.92,'#e9ca8d70');
  for(let i=0;i<20;i++){
   const a=i*2.4,r=bw*(.71+.14*sin(i*4+t*5));
   star(cos(a)*r,sin(a)*r*1.22,(i%6+5)*rise);
  }
  g.shadowColor='#01080988';g.shadowBlur=24;g.shadowOffsetY=14;
  g.fillStyle=gilt;g.fillRect(2-bw/2,2-bh/2,bw,bh);g.shadowColor='transparent';
  g.drawImage(back,-bw/2,-bh/2,bw,bh);g.restore();
 }
 const stop=()=>{cancelAnimationFrame(job);canvas.remove()};
 stop.back=back;
 if(exportFrame){stop.canvas=canvas;stop.paint=frame;return stop}
 function tick(now){
  if(!document.hidden)frame(now-began);
  if(now-began<SLEIGH_MS)job=requestAnimationFrame(tick);
 }
 canvas.className='sleigh-scene';
 drawStack.append(canvas);tick(began);
 return stop;
}
