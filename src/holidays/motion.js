'use strict';
// Choreography runs on the illustrated parts. Never transform a screenshot
// of the card. The print is also the final frame for reduced motion and PNG.
function performHolidayScene(svg){
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const runs=[];
 let end=0;
 const frame=(transform,opacity=1,offset)=>({transform,opacity,...(offset===undefined?{}:{offset})});
 const still=frame('none');
 const turn=deg=>'rotate('+deg+'deg)';
 const move=(x,y)=>'translate('+x+'px,'+y+'px)';
 const spinIn=deg=>[frame(turn(-deg)),frame(turn(deg*.017),1,.88),still];
 const float=(x,y)=>[frame(move(x,y),0),frame(move(-x*.04,-y*.05),1,.77),still];
 const fadeUp=(start,over=1.045)=>[frame('scale('+start+')',0),frame('scale('+over+')',1,.73),still];
 function play(node,frames,delay,duration,easing='cubic-bezier(.27,.02,.19,1)'){
  runs.push(node.animate(frames,{duration,delay,easing,fill:'both'}));
  end=Math.max(end,delay+duration);
 }
 function draw(node,delay,duration){
  for(const pen of node.querySelectorAll('path,line,ellipse,circle,rect')){
   const length=pen.getTotalLength()+1;
   play(pen,[{strokeDasharray:String(length),strokeDashoffset:String(length)},{strokeDasharray:String(length),strokeDashoffset:'0'}],delay,duration);
  }
 }
 if(!reduced.matches&&typeof svg.animate==='function')for(const node of svg.querySelectorAll('[data-act]')){
  const [delay,ms,a]=node.dataset.time.split(' ').map(Number);
  let keys,speed;
  switch(node.dataset.act){
   case 'trace': draw(node,delay,ms);continue;
   case 'rise':keys=float(0,a);break;
   case 'travel':keys=float(a,0);break;
   case 'grow':keys=fadeUp(.06);break;
   case 'light':keys=[frame('scale(.38)',0),frame('scale(1.28)',1,.45),frame('scale(.88)',.72,.82),still];break;
   case 'rock':keys=[frame(turn(-a)),frame(turn(a*.46)),frame(turn(-a*.21)),frame(turn(a*.04)),still];speed='ease-in-out';break;
   case 'rotate':keys=spinIn(a);break;
   case 'blink':keys=[still,frame('scaleY(.075)',1,.31),frame('scaleY(.075)',1,.45),still];speed='ease-in-out';break;
   case 'sniff':keys=[still,frame(move(0,-3)),still,frame(move(0,-2)),still];break;
   case 'hop':keys=[frame(move(-21,30),0),frame(move(-8,-18)+' rotate(-4deg)',1,.31),frame(move(0,4)+' scale(1.025,.97)',1,.57),frame(move(0,-3),1,.78),still];speed='ease-out';break;
   case 'shell':keys=[still,frame(turn(4),1,.11),frame(turn(-6),1,.2),frame(turn(1),1,.32),frame(move(12,-64)+turn(18),1,.56),frame(move(100,-30)+turn(63),.94,.79),frame(move(124,84)+turn(132),0)];speed='ease-in-out';break;
   case 'petal':keys=[frame(turn(a)+' scale(.11,.21)',.18),frame(turn(-2)+' scale(1.02)',1,.82),still];break;
   case 'shadow':keys=[frame('scaleX(.1)',0),frame('scaleX(1.22)',.6),still];break;
   case 'fan':keys=[frame(turn(-a)+' scaleY(.32)',0),frame(turn(a*.03)+' scaleY(1.03)'),still];break;
   case 'hour':keys=[frame(turn(-a)),still];speed='cubic-bezier(.32,0,.44,1)';break;
   case 'peel':keys=[still,frame('skewX(-3deg) scaleY(.9)',1,.17),frame('skewX(-14deg) scaleY(.13)',1,.58),frame('translateY(-48px) skewX(-16deg) scaleY(-.55)',0)];speed='ease-in-out';break;
   case 'burst':keys=[frame('scale(.02)',0),frame('scale(.15)',1,.12),frame('scale(.92)',1,.52),frame('scale(.98)',.77,.8),still];speed='ease-out';break;
   case 'launch':keys=[frame(move(0,103),0),frame('none',1,.7),frame('none',0)];break;
   case 'pop':keys=[frame(move(0,68)+turn(-17),0),frame(move(0,-18)+turn(10)),still];break;
   case 'drop':keys=[frame(move(0,-a),.12),frame(move(0,4),1,.84),still];speed='cubic-bezier(.4,0,.7,1)';break;
   case 'toast':keys=[frame(move(a*33,48)+turn(a*20)),frame(move(-a*6,-10)+turn(-a*4),1,.43),frame(move(a*6,2),1,.71),still];speed='ease-in-out';break;
   case 'spring':keys=[frame('scaleY(.06)',0),frame('scaleY(1.16) rotate(5deg)',1,.35),frame('scaleY(.89) rotate(-3deg)',1,.59),frame('scaleY(1.04)',1,.8),still];break;
   case 'swim':keys=[frame(move(-165*a,12)+turn(6),0),frame(move(-78*a,-12)+turn(-9)),frame(move(-18*a,8)+turn(4)),still];break;
   case 'fly':keys=[frame(move(-94,84)+turn(25),0),frame(move(-54,18)+turn(-9)),frame(move(-12,-12)+turn(6)),still];speed='ease-in-out';break;
   case 'pour':keys=[frame('scaleY(.02)',0),frame('scaleY(.99)',1,.38),frame('scaleY(.9)',.88,.78),frame('scaleY(.05)',0)];break;
   case 'paint':keys=[frame('scale(.015) rotate(48deg)',0),frame('scale(1.12) rotate(-4deg)'),still];break;
   case 'wave':keys=[still,frame('skewY(4deg) scaleX(.98)'),frame('skewY(-3deg)'),frame('skewY(3deg)'),still];speed='ease-in-out';break;
   case 'sail':keys=[frame(move(-96,1)+turn(-9),0),frame(move(-62,-6)+turn(3)),frame(move(-31,4)+turn(-4)),still];speed='ease-in-out';break;
   case 'steam':keys=[frame(move(0,41),0),frame(move(3,14),.65,.56),still];speed='ease-out';break;
   case 'beat':keys=[still,frame('scale(1.14)'),still,frame('scale(1.18)'),still,still];speed='ease-in-out';break;
   case 'fold':keys=[frame('scaleX(.025) skewY(-8deg)',0),frame('scaleX(.97) skewY(1deg)'),still];break;
   case 'sweep':keys=[frame(move(-a,23)+turn(-19),.08),frame(move(-a*.6,-3)+turn(4)),frame(move(-a*.24,8)+turn(-8)),still];break;
   case 'quiet':keys=[frame(move(0,8),.03),still];speed='ease-in-out';break;
   default:continue;
  }
  play(node,keys,delay,ms,speed);
 }
 function stop(){
  for(const anim of runs)anim.cancel();
  reduced.removeEventListener('change',stop);
 }
 if(end)reduced.addEventListener('change',stop,{once:true});
 return {end,stop,runs};
}

