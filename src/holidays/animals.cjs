'use strict';
const {path,line,oval,dot,box,group,shift,turn,fade,loop,both,wheel,spark,cream,milk,ink,berry,leaf,brass,glint,shadow,act,rise,grow,light,rock,spin,travel,mirror,bloom,petal,twig,branches,bow,stripe,hatch,sun,flame,crescent,heart,cloud,specks,brush}=require('./ink.cjs');
function eye(x,y,r=1){
 return shift(act('blink',oval(0,0,8,10.5,'#281e21')+dot(-2,-4,2.7,milk)+dot(4,4,1.2,'#f2be85'),1030,430),x,y,r);
}
function egg(fill='~teal',y=0,s=1,a=0){
 const rim='#754027';
 return shift(brush('M0 -69C-37 -69 -62 15 -42 42C-23 74 28 70 44 39C60 11 35 -69 0 -69Z',fill,rim,2.6)+
  path('M-48 4Q0 21 48 4L50 19Q0 37 -50 19Z','#ffce60')+
  line('M-48 1Q0 18 48 1M-49 23Q0 41 49 23',cream,2.4)+
  line('M-46 9L-37 19L-25 13L-12 23L0 16L12 23L25 13L37 19L46 9',berry,3.7)+
  loop(5,i=>bloom(-34+17*i,-10-(i-2)**2*1.8,.39,milk,berry,6))+
  line('M-35 -32Q0 -20 35 -32M-42 41Q0 55 42 41',cream,3.5)+
  dot(0,-43,4,cream)+dot(17,-46,3,cream)+dot(-17,-46,3,cream)+
  fade(.62,line('M-32 -8Q-30 -28 -16 -43',milk,4)),0,y,s,a);
}
function daisies(){
 return both(k=>shift(petal(0,4,.85,44,leaf)+petal(4,2,.9,-39,'#548955')+petal(15,11,.72,68,'#9cb258')+
  rock(line('M-2 2Q20 -33 9 -56',leaf,2.8)+bloom(9,-56,.82,'#ffecc9',brass,11),-11*k,1100,1160)+
  bloom(2,-12,1.1,milk,'#ecac3c',10)+bloom(27,-4,.68,'#ff9672')+bloom(-19,5,.63,'#ffda70'),k*107,127,k,0,1));
}
function rabbit(moon=false){
 const cinnamon='#855033',white='#fff6df';
 const ear=brush('M-15 -38C-56 -45 -86 -127 -71 -150Q-60 -172 -38 -150Q-12 -123 -12 -49Z','~fur',cinnamon,2.5)+
  path('M-34 -51Q-79 -106 -61 -144C-39 -144 -28 -83 -24 -59Z','~rose')+
  hatch(-62,-138,4,4,10,-32,cinnamon)+line('M-70 -129Q-68 -144 -65 -147',milk,3.5);
 const ears=rock(ear,-9,50,1210,'85% 95%')+rock(turn(mirror(ear),13,21,-37),18,400,1400,'14% 96%');
 const body=brush('M-35 10Q-82 44 -74 103C-82 135 -36 143 2 142Q76 146 72 100Q70 35 37 14Z','~fur',cinnamon,2.8);
 const feet=both(k=>shift(oval(0,0,31,19,'~cream',cinnamon,2)+line('M-4 14Q-1 4 4 6M6 16Q9 6 13 8','#b5865e',1.6),53*k,123,k,9*k,1));
 const head=brush('M-60 -32C-60 -65 -22 -69 2 -66C43 -66 67 -48 63 -18Q85 6 63 22C52 39 -51 43 -64 21Q-77 6 -60 -16L-68 -16Z','~fur',cinnamon,2.7)+
  path('M-56 -21Q-45 -46 -20 -51Q-30 -16 -56 -21M56 -20Q52 -44 16 -57Q34 -25 56 -20','#efcfad')+
  both(k=>oval(40*k,3,14,8,'#f19980')+eye(k*31,-14,.88)+hatch(k*43,13,3,3,6,k*8,cinnamon))+
  both(k=>oval(k*13,6,19,14,white))+
  both(k=>shift(line('M31 6Q57 2 78 -4M31 10Q58 10 81 16M34 14Q49 18 72 26','#76503d',1.3),0,0,k,0,1))+
  act('sniff',path('M-7 0Q-6 -6 0 -5Q16 -6 3 5L0 7Z','#ad5d53',cinnamon,1.25)+
   line('M0 6Q1 17 10 12M0 9Q-4 18 -10 12',ink,2),720,820)+
  line('M-35 -51Q-25 -57 -14 -57M9 -58L15 -56',milk,2.4)+
  (moon?'':shift(petal(28,-52,.62,72)+petal(29,-50,.48,-28)+bloom(35,-53,1.27,'#ee7f6a',cream,7)+bloom(58,-42,.78,'#ffcc56')+bloom(14,-60,.66,milk)));
 const arms=both(k=>shift(
  brush('M48 46Q70 42 75 66C78 85 46 99 37 90Q24 79 42 71L59 64','~cream',cinnamon,2.5)+
  line('M36 78L43 77M40 85L46 83','#b5865e',1.75),0,0,k,0,1));
 return body+feet+ears+rock(head,6,210,1280)+
  (moon?bow(0,37,.56,'~red')+shift(oval(0,0,43,34,'~gold',cinnamon,2.8)+oval(0,-6,40,29,'#ffd973',cinnamon,2)+wheel(12,()=>oval(0,-19,4,9,'#c86c2b'))+bloom(0,0,.82,'#f1ad4b'),0,84):
   shift(rock(egg('~teal',0,.77),-13,210,1430),0,85)+bow(0,37,.48,'~red'))+arms;
}
function bunny(){
 return shadow(146,142)+branches(111,145,1.04)+shift(egg('~rose'),-96,88,.54,-21)+shift(egg('~gold'),101,84,.64,22)+
 act('hop',rabbit(),0,1070)+daisies()+grow(bloom(-11,143,.73,milk),760)+grow(bloom(10,149,.49,'#ff926e'),940)+
  light(glint(-117,-68,10)+spark(101,-27,9,cream),1290);
}
function lilyFloret(x,y,a,s=1){
 const pet=brush('M0 0C-5 -22 -47 -53 -12 -86Q-9 -91 -9 -102Q26 -78 17 -41Q8 -9 0 0Z','~cream','#946333',1.5)+
  path('M0 0Q-22 -51 -9 -77Q-1 -21 0 0','#dfc371')+line('M0 -15Q12 -46 1 -83','#c49854',1)+
  loop(10,i=>dot((i%2?1:-1)*(2+i%4),-7-4*i,1.06,'#ba692f'));
 return shift(loop(6,i=>act('petal',turn(pet,i*60),140+i*130,1150,7+i*8,'50% 50%'))+
  loop(6,i=>turn(line('M0 0Q-6 -17 0 -34','#a97724',2.2)+oval(0,-34,6.3,3.2,'#983c23'),i*60))+
  dot(0,0,7,'#daa448'),x,y,s,a);
}
function lily(){
 return rise(sun(0,-53,1.34),0,64,1900)+path('M-155 41Q-73 -56 22 -13T151 48Q35 187 -117 95Z','#717d57')+
 brush('M-7 -119H8V-85H41V-72H8V37H-7V-72H-41V-85H-7Z','~bark','#4e3227',2.3)+
 line('M-3 -116V-83H-38M-3 -70V13','#eeb86b',2)+
 path('M-147 56Q-44 -18 129 83Q32 188 -147 56','#34644c')+
 both(k=>shift(loop(6,i=>petal(3+9*i,101-i*6,2.47-i*.098,37+i*11,i%2?'#487246':leaf)),0,0,k,0,1))+
 lilyFloret(-97,35,37,.72)+lilyFloret(89,52,8,.81)+lilyFloret(-8,55,57,1.13);
}
function littleBird(main='~gold',wing='~coral',blink=true){
 return brush('M-55 6C-57 -63 28 -82 44 -27Q49 -7 66 0L51 7Q57 76 -17 60Q-47 57 -55 23L-85 1Z',main,ink,2.5)+
  path('M-22 59Q-54 3 40 -14Q68 65 -22 59',cream)+
  rock(brush('M5 0Q-36 -37 -64 16Q-67 24 -55 23Q-52 35 -43 30Q-32 40 -16 27Q3 18 5 0Z',wing,ink,2)+
   line('M-48 19Q-33 6 -27 11M-33 21L-24 17',cream,2),-23,310,1140,'95% 50%')+
  (blink?eye(21,-26,.78):line('M14 -26Q20 -32 27 -26',ink,3))+oval(13,-8,9,5,'#f38d79')+path('M44 -23L67 -15L46 -9Z','#e99a38',ink,2);
}
function chick(){
 const zig='L-70 48L-42 24L-11 54L13 27L30 43L58 17L84 39';
 return shadow(119,136)+branches(124,143,.9)+rise(
  brush('M-68 9C-105 -47 -67 -107 -14 -107Q-29 -139 -1 -115Q1 -159 14 -118Q46 -144 25 -103C94 -81 87 -27 68 6L70 65H-76Z','~gold','#a65721',2.6)+
  both(k=>shift(rock(brush('M59 11Q86 -41 120 -48Q121 -28 110 -17Q131 -23 111 6Q86 29 69 33','~gold','#b56025'),28*k,450,1250,'5% 98%'),0,0,k,0,1))+
  both(k=>eye(34*k,-49,.9)+oval(47*k,-23,13,7,'#f78660'))+
  path('M-19 -29Q0 -50 19 -29L0 -17Z','#e35d24','#a7491e',2)+line('M-13 -29L9 -27',ink,1.4),120,83)+
  act('shell',brush('M-86 19Q-77 -113 15 -116Q78 -105 84 39L58 17L30 43L13 27L-11 54L-42 24L-70 48Z','~rose',berry,2.5)+
   loop(5,i=>bloom(i*28-56,-28-(i%2)*17,.65,milk))+line('M-72 -48L-46 -76L-18 -58L4 -87L31 -61L55 -75',cream,6),0,1210,0,'85% 61%')+
  brush('M-86 19'+zig+'Q84 135 0 135Q-85 131 -86 19Z','~rose','#9b5036',2.7)+line('M-78 70Q-4 103 76 70M-72 85Q1 118 70 85',cream,3)+
  loop(7,i=>bloom(i*21-63,55+9*(i%2),.47,cream,brass,6))+daisies();
}
function groundhog(night=false){
 const rug='#7e4c2e';
 const critter=both(k=>dot(55*k,-109,23,'~caramel',ink)+dot(55*k,-109,15,'#7c432c'))+
  oval(0,22,95,117,'~caramel',ink,2.3)+oval(0,64,64,83,'~fur')+
  brush('M-84 -34Q-89 -135 0 -135Q88 -130 84 -32C13 64 -95 10 -84 -34Z','~caramel',ink)+
  both(k=>eye(k*32,-73,1.14)+hatch(57*k,-76,6,3,14,-13*k,ink)+box(-1+k*10-9,-17,18,29,3,cream,ink,1.9)+
    oval(k*23,-32,33,24,'~cream'))+oval(0,-51,22,14,ink)+oval(-6,-56,7,3,'#946554')+
  line('M0 -45V-29Q-16 -14 -29 -29M0 -29Q19 -10 29 -29',ink,2)+
  bow(0,25,.88,night?'~blue':'~red');
 if(night){
  const hill=brush('M-164 88Q17 13 154 92Q134 147 8 135Q-121 144 -164 88Z','~cream');
  return light(sun(-103,-85,.68),0)+hill+
   act('shadow',oval(63,108,83,19,'#544353')+oval(121,113,27,19,'#544353'),530,1690)+
   rock(shift(critter+
     both(k=>shift(oval(0,0,23,32,'~caramel',ink)+hatch(-11,12,4,6,12,0),k*54,65,1,21*k))+
     both(k=>shift(oval(0,0,32,19,'~caramel',ink)+hatch(-11,0,4,6,13,0),k*46,130)),
    -62,-20,.82,7),19,290,1800)+
   rise(shift(twig(90,90,.96,18),-15,0),330);
 }
 return light(sun(83,-98,.85),280)+
  oval(0,100,148,37,'~cream','#875e35')+oval(0,95,134,24,'#472e23')+
  rise(critter,0,107,1260)+brush('M-151 104Q0 124 151 104Q93 158 3 148Q-98 157 -151 104Z','~cream','#a17a50')+
  both(k=>shift(oval(0,0,32,24,'~caramel',ink,2.2)+line('M-9 8v12M4 7v15M17 4v14',ink,2.7),k*68,97));
}
function lovebirds(){
 return branches(110,145,.92)+line('M-154 94Q7 54 156 94','#885631',11)+
 both(k=>travel(shift(littleBird(k<0?'~blue':'~rose',k<0?'~teal':'~red'),k*70,7,-k,0,1),110*k,5,1150))+
 grow(heart(0,-97,.63),760)+light(heart(-76,-102,.23,'~rose',-21)+heart(77,-114,.24,'~red',23),1140);
}
function nest(){
 return branches(103,156,1.12,'#4c6352','#81a76c')+rock(shift(littleBird('~teal','~blue'),-57,-63,.98,-2),14,70,1200)+
 rise(shift(mirror(littleBird()),60,-14,.68,-12),300,38,920)+
 brush('M-130 5Q-44 19 132 4Q118 124 -4 127Q-111 118 -130 5Z','~caramel',ink)+
 loop(9,i=>line('M'+(-127+3*i)+' '+(4+8*i)+'q114 '+(i%2?62:36)+' '+(253-i*6)+' '+(i%2?12:-4),i%2?'#823d20':'#f5bd66',4.7))+
 both(k=>shift(bloom(72,75,1.1,'#ffd4bb')+bloom(36,105,.7,milk),0,0,k,0,1));
}
function cat(){
 const dark='#233039';
 return light(crescent(65,-78,1.22),0)+shadow(126,140)+
 rock(line('M30 122Q121 151 125 66Q125 40 104 38Q90 34 86 56','#1f2730',22),-22,80,1260)+
 oval(0,50,62,89,dark,ink,2.4)+both(k=>oval(k*34,127,28,15,'#30434b',ink,2))+
 brush('M-78 -112L-34 -87Q-13 -95 27 -88L67 -119L66 -63Q101 11 2 14Q-97 21 -68 -60Z',dark,'#151a25')+
 both(k=>shift(path('M43 -77L61 -99L58 -66Z','#cc725e')+shift(act('blink',oval(0,0,18,14,'#e9da55')+oval(0,0,4,13,ink)+dot(-5,-5,3,milk),890,570),32,-42)+line('M19 -21L91 -29M21 -15L88 -8','#f8d8ae',1.55),0,0,k,0,1))+
 path('M-7 -24H8L0 -14Z','#ed987f')+bow(0,22,.77,'~coral')+light(glint(-110,-63,13),760);
}
function turkey(){
 return shadow(121,148)+loop(9,i=>act('fan',turn(
  oval(0,-50,30,110,i%2?'~coral':'~red',ink)+oval(0,-120,18,26,'~gold',ink,1.2)+
  line('M0 -124V-18M-18 -85L0 -69L19 -85M-21 -64L0 -49L19 -66',cream,3),-84+i*21,0,22),50+i*65,1130,-84+i*21,'50% 92%'))+
 both(k=>shift(line('M0 85V139M-13 141L0 132L14 141','#c77a28',7),k*30))+
 oval(0,38,75,81,'~bark',ink)+both(k=>shift(turn(oval(0,0,22,41,'~caramel',ink),26*k),69*k,47))+
 brush('M-19 8Q-26 -19 -22 -42C-60 -135 56 -134 32 -55L34 27Q-20 43 -19 8Z','~blue',ink)+
 eye(-13,-78,.7)+eye(21,-78,.7)+oval(14,-42,10,25,berry,ink,1.7)+path('M-15 -60Q3 -70 26 -60L-1 -46Z','#ffbe40',ink);
}
module.exports={bunny,lily,chick,groundhog:()=>groundhog(),shadow:()=>groundhog(true),nest,lovebirds,blackCat:cat,turkey,
 moonRabbit:()=>light(crescent(-54,-63,1.26,-40),120)+shift(act('hop',rabbit(true),0,1290),11,18,.92)+specks(11,-33,146,96,7)};
