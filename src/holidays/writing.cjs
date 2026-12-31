'use strict';
const {n,rad,path,line,oval,dot,box,group,shift,turn,fade,loop,both,wheel,points,spark,cream,milk,ink,berry,leaf,brass,glint,shadow,act,rise,grow,light,rock,spin,travel,mirror,bloom,petal,twig,branches,bow,stripe,hatch,sun,flame,crescent,heart,cloud,specks,brush}=require('./ink.cjs');

// Folded letters, cloth spines, stationery and civic post.
function tome(x,y,w,color,tilt=0){
 const width=w-35;
 return shift(box(-w/2,-21,w,42,11,color,ink)+box(-w/2+26,-14,width,27,3,'~cream',ink,1.5)+
  both(k=>line('M'+(-w/2+32)+' '+k*5+'h'+(width-10),'#b47642',1.3))+
  line('M'+(-w/2+12)+' -15v30',brass,3)+path('M43 -6h14v43l-7 -9 -7 9Z',berry),x,y,1,tilt);
}
function books(){
 return shadow()+loop(4,i=>act('drop',tome([0,-20,6,-10][i],108-i*43,234-i*18,['~red','~green','~gold','~navy'][i],i===3?-4:0),i*235,750,98))+
  rise(shift(sun(-18,-84,.89)+cloud(54,-63,.76),13,-2),730)+light(glint(-90,-114,12),1380);
}
const scrawl=(x,y,count,width,step=13,tint='#905836')=>act('trace',
 shift(loop(count,i=>line(`M0 ${step*i} q7 -3 13 0h${width-27-(i===count-1?width*.31:0)}`,tint,2.6)),x,y),520,1280);
