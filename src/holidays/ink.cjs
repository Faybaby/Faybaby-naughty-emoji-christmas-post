'use strict';

// A drawing is centered on (0,0) in a 360-unit square. Pivots sit inside
// detail groups, leaving the position of each ink layer intact during playback.
const pi=Math.PI;
const n=value=>Math.round(value*100)/100;
const rad=angle=>angle*pi/180;
const color=v=>v.startsWith('~')?'url(#'+v.slice(1)+')':v;
const props=(fill,stroke,w=2.2)=>' fill="'+color(fill||'none')+'"'+(stroke?' stroke="'+color(stroke)+'" stroke-width="'+w+'"':'');
const path=(d,fill,stroke,w)=>'<path d="'+d+'"'+props(fill,stroke,w)+'/>';
const line=(d,stroke='#633727',w=2)=>path(d,null,stroke,w);
const oval=(x,y,a,b,fill,stroke,w)=>'<ellipse cx="'+n(x)+'" cy="'+n(y)+'" rx="'+n(a)+'" ry="'+n(b)+'"'+props(fill,stroke,w)+'/>';
const dot=(x,y,r,fill,stroke,w)=>'<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+n(r)+'"'+props(fill,stroke,w)+'/>';
const box=(x,y,a,b,r,fill,stroke,w)=>'<rect x="'+n(x)+'" y="'+n(y)+'" width="'+n(a)+'" height="'+n(b)+'" rx="'+n(r)+'"'+props(fill,stroke,w)+'/>';
const group=(art,attr='')=>'<g'+(attr?' '+attr:'')+'>'+art+'</g>';
const shift=(art,x=0,y=0,scale=1,angle=0,sy=scale)=>group(art,'transform="translate('+n(x)+' '+n(y)+')'+(angle?' rotate('+n(angle)+')':'')+(scale===1&&sy===1?'':' scale('+n(scale)+' '+n(sy)+')')+'"');
const turn=(art,a,x=0,y=0)=>group(art,'transform="rotate('+n(a)+' '+x+' '+y+')"');
const fade=(a,art)=>group(art,'opacity="'+a+'"');
const loop=(count,make)=>Array.from({length:count},(_,i)=>make(i)).join('');
const both=make=>[-1,1].map(k=>make(k)).join('');
const wheel=(count,make,offset=0)=>loop(count,i=>turn(make(i),offset+i*360/count));
const points=(count,radius,offset=-90,ratio=1)=>loop(count,(i)=>{
 const r=radius*(i%2?ratio:1),t=rad(offset+i*360/count);
 return (i?'L':'M')+n(r*Math.cos(t))+' '+n(r*Math.sin(t));
})+'Z';
const spark=(x,y,r=9,fill='#ffdda1',num=4,ratio=.3,a=-90)=>shift(path(points(2*num,r,a,ratio),fill),x,y);
const cream='#fff2cf',milk='#fff9eb',ink='#402b25',berry='#ae2637',leaf='#225345',brass='#daa551';
const glint=(x,y,r,angle=0)=>shift(path('M0 -14Q1 -1 9 0Q1 1 0 14Q-1 1 -9 0Q-1 -1 0 -14Z',milk),x,y,r/10,angle);
const shadow=(w=116,y=132)=>oval(0,y,w,16,'~cast');
const act=(kind,art,delay=0,duration=1100,arg=0,pivot='50% 50%')=>group(art,
  (['shell','peel','launch'].includes(kind)?'opacity="0" ':'')+'data-act="'+kind+'" data-time="'+delay+' '+duration+' '+arg+'" style="transform-box:fill-box;transform-origin:'+pivot+'"');
const rise=(art,delay=0,dy=50,ms=1160)=>act('rise',art,delay,ms,dy);
const grow=(art,delay=0,ms=1050,pivot='50% 100%')=>act('grow',art,delay,ms,0,pivot);
const light=(art,delay=0,ms=900)=>act('light',art,delay,ms);
const rock=(art,deg=16,delay=0,ms=1280,pivot='50% 89%')=>act('rock',art,delay,ms,deg,pivot);
const spin=(art,deg=360,delay=0,ms=1300)=>act('rotate',art,delay,ms,deg);
const travel=(art,dx,delay=0,ms=1350)=>act('travel',art,delay,ms,dx);
const mirror=(art)=>shift(art,0,0,-1,0,1);
const bloom=(x=0,y=0,size=1,pigment=cream,center='#e6a338',count=9)=>shift(
 wheel(count,i=>oval(0,-8,4+(i%2)*.7,8.4,pigment,'#93503c',.38))+dot(0,0,5.5,center,'#b06d2e',.7)+
 wheel(6,()=>dot(0,-3.3,.85,cream)),x,y,size);
const petal=(x,y,s=1,a=0,fill=leaf)=>shift(path('M0 0Q-25 -9 -8 -44Q13 -25 0 0',fill)+line('M0 -1Q-10 -21 -8 -39','#edd88b',.95),x,y,s,a);
const twig=(x,y,s=1,a=0,fill=leaf,accent='#5b916d')=>shift(
 line('M0 0Q-21 -57 4 -112',fill,2.5)+
 loop(7,i=>petal(-7+Math.abs(i-3)*1.3,-5-13*i,1.03-.05*i,(i%2?1:-1)*(43+7*(i%2)),i%2?fill:accent))+
 petal(0,-88,.87,23,fill),x,y,s,a);
