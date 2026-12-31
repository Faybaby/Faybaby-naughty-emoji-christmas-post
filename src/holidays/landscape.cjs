'use strict';
const {n,rad,path,line,oval,dot,box,group,shift,turn,fade,loop,both,wheel,points,spark,cream,milk,ink,berry,leaf,brass,glint,shadow,act,rise,grow,light,rock,spin,travel,mirror,bloom,petal,twig,branches,bow,stripe,hatch,sun,flame,crescent,heart,cloud,specks,brush}=require('./ink.cjs');

const stone='#674030';
const waves=(x=0,y=100,s=1)=>shift(loop(3,i=>travel(shift(line('M-146 0q18 -12 36 0t36 0t36 0t36 0t36 0t36 0t36 0t36 0',i===1?'#57b1b5':'#2c6586',5),0,19*i,1-.19*i),i%2?47:-55,410*i,1510)),x,y,s);
const quiet=(art,d=0)=>act('quiet',art,d,1920);
function whale(){
 const spray=loop(5,i=>act('trace',line(`M44 -61Q${26+i*7} ${-86-i%2*28} ${-15+31*i} ${-131+i%2*28}`,'#68b5cd',6),770,1230));
 const tail=brush('M-51 59Q-120 37 -114 -23Q-146 -24 -151 -74Q-118 -74 -99 -42Q-91 -88 -41 -88Q-49 -44 -89 -25Q-79 11 -44 9Z','~teal');
 const body=brush('M-83 10Q-26 13 -20 -39Q8 -88 84 -60C146 -38 173 68 59 93Q-55 116 -97 34Z','~blue')+
 path('M-86 31Q31 86 131 18C108 108 -20 123 -86 31Z','~cream',stone,1.6)+
  loop(7,i=>shift(line('M0 3q4 22 -10 37','#a05f37',1.4),i*15-15,48-i*i*.42))+
  act('blink',dot(68,0,8,ink)+dot(70,-3,3,milk),890,416)+oval(44,17,14,6,'~rose')+
  rock(brush('M9 26Q-7 95 -76 62Q-39 30 -26 22','~teal'),-37,380,1480,'90% 0%');
 return act('swim',rock(tail,43,60,2020,'99% 92%')+body,0,1780,1)+spray+waves(0,119,.88);
}
function salmon(){
 const fins=brush('M-70 -22L-142 -68Q-119 2 -146 63L-58 30Z','~green')+line('M-120 -35L-81 -12M-120 35L-72 14',brass,3);
 return waves(0,-91,.85)+waves(0,86,1)+act('swim',shift(
  rock(fins,-23,0,1730,'90% 40%')+brush('M-62 -15L-35 -63Q-3 -64 46 -21L35 32L-14 75L-18 28Z','~green')+
  brush('M-101 7Q-6 -93 127 -28Q165 -14 116 20Q12 81 -101 7Z','~rose')+
  path('M66 -48Q30 14 62 44Q111 25 141 -10Q131 -32 66 -48','~teal',ink)+
  path('M-102 7Q13 38 136 -6Q56 92 -102 7','~cream')+dot(102,-24,7,ink)+dot(104,-26,2,milk)+
  loop(21,i=>dot(i*4-43,-13-23*Math.sin(i*.41)**2,1.8,ink))+
  brush('M36 2Q14 33 -32 17L-8 7Z','~green'),0,4,1,-19),0,2010,1);
}
function riverCanyon(){
 const mesa=shift(brush('M0 121V-13L34 -28L54 -95L96 -104L101 -31L128 -8L144 51V121Z','~red')+
  path('M96 -100L98 -30L132 -5L116 42L71 43L86 -60Z','~bark')+line('M33 5L85 -15M43 -26L85 -42M47 -43L86 -55M34 18L108 2',brass,3),-143,0);
 return rise(sun(18,-42,1.18),10,98,2060)+travel(mesa,-57,270)+travel(shift(mirror(mesa),22,-27,.92),60,350)+
  path('M-145 55Q20 -2 155 54L113 121H-130Z','~coral')+
  act('trace',line('M23 28C-89 59 155 58 48 76S-65 113 -36 141','#397a98',21),710,1880)+
  act('trace',line('M24 23C-82 60 152 54 40 73S-70 115 -41 143',cream,3.5),870,1940);
}
const pine=(x,y,s,tint=leaf)=>shift(brush('M0 -102L26 -52H16L34 -17H21L43 7H-43L-21 -17H-34L-16 -52H-26Z',tint,'#214939',1.6)+
 line('M0 -57V19M-17 -28L0 -14L19 -24','#c19b55',2),x,y,s);