function quillArt(x,y,s,a=0){
 return shift(brush('M0 0C-67 -80 9 -135 117 -178Q133 -106 70 -68L101 -77Q62 -19 0 0Z','~cream')+
  loop(12,i=>line(`M${i*6} ${-12-i*10}l${i<8?33:24} -9`,'#965830',1.4))+
  line('M-30 57Q-2 -27 95 -150',ink,4)+line('M-24 41Q-1 -29 84 -134',brass,1.7),x,y,s,a);
}
function quill(){
 return shadow()+shift(box(-117,7,215,89,4,'~cream',ink)+scrawl(-96,35,3,127),-7,8,1,-9)+
  act('sweep',quillArt(23,14,.98,0),0,1780,97,'5% 95%')+
  box(38,43,90,79,13,'~blue',ink)+box(52,29,61,23,4,'~gold',ink)+oval(83,30,30,8,ink)+
  box(45,64,73,40,4,cream)+glint(61,66,9)+spark(83,84,13,berry,5);
}
const bookLeaf=(color,inside)=>brush('M1 -79Q56 -117 131 -83V97Q58 76 1 117Z',color)+line('M9 -68Q61 -96 121 -76M10 102Q45 75 120 89',brass,1.8)+inside;
function volume(color,side1,side2){
 const open=(content,edge)=>act('fold',bookLeaf('~cream',content),220,1200,0,edge);
 return shadow(150,122)+both(k=>shift(bookLeaf(color,''),k*3,9,k*1.06,0,1.03))+
  mirror(open(side1,'0% 50%'))+open(side2,'0% 50%')+
  path('M66 86H85V130L76 122L66 130Z',berry);
}
function storyBook(){
 return volume('~red',scrawl(17,-47,8,101,16),scrawl(18,27,4,97))+
  grow(shift(sun(55,-43,.65)+cloud(82,-15,.55)+twig(-35,-10,.98,8),12,-31),670)+
  rise(loop(4,i=>spark(-85+54*i,-103+19*Math.sin(i),15,brass,5,.51)),1100);
}
function openPages(){
 const mountains=brush('M-132 49L-72 -32L-42 -4L36 -76L133 43Q57 19 0 74Q-73 30 -132 49Z','~teal')+
  path('M8 -42L36 -76L73 -31L43 -47L28 -34L26 -53Z',cream)+
  brush('M-125 55Q-65 -11 44 36Q94 53 130 34Q49 52 2 85Z','~green');
 return shift(volume('~navy',scrawl(22,55,2,76),scrawl(18,52,2,88)),0,29,.94)+rise(sun(-44,-73,.98),430)+
  grow(mountains,750,1550)+act('trace',line('M-91 -77q9 -9 21 0q12 -18 24 -14M55 -112q10 -8 15 5q5 -9 16 -4',ink,3),1240,1050);
}
function whiteBook(){
 return rise(dot(0,-73,73,'~shine')+wheel(12,()=>path('M2 -111L0 -162L-2 -111',brass)),260,35)+
  shift(volume('~silver',scrawl(17,-42,9,103),scrawl(21,-48,9,99)),0,23,.96)+
  rock(quillArt(48,5,.9,7),12,730,1960)+branches(141,137,.68);
}
function parchment(){
 return shadow()+shift(grow(box(-97,-111,194,240,6,'~cream',ink),0,1230,'50% 0%')+
  both(k=>box(-118,118*k-15,236,30,14,'~fur',ink)+dot(106,118*k,12,'~caramel',ink)+dot(107,118*k,4,ink))+
  scrawl(-76,-42,8,157,18)+act('trace',line('M-60 -53Q-80 -75 -59 -86T-46 -64T-28 -76Q-28 -90 -9 -66T62 -83',ink,4),610,970)+
  act('beat',dot(57,77,35,'~red',ink)+dot(57,77,28,'none',brass)+spark(57,77,20,brass,5,.46),1480,1020),-8,-5,.98,-8);
}
function oath(){
 return shadow(150)+tome(0,99,243,'~bark')+tome(8,54,242,'~navy')+
  act('fold',shift(box(-92,-88,184,134,5,'~cream',ink)+scrawl(-65,-31,5,140)+line('M-61 30q7 -17 19 -2t30 -7',ink,3),-15,-19,1,-11),120,1240,0,'0% 50%')+
  loop(3,i=>light(spark(-65+i*33,-83-i*5,12,berry,5,.42),470+120*i))+rock(quillArt(53,-1,.72,1),20,800);
}
function envelope(color,inside,badge){
 return shadow()+brush('M-130 -32L-10 -118Q0 -124 11 -118L130 -32V118H-130Z',color)+
  rise(box(-102,-105,204,166,8,'~cream','#95604b')+inside,160,103,1510)+
  brush('M-130 -32L-1 56L130 -32V119H-130Z',color)+line('M-130 118L-23 44M23 44L130 118','#633121',2)+
  line('M-118 100L-23 38M23 38L118 100',brass,2.1)+grow(badge,980,1010,'50% 50%');
}
function loveMail(){
 return shift(envelope('~rose',act('beat',heart(0,-36,.99),910,1250),heart(0,48,.54)),0,3,.98,-6)+
  rise(heart(89,-116,.45,'~red',20),1170,63)+rise(heart(-73,-131,.3,'~red',-22),1010,70);
}
function heartBox(){
 const disc=shift(heart(0,0,2.04),-8,23,1,0,.9);
 return shadow(125)+shift(disc,0,16)+shift(disc,0,8)+shift(heart(0,23,1.81,'~gold'),-9,1,1,0,.9)+
  loop(3,j=>loop(4-j,i=>shift(wheel(10,()=>dot(0,-16,6,'#592f1f'))+dot(0,0,20,'~bark',ink)+
   line('M-15 -4q4 -12 10 0t10 0t9 0',i%2?cream:'#f6a39b',3),-80+i*48+j*24,-6+j*45)))+
  rock(shift(heart(0,0,1.49,'~red')+bow(0,-17,1.32,'~gold'),48,-64,1,25),-19,90,1250,'24% 91%');
}
function eidi(){
 return shift(envelope('~green',crescent(2,-40,.7,-23)+light(spark(20,-51,17,'~gold',5),600),dot(0,46,31,'~gold',ink)+spark(0,46,22,leaf,8,.56)),0,4,.9,7)+
  loop(3,i=>act('drop',shift(dot(0,0,24,'~gold',ink)+dot(0,0,19,'none',cream)+spark(0,0,13,'#a76727',8,.6),-110+i*30,98-14*i,1,13),670+210*i,1010,204));
}

