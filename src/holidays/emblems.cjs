'use strict';
const {n,rad,path,line,oval,dot,box,group,shift,turn,fade,loop,both,wheel,points,spark,cream,milk,ink,berry,leaf,brass,glint,shadow,act,rise,grow,light,rock,spin,travel,mirror,bloom,petal,twig,branches,bow,stripe,hatch,sun,flame,crescent,heart,cloud,specks,brush}=require('./ink.cjs');

const blue='#204370',red='#b32439',white='#fff6dd';
const star=(x,y,r,tint=white)=>spark(x,y,r,tint,5,.42);
const gray='#554a41';
const quiet=(art,delay)=>act('quiet',art,delay,1650);
function dove(){
 const wing=brush('M-9 17C-80 -5 -119 -51 -119 -137Q-98 -100 -71 -92L-80 -124Q-58 -94 -28 -84L-29 -105Q20 -63 23 -12Z','~cream',gray)+
  line('M-71 -92Q-52 -46 -15 -37M-28 -83L-11 -52M-100 -90Q-85 -39 -50 -23','#c59865',3);
 const bird=rock(shift(wing,27,5,.88,48),-27,0,1250)+
  brush('M-74 34Q-16 19 38 -26Q62 -80 94 -56Q110 -44 100 -26C59 46 19 92 -61 66L-119 115L-141 59Z','~cream',gray)+
  path('M99 -44L133 -28L96 -23Z','~gold',gray)+dot(82,-43,5,ink)+dot(83,-44,1.8,white)+
  line('M-130 70L-92 65M-118 95L-82 73','#a47b53',2.6)+
  rock(wing,33,0,1740,'92% 100%')+
  rock(twig(76,27,.81,28,'#255c46','#82aa69'),15,300);
 return light(sun(-21,-19,1.54),170,1930)+act('fly',bird,10,1670);
}
function bridge(){
 const side=brush('M32 85V-55H66V88Z','~red')+box(27,-59,44,9,2,'~cream',ink);
 return rise(sun(26,-42,1.24),0,91,1670)+travel(cloud(-87,-83,.95),-57,270)+
  quiet(box(-146,88,292,28,4,'~blue'),180)+
  both(k=>grow(shift(side,k*40,0,k,0,1),200))+
  act('trace',line('M-150 40Q-108 12 -88 -50Q-7 71 87 -50Q112 10 150 40',ink,5)+
  both(k=>loop(5,i=>line('M'+(i*15+9)*k+' '+(9-i*i*1.82)+'V36',red,3))),480,1540)+
  travel(box(-154,32,308,22,1,'~red',ink)+line('M-151 50H151',brass,3),-65,890)+
  rise(loop(3,i=>line('M'+(-137+i*28)+' '+(103+i*14)+'h195',i===0?cream:'#588b9f',3)),320);
}
function column(x,y,h,w=18){
 return grow(box(x-w/2,y,w,h,2,'~cream',gray)+box(x-w/2-3,y,w+6,7,1,'~fur',gray)+
  box(x-w/2-4,y+h-7,w+8,8,0,'~cream',gray)+line('M'+(x-2)+' '+(y+12)+'v'+(h-23),brass,1.4),Math.max(35,155+x*1.3));
}
function hall(){
 return shadow(151,128)+box(-145,23,290,86,1,'~cream',gray)+both(k=>shift(loop(3,i=>box(73+i*26,39,13,25,6,'~navy',gray)+
  box(73+i*26,78,13,22,2,'~navy',gray)),0,0,k,0,1))+box(-58,33,116,76,0,'~navy',gray)+
  loop(5,i=>column(-53+i*27,32,78,15))+box(-149,104,298,14,1,'~silver',gray)+box(-92,116,184,10,1,'~cream',gray);
}
function capitol(){
 return hall()+rise(box(-79,12,158,23,2,'~cream',gray)+box(-64,-52,128,63,4,'~navy')+
  loop(7,i=>column(-58+i*19.3,-54,69,11))+
  brush('M-72 -49Q-70 -104 -11 -112H10Q67 -106 72 -49Z','~silver',gray)+
  both(k=>shift(line('M14 -110Q46 -91 41 -49M6 -109L14 -49','#85582a'),0,0,k,0,1))+
  box(-79,-55,158,12,2,'~cream',gray)+box(-12,-131,24,24,3,'~cream',gray)+dot(0,-139,9,'~gold',gray),220,73,1630)+
  grow(brush('M-83 35L0 4L83 35Z','~cream',ink)+star(0,24,15,brass),670)+
  both(k=>light(star(k*110,-69,17,cream),1100));
}
function portico(){
 return hall()+rise(box(-149,9,298,17,3,'~silver',gray)+brush('M-99 28L0 -33L99 28Z','~cream')+
 line('M-78 21L0 -20L78 21Z',brass,2)+dot(0,6,13,'~silver',ink)+star(0,6,10,cream),210)+
 grow(box(-3,-121,6,89,1,'~gold',ink)+act('wave',miniFlag(2,-115,.7),460,1750),390)+branches(136,139,.74)+light(glint(5,-134,13),970);
}
function quilt(){
 const colors=['#652c46','#b82d2e','#ed9b45','#2d715f','#f7d583'];
 return shift(shadow(128,137)+box(-123,-123,246,246,4,'~navy',ink)+loop(16,i=>{
  const k=i%5;
  const patch=box(-28,-28,56,56,1,colors[k],cream,.98)+
    path(points(8,29,-90,.38),colors[(k+2)%5],cream,1)+turn(path(points(8,24,-90,.41),colors[(k+3)%5],cream,.85),45)+dot(0,0,6,cream);
  return shift(act('fold',patch,i*95,880,0,i%2?'0% 50%':'50% 0%'),(i%4-1.5)*56,(Math.floor(i/4)-1.5)*56);
 })+wheel(4,()=>loop(18,i=>line('M'+(i*13-116)+' -118h7',brass,2))),0,0,1.03,5);
}
function microphone(){
 const half=line('M-76 -61V-19Q-73 36 -1 42','#4c292d',14)+line('M-76 -61V-19Q-73 36 -1 42',brass,9)+dot(-75,-57,12,'~gold',ink);
 return shadow()+box(-10,32,20,90,7,'~gold',ink)+oval(0,120,85,15,'~navy',ink)+
  rock(box(-57,-136,114,151,52,'~gold',ink)+half+mirror(half)+loop(6,i=>box(-42,-106+i*18,84,10,5,'~navy',ink))+
  box(-7,-120,14,116,6,'~silver',ink),-18,0,1450)+
  both(k=>loop(3,i=>act('beat',box(k*(104+21*i)-5,-75+13*i,10,72-21*i,5,'~navy'),370+i*220,1280)));
}
function bicorne(){
 return shadow(146,98)+rise(brush('M-138 46Q-70 50 -52 -66Q-20 -151 46 -78Q84 4 144 35L132 79L-116 84Z','~navy')+
  line('M-126 55Q-68 47 -46 -47T53 -44Q85 23 137 39',brass,6)+
  brush('M-131 77L-144 25Q-89 48 14 -20Q85 -69 139 28L128 73Q-3 102 -131 77Z','~navy')+
  line('M-133 37C5 61 64 -87 132 29M-120 72Q0 92 124 68',brass,4),0)+
  grow(bow(58,7,.82,'~red')+dot(58,6,22,'~gold',ink)+star(58,6,15),630);
}
function megaphone(){
 return rock(shift(brush('M-65 27H-18L-11 119Q-18 128 -47 127Z','~navy')+stripe(-53,75,35,19,brass,ink)+
  box(-141,-40,98,80,16,'~lilac',ink)+brush('M-79 -34L75 -89V87L-79 36Z','~cream')+
  box(-88,-38,24,78,3,'~gold',ink)+oval(71,0,32,95,'~rose',ink)+oval(73,0,22,82,'~red',ink)+
  oval(62,0,13,33,'~lilac',ink)+star(-6,-2,33,'#823b65'),-9,-8,.96,-16),15)+
  loop(3,i=>act('trace',shift(line('M109 0H147',berry,6),1,-46,1.01,-29+i*27),440+i*130,830));
}
function violetRibbon(){
 const tail=brush('M-52 -47Q-64 -119 0 -131C138 -126 -4 35 -42 136L-56 108L-92 115L16 -63Q40 -111 -52 -47Z','~lilac');
 return branches(110,138,.86)+grow(tail+brush('M-45 -106Q-90 -54 44 139L64 102L101 106Q36 10 -45 -106Z','~lilac'),10)+
  act('trace',line('M-48 -78C-43 -31 39 102 51 119M-74 91L-26 18',cream,3.1),340,1130)+light(bloom(0,5,2.28,'~gold',berry,9),990);
}

