'use strict';
const {n,rad,path,line,oval,dot,box,group,shift,turn,fade,loop,both,wheel,points,spark,cream,milk,ink,berry,leaf,brass,glint,shadow,act,rise,grow,light,rock,spin,travel,mirror,bloom,petal,twig,branches,bow,stripe,hatch,sun,flame,crescent,heart,cloud,specks,brush}=require('./ink.cjs');
const patina='#71462b';
const tile=(x,y,r,c)=>shift(path(points(16,r,-90,.58),c,patina,1.3)+dot(0,0,r*.23,cream),x,y);
function domes(){
 const tower=path('M-12 73V-24H-16V-30L0 -62L16 -30V-24H12V73Z','~teal',ink)+line('M0 -69V-55M-14 -12H14',cream,2);
 return both(k=>shift(tower,k*83))+box(-57,5,114,68,3,'~teal',ink)+
  brush('M-60 5C-75 -36 -15 -37 0 -73C16 -37 72 -36 60 5Z','~gold',ink)+stripe(-63,3,126,10,cream,patina)+
  loop(3,i=>shift(path('M-10 72V36L0 25L10 36V72Z','~navy',ink,1.5),31*(i-1)))+line('M0 -86V-69',patina,3);
}
function lantern(){
 return dot(0,-120,19,'none',brass,6)+
  brush('M-75 -56Q-58 -88 -24 -90Q-11 -92 0 -116Q6 -89 29 -88Q61 -84 75 -56Z','~teal',ink)+
  box(-63,-43,126,112,10,'~navy',ink)+light(box(-60,-42,120,111,9,'~gold')+dot(0,0,107,'~shine'),520,1510)+
  both(k=>shift(path('M-66 -43H-19Q-55 -19 -29 66H-63Z','~teal',ink,2)+
   line('M-59 -35V60',cream,1.7)+loop(5,i=>dot(-47,i*17-26,3,cream)),0,0,k,0,1))+
  stripe(-75,-54,150,18,'~gold',patina)+stripe(-78,66,156,19,'~gold',ink)+
  path('M-67 85Q0 137 67 85Z','~teal',ink)+line('M0 107V128',brass,5)+
  path('M0 115L-13 149L12 149Z','~red',ink,1.4)+tile(0,13,26,'~red')+tile(0,-74,12,brass);
}
function fanous(){
 return specks(0,-3,149,104,11)+rock(lantern(),22,40,2130,'50% 0%')+light(glint(31,14,16),1360);
}
function moonArch(){
 return brush('M-134 123V-6Q-139 -81 -46 -103L0 -149L46 -103Q139 -81 134 -6V123Z','~navy',brass,5)+
  act('trace',line('M-120 108V-6Q-123 -76 -40 -94L0 -129L40 -94Q123 -76 120 -6V108Z',cream,1.9),10,1560)+
  rise(crescent(3,-59,.69,-20),130,55,1390)+light(spark(19,-63,19,cream,8,.54),790)+shift(domes(),0,43,.94)+stripe(-147,115,294,14,'~gold',patina);
}
function eidMoon(){
 return specks(0,0,140,135,11)+act('rotate',crescent(-15,-9,2.08,-25),0,1550,50)+
  grow(shift(domes(),4,31,.79),440)+rock(tile(48,-55,30,'~gold')+line('M48 -82V-148',brass),23,560,1510,'50% 0%');
}
function moonHills(){
 return rise(crescent(-36,-68,1.16,13),10,80,1720)+light(spark(4,-95,16,brass,5,.45),1150)+
  shift(domes(),58,11,.85)+path('M-157 55Q-56 -37 80 90L-26 132Z','~gold',patina)+
  path('M-129 84Q-84 31 66 66Q105 80 162 43Q84 158 -15 133Z','~teal',ink)+
  act('trace',line('M-32 130Q-76 88 36 100Q95 95 35 68',cream,3.7),360,1530);
}
function cross(shade,metal=false){
 return path('M-12 -135H12V-70H80V-45H12V121H-12V-45H-80V-70H-12Z',shade,ink,2.5)+
  line('M-6 -127V-64H-72M-7 -38V113',metal?cream:brass,2.1);
}
function ashCross(){
 return act('trace',line('M8 -119Q-9 -4 3 112M-78 -54Q-18 -46 82 -59','#4b4343',24),100,2210)+
  loop(48,i=>act('quiet',dot(Math.sin(i*27)*19,Math.cos(i*19)*123,1+i%3,'#433333')+dot(Math.sin(i*37)*92,-55+18*Math.cos(i),1+i%2,'#403d37'),i*28,850))+
  both(k=>shift(twig(0,0,.89,42,'#6d7266','#898876'),k*23,119,k,0,1));
}
function ashBowl(){
 return shadow(133,106)+loop(21,i=>rise(dot(Math.sin(i*12)*60,-Math.abs(Math.sin(i*39))*126,2+i%4,'#705f54'),i*66,39,1310))+
  oval(0,0,133,35,'~bark',ink)+oval(0,-4,122,24,'#514847')+
  path('M-135 0Q0 62 135 0Q122 98 0 104Q-120 99 -135 0Z','~silver',ink,2.6)+line('M-110 34Q0 83 110 34',brass,5)+shift(cross('~gold'),0,68,.195);
}
function hillCross(){
 return act('quiet',sun(0,-60,1.06),210,2150)+rise(cross('~bark'),0,44,1760)+
  both(k=>shift(cross('#634936'),k*107,21,.51,k*4))+
  path('M-169 98Q-43 -19 167 91Q56 195 -169 98Z','#626f64')+
  path('M-132 117Q-26 51 132 112Q0 170 -132 117Z','#365447')+fade(.8,cloud(106,-74,.92));
}
function thornRing(){
 return act('quiet',wheel(13,i=>turn(path('M0 -122Q39 -114 64 -80L26 -107L-27 -67L8 -110L-42 -142Z','~bark',ink,1.4),i%2?4:0)),0,1730)+
  loop(3,i=>act('trace',dot(0,0,97+i*9,'none',i%2?'#66422b':'#9b622d',6),i*225,1640))+
  light(shift(cross('~gold'),0,11,.43),900);
}
function palmCross(){
 return both(k=>rock(shift(twig(0,0,1.58,19,'#277655','#679642'),k*27,89,k,0,1),-14*k,90,1470))+
  act('fold',cross('#e0c77c',true)+hatch(-40,-55,9,11,8,0)+hatch(-3,20,3,4,86),480,1200)+bow(0,85,.68,'~gold',patina);
}
function arch(tint,x,w,h){
 return shift(path('M-100 100V-18A100 100 0 0 1 100 -18V100Z',tint,patina,3)+
  path('M-67 100V-18A67 67 0 0 1 67 -18V100Z','~navy',ink)+
  both(k=>shift(stripe(-22,80,44,20,'~gold',ink)+stripe(-23,-22,46,13,'~gold',ink)+hatch(-6,-7,3,6,78),k*85)),x,14,w,h);
}
function gate(quiet=false){
 return arch(quiet?'~silver':'~cream',0,1.2,0)+
  act('quiet',shift(sun(0,-11,.73),0,0),190,1690)+
  both(k=>shift(act('fold',box(0,-6,37,134,3,'~bark',brass)+dot(22,68,5,'~gold'),110,1590,0,'0% 50%'),k*75,0,-k,0,1))+
  stripe(-151,119,302,15,'~cream',ink)+
  (quiet?act('trace',line('M-45 94Q-11 84 56 98',brass,2.4),450,1700):both(k=>rock(shift(twig(0,0,1.4,-15),k*133,113,k,0,1),8*k,0,1530)));
}
const wax=(x,y,s,tint,d)=>shift(
 box(-14,-62,28,97,4,tint,ink,2.1)+oval(0,-60,14,4,cream,brass,1.5)+
 path('M-11 -60L-12 -16Q-5 -8 -6 -41Q4 -36 5 -57Z','#ffffff85')+line('M0 -61V-73',ink,3)+
 light(rock(flame(0,-70,.91),7,d+210,1310,'50% 93%'),d,910),x,y,s);
