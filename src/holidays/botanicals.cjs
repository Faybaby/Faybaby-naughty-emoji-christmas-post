'use strict';
const {n,path,line,oval,dot,box,group,shift,turn,fade,loop,both,wheel,spark,cream,milk,ink,berry,leaf,brass,glint,shadow,act,rise,grow,light,rock,spin,travel,mirror,bloom,petal,twig,branches,bow,stripe,hatch,sun,flame,crescent,heart,cloud,specks,brush}=require('./ink.cjs');
const rim='#355338';
function blossom(which,size=1){
 let shape;
 if(which==='rose'||which==='white'){
  const tint=which==='rose'?'~red':'~cream',dark=which==='rose'?'#852138':'#b88852';
  shape=loop(3,i=>act('petal',shift(wheel(5,j=>turn(
   path('M-46 -20Q-63 -55 -22 -60C7 -59 72 -30 42 8Q12 22 -46 -20Z',tint,dark,1.1)+
   line('M-40 -43Q-24 -66 16 -43',which==='rose'?'#ff967c':milk,2),i*45)),0,0,1-i*.26,i*19),i*150,1220,49-i*11))+
   line('M-10 -8C2 -21 21 -2 8 9Q-4 12 -3 0L4 -1',dark,3);
 }else if(which==='poppy'){
  shape=loop(4,i=>act('petal',turn(path('M0 7Q-45 -10 -55 -56C-45 -68 -37 -70 -21 -66Q19 -85 33 -61Q43 -49 58 -47Q29 10 0 7Z','~red','#771a25',1.2)+
   loop(6,j=>line('M0 2Q'+(j*10-24)+' -23 '+(j*11-32)+' -49','#b12930',1.2)),i*90),i*110,1320,25))+
   dot(0,0,20,'#38252e')+wheel(16,()=>dot(0,-18,2.4,brass))+dot(0,0,9,'#828444');
 }else if(which==='carnation'){
  shape=loop(3,i=>grow(shift(wheel(8,j=>path('M0 0L-27 -38L-21 -55L-14 -47L-9 -62L1 -50L10 -57L17 -49L24 -53L28 -36Z',
   j%2?'~rose':'~red','#962540',1.35)+line('M-19 -41L0 -6L7 -39','#ffb195',1.35)),0,0,1-i*.25,i*12),120*i,1280,'50% 50%'))+dot(0,0,8,'~rose');
 }else{
  shape=wheel(10,i=>shift(bloom(0,-43,.97,i%2?'#ffac31':'#e76d23','#ffb427',7),0,0,1,0))+
   wheel(7,i=>bloom(0,-24,.96,'#ffcf4c','#df6824',8))+bloom(0,0,1.12,'#ff822e','#fecc45');
 }
 return shift(shape,0,0,size);
}
function spray(kind='carnation'){
 const solemn=kind==='poppy';
 const stem=(x,y,s,angle,delay)=>shift(
  act('trace',line('M0 0Q-16 112 '+(-x*.67)+' '+(122-y),leaf,5.3),delay,1040)+
   petal(-1,104,1.49,54,'#488259')+petal(-8,112,1.77,-37,leaf)+
   rock(blossom(kind,s),solemn?5:11,delay+500,1480),x,y,1,angle);
 return branches(119,107,1.69,leaf,'#739766')+
  stem(-72,-48,.83,-10,90)+stem(55,-84,1.03,11,270)+stem(-23,-22,1.09,-6,530)+
  both(k=>shift(twig(0,11,.93,37,leaf,'#578d56'),k*38,79,k,0,1))+
  (solemn?line('M-18 103L23 98M-15 108L18 105',brass,4):rock(bow(0,94,1.12,'~teal',leaf),9,790));
}
function singleFlower(white){
 return rock(line('M-9 147Q24 77 -9 -49',leaf,6)+
  both(k=>shift(petal(0,82,2.6,51,'#367656')+petal(4,82,1.54,88,leaf),4*k,13*k,k,0,1))+
  shift(blossom(white?'white':'rose',1.39),0,-59),white?6:14,450,1910);
}
function bud(violet=false){
 const shade=violet?'~lilac':'~rose',rim=violet?'#6a3c74':'#a45258';
 return shadow(97,139)+branches(130,68,1.04)+loop(3,i=>{
  const scale=[.7,.8,1.02][i],x=i===0?-85:i===1?80:0,y=i===0?0:i===1?-18:-44;
  return shift(grow(line('M0 0L0 163',leaf,6)+
   both(k=>shift(path('M0 154Q2 50 54 -15Q52 75 0 154Z','~green',leaf),0,0,k,0,1))+
   act('petal',path('M0 40Q-41 -28 0 -109Q40 -39 0 40Z',shade,rim),i*190,1600,11)+
   both(k=>rock(shift(path('M0 38Q-50 27 -44 -84Q-11 -63 0 38Z',shade,rim)+
   line('M-38 -66Q-19 -37 -10 8',cream,1.8),0,0,k,0,1),k*18,310+i*130,1290)),i*210,1420),x,y,scale,i===2?0:i===1?16:-14);
 });
}
function violets(){
 const petal=path('M0 0Q-46 -14 -42 -50C-35 -88 35 -80 38 -49Q40 -16 0 0Z','~lilac','#604255',1.75)+
  line('M1 -5L-16 -38M4 -6L18 -28M0 -9V-46','#67397a',1.5);
 return shadow()+grow(line('M0 126Q-29 39 0 -52',leaf,6)+branches(124,93,.82),0,1120)+
  shift(wheel(5,i=>act('petal',petal,480+i*165,1160,41,'50% 100%'),-36)+light(dot(0,0,13,'~gold',ink),1260),0,-47,1.28)+
  grow(twig(-7,138,.71,62),670);
}
function tallTree(family=false){
 const bark=path('M-30 116L-14 -21L-77 -66L-15 -40L-6 -99L9 -45L62 -78L17 -19L33 116Z','~bark','#59351d',2)+
   line('M-15 102Q-8 11 0 -7M20 102L6 -26','#bd7a34',3);
 return shadow(140,132)+grow(oval(0,113,123,19,'~green'),0)+
  loop(7,i=>grow(shift(oval(0,0,46,53,family?'~teal':i%2?'~green':'#648849','#205449',1.8)+
   hatch(-26,-29,9,6,18,20,cream),Math.cos(i*.9)*91,-59+Math.sin(i*.9)*55),260+i*75,1110,'50% 50%'))+
  grow(bark,0,1330)+
  loop(7,i=>shift((family?act('beat',heart(0,0,.43),710+96*i,1530):grow(petal(0,18,.96,28,'#aac962')+petal(4,17,.62,-28,'#ccd790'),700+i*93)),Math.cos(i*.9)*93,-59+Math.sin(i*.9)*59))+
  both(k=>shift(bloom(68,110,.79,milk,brass)+bloom(90,114,.45,'#dc7930'),0,0,k,0,1));
}
function globe(){
 return shadow(128,157)+dot(0,0,137,'~blue',leaf,3)+
  spin(oval(0,0,64,136,'none',cream,1.9)+oval(0,0,136,65,'none',cream,1.9)+
   path('M-122 -41Q-87 -134 6 -125L13 -108L-24 -95L-54 -53L-51 -29L-28 -37L-17 -17L-35 8L-63 -3L-93 -18Z','~green',leaf)+
   path('M-35 1L-12 9L0 29L26 40L15 73L-26 119L-40 76L-61 49Z','~green',leaf)+
   path('M37 -111Q112 -77 115 -35L82 -48L76 -22L121 9L111 57L64 102L47 58L51 17L18 8L13 -20L43 -42L28 -75Z','~green',leaf),-108,0,1840)+
  both(k=>shift(grow(twig(0,6,1.16,33,leaf,'#70a75e'),650),k*60,136,k,0,1))+
  grow(heart(0,-12,.54),1210,810);
}
function sprout(){
 return shadow(123,129)+
  grow(line('M0 86Q-33 -20 14 -102',leaf,7)+
  shift(petal(0,0,2.9,-38,'#4a955c'),-6,8)+shift(petal(0,0,2.92,66,'#509552'),-2,-28)+
  petal(11,-84,1.64,19,'#9aa535'),40,1780)+
  loop(11,i=>dot(i*18-90,91+20*Math.sin(i*.9),24-i%5,'~bark'))+
  line('M-117 109Q14 147 114 104','#9b5b33',7)+
  loop(3,i=>act('drop',shift(path('M0 -23C-36 14 22 28 10 -2Z','~blue','#13436a',2),-112+i*195-i*i*49,-105-i%2*19,.8),i*210,1310,43));
}
function acorn(){
 return shadow(95,147)+grow(shift(brush('M0 0C-44 -5 -19 -27 -52 -49Q-65 -71 -47 -75Q-67 -119 -38 -105Q-56 -142 -23 -151Q1 -154 5 -118Q46 -130 37 -84Q73 -73 25 -38Q38 -4 0 0Z','~green',leaf)+line('M0 4L-22 -135M-13 -83L-47 -97M-10 -56L27 -87',cream,2),-9,36,1.12,-37),190)+
  act('drop',turn(brush('M-45 -5Q-58 74 0 95Q55 68 46 -5Z','~caramel',ink)+
   line('M-33 6Q-34 50 -18 62',cream,3)+line('M0 -39L0 -76',ink,9)+oval(0,-17,63,36,'~bark',ink)+
   loop(4,i=>loop(6,j=>path('M'+(-50+j*16)+' '+(-34+i*9)+'q8 18 16 0','#8c5931',ink,1.45))),27,51,-12),0,1190,110);
}
function rings(){
 return oval(0,23,132,127,'~bark',ink,3)+oval(0,0,137,130,'~fur',ink,2.9)+loop(11,i=>
  grow(turn(oval(4,3,10+11*i,8+11.3*i,'none','#a65f35',1.7+i%3*.84),i*17),95*i,940,'50% 50%'))+
  line('M-86 -87L-47 -35L-54 -32L-26 -15M88 98L55 63',ink,3.2)+grow(twig(0,0,.6,58),1120);
}
function mimosa(){
 const branch=twig(0,0,1.55,8,leaf,'#539553')+loop(12,i=>grow(shift(
  dot(0,0,12,'~gold','#ab701b',.7)+wheel(11,()=>dot(0,-10,2.8,'#f7b72e'))+dot(-4,-3,3,cream),
  Math.sin(i*1.2)*31,-72-10*i),90*i,890));
 return both(k=>rock(shift(branch,0,98,k*1.18,k*27,1.18),k*14,80,1910))+rock(shift(branch,0,95,1.38,-8),10,160,1800)+bow(0,97,1,'~lilac','#65416f');
}
function shamrock(){
 const lobe=path('M0 0C-101 -83 -47 -148 0 -102C55 -149 95 -79 0 0Z','~green','#174d38',3)+line('M0 -12V-90M0 -42L25 -65M0 -30L-28 -55',cream,1.8);
 return act('trace',line('M35 139Q-62 97 0 -4',leaf,11),30,810)+
  [-78,78,0].map((a,i)=>turn(grow(lobe,410+i*190,940),a)).join('')+
  light(dot(0,0,11,'~gold')+glint(1,-8,10),1280)+specks(0,0,150,139,9);
}
function palms(){
 const branch=path('M0 12Q-30 -151 12 -239Q33 -92 0 12Z','~green')+loop(14,i=>both(k=>
  shift(path('M0 6Q23 5 60 -38Q22 -21 0 -4Z',i%2?'#347850':'#649351',leaf,1),0,-i*13,k*(1-i*.028),0,.97)))+line('M0 16L9 -220','#ebd385',5);
 return both(k=>rock(shift(branch,0,101,1,34*k),k*30,0,1760))+bow(0,94,1.04,'~gold','#90502a');
}
function osmanthus(){
 return brush('M-141 123L-28 -17L26 -122L-8 -25L80 -83L-16 8L-122 127Z','~bark',ink)+loop(8,i=>{
  const x=i*24-99,y=45-i*21;
  return shift(rock(petal(0,0,2.04,12,'~green')+petal(0,0,1.94,114,leaf),8,95*i,1500)+
    loop(5,j=>grow(bloom(Math.cos(j*1.3)*19,Math.sin(j*1.3)*17,.98-j*.075,'#f4ba39','#ca5b23',4),210+i*94+j*76)),x,y,(i%2?.71:.9),i%2?28:-31);
 });
}
const marigold='<defs><g id="marigold">'+blossom('orange',1)+'</g></defs>';
const printFlower='<use href="#marigold"/>';
function marigoldRing(){
 return marigold+spin(wheel(12,()=>shift(printFlower,0,-111,.62)),53,0,2190)+light(sun(0,0,.77),750);
}
function pathOfFlowers(){
 return marigold+light(crescent(-6,-84,1.04,-12),320,1510)+
  loop(15,i=>rise(shift(printFlower,Math.cos(i*.52)*(.7*i**1.6+16),5+i*8.6,.32+i*.022),1240-76*i,21,1090))+
  light(dot(-18,-94,6,cream)+spark(24,-95,15,cream)+spark(43,-47,9,cream),960);
}
function cedar(){
 const frond=loop(17,i=>both(k=>shift(line('M0 0Q19 -2 48 -29','#256253',5)+
 loop(6,j=>line('M'+(4+j*6)+' '+n(-j*3)+'l5 -13m-3 11l16 -1',j%2?'#699343':'#448155',3)),0,-i*9,k*(1-i*.04),0,1)))+line('M0 2L0 -155','#ac7535',3);
 return both(k=>rock(shift(frond,0,105,k*1.14,k*41,1.14),8*k,70,1960))+rock(shift(frond,0,79,1.42),-13,45,1960)+
  loop(3,i=>act('drop',shift(oval(0,0,24,42,'~caramel',ink)+loop(5,j=>line('M-15 '+(j*13-29)+'q16 16 32 0','#6b371e',2.4)),(i-1)*43,77+i%2*20,.94,(i-1)*-21),630+i*160,860,22));
}
function seed(){
 return shadow(121,135)+rise(path('M0 137Q-103 103 -61 32Q11 36 0 137Z','~caramel',ink)+path('M0 137Q-5 46 71 34Q104 106 0 137Z','~gold',ink),0)+
  grow(twig(0,96,1.25,-24)+twig(0,82,1.36,25,'#2f796a','#7aa059'),260,1260)+
  loop(3,i=>rise(shift(path('M-41 0C-70 -57 51 -53 46 -4Q40 23 -3 19L-33 39L-23 14Z',i===1?'~teal':'~gold',ink,2)+
    line('M-21 -15H23M-21 -4H4',cream,4),(i-1)*86,-72-i%2*48,i===1?1:.79),i*223+540,30));
}
function pomegranate(){
 return shadow(93,130)+rock(shift(twig(0,0,1.32,73),0,-86),18,10,1510)+
  rise(brush('M-34 -80L-43 -136L-9 -116L8 -148L21 -110L45 -123L38 -76C160 -30 99 125 0 125C-123 120 -142 -48 -34 -80Z','~red',ink),130)+
  grow(oval(12,21,82,85,'~cream',berry,2.1)+
    loop(6,i=>turn(shift(loop(7,j=>oval(Math.sin(j)*19,-4+Math.cos(j)*19,7.5,10.3,'~red',berry,.8))+oval(1,-4,10,11,'~red',berry),12,-29),60*i,12,21))+
  bloom(12,21,1.14,berry),520,1140,'50% 50%');
}
module.exports={crocus:()=>bud(),violetBud:violets,mimosa,shamrock,palms,marigoldRing,globe,sprout,oak:()=>tallTree(),familyTree:()=>tallTree(true),acorn,treeRings:rings,carnations:()=>spray(),poppies:()=>spray('poppy'),ballotRose:()=>singleFlower(false),whiteRose:()=>singleFlower(true),osmanthus,marigoldPath:pathOfFlowers,cedar,languageSeed:seed,pomegranate};
