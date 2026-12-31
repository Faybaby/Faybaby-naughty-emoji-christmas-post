'use strict';
const {n,rad,path,line,oval,dot,box,group,shift,turn,fade,loop,both,wheel,points,spark,cream,milk,ink,berry,leaf,brass,glint,shadow,act,rise,grow,light,rock,spin,travel,mirror,bloom,petal,twig,branches,bow,stripe,hatch,sun,flame,crescent,heart,cloud,specks,brush}=require('./ink.cjs');
const crust='#7d391b',hot='#dc4b36';
const steam=(x=0,y=0)=>loop(3,i=>act('steam',shift(line('M-8 -55C-38 -28 18 -29 0 0',i%2?'#d89561':'#f8c367',4.1),x+i*28-25,y-8*(i%2)),i*310,1450));
const roundPlate=(x=0,y=0,s=1)=>shift(oval(0,0,136,36,'~silver',ink)+oval(0,-4,119,27,'~cream',brass)+line('M-104 3Q0 29 104 3',leaf,3),x,y,s);
const crumbs=(count,w,h,tint=cream)=>loop(count,i=>oval(Math.sin(i*10.3)*w,Math.cos(i*2.17)*h,2+i%2,1.8,tint));
function fruit(c='~red',x=0,y=0,s=1){
 return shift(line('M0 -37Q3 -65 -16 -79',crust,7)+petal(0,-60,1,-62,'~green')+
  brush('M-3 -48C-103 -92 -57 66 -20 55Q-2 49 20 56C78 52 71 -92 -3 -48Z',c,crust,2.45)+
  line('M-42 -13Q-42 -40 -23 -40','#ffdea6',4.5),x,y,s,5);
}
function apple(){
 return shadow(112,113)+rock(fruit('~red',1,11,1.86),15,62,1390)+light(glint(-48,-30,17),960);
}
function honeyApple(){
 const stick=shift(line('M-51 0H103',crust,12)+loop(5,i=>oval(-35+i*10,0,8,24-Math.abs(2-i)*3,'~gold',crust)),12,-105,1,-20);
 return shadow(143,125)+rock(fruit('~green',-69,50,1.25),7)+
  box(0,3,116,112,25,'~gold',ink)+stripe(5,-1,107,21,'~caramel',ink)+box(9,39,98,55,6,'~cream',ink)+
  loop(3,i=>shift(path(points(6,14,0),'~gold',crust,1),31+i*25,67))+act('pour',line('M16 -92Q52 -69 42 3','#efa934',7),260,1460,0,'50% 0%')+
  rock(stick,17,0,1620,'94% 50%');
}
function bowl(tint,decoration=cream){
 return brush('M-131 0Q0 55 131 0Q103 115 0 116Q-112 115 -131 0Z',tint,ink)+
  line('M-112 33Q4 87 113 33M-80 78Q0 109 80 78',decoration,3.4)+
  loop(7,i=>spark((i-3)*25,75-1.9*(i-3)**2,10,decoration,5,.5))+
  box(-54,107,108,11,4,'~gold',ink,1.7);
}
function datesBowl(){
 return shadow(126,119)+branches(19,137,1.06)+oval(0,4,132,38,'~navy',ink)+
  loop(13,i=>act('drop',shift(oval(0,0,18,31,i%2?'~bark':'~caramel',ink,1.7)+line('M-7 -18Q-16 0 -7 11',brass,2),
   i<6?i*36-88:i<10?(i-6)*35-54:(i-10)*31-32,i<6?-8:i<10?-44:-79,1,i*59),90*i,1020,60))+bowl('~teal');
}
function sweet(){
 return path(points(8,34,-90),'~gold',crust,1.1)+wheel(6,()=>oval(0,-10,6,13,'~cream',brass,.8))+dot(0,0,8,leaf);
}
function sweetTin(){
 const row=loop(3,i=>loop(3,j=>shift(sweet(),i*64-64,j*64-64,.84,22)));
 return shadow(151,133)+turn(box(-112,-110,224,224,17,'~teal',ink)+box(-100,-100,200,202,10,'~bark',brass)+row,11)+
  act('sweep',shift(box(-104,-105,208,210,14,'~green',ink)+box(-97,-97,194,194,10,'none',brass,3)+
   wheel(8,()=>shift(sweet(),0,-63,.58))+dot(0,0,33,'~navy',brass)+crescent(2,0,.38),66,-60,.74,-10),220,1730,67)+
  light(glint(68,-51,13),1540);
}
function cake(type){
 const king=type==='king',dead=type==='dead';
 const base=oval(0,13,125,95,'~caramel',crust,3)+oval(0,-4,123,93,king?'~cream':'~gold',crust,2.5);
 return shadow(157,121)+roundPlate(0,91,1.12)+
  (king?spin(base+shift(wheel(15,i=>path('M-16 -48L-48 -124L-5 -112L5 -41Z',['#6b418e','#1d845b','#e7a62f'][i%3])),
  0,-5,.96,0,.72)+oval(0,-3,51,37,'~caramel',crust)+oval(0,5,47,28,'~cream',crust)+crumbs(38,111,63),126,30,1700):
   rise(base+shift(dead?wheel(4,()=>path('M-8 0L-8 -63Q-32 -101 -9 -106Q21 -115 8 -73L8 0Z','~caramel',crust,2),45)+
    dot(0,0,23,'~caramel',crust)+crumbs(78,102,69):
    loop(7,i=>oval(i*26-78,0,24,74-Math.abs(3-i)*8,'~coral',crust,1.45))+crumbs(51,91,51),0,0),0,44,1380))+
  (king?light(glint(67,-69,17),1290):steam(0,-104));
}
function talavera(){
 const design=wheel(10,()=>path('M0 -129Q46 -92 0 -63Q-29 -92 0 -129Z','#265d90',leaf,1)+bloom(0,-97,.83,'#edc04c',berry,7));
 return shadow(125,144)+dot(0,0,148,'~teal',ink)+dot(0,0,140,'~cream','#234877',3)+
 spin(design+wheel(10,()=>petal(0,-71,1,-6,'#32877a'),18),75,0,1600)+dot(0,0,62,'#245981',brass)+grow(bloom(0,0,3.46,'#f6a829','#ac291f'),550,1270,'50% 50%');
}
function seder(){
 const foods=['~bark','~cream','~green','~caramel','~teal','~rose'];
 return shadow(120,145)+dot(0,0,147,'~cream',ink)+dot(0,0,138,'none','#4274a0',6)+dot(0,0,49,'none',brass)+
  path(points(3,37),'none',leaf,2.1)+path(points(3,37,90),'none',leaf,2.1)+
  wheel(6,i=>shift(grow(dot(0,0,38,'~silver','#356c82',2)+dot(0,0,33,'~cream',brass,1)+
  [line('M-13 15L13 -15',crust,12)+both(k=>dot(k*13,-k*13,8,cream,crust,1.5)),
   oval(0,0,16,22,foods[i],crust,1.5),petal(0,18,.87,-3)+petal(-1,9,.54,62,'#62a54d'),
   loop(9,j=>dot(Math.cos(j)*15,Math.sin(j)*13,8,foods[i],crust,.8)),
   twig(0,20,.34),shift(oval(0,0,15,24,foods[i],crust,1.5)+petal(0,-11,.41,37),0,5,.8,50)][i],i*240,890,'50% 50%'),0,-90));
}
function matzah(){
 return shadow(132,137)+loop(3,i=>act('drop',turn(box(-99,-106,207,212,5,'~cream',crust,2)+
  loop(13,j=>line('M-86 '+(j*14-85)+'h182','#c08544',.75)+loop(11,k=>oval(-78+k*16,j*14-85,1.2+(j*k)%4*.58,1.75,'#a76637'))),i*17-14),290*i,1140,29));
}
function bread(){
 return roundPlate(0,108,1.1)+brush('M-104 75V-26H99V72Q94 115 -7 117Q-102 117 -104 75Z','~caramel',crust)+
  line('M-87 2V66M-75 30V71M-62 39V79','#db9254',3)+
  act('drop',brush('M-113 -24C-113 -134 108 -137 106 -39Q118 4 91 21Q77 62 48 23Q26 12 12 58Q-9 79 -21 23Q-33 5 -66 38Q-94 46 -94 0Z','~cream',crust,2.5)+
  shift(crumbs(35,91,37,berry),0,-27),180,1460,46)+light(spark(7,-105,15,cream),1310);
}
function redEgg(){
 return shadow(109,150)+branches(114,146,1.13)+
  rock(brush('M0 -151C-76 -151 -156 83 -51 131Q0 158 51 131C156 83 76 -151 0 -151Z','~red',ink,3)+
   line('M-68 -25Q-58 -101 -21 -118M-86 69Q-2 109 87 68M-81 80Q0 120 81 81','#ffbda0',4.1)+
   line('M1 -73V46M-36 -36H38','#ffd182',14),25,0,1810)+light(glint(26,-57,14),1270);
}
function cup(tint,inside='~bark'){
 return line('M70 -40Q153 -75 125 2Q117 33 75 37',ink,23)+line('M70 -40Q153 -75 125 2Q117 33 75 37',brass,17)+
  brush('M-98 -59Q-91 69 -29 83H38Q101 67 99 -59Z',tint,ink)+
  oval(0,-60,99,22,'~cream',ink)+oval(0,-56,87,15,inside,crust,1.4)+
  line('M-92 -32Q-18 0 92 -32M-67 36Q0 60 69 36',brass,4);
}
function tea(){
 return roundPlate(-6,88,1.04)+shift(cup('~cream')+bloom(0,15,1.48,'#e65765')+
  both(k=>shift(petal(0,8,.64,82),k*24,0,k,0,1)),0,0)+steam(4,-89);
}
function cocoa(){
 return shadow(139,121)+both(k=>act('toast',shift(cup(k>0?'~teal':'~red')+heart(0,16,.29,'~cream')+steam(0,-85),k*69,15,k*.74,0,.74),k>0?20:120,1630,k,'50% 91%'));
}
function kettle(){
 return shadow(119,140)+rock(turn(line('M-64 0C-95 -179 110 -180 84 15',ink,17)+
  brush('M-72 40L-160 -65L-109 -55L-47 -12Z','~teal',ink)+
  brush('M-106 98Q-110 -21 -53 -55H57Q118 -12 102 98Q4 145 -106 98Z','~teal',ink)+
  stripe(-71,-69,139,18,'~silver',ink)+box(-20,-85,40,18,6,'~bark',ink)+
  line('M-98 73Q-31 99 95 75M-82 36Q-80 -10 -53 -27','#85d3bb',5),7),-14,290,1550)+
  shift(steam(0,-42),-121,-55,.78,12);
}
function soda(){
 return shadow(102,141)+act('drop',shift(line('M-1 -45V-140L82 -180',berry,13)+line('M0 -125L0 -131M14 -147L21 -151M42 -160L50 -165',cream,9),0,11),140,1160,36)+
  brush('M-83 -92H85L58 119H-50Z','~silver',ink)+path('M-72 -53H73L50 108H-43Z','~red','#973838')+
  shift(line('M-9 -120L-8 77',cream,9),-9,28,.87,-5)+loop(14,i=>rise(dot(27*Math.sin(i*12)+18,90-9*i,2+i%4,'none',cream,1.8),i*48,35))+
  shift(dot(0,0,39,'~gold',ink)+dot(0,0,33,'none',cream,2)+wheel(8,()=>line('M0 0V30',cream,2)),74,-87);
}
function plate(sweetRoll=false){
 const pastry=oval(0,0,45,35,sweetRoll?'~cream':'~caramel',crust,2)+
  (sweetRoll?path('M-46 -3Q-14 -52 40 -14Q23 10 13 0Q7 17 -46 -3',milk)+dot(-3,-10,11,'~red'):
   loop(7,i=>shift(dot(0,0,5,ink),24*Math.cos(i),16*Math.sin(i))))+crumbs(14,32,20);
 return shadow(123,123)+roundPlate(0,92,1.13)+loop(6,i=>act('drop',shift(pastry,[16,-65,72,-22,42,-2][i],79-Math.floor(i/2)*46-i*7,1.17,i%2?-8:12),200*i,1160,49))+
  (sweetRoll?specks(0,-38,119,106,8):steam(-19,-80));
}
function pumpkin(x=0,y=0,s=1){
 return shift(line('M0 -34Q-9 -77 7 -80',leaf,13)+petal(0,-61,1.11,78,'~green')+loop(5,i=>
  oval(([54,-54,29,-29,0])[i],3,36,51+5*i,'~coral','#9d411e',1.9)),x,y,s);
}
function pie(){
 return shadow(138,123)+roundPlate(0,97,1.15)+brush('M-131 -8L-115 74Q10 151 114 71L132 -8Z','~caramel',ink)+
  loop(22,i=>line('M'+(-107+i*10)+' 33l5 '+(59-i%2*8),'#ad632d',2.7))+
  oval(0,-5,128,64,'~coral',crust)+loop(30,i=>dot(129*Math.cos(i*.2094),-5+64*Math.sin(i*.2094),10,'~gold',crust,1.2))+
  grow(brush('M-37 4Q-45 -14 -23 -17Q-26 -36 -4 -38Q10 -45 1 -59Q29 -57 30 -22Q67 13 0 11Z','~cream',crust,1.7),260)+steam(0,-86);
}
function mooncake(){
 return light(crescent(-55,-90,1.09),0)+roundPlate(0,91)+
  brush('M-104 5V66C-99 113 94 141 103 68V5Z','~caramel',crust)+loop(19,i=>line('M'+(-91+i*10)+' 46v36','#984814',3))+
  spin(shift(dot(0,0,114,'~coral',crust)+wheel(14,()=>dot(0,-95,21,'~gold',crust))+
   dot(0,0,88,'~gold',crust)+wheel(8,()=>petal(0,-11,1.6,13,'~caramel'))+bloom(0,0,1.8,cream,brass),0,1,1,0,.76),94,190,1250);
}
function wicker(){
 return path('M-131 -7H131L102 104Q0 146 -102 104Z','~caramel',ink,3)+
  loop(6,i=>line('M'+(-121+4*i)+' '+(4+i*17)+'q'+(121-4*i)+' 32 '+(242-i*8)+' 0','#ffcc74',4))+
  loop(11,i=>line('M'+(-111+22*i)+' 6l'+(21-i*4)+' 105','#804321',3))+stripe(-132,-11,264,20,'~gold',ink);
}
function basket(mode){
 const food=mode===1?oval(-16,-38,127,49,'~green',ink)+oval(-16,-42,121,43,'~red',cream,6)+shift(crumbs(21,86,25,ink),0,-40):
  mode===2?loop(4,i=>grow(shift(oval(0,0,27,64,'~gold',ink)+loop(6,j=>line('M-20 '+(-38+15*j)+'q22 7 40 0','#ae6e27',2))+petal(0,61,1.9,31),i*49-73,-55,1,i*21-31),120+i*193,1280)):
  act('drop',fruit('~green',-78,-46,.72),0,890,74)+act('drop',fruit('~red',65,-46,.81),280,870,74)+act('drop',pumpkin(0,-59,.85),520,1150,88);
 return shadow(148,142)+line('M-126 39C-171 -194 164 -189 123 40','#8b4e29',14)+
  (mode===1?rise(food,110,48,1320):food)+wicker()+(mode===1?rock(bow(0,20,.82),22,810):mode===2?stripe(-111,37,222,11,berry,ink)+stripe(-111,48,222,10,ink)+stripe(-111,58,222,12,leaf):branches(112,140,.88));
}
function potluck(){
 const lid=path('M-140 -15Q-90 -132 117 -47L139 -15Z','~teal',ink)+box(-34,-102,72,33,15,'~bark',ink)+stripe(-140,-29,279,15,'~silver',ink);
 return shadow(143,109)+both(k=>shift(box(-34,0,60,15,6,'~bark',ink),k*140,11))+
  brush('M-123 -30H125Q122 71 88 97Q-2 122 -85 97Q-129 82 -123 -30Z','~teal',ink)+
  loop(5,i=>bloom((i-2)*41,36,.98,cream,brass))+steam(-68,-46)+rock(turn(lid,11,91,0),-26,0,1860,'96% 75%');
}
function platter(share=false){
 return shadow(136,125)+branches(36,150,.95)+
  loop(7,i=>rise(shift(share?fruit(i%2?'~red':'~coral',0,0,.65):sweet(),Math.cos(i*.92)*81,-38+Math.sin(i*.92)*33),i*127,34))+
  (share?bowl('~blue'):roundPlate(0,26,1.15)+shift(cup('~teal')+steam(0,-77),0,83,.56));
}
module.exports={datesBowl,kingCake:()=>cake('king'),sweetTin,seder,matzah,redEgg,paschaBread:bread,apple,talavera,teacup:tea,
 eidTable:()=>platter(),giftBowl:()=>platter(true),redSoda:soda,kettle,picnic:()=>basket(1),cookies:()=>plate(),mooncake,honeyApple,
 panMuerto:()=>cake('dead'),potluck,cocoaMugs:cocoa,pumpkinPie:pie,harvest:()=>basket(0),sufganiyot:()=>plate(true),harvestBasket:()=>basket(2),
 jackLantern:()=>shadow(150,130)+rock(shift(pumpkin()+both(k=>light(shift(path('M-18 7L2 -18L15 9Z',cream,ink),k*34,-13,1,k*8),520,1220))+
  light(path('M-59 15L-37 23V36L-20 38V28L4 29L3 21L19 20L23 29L58 14Q0 94 -59 15Z',cream,ink,1.8)+dot(0,19,46,'~shine'),800),0,13,1.65),10,120,1660)};
