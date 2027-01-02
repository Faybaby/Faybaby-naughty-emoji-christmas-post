'use strict';
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const drawings=[springButterfly,artExtra[0],artFolk[0],artExtra[1],artFolk[1],artExtra[2]];
const cn=['春蝶','梅花','玉兔','灯笼','双喜','锦鲤'],english=['Butterfly','Plum','Rabbit','Lantern','Joy','Koi'];
const colors=['#cc261b','#ec6429','#cd8d20','#207466','#29548d','#873351','#df795e','#8062a3'];
const colorNames=['朱砂|Vermilion','橘红|Tangerine','鎏金|Gold','松石|Jade','靛蓝|Indigo','绛紫|Plum','珊瑚|Coral','薰衣草|Lavender'];
const svgPaths={
 redo:"M15 4 21 10 15 16M20 10H10Q3 10 3 17V19",
 cut:'M8.5 8.5 20 20M20 4 8.5 15.5M9.5 6.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M9.5 17.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 pen:'M4 20 5 15 17 3 Q18 2 19 3 L21 5 Q22 6 21 7L9 19Z M15 5 19 9 M12 21H21',
 check:'M4.5 12 10 17.5 20 6.5',close:'M5 5 19 19 M19 5 5 19',
 help:'M22 12A10 10 0 1 1 2 12 10 10 0 1 1 22 12M9.4 9a2.7 2.7 0 1 1 4.3 2.2Q12 12.5 12 14M12 17.5v.01',
 sound:'M11 4 6 9 H3V15H6L11 20ZM15 8 Q19 12 15 16M18 5 Q25 12 18 19',
 mute:'M11 4 6 9 H3V15H6L11 20ZM15 9 21 15M21 9 15 15',
 book:'M3 5Q8 3 12 6Q16 3 21 5V20Q16 18 12 21Q8 18 3 20ZM12 6V21M6 10l3 .3M6 14l3 .3',
 undo:'M9 4 3 10 9 16M4 10H14Q21 10 21 17V19',
 reset:'M3 10A9 9 0 1 1 5 18M3 4V10H9',
 mail:'M4 4H20Q22 4 22 6V18Q22 20 20 20H4Q2 20 2 18V6Q2 4 4 4ZM2 6 12 13.5 22 6M2.5 18 9 12M21.5 18 15 12',
 wand:'M3 18 15 6 18 9 6 21ZM12 9 15 12M6 3V9M3 6H9M18 14V20M15 17H21M20 2V6M18 4H22',
 download:'M12 3V15M7 10 12 15 17 10M3 15V20H21V15',
 share:'M12 3V15M7 8 12 3 17 8M7 11H4V21H20V11H17',
 link:'M9 15 15 9M11 6 13.5 3.5A5 5 0 0 1 20.5 10.5L18 13M13 18 10.5 20.5A5 5 0 0 1 3.5 13.5L6 11',
 next:'M5 12H20M14 6 20 12 14 18',
 fold:'M3 3H21V21H3ZM12 3V6M12 10V14M12 18V21M4 20 20 4'
};
const icon=k=>'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="'+svgPaths[k]+'"/></svg>';
const storage={get(k,d){try{return JSON.parse(localStorage.getItem('paper27-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('paper27-'+k,JSON.stringify(v));return true}catch{return false}}};
let en=storage.get("en",true)===true,sound=storage.get('sound',true),audioCtx;
const t=(a,b)=>en?b:a;
const title=(node,s)=>{node.title=s;node.setAttribute('aria-label',s)};
function label(node,key,text){node.innerHTML=(key?icon(key):'');if(text){const span=document.createElement('span');span.textContent=text;node.append(span)}}
function localize(){
 document.documentElement.lang=en?'en':'zh-CN';
 document.title='Paper Bloom · '+t(paperTheme().zh+'剪纸贺卡',paperTheme().en+' Paper Cards');
 all('[data-zh],[data-icon]').forEach(el=>{
  let str=en?el.dataset.en:el.dataset.zh;
  if(el.dataset.icon)label(el,el.dataset.icon,str);else el.textContent=str;
  if(el.dataset.lab)title(el,t(...el.dataset.lab.split('|')));
 });
 $('.greeting b').textContent=t(...paperTheme().greeting);$('.greeting em').textContent=paperTheme().year;$('#compose h2').textContent=t('写一封'+paperTheme().zh+'贺卡','Your '+paperTheme().en+' card');$('#language').textContent=t('EN','中');title($('#language'),t('English','中文'));drawSound();
 if(paperTheme().edition)$('#guideInstructions').textContent=t('沿虚线折好纸，再沿亮点剪。花纹随每一刀镂空，剪完外缘再展开。也可以按住跟剪，松手暂停。','Fold on the crease. Follow the dots or hold to cut. Each cut releases the little details around it. Cut the outer edge last, then unfold.');
 title($('#album'),t('我的作品集','My cards'));
}
function drawSound(){label($('#sound'),sound?'sound':'mute');title($('#sound'),sound?t('关闭音效','Mute sounds'):t('开启音效','Enable sounds'))}
function snip(volume=.16){
 if(!sound)return;
 try{
  audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
  let c=audioCtx;if(c.state==='suspended')c.resume().catch(()=>{});
  let buffer=c.createBuffer(1,Math.round(c.sampleRate*.13),c.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++){const f=i/data.length;data[i]=(Math.random()*2-1)*volume*(.9*Math.sin(Math.PI*f)**4+Math.exp(-Math.pow((f-.8)*27,2)));}
  const source=c.createBufferSource(),filter=c.createBiquadFilter();filter.type='highpass';filter.frequency.value=2000;source.buffer=buffer;source.connect(filter);filter.connect(c.destination);source.start();
 }catch{}
}
$('#sound').onclick=()=>{sound=!sound;storage.set('sound',sound);drawSound();snip()};
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
let timer;
function toast(s){let el=$('#toast');(all('dialog[open]').at(-1)||document.body).append(el);el.textContent=s;el.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('show'),2650)}
function show(panel){
 let d=$('#popup');all('#popup>section').forEach(n=>n.hidden=n.id!==panel);
 if(!d.open)d.showModal();d.scrollTop=0;
}
function ask(q,c,fn){
 $('#question').textContent=q;$('#consequence').textContent=c;show('confirm');
 $('#no').onclick=()=>popup.close();
 $('#yes').onclick=()=>{$('#popup').close();fn()};
}
$('#no').onclick=()=>$('#popup').close();all('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('#help').onclick=()=>{
 const file=$('#cutFile');
 const path=!free&&(model().preview||paperSeasons.spring.files?.[index]);
 file.hidden=!path;
 if(path){
  file.href=path;file.download='PaperBloom-'+path.split('/').pop()
 }else file.removeAttribute('href');
 show('instructions')
};
$('#popup').onclick=e=>{let d=e.currentTarget,r=d.getBoundingClientRect();if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close()};
function canvas(size){let a=document.createElement('canvas');a.width=a.height=size;return a}
function decorate(){
 const g=canvas(290),c=g.getContext('2d'),im=c.createImageData(290,290);
 let seed=1234;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<im.data.length;i+=4){let v=rnd()*255;im.data[i]=v;im.data[i+1]=v*.94;im.data[i+2]=v*.83;im.data[i+3]=rnd()*18}
 c.putImageData(im,0,0);
 for(let i=0;i<1500;i++){let x=rnd()*290,y=rnd()*290;c.strokeStyle=i%3?'#fff8e754':'#8d624024';c.lineWidth=.2+rnd()*.7;c.beginPath();c.moveTo(x,y);c.lineTo(x+(rnd()-.45)*13,y+(rnd()-.55)*8);c.stroke()}
 document.documentElement.style.setProperty('--grain','url('+g.toDataURL()+')');
 for(let i=0;i<53;i++){
  let el=document.createElement('i'),s=rnd()*10+3,y=rnd()*83+16;
  let x=i%2?rnd()*30:100-rnd()*30;
  el.style.cssText='top:'+y+'%;left:'+x+'%;width:'+s+'px;height:'+s*(.35+.65*rnd())+'px;--rot:'+rnd()*290+'deg;--chip:'+(i%3?'#d5a349':i%4?'#c7351c':'#ae2015');
  $('#scraps').append(el)
 }
 const corner='<svg viewBox="0 0 70 70" aria-hidden="true" fill="none" stroke="#c59750" stroke-width="1.35"><path d="M70 1H1V70M70 6H35V19H19V35H6V70M6 30V6H30V25H25V12H12V30H6M30 25H25V30H12M12 12H19V19H12M40 6V13Q40 39 14 39H6"/><path d="M38 38Q39 23 52 24Q52 34 38 38M38 38Q24 38 24 52Q36 52 38 38" fill="#daa95c" stroke="none"/><path d="M43 43Q55 43 57 57Q43 55 43 43" fill="#d9aa63" stroke="none"/></svg>';
 $('.frame').innerHTML=corner.repeat(4);
 return g;
}
const grain=decorate();
function bits(x,y,color,count=9,parent=document.body){
 if(reduce.matches)return;
 for(let i=0;i<count;i++){
  const chip=document.createElement('i');chip.className='snip';let s=3+Math.random()*8;
  chip.style.cssText='left:'+x+'px;top:'+y+'px;width:'+s+'px;height:'+s*.64+'px;--x:'+(Math.random()-.5)*(count>15?440:156)+'px;--y:'+(-15-Math.random()*100)+'px;--chip:'+(i%3?color:'#e9b851')+';animation-delay:'+Math.random()*.12+'s';
  parent.append(chip);setTimeout(()=>chip.remove(),1350)
 }
}
const PI=Math.PI,area=$('.artbox'),art=$('#art'),trace=$('#trace');
function symmetry(c,n,fn){
 for(let k=0;k<n;k++){c.save();c.translate(300,300);c.rotate(Math.floor(k/2)*4*PI/n);if(k%2)c.scale(-1,1);c.translate(-300,-300);fn();c.restore()}
}
function mask(c,a){
 if(a.s===0){c.beginPath();c.arc(300,300,282,0,PI*2);c.fill()}else c.fillRect(32,32,536,536);
 c.globalCompositeOperation='destination-out';
 c.lineCap='round';c.lineJoin='round';c.lineWidth=7;
 for(let points of a.p){
  const d=new Path2D();
  if(points.length<3)d.arc(points[0][0],points[0][1],10,0,PI*2);
  else{points.forEach(([x,y],j)=>j?d.lineTo(x,y):d.moveTo(x,y));d.closePath()}
  symmetry(c,a.n,()=>{c.fill(d);c.stroke(d)});
 }
}
function paint(dest,a,foldView=false,draft=false){
 if(a.v===2||a.i===6)return paper(dest,a,true);
 const c=dest.getContext('2d'),scale=dest.width/600;
 c.save();c.clearRect(0,0,dest.width,dest.height);c.scale(scale,scale);
 c.fillStyle=colors[a.c];
 if(a.i!==6){
  const model=drawings[a.i];c.fill(new Path2D(model.base));c.globalCompositeOperation='destination-out';c.fill(new Path2D(model.holes));
  for(let step of model.steps.slice(0,a.s))c.fill(new Path2D(step.guide+' '+step.others))
 }else mask(c,a);
 if(dest.width>250){
  c.globalCompositeOperation='source-atop';
  const gradient=c.createLinearGradient(0,0,600,0);
  [[0,'#ffb03e0a'],[.245,'#ff994313'],[.5,'#ffffff08'],[.5001,'#3b061430'],[.51,'#3b051417'],[.77,'#19070808'],[1,'#43000013']].forEach(([o,v])=>gradient.addColorStop(o,v));
  c.fillStyle=gradient;c.fillRect(0,0,600,600);
  c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,600,600);
  if(a.i===6&&draft){
   c.strokeStyle='#ffe9ae9e';c.lineWidth=1.8;c.setLineDash([9,8]);
   for(let k=0;k<a.n;k++){let angle=-PI/2+2*PI*k/a.n;c.beginPath();c.moveTo(300,300);c.lineTo(300+500*Math.cos(angle),300+500*Math.sin(angle));c.stroke()}
   if(foldView){
    c.globalCompositeOperation='destination-in';c.beginPath();c.moveTo(300,300);c.arc(300,300,500,-PI/2,-PI/2+2*PI/a.n);c.closePath();c.fillStyle='#000';c.fill();
   }
  }
 }
 c.restore();return dest;
}
function button(container,cls,fn){
 let b=document.createElement('button');b.className=cls;b.onclick=fn;$(container).append(b);return b;
}
function selected(b,is){b.classList.toggle('active',is);b.setAttribute('aria-pressed',String(is))}
function compact(a){
 if(a.length<3)return [a[0].map(v=>Math.round(v*255/600)*600/255)];
 let out=[a[0]],j=0;
 for(let i=1;i<a.length-1;i++){
  let [x,y]=a[i],[sx,sy]=a[j],[ex,ey]=a[i+1],dx=ex-sx,dy=ey-sy;
  if(Math.abs((x-sx)*dy-(y-sy)*dx)>1.4*Math.hypot(dx,dy)||Math.hypot(x-sx,y-sy)>32){
   j=i;out.push(a[i])
  }
 }
 out.push(a.at(-1));
 if(out.length>54)out=Array.from({length:54},(_,i)=>out[Math.round((out.length-1)*i/53)]);
 return out.map(([x,y])=>[x,y].map(v=>Math.round(v*255/600)*600/255))
}
