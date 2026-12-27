// A 4:5 illustrated letter. The same canvas produces the animated preview and printable PNG.
function lunarPainter(canvas){
 const page=canvas.getContext('2d'),paper=document.createElement('canvas');
 paper.width=1080;paper.height=1350;
 let c=paper.getContext('2d'),pigment,red,dark,mode,seed=1;
 const tau=2*Math.PI, random=()=>((seed=(seed*16807)%2147483647)-1)/2147483646;
 const palette=[
  ['#5e0f21','#bd3022','#ffd88b','#fff2d6','#77141b','#da4925','#a1211a','#7d1921','#4f101d'],
  ['#ffedc9','#f8d896','#aa2318','#721c19','#e84529','#df5435','#c73225','#941929','#78141e'],
  ['#430d23','#8c1729','#ffcf79','#fff3c7','#77111b','#b87935','#84512c','#b98745','#6d381e'],
  ['#fdf3d9','#cbd9c5','#205052','#133e42','#b52e21','#71978c','#58837b','#305b5a','#11373c']
 ];
 function shape(d,fill,stroke,w=2){
  const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
 }
 function ellipse(x,y,w,h,fill,stroke,l=2){
  c.beginPath();c.ellipse(x,y,w,h,0,0,tau);
  if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=l;c.stroke()}
 }
 function at(x,y,s,angle,fn){c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);fn();c.restore()}
 function star(x,y,s,fill){at(x,y,s,0,()=>shape('M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12Z',fill))}
 function plum(x,y,s,t){
  at(x,y,s,t,()=>{
   for(let i=0;i<5;i++){c.rotate(tau/5);ellipse(0,-11,9,12,mode===3?'#ad3133':mode===1?'#dc3829':'#fa8a58',pigment,1)}
   ellipse(0,0,6,6,'#ffd287');for(let i=0;i<8;i++){c.rotate(tau/8);ellipse(0,8,1.7,1.7,'#fff1bc')}
  })
 }
 function branches(mirror){
  c.save();if(mirror){c.translate(1080,0);c.scale(-1,1)}
  const b=mode===3?'#27494a':mode===1?'#9c221d':'#571421';
  shape('M-20 972 Q50 1002 119 925 L173 881 238 856 299 791 246 864 181 895 123 951 Q61 1030 -20 1034Z',b,pigment,2);
  shape('M82 974Q140 904 100 800 Q156 883 107 964Z M123 933L175 807L134 934Z M146 903Q181 842 238 802L162 900Z M213 870L329 875L214 879Z',b);
  [[102,798,1.2],[132,882,.65],[176,817,.9],[199,825,.65],[242,801,1.1],[255,848,.75],[303,791,.73],[316,876,.92],[227,875,.79],[180,885,1],[95,963,.87],[112,929,1.18],[65,995,.8],[47,965,.8]].forEach(([x,y,k],i)=>plum(x,y,k,i*.48));
  c.restore();
 }
 function cloud(x,y,s,color){
  at(x,y,s,0,()=>{
   shape('M0 28h130q30 0 30 -15q0 -12 -24 -12H75q-24 0 -24 -17q0 -18 21 -18q7 -35 45 -19q33 -49 74 -1q40 -11 46 22q31 -1 31 15q0 17 -21 17h-38q-25 0 -25 12q0 16 24 16h93 M-20 41h87m35 0h126m9 0h37 M88 -15h44q12 0 12 -9q0 -12 -14 -10 M186 -15h38',null,color,3.3)
  })
 }
 function goat(){
  // A leaping ram with a curled horn and paper-cut floral markings.
  const fill=mode===3?'#143e40':mode===1?'#a9191c':'#ffdc88',cut=mode===1?'#ffdf99':mode===3?'#e2ead9':'#93251d';
  shape('M-145 -45L-177 -73Q-153 -85 -122 -65Q-102 -79 -38 -71Q23 -58 63 -96L84 -128L122 -145L149 -125L181 -100L174 -86L143 -86L127 -75L116 -42L102 -63Q100 -5 68 9L102 57L163 62L175 75L99 76L36 24L20 18L-51 20L-83 58L-124 89L-152 125L-176 126L-151 82L-104 43L-131 10Q-154 -14 -145 -45Z',fill);
  shape('M42 7L56 52L97 99L90 113L38 66L8 12M-116 0L-138 43L-194 70L-222 69L-203 56L-160 24L-146 -28',fill);
  shape('M99 -130Q77 -158 52 -144Q72 -122 98 -121M125 -85L150 -90L136 -60L134 -70L127 -54Z',fill);
  ellipse(139,-113,4,3.6,cut);ellipse(173,-98,2,2,cut);
  shape('M111 -125 C137 -198 21 -194 34 -127 C42 -86 105 -104 82 -137 C74 -148 50 -140 63 -125',null,fill,17);
  shape('M111 -125 C137 -198 21 -194 34 -127 C42 -86 105 -104 82 -137 C74 -148 50 -140 63 -125',null,cut,2.8);
  shape('M-130 -29Q-101 -61 -64 -35T-1 -17Q50 -24 75 -77 M-108 15Q-84 -5 -55 -5M-20 -51Q12 -41 40 -65',null,cut,4);
  at(-36,-26,1,0,()=>{for(let i=0;i<7;i++){c.rotate(tau/7);ellipse(0,14,4,8,cut)}ellipse(0,0,4,4,cut)});
 }
 function lantern(x,y,s,t){
  at(x,y,s,.045*Math.sin(t+x),()=>{
   const gold='#ffd88b',wine='#852011';
   shape('M0 -420V-87 M0 88V164',null,pigment,4);
   const g=c.createRadialGradient(-5,6,4,0,0,105);g.addColorStop(0,'#ffe699');g.addColorStop(.38,'#ff893d');g.addColorStop(.78,'#e24223');g.addColorStop(1,'#9d1618');
   ellipse(0,0,94,85,g,gold,3);
   for(let w of [24,52,78])ellipse(0,0,w,84,null,'#ffd284ab',2.5);
   for(let i of [-1,1]){c.fillStyle=wine;c.fillRect(-37,79*i-9,74,18);c.fillStyle=gold;c.fillRect(-38,79*i-2,76,5)}
   ellipse(0,103,9,10,gold);shape('M-6 114L-13 174L0 169L13 174L6 114Z','#ffac45',gold,1.6);
   for(let i=-2;i<=2;i++)shape('M'+(i*3)+' 115l'+(i*3)+' 53',null,wine,1.4);
  })
 }
 function build(model){
  const {design,lang,to,from,note,heading}=model;
  mode=design;seed=158;const pal=palette[design];pigment=pal[2];red=pal[4];dark=pal[3];
  c=paper.getContext('2d');c.lineJoin='round';c.lineCap='round';
  const bg=c.createLinearGradient(0,0,0,1350);bg.addColorStop(0,pal[0]);bg.addColorStop(.67,pal[1]);bg.addColorStop(1,pal[0]);c.fillStyle=bg;c.fillRect(0,0,1080,1350);
  for(let i=0;i<28500;i++){c.fillStyle=i%2?'#fce5b60f':'#1e0c0c0b';c.fillRect(random()*1080,random()*1350,1+random()*2.5,1.7)}
  const sun=mode===3?'#cb4939':mode===1?'#df3923':'#ffdb8b';
  c.save();c.globalAlpha=.21;ellipse(540,1035,197,197,sun);c.restore();
  ellipse(540,1035,215,215,null,pigment+'99',2);
  for(let i=0;i<4;i++){
   const j=1030+i*79,points=['M-30 '+j];let l=j;
   for(let x=0;x<=1110;x+=10){
    const k= Math.sin(x/155+i)*49+Math.cos(x/99-i)*29+Math.sin(x/72+i)*14;
    const middle=1-Math.abs(x-540)/540;
    l=j+k+(i<2?48:12)*middle+(random()-.5)*(mode===3?18:5);
    points.push('L'+x+' '+l);
   }
   shape(points.join(' ')+'V1360H-20Z',pal[5+i],mode===3?null:pigment,2.4);
  }
  c.save();c.translate(540,1050);c.scale(1.06,1.06);goat();c.restore();
  branches(false);
  if(mode!==3){c.save();c.translate(0,34);branches(true);c.restore()}
  cloud(92,339,.55,pigment);cloud(813,345,.64,pigment);
  if(mode===3||mode===2){
   cloud(232,175,.54,pigment);cloud(721,146,.55,pigment);
   if(mode===3)ellipse(900,229,72,72,sun);
  }
  for(let i=0;i<29;i++){let a=random()*tau;star(540+Math.cos(a)*451,464+Math.sin(a)*356,random()*.68+.45,pigment)}
  c.strokeStyle=pigment;c.lineWidth=2;
  for(const o of [32,43])c.strokeRect(o,o,1080-2*o,1350-2*o);
  for(let x of [44,1036])for(let y of [44,1306]){
   c.save();c.translate(x,y);c.scale(x===44?1:-1,y===44?1:-1);
   shape('M0 105H24V24H82V0 M0 72H53V53H0M40 0V41H105',null,pigment,4);c.restore();
  }
  const serif=lang?'"Songti SC","Noto Serif CJK SC","PingFang SC",serif':'PostDisplay, Georgia, serif';
  function text(line,y,size,color,width,family=serif){
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.font='600 '+size+'px '+family;
   c.fillText(line,540,y,width);
  }
  text('2 0 2 7',150,54,pigment,300,'Georgia,serif');
  const head=lang?(heading?'春 節 快 樂':'農 曆 新 年 快 樂'):(heading?'Chinese New Year':'Lunar New Year');
  if(!lang){text('Happy',255,82,pigment,426,'Pen, Georgia, serif');text(head,398,110,dark,788)}
  else text(lang===1?head.replace('節','节').replace('樂','乐').replace('農','农').replace('曆','历'):head,340,104,dark,757);
  shape('M336 478H487M593 478H744',null,pigment,2);star(540,478,1.55,pigment);
  if(to)text(to,541,46,pigment,720);
  const str=note.replace(/\s+/gu,' ').trim();
  let size=49,lines=[];
  while(size>=23){
   c.font='500 '+size+'px '+serif;
   let row='';lines=[];
   for(const word of str.match(/[a-zA-Z0-9’'-]+|./gu)||[]){
    if(c.measureText(row+word).width>814 && row){lines.push(row.trim());row=''}
    row+=word;
    while(c.measureText(row).width>816){let a=Array.from(row),n=a.length-1;while(n>1&&c.measureText(a.slice(0,n).join('')).width>813)n--;lines.push(a.slice(0,n).join(''));row=a.slice(n).join('')}
   }
   if(row.trim())lines.push(row.trim());
   if(lines.length*size*1.26<=206)break;
   size-=2
  }
  lines.forEach((line,i)=>text(line,666+(i-(lines.length-1)/2)*size*1.26,size,dark,827));
  if(from)text(from,793,40,pigment,490,lang?serif:'PostHand,Georgia,serif');
  text(['YEAR OF THE GOAT','丁 未 羊 年','丁 未 羊 年'][lang],1242,35,'#ffe7b7',520,lang?serif:'Georgia,serif');
  c=page;
 }
 function paint(t=0){
  c.drawImage(paper,0,0);
  if(mode===0){
   lantern(130,187,.94,t);lantern(259,95,.54,t*.82);lantern(954,161,.97,t*.84);lantern(818,104,.52,t*.94)
  }else if(mode===1){
   for(let x of [151,929])at(x,216,1,.048*Math.sin(t+x),()=>{
    shape('M0 -200V-95 M0 80V168',null,pigment,3);
    for(let i=0;i<8;i++){c.rotate(tau/8);shape('M0 21L-21 50L-19 83L0 104L19 83L21 50Z','#c72d1b');shape('M0 42L-10 68L0 89L10 68Z','#ffedc6')}
    ellipse(0,0,42,42,'#ae1e18','#ffd490',3);plum(0,0,1.5,.2);
    for(let i=-2;i<=2;i++)shape('M'+(i*3)+' 118l'+(i*3)+' 42',null,'#d1381c',2.7)
   })
  }else if(mode===2){
   for(let i=0;i<2;i++)at(i?924:156,209,1,t*.07,()=>{for(let j=0;j<26;j++){c.rotate(tau/26);shape('M0 28V89',null,pigment,2);star(0,105,.56,pigment)}})
  }
  seed=2579;
  for(let i=0;i<37;i++){
   const x=(random()*48+65);const y=109+(random()*1060+t*(12+random()*24))%1060;
   c.globalAlpha=.5+.43*Math.sin(t*1.1+i);
   star((i%2?1080-x:x)+Math.cos(t*.52+i)*9,y,.32+.68*random(),pigment)
  }
  c.globalAlpha=1;
 }
 return {build,paint};
}