function vigil(){
 return shadow(100,131)+shift(wax(0,20,1.42,'~red',810),0,-4)+
  stripe(-75,65,150,21,'~gold',ink)+path('M-53 88Q-40 107 -65 130H65Q40 107 53 88Z','~gold',ink)+
  both(k=>rock(shift(twig(0,0,1.08,35),k*59,97,k,0,1),13*k,20,1800))+bow(0,82,.64,'~gold',ink);
}
function prayerLight(){
 return shadow(98,94)+wax(-49,13,1.24,'~cream',190)+wax(51,13,1.24,'~cream',790)+
  stripe(-121,51,242,12,'~gold',ink)+stripe(-90,64,180,24,'~silver',ink)+
  both(k=>light(glint(k*88,-97,8),1220));
}
function vigilLamp(){
 return shadow(112,138)+
  act('quiet',path('M-71 -42Q-107 -8 -74 76Q-71 106 -21 114H18Q74 114 78 77Q104 -19 66 -44Z','~red',patina,2.5),0,1440)+
  box(-82,-52,164,16,5,'~gold',ink)+box(-67,108,134,18,5,'~gold',ink)+
  act('quiet',dot(0,26,85,'~shine')+shift(cross('~gold',true),0,35,.46),670,1940)+
  act('steam',flame(0,-46,1.87),430,1850);
}
function oilLamp(){
 return shadow(133,100)+
  line('M53 -10C186 -137 193 88 69 36',brass,16)+
  path('M-154 -32L-58 -11Q6 -71 63 -15Q125 71 12 84Q-65 81 -62 37Z','~gold',patina,3)+
  stripe(-47,78,98,16,'~gold',patina)+stripe(-51,-33,95,12,'~gold',patina)+
  line('M-155 -32L-161 -45',ink,3)+light(flame(-152,-41,1.07),130,1340)+
  act('beat',heart(6,23,.46,'~red'),820,1540);
}
function seven(){
 return shadow(126,128)+box(-138,57,276,35,6,'~bark',ink)+stripe(-115,91,230,30,'~caramel',ink)+
  loop(7,i=>tile((i-3)*39,74,13,i%2?leaf:berry))+
  [0,-1,1,-2,2,-3,3].map((k,i)=>wax(k*39,14,1.24,k===0?'#242428':k<0?'~red':'~green',i*300)).join('');
}
function hanukkiah(){
 return shadow(104,148)+
  loop(4,i=>{const r=36*(i+1);return line('M-'+r+' -52Q-'+r+' '+(i*28-4)+' 0 '+(i*28-4)+'Q'+r+' '+(i*28-4)+' '+r+' -52',patina,13)+
   line('M-'+r+' -52Q-'+r+' '+(i*28-4)+' 0 '+(i*28-4)+'Q'+r+' '+(i*28-4)+' '+r+' -52',brass,9)})+
  stripe(-8,-77,16,192,'~gold',ink)+stripe(-53,110,106,23,'~gold',ink)+
  stripe(-75,129,150,13,'~gold',ink)+
  loop(9,i=>wax((i-4)*36,i===4?-79:-59,.74,i===4?'~cream':'~blue',i===4?0:(9-i)*240))+
  tile(0,82,19,'~blue');
}
function dreidel(){
 return shadow(83,148)+act('rotate',turn(box(-15,-147,30,70,5,'~gold',ink)+
  brush('M-87 -84L30 -77V78L-22 122L-87 55Z','~blue',ink)+
  path('M30 -77L82 -99V49L-22 122L30 78Z','~teal',ink)+path('M-87 -84L-37 -108L82 -99L30 -77Z','~gold',ink)+
  line('M-34 -43H-13L-12 33H-56',cream,14)+line('M53 -42L63 9M45 15L56 14',cream,7),26),5,1950,732)+light(glint(-48,-63,13),1550);
}
function shofar(){
 return rock(turn(brush('M-124 87Q9 178 111 71C178 -3 91 -149 -20 -107Q-151 -63 -77 24Q-25 76 29 31Q36 16 17 10Q-20 18 -32 7Q-61 -19 -16 -34Q18 -52 43 -11Q92 59 -88 11Z','~cream',patina,3)+
  oval(-107,48,28,47,'~bark',ink)+line('M-28 55Q-37 84 -31 111M-10 55Q-16 89 -8 115M47 49Q59 76 46 101',patina,3),-18),-8,90,1480)+
  loop(3,i=>act('trace',line('M'+(-97+i*20)+' -90l-20 -37',brass,4),550+i*170,950));
}
function diya(){
 return shadow(134,128)+
  light(shift(wheel(16,()=>path('M-15 -33Q-18 -62 0 -98Q24 -63 15 -34Z','~gold',patina,1.1)),0,-52,1.18),430,1660)+
  oval(0,42,136,37,'~bark',ink)+oval(0,40,114,25,'~gold',patina)+
  light(rock(flame(0,46,3.04),6,300,1670),0,1240)+
  path('M-140 29Q0 93 140 29Q99 128 0 131Q-104 128 -140 29Z','~red',ink,3)+
  line('M-121 48Q0 99 121 48',cream,2.9)+loop(7,i=>tile((i-3)*28,92-2.8*(i-3)**2,12,'~gold'));
}
function rangoli(){
 return loop(4,i=>spin(shift(wheel(12,j=>path('M0 -157Q45 -119 0 -65Q-45 -119 0 -157Z',j%2?'~coral':'~teal',cream,2)+dot(0,-137,7,'~red',cream,1.6)),0,0,1-i*.21,i*15),-130+i*34,i*180,1550))+
  light(tile(0,0,45,'~gold'),890);
}
function toran(){
 return line('M-160 -77Q0 9 160 -77','#703621',4)+
  loop(9,i=>shift(rock(shift(petal(0,0,2.15,11,'~green'),0,0,1,180)+
   loop(i%2?3:5,j=>bloom(0,j*26,1.12,j%2?'#ed7433':'#ffb622',berry,13)),22-i*5,i*100,1620,'50% 0%'),i*36-144,-37-2.4*(i-4)**2))+
  light(flame(0,136,1.3),1060);
}
function unityCup(){
 return shadow(109,146)+stripe(-16,9,32,101,'~bark',ink)+stripe(-73,109,146,20,'~bark',ink)+
  rise(path('M-88 -114H88Q80 46 0 35Q-80 46 -88 -114Z','~bark',ink)+
   oval(0,-112,89,18,'~caramel',ink)+oval(0,-112,78,12,'#4e251d')+stripe(-85,-88,170,13,berry,ink)+
   stripe(-81,-72,162,14,ink,ink)+stripe(-79,-57,158,15,'~green',ink)+
   loop(5,i=>tile((i-2)*21,-17,9,brass)),0,37,1460);
}
function thornRing(){
 const twist=loop(3,i=>act('trace',dot(0,0,91+i*12,'none',i===1?'#593721':'#986039',6),180*i,1600));
 return twist+act('quiet',wheel(11,()=>path('M-22 -118L0 -112L-13 -76L17 -100L43 -143L6 -113Z','~bark',ink,1.6)),490,1510)+light(shift(cross('~gold'),0,12,.39),630,1500);
}
module.exports={fanous,moonArch,eidMoon,crescentHills:moonHills,ashCross,ashBowl,palmCross,gate:()=>gate(),hillCross,
 thornRing:()=>thornRing(),quietLamp:vigilLamp,vigil,nurseLamp:oilLamp,horizonGate:()=>gate(true),prayerLight,hanukkiah,dreidel,kinara:seven,unityCup,shofar,diya,rangoli,toran};