const branches=(y=124,w=140,scale=1,fill=leaf,accent='#769956')=>both(k=>shift(twig(0,0,1,41,fill,accent),k*(w-54),y,k*scale,0,scale));
function bow(x=0,y=0,s=1,tint='~red',dark='#822234'){
 const side=path('M2 2Q18 31 7 57L21 49L34 60Q25 23 9 -3',tint,dark,1.4)+
 path('M4 -6Q42 -40 41 -11L42 9Q41 34 4 5Z',tint,dark,1.5)+
 path('M9 2Q32 2 40 15Q32 24 9 6',dark)+line('M7 -3Q34 -24 36 -16M9 7Q20 22 18 33','#f2bc79',1.7);
 return shift(side+mirror(side)+box(-9,-10,18,22,6,tint,dark,1.8)+line('M-5 -5L1 -6','#ffdfa8',2.5),x,y,s);
}
function stripe(x,y,w,h,fill,border){
 return box(x,y,w,h,0,fill,border,1)+line('M'+x+' '+(y+3)+'h'+w+'m0 '+(h-6)+'h-'+w,cream,1.35);
}
const hatch=(x,y,count,step,length=10,angle=-30,tint='#744430')=>shift(fade(.43,line(loop(count,i=>'M'+(i*step)+' 0v'+n(length*(.72+.28*Math.sin(i*.7)))),tint,1.22)),x,y,1,angle);
const sun=(x=0,y=0,s=1,tint='#fec263')=>shift(
 wheel(24,i=>path('M-1 -56L0 -'+(i%2?69:81)+'L1 -56Z',tint))+dot(0,0,50,'~gold',tint,2)+dot(0,0,44,'none',cream,1.7),x,y,s);
const flame=(x=0,y=0,s=1)=>shift(
 dot(0,-19,49,'~shine')+path('M-1 0Q-20 -4 -6 -26Q0 -33 -3 -44Q26 -7 2 0Z','~gold','#e89735',1)+path('M0 0Q-10 -3 1 -23Q11 -4 0 0',milk),x,y,s);
const crescent=(x=0,y=0,s=1,a=0)=>shift(path('M19 -62A65 65 0 1 0 60 28A56 56 0 0 1 19 -62Z','~gold','#8c542d',1.9)+line('M-1 -52C-80 -21 -43 78 30 52',cream,1.9),x,y,s,a);
const heart=(x=0,y=0,s=1,shade='~red',a=0)=>shift(
 path('M0 53C-18 33 -68 8 -58 -25Q-49 -60 -17 -44Q-7 -39 0 -27Q29 -70 54 -34C76 4 17 35 0 53Z',shade,'#98354a',1.65)
 +line('M-49 -19Q-45 -41 -25 -37','#ffd5a2',3.8),x,y,s,a);
const cloud=(x,y,s=1,fill=cream)=>shift(path('M-53 0Q-49 -17 -29 -15C-25 -43 10 -41 17 -19Q40 -23 42 -8Q56 -7 61 0Z',fill),x,y,s);
const specks=(x=0,y=0,w=152,h=130,quantity=10,tint=cream,d=0)=>loop(quantity,i=>{
 const a=rad(i*360/quantity),xx=x+w*Math.cos(a),yy=y+h*Math.sin(a);
 return light(i%3?glint(xx,yy,5+(i%4)*2):spark(xx,yy,7,tint,5,.43),d+80*(i%10),750);
});
function brush(d,fill,edge='#512e20',w=2.8){return path(d,fill,edge,w)}
const paint={
 gold:['#fff0a2','#efb041','#bd6926'], red:['#fa7258','#d23935','#881f32'],
 green:['#aad182','#358165','#113d39'], blue:['#add8e1','#4284a3','#25416a'],
 navy:['#517887','#25455c','#162e40'], rose:['#ffd7cd','#f68c83','#c54154'],
 lilac:['#f1d8ec','#ae88ca','#62417b'], cream:['#fffef2','#ffefc9','#d4a267'],
 fur:['#fff6e4','#f4dfbe','#c98b5b'], caramel:['#f6c481','#b46b36','#733624'],
 bark:['#d38c4d','#8b482c','#4e261f'], silver:['#fff9dd','#c0d0d1','#6e868c'],
 coral:['#ffe19a','#ef9841','#b34327'], teal:['#9cdec3','#3e9c94','#1c575f']
};
function gradients(){
 return Object.entries(paint).map(([id,steps])=>'<linearGradient id="'+id+'" x2=".52" y2="1">'+
 steps.map((c,i)=>'<stop offset="'+[0,.52,1][i]+'" stop-color="'+c+'"/>').join('')+'</linearGradient>').join('')+
 '<radialGradient id="cast"><stop stop-color="#351a19" stop-opacity=".42"/><stop offset="1" stop-color="#351a19" stop-opacity="0"/></radialGradient>'+
 '<radialGradient id="shine"><stop stop-color="#fff7a9"/><stop offset="1" stop-color="#ffbc42" stop-opacity="0"/></radialGradient>';
}
module.exports={pi,n,rad,color,path,line,oval,dot,box,group,shift,turn,fade,loop,both,wheel,points,spark,cream,milk,ink,berry,leaf,brass,glint,shadow,act,rise,grow,light,rock,spin,travel,mirror,bloom,petal,twig,branches,bow,stripe,hatch,sun,flame,crescent,heart,cloud,specks,brush,gradients};