function harp(){
 const frame='M-80 124L-106 -114C-49 -139 -49 -53 35 -70Q101 -94 97 -65C59 -12 16 117 -80 124';
 return shadow()+line(frame,ink,26)+line(frame,'~gold',20)+box(-109,114,78,17,8,'~caramel',ink)+
 loop(8,i=>rock(line(`M${-78+i*19} ${[-114,-97,-81,-73,-70,-70,-75,-80][i]}V${[117,110,94,70,49,18,-18,-49][i]}`,leaf,3.3),7,220+i*120,970,'50% 1%'))+
 both(k=>light(bloom(k*95,-90-k*20,.95,'~green'),570))+light(glint(7,-70,15),1280);
}
const dyes=['#f55771','#fec52d','#79dec9','#ff8231','#ac84f0'];
function powder(color,x,y,a,d){
 return shift(act('burst',wheel(11,i=>path('M-9 0Q-18 -37 3 -'+(27+(i*89%43))+'Q17 -27 6 1Z',color))+
 dot(0,0,29,color)+loop(21,i=>turn(dot(0,-(43+i*39%31),2+i%5,color),i*32)),d,963),x,y,.99,a);
}
function powders(){
 return loop(5,i=>powder(dyes[i],(i-2)*48,[-22,-66,-21,-84,3][i],-24+i*11,230*i+125))+
  loop(3,i=>shift(grow(brush('M-50 2Q-33 -29 2 -46Q39 -21 55 3Z',dyes[(i+2)%5]),100+310*i)+
   brush('M-60 -6Q-50 56 0 56Q54 54 61 -6Q0 14 -60 -6Z',i%2?'~gold':'~teal')+
   line('M-53 10Q0 26 54 10',cream,3)+bloom(0,31,.74),-85+i*85,57+i%2*19,.94));
}
function pichkari(){
 return shift(box(-52,-23,136,46,8,'~teal',ink)+
  act('sweep',box(-140,-9,92,18,3,'~gold',ink)+box(-147,-37,19,74,7,'~red',ink),0,1130,46)+
  loop(4,i=>stripe(-44+i*34,-28,15,56,dyes[i],ink))+brush('M84 -22L126 -6V6L84 23Z','~gold')+
  loop(4,i=>act('trace',line('M126 0Q167 -15 158 '+(-118+i*67),dyes[i],6),460+i*170,780)),0,4,.88,-38)+
  specks(-14,18,125,122,12,berry);
}
function papel(){
 return loop(2,row=>shift(line('M-160 -18Q-8 34 160 -25',ink,3)+
  loop(3,i=>shift(act('wave',path('M-44 0H44V77Q29 100 14 82Q0 106 -14 82Q-29 98 -44 77Z',dyes[(i+row*3)%5],ink,1.5)+
  bloom(0,45,2,cream,dyes[(i+3)%5],8)+both(k=>both(m=>dot(33*k,41+m*28,4,cream))),70+i*125+row*140,1800,0,'50% 0%'),
  -96+96*i,i===1?2:-9,1,8-8*i)),0,-111+135*row,1,row?-7:7));
}
function guitar(){
 const wood=brush('M0 -75Q-77 -76 -56 -14Q-49 3 -64 24C-137 136 145 155 64 20Q48 0 58 -22Q72 -79 0 -75Z','~coral');
 return rock(shift(wood+dot(0,-9,32,'~gold',ink)+dot(0,-9,24,ink)+box(-14,-167,28,141,2,'~bark',ink)+
  box(-27,-211,54,52,6,'~caramel',ink)+box(-32,52,64,14,5,'~navy',ink)+loop(8,i=>line('M-13 '+(-140+i*13)+'h27',brass,2))+
  both(k=>loop(3,i=>dot(k*31,-203+i*17,6,'~gold',ink)))+loop(6,i=>rock(line('M'+(-10+i*4)+' -186V60',cream,1.4),1.8,130*i,920,'50% 0%'))+
  both(k=>bloom(k*43,32,.94,'~red')), -21,44,.99,37),-16,50,1620)+light(glint(-109,-24,17),560)+light(glint(100,72,14),790);
}
function stethoscope(){
 const tube='M-40 9C-42 192 119 164 93 -17';
 return line(tube,ink,19)+line(tube,'~blue',12)+
  line('M-70 -115C-143 -133 -142 17 -42 15C53 12 46 -132 -3 -116','#284d58',11)+
  line('M-70 -115Q-133 -119 -112 -45M-3 -116Q36 -125 16 -46','#a0bcb3',13)+
  both(k=>dot(-36+32*k,-114,14,'~navy',ink))+
  act('beat',dot(95,-33,42,'~navy',ink)+dot(95,-33,34,'~silver',gray)+heart(94,-33,.41),280,1840)+
  act('trace',line('M-139 74H-84L-72 35L-54 109L-37 58L-28 73H20',berry,5),300,1650);
}
function jet(){
 const plane=brush('M0 -142Q14 -132 13 -61L95 19V39L16 5L10 66L42 98V115L0 106L-42 115V98L-10 66L-16 5L-95 39V19L-13 -61Q-14 -132 0 -142Z','~silver')+
  oval(0,-66,8,30,'~navy',gray)+both(k=>star(k*48,0,13,blue))+line('M0 16V85',gray,4)+line('M-6 -115H6',red,6);
 return both(k=>cloud(105*k,k*65,.78))+
  act('trace',loop(3,i=>line(`M${-139+i*24} 147q54 -48 90 -104`,[red,cream,blue][i],10)),80,1350)+
  act('fly',shift(plane,23,-24,1.12,38),140,1910)+light(glint(117,-120,14),1360);
}
function compass(){
 const hand=brush('M0 -97L22 0L0 97L-22 0Z','~red')+path('M-22 0H22L0 97Z','~navy');
 return shadow(129,146)+dot(0,-125,28,'~gold',ink)+dot(0,-125,19,blue)+dot(0,0,130,'~gold',ink)+dot(0,0,116,'~cream',ink)+
  wheel(40,i=>line('M0 -112v'+(i%5?6:16),ink,i%5?1.2:3.4))+wheel(8,()=>path('M-12 0L0 -80L12 0Z','#ada681'))+
  spin(turn(hand,26),463,140,2160)+dot(0,0,13,'~gold',ink)+light(glint(-85,-91,14),1470);
}
function chevron(){
 return shadow(92,157)+brush('M-119 -125H119V13Q119 111 0 148Q-119 114 -119 13Z','~navy')+star(0,-72,41,brass)+
  loop(3,i=>rise(shift(brush('M-90 0L0 -31L90 0V25L0 -6L-90 25Z','~gold'),0,i*37),240*i,36))+light(glint(-10,-85,13),1230);
}
function miniFlag(x,y,s=1){
 return shift(box(0,0,202,106,1,white,ink,1)+loop(7,i=>box(0,i*16.3,202,8.13,0,red))+
  box(0,0,81,57,0,blue)+loop(9,i=>loop(i%2?5:6,j=>star((i%2?13.5:6.75)+j*13.5,5.6+i*5.66,2.93))),x,y,s);
}
function flag(){
 return shadow(137,149)+box(-113,-139,8,279,4,'~gold',gray)+dot(-109,-139,12,'~gold',ink)+
  act('wave',miniFlag(-106,-127,1.25),50,2390,0,'0% 50%')+branches(139,123,.93)+light(star(33,67,33,brass),890);
}
function foldedFlag(){
 return shadow(146,94)+quiet(brush('M-153 82L0 -84L153 82Z','~navy')+line('M-136 74L0 -72L137 74Z',brass,1.5)+
  loop(3,i=>loop(i+1,j=>star(-35*i+j*70,-36+i*44,19))),0)+
  quiet(twig(-93,126,1.46,81)+loop(2,i=>bloom(55+i*25,103+i*13,1.1,'~red',ink,5)),810);
}
function foldedStars(){
 return rise(both(k=>shift(brush('M-22 -4H31L62 157L19 128L-3 155Z',k>0?'~red':'~navy'),0,0,k,0,1)),0,68)+
  shift(spin(wheel(24,i=>brush('M0 -7L-15 -123H15Z',i%2?white:'~red',gray,1))+dot(0,0,91,blue,ink)+
  wheel(13,()=>star(0,-73,11))+star(0,0,58,brass),205,150,1860),0,-28);
}
function freedomStar(){
 return rock(dot(0,0,139,blue,ink)+path('M-132 40Q0 -17 132 40A138 138 0 0 1 -132 40Z',red)+
  dot(0,0,134,'none',cream,2),9,80,1670,'50% 50%')+act('burst',path(points(24,103,-90,.66),'none',white,4),470,1480)+
  grow(star(0,0,62),800,1120,'50% 50%');
}
function sunriseJuneteenth(){
 return rise(sun(3,5,1.66),0,100,1870)+grow(path('M-154 -1Q-35 -63 152 -5Q106 118 -1 111Q-125 115 -154 -1Z',red,gray,1)+
 path('M-154 -1Q1 -78 152 -5Q5 -33 -154 -1',blue),130,1430)+
  loop(5,i=>light(star(-91+i*46,9+23*Math.abs(i-2),i===2?24:15),790+i*140));
}
function sash(){
 return shift(brush('M-61 -132H57V145L0 107L-61 145Z','~lilac')+
  stripe(-42,-131,81,258,cream,brass)+loop(4,i=>light(star(0,-101+54*i,20,'#75365d'),220*i)),0,-4,1,-32)+
  rock(shift(wheel(18,()=>oval(0,-44,13,25,'~gold','#854813',1.1))+dot(0,0,40,'~lilac',gray)+
  act('trace',line('M-17 -4H17M-17 10H17',cream,7),870,930),-49,-65,1,-12),30,320);
}
function serviceStar(){
 return shift(brush('M-65 -129H65L42 -41L0 -5L-42 -41Z','~navy')+path('M-25 -124H25L14 -31L0 -15L-14 -31Z','~red',cream,6)+
  box(-71,-142,142,26,5,'~gold',ink)+rock(shift(path(points(10,105,-90,.51),'~gold',ink)+wheel(5,()=>line('M0 0V-95',cream,1.7))+
  dot(0,0,37,blue,ink)+star(0,0,24),0,51),22,0,1790,'50% 0%'),0,1)+light(glint(-47,39,14),1180);
}
function serviceHat(){
 return shadow(144,108)+rise(brush('M-98 12Q-193 -34 -126 -79Q0 -149 137 -75Q182 -41 100 12Z','~silver')+
  box(-106,4,212,49,9,'~navy',ink)+brush('M-109 35Q0 1 109 35Q61 158 -109 35Z','~navy')+
  line('M-96 40Q0 6 96 40M-77 64Q2 101 77 64',brass,4)+both(k=>dot(94*k,21,11,'~gold',ink)),0,42)+
  light(dot(0,-32,52,'~navy',gray)+star(0,-35,41,brass),630)+light(glint(13,-56,17),1290);
}
module.exports={dove,bridge,capitol,quilt,microphone,portico,bicorne,megaphone,violetRibbon,harp,powders,pichkari,papel,guitar,stethoscope,jet,compass,chevron,foldedFlag,flag,foldedStars,freedomStar,sunriseJuneteenth,sash,serviceStar,serviceHat};
