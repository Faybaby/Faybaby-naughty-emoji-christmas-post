'use strict';
const {n,rad,path,line,oval,dot,box,group,shift,turn,fade,loop,both,wheel,points,spark,cream,milk,ink,berry,leaf,brass,glint,shadow,act,rise,grow,light,rock,spin,travel,mirror,bloom,petal,twig,branches,bow,stripe,hatch,sun,flame,crescent,heart,cloud,specks,brush}=require('./ink.cjs');
const type=(word,size=40,fill=ink,y=0)=>'<text text-anchor="middle" y="'+y+'" font-family="Georgia,serif" font-weight="bold" font-size="'+size+'" fill="'+fill+'">'+word+'</text>';
const jewel=(x,y,tone='~red',r=10)=>shift(dot(0,1,r+2,'~bark')+dot(0,0,r,'~gold')+dot(0,0,r*.71,tone)+dot(-r*.28,-r*.3,r*.18,milk),x,y);
function dial(small=false){
 return dot(0,0,115,'~gold',ink,3)+dot(0,0,106,'~navy',ink)+dot(0,0,98,'~cream',ink)+
  wheel(60,i=>line('M0 -94V'+(i%5?'-89':'-84'),ink,i%5?1.6:3.6))+dot(0,0,50,'none',brass,1.2)+
  (small?wheel(12,()=>dot(0,-73,5,ink)):loop(12,i=>shift(type((i||12)+'',25,ink,8),70*Math.sin(rad(i*30)),-70*Math.cos(rad(i*30)))))+
  act('hour',path('M-4 12L-6 -35L0 -57L6 -35L4 12Z',ink),0,1920,small?75:31,'50% 82%')+
  act('hour',path('M-2 19L-3 -63L0 -87L3 -63L2 19Z',small?berry:'#a43034'),0,1920,small?225:360,'50% 82%')+jewel(0,0,'~red',8);
}
function burst(x,y,s,tint,delay=0){
 const art=light(dot(0,0,65,'~shine'),delay,960)+act('burst',
  wheel(21,i=>line('M0 -21Q6 -46 0 -'+(i%2?72:91),i%2?cream:tint,i%2?2.1:4.1)+dot(0,i%2?-81:-100,3,tint)+dot(0,-109-i%3*6,1.8,cream,0)),
  delay,1830)+
  act('burst',wheel(14,i=>spark(0,i%2?-46:-63,7,i%3?tint:milk),15),delay+205,1360);
 return shift(art,x,y,s);
}
function clock(){
 return shadow(124,134)+burst(-82,-82,.71,'#fd6659',1560)+burst(103,-50,.65,'#8edcda',1430)+
  branches(128,155,1.28,'#729058','#93c58a')+dial()+bow(0,99,1.01)+light(glint(80,-82,14),1590);
}
function calendar(){
 const rings=loop(5,i=>shift(box(-8,-136,16,54,8,'~gold',ink)+line('M-3 -125V-99',cream,2.4),i*46-92));
 const page=(value,month)=>box(-124,-110,248,232,12,'~cream',ink,3)+box(-124,-109,248,59,10,'~red',ink)+
  line('M-118 -52H118',ink,3)+type(month,23,cream,-63)+type(value,129,leaf,62)+spark(0,92,13,brass,4);
 return shadow(152,143)+turn(box(-126,-100,252,235,12,'~teal',ink,3)+page('1','JAN')+
  act('peel',page('31','DEC'),90,1290,0,'50% 0%')+rings,7)+specks(0,0,146,118,9,cream,940);
}
function cork(){
 const bottle=brush('M-20 -72H20L23 -7C26 10 59 8 60 45V127Q60 143 46 143H-46Q-60 143 -60 127V46C-59 8 -23 16 -23 -7Z','~green',ink)+
  stripe(-23,-85,46,17,'~gold',ink)+path('M-20 -69L-21 -14L0 19L21 -14L20 -69Z','~gold',ink)+
  stripe(-59,49,118,60,'~cream',ink)+oval(0,76,46,26,'~red',ink)+spark(0,76,21,cream,5,.51)+line('M-47 28L-48 41M-48 113L-48 129',milk,4.5);
 return shadow(132,157)+turn(rock(bottle,10,350,920,'50% 99%')+
  act('pop',box(-17,-154,34,37,6,'~caramel',ink)+box(-23,-156,46,19,6,'~caramel',ink),210,980)+
  loop(12,i=>act('pop',dot((i%2?1:-1)*(22+i*4),-96-i*3,2+i%5,'~gold',cream,1),330+i*45,1280)),16)+specks(0,-18,141,84,10);
}
function skyline(){
 return path('M-157 110H-146V72H-123V40H-97V84H-81V58H-63V23L-50 4L-36 23V57H-19V72H5V18H19V-12L26 -43L33 -12V18H46V58H72V26H97V84H124V55H142V105L159 121Q0 167 -157 110Z','#182c48',brass,1.5)+
 loop(36,i=>box(i%12*23-125,90-Math.floor(i/12)*13,4,7,1,i%4?cream:brass));
}
function fireworks(){
 return skyline()+act('launch',line('M24 102Q-16 -10 -45 -47',brass,2),0,560)+burst(-47,-54,1.03,'#ff7c60',480)+burst(102,-55,.6,'#83d7f8',1020)+burst(54,16,.54,'#ffd676',1460)+
  loop(5,i=>light(line('M'+(-128+i*17)+' '+(126+i*7)+'h'+(247-i*34),i%2?brass:cream,1.8),1200+i*110));
}
function sparkler(){
 return turn(line('M0 -40V150','#554945',5)+line('M0 50V150',cream,1.4)+
  act('trace',line('M0 44V-54','#ffb454',9),0,510)+burst(0,-54,.98,'#fcd157',380)+
  light(spark(0,-54,62,milk),435),-24)+specks(16,0,137,136,11,cream,800);
}
function timeBall(){
 return skyline()+line('M0 -164V94',cream,4)+
  act('drop',dot(0,-44,81,'~silver',ink,2)+loop(5,i=>oval(0,-44,13+i*15,78,'none',cream,1.8))+
   loop(4,i=>oval(0,-44,79,12+i*17,'none','#567e91',1.9))+wheel(10,i=>shift(spark(0,0,6,'#f6e4aa'),0,-70)).replace(/^(.+)$/,'<g transform="translate(0 -44)">$1</g>')+
   line('M-80 -44H80M0 -123V36',milk,3),60,1450,104)+
  burst(104,-64,.57,'#ffcf68',1420)+burst(-113,-22,.52,'#f99968',1670)+light(glint(14,-81,23),1530);
}
function stemware(juice='~gold'){
 return path('M-43 -106H43C45 -10 27 0 6 9V93Q9 101 41 105L39 114H-39L-41 105Q-6 101 -6 93V9Q-43 2 -43 -106Z','~silver',ink)+
  path('M-36 -73H36Q34 -1 0 5Q-35 -1 -36 -73Z',juice)+
  loop(6,i=>rise(dot(i%2?9:-5,-65+i*9,i%3+2,cream),i*70,9,850))+
  line('M-36 -96H35M-26 -79Q-22 -26 -14 -25M0 17V88',milk,3.4);
}
function toast(){
 return both(k=>act('toast',shift(stemware(),k*65,2,1,-k*13),120,1300,k,'50% 100%'))+
  light(glint(0,-128,18)+spark(-43,-139,10,cream)+spark(46,-128,9,cream),550);
}
function countdown(){
 const cards=(k,i)=>shift(box(-47,-69,94,147,8,'~navy',ink)+type(k,110,cream,39)+line('M-45 0H45',ink,4)+box(-47,-11,10,22,4,brass)+box(37,-11,10,22,4,brass),i*101,0);
 return loop(3,i=>rise(cards(3-i,i-1),i*620,42,735))+burst(0,-100,.54,'#e32c35',1590)+light(bow(0,90,.78),1850);
}
function present(x,y,s,fill,ribbon){
 return shift(box(-51,-16,102,81,5,fill,ink)+box(-56,-32,112,24,5,fill,ink)+box(-9,-31,18,96,1,ribbon,ink,1.3)+bow(0,-33,.73,ribbon,ink),x,y,s);
}
function crown(){
 return shadow(141,104)+rise(brush('M-111 66L-146 -82Q-75 19 -59 -72Q-26 18 0 -116Q30 21 65 -70Q79 19 148 -82L113 66Z','~gold','#6b3517')+
  both(k=>jewel(145*k,-81,'~red',13)+jewel(62*k,-74,'~teal',10)+jewel(76*k,24,'~teal',15))+
  jewel(0,-116,'~red',17)+jewel(0,7,'~red',24)+stripe(-115,49,230,41,'~gold',ink)+
  loop(11,i=>jewel(i*20-100,70,i%2?'~rose':'~cream',6)),80,54,1130)+light(glint(8,-127,17)+glint(85,23,13),830);
}
function starRoad(){
 const village=loop(6,i=>shift(box(-20,0,40,45,1,i%2?'~cream':'~gold',ink)+
  path('M-21 0Q0 -41 21 0Z','~teal',ink)+box(-6,21,12,23,5,ink),i*43-107,i%2?18:5));
 return specks(0,-19,147,98,13)+village+path('M-155 42Q-24 32 149 73Q19 176 -155 42','#976746')+
  act('trace',line('M-29 126Q77 107 0 85T-13 44','#fee390',8),400,1690)+light(dot(0,-79,91,'~shine')+
   spark(0,-79,80,'~gold',4,.17)+spark(0,-79,57,cream,4,.18,-45)+spark(0,-79,39,milk),0,1600);
}
function mask(){
 const side=brush('M0 -15Q-39 -63 -109 -41Q-149 -32 -163 -63Q-152 56 -63 58Q-22 67 0 89Z','~lilac',ink)+
  path('M-148 -34Q-73 -25 -10 20Q-47 -87 -148 -34Z','~green','#5c411e')+
  path('M-110 -10Q-59 -26 -26 22Q-83 44 -110 -10Z','#38253b','#ffd490',5)+
  loop(10,i=>dot(-127+i*11,19+27*Math.sin(i*.32),3.2,cream));
 return loop(5,i=>turn(rock(oval(0,-76,23,79,i%2?'~green':'~gold',ink)+
  line('M0 -148V-20',cream,2)+loop(8,j=>line('M-16 '+(-113+j*9)+'l16 10l16 -12',cream,1.5)),18-6*i,i*53,1390),i*27-54))+
  rise(side+mirror(side)+jewel(0,-15,'~red',19),360,25)+light(glint(0,-15,13),1100);
}
function beads(){
 return loop(3,k=>act('drop',shift(loop(29,i=>jewel(137*Math.cos(i*Math.PI/28),210*Math.sin(i*Math.PI/28),['~lilac','~green','~gold'][k],10)),0,-132+k*32),k*270,1110,50))+
  rise(dot(0,120,34,'~gold',ink)+spark(0,120,27,leaf,5,.45),720);
}
function jackBox(){
 return shadow(149,145)+turn(box(-108,-29,216,41,5,'~red',ink),-41,-100,-20)+
  act('spring',loop(6,i=>oval(0,15-i*9,28,7,'none',ink,4))+shift(
    dot(0,4,55,'~cream',ink)+both(k=>dot(21*k,0,4.5,ink)+dot(30*k,14,9,'#f78674'))+
    dot(0,12,13,'~red',ink)+line('M-19 28Q0 47 20 28',berry,3)+
    path('M-55 -16L-66 -75L-21 -50L1 -89L26 -44L67 -78L54 -16Z','~teal',ink)+
    jewel(-65,-73)+jewel(0,-88)+jewel(69,-76),11,-75,.99,-11),180,1360,0,'50% 99%')+
  box(-99,-5,198,131,5,'~red',ink)+box(-88,7,176,105,3,'~gold',ink)+
  spark(0,57,48,'~red',5,.45)+both(k=>dot(63*k,58,13,leaf));
}
function fish(){
 const fishy=brush('M-114 0Q-45 -123 75 -20L130 -58L117 5L135 55L75 18Q-33 108 -114 0Z','~coral',ink)+
  dot(-68,-11,15,cream,ink)+dot(-72,-11,8,ink)+line('M-47 -45Q-17 0 -44 43',ink,3)+
  loop(5,i=>line('M'+(i*17-26)+' -29q17 14 0 27q19 13 0 27',cream,4));
 return loop(7,i=>rise(dot(102-i*28,-80-i%2*33,4+i,'none',brass,2.5),i*142,45,1280))+
   act('swim',turn(fishy,10),0,1740,-1)+path('M-133 86Q-98 54 -68 86Q-26 53 0 86Q37 54 75 86Q111 53 141 86Q4 148 -133 86Z','~teal');
}
function moustache(){
 const side=brush('M-6 49C-49 -7 -86 110 -143 52C-106 153 -12 123 0 82Z','~bark',ink,3)+hatch(-80,83,11,6,17,-16,cream);
 return both(k=>dot(k*63,-45,51,'~teal',ink,5)+dot(k*63,-45,42,'~silver',ink)+
 line('M'+(k*63-25)+' -38l26 -31m-5 26l17 -21',cream,4))+
 line('M-13 -41Q0 -58 13 -41',ink,6)+rock(side+mirror(side),35,200,1480,'50% 28%')+
 oval(0,12,30,40,'~coral',ink);
}
const colors=['#cf333f','#f17531','#f4c346','#3e9360','#285eaa','#603982'];
function rainbow(pride=false){
 const arcs=colors.map((c,i)=>{
  const r=131-i*17;
  return act('trace',line('M'+(-r)+' 50A'+r+' '+r+' 0 0 1 '+r+' 50',c,17.5),i*122,1330);
 }).join('');
 return (pride?grow(heart(0,43,.45),1250):light(sun(55,-89,.89),30))+
  arcs+both(k=>travel(cloud(k*98,66,1.25,milk),k*47,120,1390))+
  (pride?light(spark(0,-117,16,cream),980):rise(oval(-6,89,56,45,'~navy',ink)+stripe(-69,52,128,23,'~gold',ink)+
    loop(8,i=>dot(-49+i*13,43-(i%3)*6,10,'~gold','#b06a23',1.6)),800,42));
}
function prideKite(){
 return line('M-27 77Q118 97 39 131Q12 155 86 169',ink,2.2)+shift(bow(0,0,.44),41,111)+
 act('fly',shift(brush('M-99 -41L0 -130L99 -41L0 109Z','~red',ink)+
  colors.map((c,i)=>path('M-99 -41L'+(-99+33*i)+' '+(i<=3?-42-i*29:-129+(i-3)*29)+'L0 109L'+(-66+33*i)+' '+(i<3?-71-i*29:-100+(i-3)*29)+'Z',c)).join('')+
  line('M-99 -41H99M0 -129V108',cream,2),7,-14,1,19),10,2000)+light(cloud(-105,-78,.7,milk),1230);
}
function prideHearts(){
 return colors.map((c,i)=>rise(shift(heart(0,0,.97,c),i%3*96-96,Math.floor(i/3)*106-59,.85,8-i*4),i*130,48,1030)).join('')+specks(0,0,150,141,9);
}
function pinwheel(){
 return line('M0 -19V150','#805435',10)+spin(shift(wheel(6,i=>
  path('M0 0L-27 -61L0 -129Q70 -33 0 0Z',i%2?'~blue':'~red',ink)+path('M0 0Q45 -70 0 -129Q73 -26 0 0',cream)+spark(7,-78,10,cream,5,.5)),0,-16),590,70,2180)+jewel(0,-16,'~gold',18);
}
module.exports={clock,calendar,cork,fireworks,sparkler,timeBall,toast,countdown,starRoad,crown,
 giftsKings:()=>shadow(152,126)+rise(present(4,-58,1.28,'~red','~gold'),430)+rise(present(-71,52,1.21,'~green','~gold'),130)+rise(present(71,53,1.25,'~lilac','~gold'),20),
 mask,beads,jackBox,fish,moustache,rainbow:()=>rainbow(),prideRainbow:()=>rainbow(true),prideKite,prideHearts,pinwheel,
 cup:()=>shadow(78,143)+rise(shift(stemware('~red'),0,-8,1.26),35)+specks(0,-2,95,112,8),
 watch:()=>shadow(108,143)+line('M0 -128Q-21 -180 91 -156Q195 -127 113 11','#90633a',7)+dot(0,-120,24,'none',brass,8)+rock(shift(dial(true),0,14,.98,12),10,0,1600,'50% 0%')};