function landscape(){
 return rise(sun(-48,-55,1.1),140,79,1900)+travel(cloud(69,-64,.92),56,340)+
  rise(brush('M-163 45L-67 -41L-25 5L55 -69L164 41L113 104H-96Z','~blue')+
   path('M7 -25L55 -69L107 -15L58 -33L52 -14L30 -30Z',milk),0,33)+
  grow(brush('M-161 40Q-91 9 14 51L156 32Q120 149 1 145Q-121 140 -161 40Z','~teal'),160)+
  loop(5,i=>grow(pine(-114+i*21,75+i%2*20,i%2?.87:.62),380+i*131))+
  grow(pine(91,81,1.24),630)+act('trace',line('M-31 80Q20 73 56 81M-55 95H31M-12 108H25',cream,3.5),970,1170);
}
function sailboat(){
 return rise(sun(78,-60,.87),60)+cloud(-84,-60,.91)+act('sail',
  brush('M-133 47Q8 60 131 41L88 96H-87Z','~navy')+
  line('M-109 68Q13 76 108 61',brass,6)+line('M1 52V-149',stone,6)+
  act('wave',brush('M-11 -126Q-71 -77 -109 28L-11 22Z','~cream')+
   brush('M12 -89L12 26L91 27Z','~red')+path('M4 -149L62 -135L4 -116Z',berry,ink),0,2170),0,2030)+waves(0,107,.86);
}
function atlas(){
 const map=dot(0,0,104,'~blue',ink)+loop(5,i=>oval(0,0,16+i*20,104,'none',brass,.9))+
  loop(7,i=>line(`M${-99+1.5*(i-3)**2} ${(i-3)*21}q76 14 ${197-3*(i-3)**2} 0`,cream,1))+
  brush('M-99 -36L-75 -68L-20 -89L-31 -56L-16 -50L-64 1L-34 15L-18 5L-2 34L-41 81L-43 30L-75 0Z','~green',ink,1.6)+
  brush('M55 -83L95 -37L83 -24L98 15L54 66L46 21L21 7L56 -21L24 -43Z','~green',ink,1.6);
 return shadow()+box(-12,97,24,46,5,'~caramel',ink)+oval(0,143,77,12,'~gold',ink)+
  turn(line('M0 -137A126 126 0 0 1 0 115M0 -147V120','#a66029',10)+spin(map,86,60,1740),12)+
  act('trace',line('M38 -27Q-14 -65 -56 -1',cream,4),790,1420)+light(glint(-56,-1,15),1560);
}
function astrolabe(){
 const brassRing=(r)=>dot(0,0,r,'none',brass,4);
 return shadow(128,150)+dot(0,-138,19,'~navy',brass,6)+dot(0,0,132,'~gold',ink)+dot(0,0,102,'~navy',ink)+
  wheel(48,i=>line('M0 -128v'+(i%4?10:23),stone,2))+brassRing(87)+shift(brassRing(57),0,35)+
  spin(wheel(4,()=>shift(brassRing(42),0,48))+turn(line('M-123 0H123',brass,11),-33)+dot(0,0,14,'~gold',ink),266,0,2070)+
  loop(6,i=>light(turn(spark(0,-59,11,cream,5,.45),60*i),210*i));
}
function seaMap(){
 const wind=wheel(4,()=>path('M0 0L0 -56L14 -14Z',berry,stone,1)+path('M0 0L0 -56L-14 -14Z',cream,stone,1));
 return shift(shadow()+brush('M-149 -96L-46 -114L45 -89L148 -108L139 106L49 121L-53 91L-157 114Z','~cream')+
  line('M-46 -114L-52 91M45 -89L49 121','#c3945b',2.1)+
  brush('M-139 -53L-97 -21L-114 33L-70 45L-65 60L-115 88L-140 80Z','~green',leaf,1.6)+
  brush('M126 -12L89 51L108 53L81 98L130 92Z','~teal',leaf,1)+
  act('trace',line('M100 31C77 -14 -48 67 -93 -13M-92 53L5 72',berry,3),0,1820)+
  shift(spin(dot(0,0,36,'none',stone,1)+wind,180,0,1470),3,-36,.95,-15)+light(glint(-91,-14,15),1110),0,0,.99,-12);
}