function pencil(x,y,s,r,tint){
 return shift(box(-9,-131,18,144,2,tint,ink)+box(-10,-143,20,13,3,'~rose',ink)+stripe(-10,-132,20,14,'~silver',ink)+
 line('M-4 -115V8',cream,2.7)+brush('M-9 13H9L0 41Z','~fur')+path('M-3 32H3L0 41Z',ink),x,y,s,r);
}
const notepad=()=>shadow()+box(-106,-124,212,254,14,'~teal',ink)+box(-92,-114,185,233,6,'~cream',ink)+
 loop(7,i=>box(-76+i*24,-136,9,38,5,'~gold',ink));
function planner(){
 return shift(notepad()+loop(4,i=>shift(box(-70,0,23,23,3,'none',leaf)+line('M-31 15H52',ink)+
  act('trace',line('M-65 10l9 8 19-25',berry,5),440*i+200,570),0,-67+42*i))+
  rock(pencil(71,59,.94,16,'~gold'),-15,1100),0,0,.96,-9);
}
function pencilCup(){
 return shadow()+loop(6,i=>act('drop',pencil(-64+i*23,51+i%2*26,1.29,(i-2.5)*7,['~lilac','~red','~gold','~green','~blue','~rose'][i]),140*i,890,85))+
  brush('M-95 -24Q-13 -5 95 -24L76 114Q0 139 -76 114Z','~teal')+
  line('M-86 -12Q0 8 86 -12M-72 102Q0 124 72 102',cream,3)+bloom(0,53,2.6,cream,brass,7);
}
function paperPlane(){
 return act('trace',path('M-129 93C-28 173 -8 29 -74 57S6 182 83 36','none',brass,4),50,1400)+
  act('fly',brush('M-152 -52L132 -107L33 83L-22 21L-62 66L-71 -8Z','~cream')+
   path('M-71 -8L132 -107L-22 21L-62 66Z','~silver',ink)+line('M-62 66L-49 5L132 -107',ink)+
   line('M30 67L118 -91M-127 -48L88 -91',berry,3)+heart(35,7,.27,'~red',-17),280,1750)+
  travel(cloud(-91,-99,.74),-55,700)+cloud(104,115,.76);
}
function recipe(){
 const spoon=shift(box(-9,-58,18,149,9,'~bark',ink)+oval(0,-87,31,45,'~caramel',ink)+oval(2,-87,21,31,'~bark'),64,33,1,26);
 return shift(notepad()+heart(-20,-52,.48)+scrawl(-71,-1,6,135,17),-23,0,.93,-8)+
  rock(spoon,32,150,1590)+grow(twig(-66,147,.94,78,'~green'),400);
}
function chalkboard(){
 return shadow()+box(-146,-106,292,214,8,'~caramel',ink)+box(-130,-91,260,182,3,'#194c43',ink)+
  box(-122,-83,244,166,2,'none','#e7d49d',1)+loop(3,i=>act('trace',shift(line([
  'M-23 18L-4 -36L18 18M-15 0H12','M-18 -33V16C31 20 29 -10 -6 -10C28 -10 22 -40 -18 -33','M18 -28C-25 -62 -32 44 18 12'][i],cream,5),-74+i*73,-7),250+i*410,680))+
  act('trace',line('M-100 39Q8 30 85 40',cream,3),1380,800)+
  shift(box(-117,82,75,22,3,'~silver',ink)+box(-118,91,77,13,1,'~navy',ink),0,0)+
  rock(shift(box(-3,-7,63,14,2,cream,ink),34,53,.91,19),30,400)+light(spark(-98,-52,15,brass,5,.5),1670);
}
function pen(){
 return shadow(139,105)+shift(box(-128,-36,237,132,6,'~cream',ink)+scrawl(-107,-9,2,176)+
 act('trace',line('M-93 67C-54 7 -15 24 -66 52S-14 63 5 29Q-27 83 29 52T69 64M-95 80H43',leaf,3.8),200,2020),0,10,1,-7)+
 act('sweep',shift(box(-16,-180,32,135,15,'~navy',ink)+stripe(-18,-63,36,22,'~gold',ink)+
  brush('M0 0L-16 -28L-9 -42H9L16 -28Z','~gold')+line('M0 -25V0M-6 -171V-97',cream,2)+dot(0,-25,3,ink),49,46,1,28),0,1930,151)+
  light(glint(86,-18,14),1800);
}
function photo(x,y,s,a,sunColor){
 return shift(box(-82,-97,164,192,3,'~cream',ink)+box(-70,-84,140,140,0,'~blue',ink)+dot(-34,-47,22,sunColor)+cloud(32,-41,.52)+
  path('M-70 18Q-13 -47 69 1V56H-70Z','~green')+path('M-70 15Q22 42 69 4V56H-70Z','~teal')+
  loop(5,i=>bloom(-53+i*26,29+Math.cos(i*4)*9,.53,cream)),x,y,s,a);
}
function photoAlbum(){
 return shadow()+travel(photo(-33,-19,1,-17,cream),77)+rock(photo(47,20,1.03,12,'~gold'),27,250)+
  act('beat',shift(heart(0,0,.72),-47,80,1,-16),930);
}
function ballotBox(){
 return shadow(146)+brush('M-128 -16L-91 -62H91L128 -16V121H-128Z','~navy')+
  box(-80,-42,160,13,5,ink)+act('drop',shift(box(-68,-59,136,97,3,'~cream',ink)+box(-25,-39,50,50,5,'none',leaf,3)+
  act('trace',line('M-15 -17L-2 -2L37 -47',berry,9),0,640),0,-77,1,-7),590,1340,68)+
  box(-130,-23,260,146,4,'~blue',ink)+stripe(-134,-25,268,24,'~red',ink)+loop(3,i=>light(spark(-66+i*66,56,i===1?33:21,cream,5,.44),1500+120*i));
}
function votePin(){
 return shadow()+rock(dot(0,0,128,'~silver',ink)+dot(0,0,117,'~navy',ink)+
 brush('M-115 23A117 117 0 0 0 115 23Z','~red')+box(-119,-31,238,64,15,cream)+
 '<text x="0" y="17" fill="#1f3659" text-anchor="middle" font-family="Georgia, serif" font-size="45" font-weight="bold">I VOTED</text>'+
 both(k=>spark(k*50,-63,14,cream,5,.4))+spark(0,-76,22,cream,5,.4)+
 act('trace',line('M-29 70L-6 91L33 52',cream,10),820,850),-45,0,1330,'50% 55%')+light(glint(96,-64,15),1370);
}
function mailbox(){
 return shadow(126,156)+box(-12,12,26,140,3,'~bark',ink)+brush('M-45 -76Q-45 -123 8 -123H81Q136 -119 136 -73V50H-45Z','~blue')+
  brush('M-63 53V-56C-63 -144 43 -144 43 -59V53Z','~navy')+
  act('fold',brush('M40 52L-44 106H-145L-63 52Z','~silver'),90,600,0,'90% 0%')+
  travel(shift(box(-66,-48,131,95,4,cream,ink)+line('M-62 -42L-3 11L62 -42',ink)+spark(0,4,17,berry,5,.42),-59,10,1,-12),-82,320)+
  rock(box(70,-151,11,134,3,'~red',ink)+box(70,-152,61,32,4,'~red',ink)+dot(76,-19,12,'~gold',ink),-86,1210,1060,'11% 94%');
}
function placeCards(){
 return shadow(161)+both(k=>shift(twig(0,0,1,-14),k*70,-19,k,0,1))+
  act('fold',brush('M-102 -42H110L152 91H-55Z','~caramel')+brush('M-101 -42H110L79 110H-139Z','~cream')+
  line('M-95 -31H96L70 97H-123Z','#b46c32',2.2)+
  '<text x="-15" y="66" text-anchor="middle" fill="#245145" font-family="Georgia, serif" font-style="italic" font-size="42">Welcome</text>',40,1160,0,'50% 100%')+
  rock(bow(-4,-39,.99),-21,800);
}
module.exports={books,oath,quill,storyBook,loveMail,heartBox,parchment,eidi,planner,pencilCup,paperPlane,recipe,pen,photoAlbum,whiteBook,chalkboard,ballotBox,votePin,mailbox,placeCards,openPages};