const chair=(tint='~bark')=>both(k=>shift(
 box(54,17,14,116,3,tint,ink)+box(48,-126,14,190,4,tint,ink)+dot(55,-125,11,'~gold',ink),0,0,k,0,1))+
 loop(4,i=>box(-39+i*23,-81,10,106,5,tint,ink))+box(-63,-122,128,36,7,tint,ink)+box(-82,12,164,33,12,'~fur',ink);
function emptyChair(){
 return shadow(111,139)+quiet(chair())+
  quiet(shift(twig(-58,17,.68,80)+bloom(-37,5,1.75,'~red',ink,5)+bloom(0,-4,1.42,'~red',ink,5),-4,7),860);
}
function rocker(){
 const seat=chair('~caramel')+box(-91,115,181,17,8,'~bark',ink)+
  line('M-109 119Q0 163 109 119','#8a4e2e',13)+
  brush('M-72 -54Q-32 -90 38 -48L60 -2L55 15H-58Z','~red')+
  loop(3,i=>line('M-58 '+(-29+i*15)+'Q-8 '+(-59+i*19)+' 51 '+(-26+i*17),brass,3))+
  both(k=>box(58*k-29,-9,58,15,6,'~caramel',ink));
 return shadow(147,139)+rock(shift(seat,0,-8,.99,4),-17,0,2020)+grow(twig(-80,135,.8,-22),680)+light(heart(80,-78,.4,'~rose',21),750);
}
const windowPane=(x,y,w,lit,d=0)=>shift(box(-20,-27,40,54,4,'~navy',ink)+light(box(-18,-25,36,50,2,lit),d,1060)+
 line('M-20 -1H20M0 -27V27',stone,4)+box(-24,22,48,7,1,'~cream',ink),x,y,w);
function cabin(tone,night=false){
 const lit=night?'~gold':'~cream';
 return box(-107,-46,214,167,3,tone,ink)+
   box(54,-114,28,72,2,'~bark',ink)+brush('M-140 -38L-10 -140L138 -40L123 -28L-9 -118L-128 -24Z',night?'~navy':'~red')+
   brush('M-106 -43L-10 -116L107 -46V-35H-106Z',tone)+
   dot(-5,-67,22,'~gold',ink)+line('M-26 -67H15M-5 -86V-45',ink,2.4)+
   both(k=>windowPane(k*73,33,1.15,lit,k>0?200:590))+
   box(-36,5,72,114,25,'~bark',ink)+box(-24,62,47,47,3,'none',brass)+dot(20,55,4,'~gold')+
   box(-120,112,240,15,2,'~silver',ink);
}
function porch(){
 return shadow(156,138)+shift(cabin('~cream',true),0,22,.86)+both(k=>grow(pine(k*111,106,.87),100+k*85))+
  light(shift(dot(0,0,82,'~shine')+box(-12,-14,24,32,6,'~gold',stone)+box(-17,-19,34,9,1,'~navy'),0,12),920)+
  grow(heart(0,56,.3),780);
}
function schoolhouse(){
 return shadow(135,146)+shift(cabin('~red'),0,28,.85)+
  box(-46,-115,88,65,2,'~cream',ink)+box(-27,-108,48,58,20,'~navy',ink)+
  brush('M-62 -115L-2 -159L58 -115Z','~navy')+
  rock(shift(brush('M-23 21Q-14 12 -15 -8Q0 -31 14 -8Q13 9 23 21Z','~gold')+dot(0,22,6,'~gold',ink),-3,-84,.84),-36,240,1970,'50% 0%')+
  both(k=>loop(3,i=>light(shift(line('M-18 0H13',brass,5),86*k,-120+i*21,.84,k*(i-1)*21),690+150*i)));
}
function hauntedHouse(){
 const bat=brush('M-49 -12Q-20 -14 -8 -4L-6 -13L0 -5L9 -15L9 -3Q24 -19 47 -13Q24 -3 27 9Q10 2 1 22Q-14 4 -28 7Q-23 -7 -49 -12Z',ink);
 return rise(crescent(73,-78,.94,-18),0,53)+shift(cabin('~lilac',true),-5,23,.88,4)+
  shift(box(-27,-78,54,137,1,'~navy',ink)+brush('M-42 -77L8 -146L40 -77Z','~bark')+windowPane(0,-31,.77,'~gold',850),-96,55,1,-6)+
  act('fly',shift(bat,2,-104,1.11,11),450,1440)+act('fly',shift(bat,102,-47,.58,-22),920,1420)+
  grow(pine(119,105,1.01,ink),130);
}
function homecoming(){
 return shift(cabin('~teal',true),0,-30,.88)+
  act('trace',line('M0 72Q104 106 2 150',brass,23),0,1800)+
  act('wave',brush('M-147 -45Q-9 17 147 -45V7Q-1 75 -147 8Z','~navy')+
   loop(7,i=>spark(-111+37*i,27-3*(i-3)**2,12,cream,5,.45)),130,1730)+
  grow(heart(-2,12,.58),960);
}
function skyline(lit){
 return loop(11,i=>{
  const h=[49,74,92,58,84,56,96,80,127,86,63][i];
  return quiet(shift(box(0,0,27,h,1,i%2?'~navy':'#193850',ink,1)+
   (i===8?box(12,-30,3,30,1,ink):'')+loop(Math.floor(h/16),j=>box(7,8+j*13,9,5,0,lit)),-150+i*27,118-h),i*33);
 });
}
function twinLights(){
 return both(k=>act('grow',path('M-12 68L-25 -147H24L12 68Z','~silver')
   .replace('<path','<path transform="translate('+k*24+' 0)" opacity=".81"'),450+k*100,2270,0,'50% 100%'))+
   skyline('#e6be7e')+quiet(line('M-149 119H146M-109 127H93',brass,2.3),960);
}
function quietSky(){
 return quiet(crescent(-47,-74,.89,-21))+
  quiet(cloud(80,-24,1.16),640)+skyline('#b2ced3')+waves(0,131,.77)+
  loop(4,i=>quiet(glint(17+i*31,-132+i%2*41,8),310*i));
}
function ofrenda(){
 return shadow(148,135)+rise(box(-106,23,212,95,5,'~lilac',ink)+box(-142,66,284,61,4,'~red',ink)+
  loop(7,i=>spark(-114+i*38,98,16,cream,8,.5)),0)+
  quiet(box(-57,-127,114,142,3,'~gold',ink)+box(-42,-113,84,112,3,'~navy',ink)+heart(1,-49,.52,'~rose'),350)+
  both(k=>box(92*k-13,-42,26,63,5,'~cream',ink)+light(flame(k*92,-43,.94),k===1?1090:820))+
  loop(9,i=>grow(bloom((i-4)*30,48-i%2*20,1.34,i%2?'~coral':'~gold',berry,14),410+i*88));
}

function mallet(){
 return box(-14,-56,28,190,7,'~caramel',ink)+brush('M-90 -107H-50L-37 -96H10Q83 -114 105 -53Q52 -70 34 -50H-50L-59 -42H-92Z','~silver')+
  box(-91,-107,18,64,3,'~navy',ink)+line('M-5 -34V118',brass,3);
}
function hammer(){
 return shadow(148)+box(-130,94,260,37,4,'~bark',ink)+line('M-121 112H97M-78 121H61',brass,2)+
  act('drop',box(-85,49,9,45,2,'~silver',ink)+box(-94,44,27,8,2,'~silver',ink),668,390,42)+
  rock(shift(mallet(),27,-3,1.02,-54),29,10,1410,'98% 92%')+
  both(k=>light(glint(-80+29*k,19+9*k,12),669));
}
function tools(){
 const wrench=brush('M-11 105V-67Q-65 -95 -22 -142V-100H17V-143Q65 -116 10 -67V104Q31 128 0 140Q-28 133 -11 105Z','~silver')+dot(0,120,8,ink);
 return shadow(144)+act('fan',turn(wrench,42),260,1190,54)+act('fan',turn(mallet(),-31),330,1100,-33)+
  rise(box(-134,-4,268,128,8,'~red',ink)+stripe(-139,-9,278,43,'~red',ink)+
   both(k=>box(69*k-16,16,32,35,3,'~gold',ink)+dot(69*k,29,5,ink))+heart(0,76,.51,'~cream'),440,63);
}
function workBoot(){
 return shadow(161,128)+act('drop',
  brush('M-107 -104L25 -123L44 -8L68 24Q161 22 151 102L-118 113L-121 15Z','~caramel')+
  brush('M-120 76Q21 107 148 74L155 113L-4 125L-39 107L-46 124H-129Z','~navy')+
  brush('M-121 -118L21 -141L43 -94L-112 -78Z','~bark')+line('M-95 -71V17Q-23 -3 -7 52M76 36L66 72',brass,3)+
  loop(5,i=>shift(dot(0,0,7,'~gold',ink)+line('M0 0Q18 -15 43 -17',cream,5),-5+i*9,-64+i*25))+
  loop(9,i=>box(-117+i*30,106,13,18,2,ink)),70,1550,125)+
  loop(3,i=>rise(oval(42+i*46,122,10-i*2,4,brass),1110+i*140,12));
}
function thermos(){
 return shadow()+shift(box(-60,-100,120,220,28,'~red',ink)+stripe(-60,-86,120,33,'~silver',ink)+
  stripe(-60,79,120,27,'~silver',ink)+box(-34,-128,68,31,5,'~navy',ink)+oval(0,-126,31,4,ink)+
  loop(3,i=>line('M-52 '+(-11+i*17)+'q56 14 104 -2',brass,3)),-49,19,1,-6)+
  act('steam',line('M71 -39C39 -82 91 -80 53 -132M104 -51C132 -68 90 -100 114 -131',brass,5),210,1890)+
  rock(shift(box(-47,-41,91,118,24,'~blue',ink)+oval(0,-34,45,12,'~silver',ink)+oval(0,-35,36,6,'~bark')+
  stripe(-46,38,89,21,'~silver',ink),79,44),16,0,1850);
}
function stocking(){
 const shape=brush('M-14 -106H111L84 63Q66 146 -76 127C-174 105 -162 21 -78 11L-31 5Z','~red')+
  path('M-102 18Q-57 17 -66 127C-148 110 -177 46 -102 18Z','~cream',ink)+
  path('M32 112Q31 48 86 49Q79 94 32 112Z','~cream',ink)+
  line('M-25 -72L-65 2L-77 2M95 -47L-23 111',brass,1.8)+
  box(-42,-141,174,65,19,'~cream',ink)+spark(29,-11,39,cream,8,.49)+
  twig(71,-83,.56,48)+bow(77,-109,.87,'~green');
 return rock(shape,-20,0,2120,'76% 0%')+light(glint(-45,57,14),730);
}
function snowyWindow(){
 return box(-123,-128,246,247,8,'~bark',ink)+box(-109,-115,218,221,1,'~navy',ink)+
  rise(crescent(42,-64,.61,-17),0,68)+path('M-109 59Q0 29 109 74V105H-109Z',cream)+
  pine(-68,71,.91)+pine(60,90,.71)+
  loop(32,i=>act('drop',dot(96*Math.sin(i*2.37),84*Math.cos(i*7.31),1+i%4,milk),85*i,1070,33))+
  box(-8,-117,16,226,0,'~caramel',ink)+box(-115,-10,230,18,0,'~caramel',ink)+
  box(-151,101,302,24,6,'~bark',ink)+branches(132,123,.67)+bow(0,107,.87);
}
function bells(){
 const bell=brush('M0 -54C88 -54 29 43 81 72Q0 99 -81 72C-34 30 -90 -52 0 -54Z','~gold')+
  line('M-47 6Q-41 -43 -9 -43M-55 50Q3 67 55 50',cream,4)+oval(0,72,81,13,'~bark',ink)+
  rock(dot(0,77,18,'~gold',ink),-25,310,1680)+starMark();
 return both(k=>shift(rock(bell,k*32,40+k*25,2320,'50% 1%'),k*63,13,.92,-23*k))+
  grow(twig(0,-70,.89,65)+twig(0,-70,.89,-51),100)+rock(bow(0,-67,1.83),-8,0,1910)+
  both(k=>light(glint(114*k,-25,17),950+k*210));
}
function starMark(){return spark(0,12,25,cream,6,.42)}
module.exports={whale,schoolhouse,emptyChair,sailboat,tools,porch,workBoot,hammer,thermos,twinLights,quietSky,rocker,riverCanyon,salmon,atlas,astrolabe,seaMap,hauntedHouse,ofrenda,homecoming,landscape,stocking,snowyWindow,bells};
