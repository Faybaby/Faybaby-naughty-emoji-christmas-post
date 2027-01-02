'use strict';
// Coordinates describe the flat sheet. Only its visible sector is painted on the desk.
const patterns=[foldGarden[0],foldBloom[0],foldRabbit[0],foldRabbit[1],foldGarden[1],foldKoi,foldGarden[2],foldBloom[1],...foldSpecial,...foldFestival,...seasonalPatterns];
const names=[...cn,'同心','雪花','莲花','蝶舞','瑞羊','福字','牡丹','窗花',...seasonalPatterns.map(x=>x.zh)],titles=[...english,'Hearts','Snow','Lotus','Wings','Goat','Fu','Peony','Lattice',...seasonalPatterns.map(x=>x.en)];
for(const [i,m] of patterns.entries()){
 m.n=i>=14?m.n:([1,6,7,8,9,12,13].includes(i)?4:2);
 if(m.portrait){m.paths=Portraits.steps(m.key);continue}
 m.paths=[...m.cuts,{name:'外轮廓',en:'Outer edge',d:m.outline}];
 m.edge=new Path2D(m.outline+(m.n===4?' L300 300Z':'Z'));
 m.holes=m.cuts.map(p=>new Path2D(p.d+(p.lace?' '+p.lace:'')));
 if(m.preview){
  m.trim=new Path2D(m.edge);
  m.trim.rect(300,0,300,600)
 }
}
const board=$('#board'),flap=$('#flap'),tools=$('#shears'),action=$('#action');
let calendarFront=false;
let free=false,index=0,color=0,fold=2,shape=1,cuts=[],phase='fold',layer=0,step=0,busy=false;
let leafStudio=null,redoStack=[];
let drag=null,route=[],along=0,hold=0,hID=0,anim=0,wasCut=0;
const earned=new Set(storage.get('earned',[]));
const model=()=>patterns[index],sides=()=>free?fold:model().n;
const portrait=()=>!free&&!!model().portrait;
function current(){
 const theme=paperTheme();
 const front=calendarFront||theme.edition&&!theme.paired&&!theme.landmarks?{front:1}:{};
 if(free)return {v:1,...front,i:6,c:color,s:shape,n:fold,p:cuts,...(paperOccasion==='spring'?{}:{o:paperOccasion}),...(paperTheme().paired?{b:index}:{})};
 return {v:2,i:index,c:color,s:step,...front,...(paperTheme().edition&&!paperTheme().paired?{o:paperOccasion}:{})}
}
function mirrors(c,n,drawFace){
 for(const sx of [1,-1])for(const sy of (n===4?[1,-1]:[1])){
  c.save();c.translate(300,300);c.scale(sx,sy);c.translate(-300,-300);drawFace();c.restore()
 }
}
const stockCache=new Map();
function stock(cId){
 if(stockCache.has(cId))return stockCache.get(cId);
 const piece=canvas(1200),g=piece.getContext('2d');
 g.fillStyle=colors[cId];g.fillRect(0,0,1200,1200);
 let light=g.createLinearGradient(20,20,1024,1240);
 [[0,'#ffcf8d32'],[.25,'#ff672915'],[.68,'#75120d17'],[1,'#3f001641']].forEach(([p,v])=>light.addColorStop(p,v));
 g.fillStyle=light;g.fillRect(0,0,1200,1200);
 g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,1200,1200);
 let seed=602;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let j=0;j<4400;j++){
  let x=rnd()*1200,y=rnd()*1200;
  g.strokeStyle=j%3?'#ffd58e15':'#44011215';g.beginPath();g.moveTo(x,y);
  g.quadraticCurveTo(x+6,y-4,x+rnd()*28-10,y+rnd()*21-13);g.stroke()
 }
 for(let k=0;k<212;k++){
  let x=rnd()*1200,y=rnd()*1200,r=1+Math.pow(rnd(),3)*5.6;
  g.save();g.translate(x,y);g.rotate(rnd()*6);g.fillStyle=k%2?'#ffd284ac':'#f0ba59b0';
  g.beginPath();g.moveTo(-r,0);g.lineTo(0,r*.43);g.lineTo(r,.2);g.lineTo(r*.44,-r*.69);g.closePath();g.fill();g.restore()
 }
 stockCache.set(cId,piece);if(stockCache.size>3)stockCache.delete(stockCache.keys().next().value);
 return piece
}
// Geometry for both the workshop and v2 cards, including the real inner and edge cuts.
function paper(dest,a,crease=false){
 const c=dest.getContext('2d'),unit=dest.width/600;
 c.save();c.clearRect(0,0,dest.width,dest.height);c.scale(unit,unit);c.fillStyle='#fff';
 if(a.v===1){mask(c,a)}
 else if(patterns[a.i].portrait){Portraits.mask(c,patterns[a.i],a.s)}
 else{
  const m=patterns[a.i];
  if(a.s<=m.holes.length)c.fillRect(0,0,600,600);
  else{
   const base=new Path2D();
   for(const x of [1,-1])for(const y of m.n===4?[1,-1]:[1])base.addPath(m.edge,new DOMMatrix([x,0,0,y,x===1?0:600,y===1?0:600]));
   c.fill(base)
  }
  c.globalCompositeOperation='destination-out';
  mirrors(c,m.n,()=>{for(let j=0;j<Math.min(a.s,m.holes.length);j++)c.fill(m.holes[j])});
 }
 c.globalCompositeOperation='source-in';c.drawImage(stock(a.c),0,0,600,600);
 if(crease){
  c.globalCompositeOperation='source-atop';let n=a.v===1?a.n:patterns[a.i].n;
  for(let j=0;j<n/2;j++){
   c.save();c.translate(300,300);c.rotate(j*2*PI/n);
   const l=c.createLinearGradient(-24,0,30,0);
   [[0,'#fff4de00'],[.421,'#ffdfa228'],[.443,'#42040b33'],[1,'#45100500']].forEach(([v,s])=>l.addColorStop(v,s));
   c.fillStyle=l;c.fillRect(-24,-450,54,900);c.restore()
  }
 }
 // A hand-drawn gold stencil goes onto the unfolded sheet only. The asymmetric
 // character must not be mirrored by the folding operation.
 if(crease&&a.v===2){
  const design=patterns[a.i];
  if(design.sealPaths&&a.s===design.paths.length){
   c.globalCompositeOperation='source-atop';c.fillStyle='#ffda85';
   for(const p of design.sealPaths)c.fill(new Path2D(p),'evenodd')
  }
 }
 c.restore();return dest;
}
const master=canvas(1200);
function slices(){return Leaf.layers(sides())}
function shift(v){
 const [x,y,z]=v;board.style.transform='scale('+z+') translate('+x/6+'%,'+y/6+'%)'
}
// Print the waste lightly on the doubled paper. Use exactly the same
// plate as paper(), leaving the unmarked stock untouched for the gift.
function guides(){
 const m=model();
 if(free||!m.preview||!['fold','pick','cut'].includes(phase))return;
 const c=art.getContext('2d');
 c.save();c.scale(art.width/600,art.height/600);c.globalCompositeOperation='source-atop';
 mirrors(c,m.n,()=>{
  const active=phase==='cut';
  c.fillStyle=active&&step===m.holes.length?'#fff3d38c':'#fff3d350';
  c.fill(m.trim,'evenodd');
  for(let i=step;i<m.holes.length;i++){
   c.fillStyle=active&&i===step?'#fff4dca8':'#fff3d34a';
   c.fill(m.holes[i])
  }
 });
 c.restore()
}
function render(){
 const deg=slices()[layer];
 paper(master,current(),phase==='shown');clipped(art,master,0,deg);shift(view(deg));flap.hidden=true;
 if(portrait()&&model().print&&(phase==='fold'||phase==='cut'&&step>0||phase==='detail'))Portraits.stencil(art,model(),step);
 guides();
 board.classList.toggle('multi',layer>0);
}
function play(ms,each,done){
 const start=performance.now();
 function next(now){
  const f=reduce.matches?1:Math.min(1,Math.max(0,(now-start)/ms));
  each(f);
  if(f===1){anim=0;done?.()}else anim=requestAnimationFrame(next)
 }
 anim=requestAnimationFrame(next)
}
const ease=t=>.5-Math.cos(PI*t)/2;
function noise(sec=.48){
 if(!sound)return;
 snip(.025);
 try{
  const c=audioCtx,b=c.createBuffer(1,Math.floor(c.sampleRate*sec),c.sampleRate),data=b.getChannelData(0);
  let a=0;
  for(let i=0;i<data.length;i++){
   const f=i/data.length;a=a*.78+(Math.random()-.5)*.34;
   data[i]=a*Math.sin(PI*f)**.7*(.44+.35*Math.sin(f*PI*4)**6+.18*Math.cos(f*PI*33));
  }
  const src=c.createBufferSource();src.buffer=b;src.connect(c.destination);src.start()
 }catch{}
}
function freeze(on){
 busy=on;document.body.classList.toggle('moving',on);
 for(const el of all('header,footer,main aside'))el.inert=on;
}
function hideLines(){
 $('#foldLine').style.display='none';trace.style.display='none';tools.hidden=true;
}
function hinge(k,reverse=false){
 freeze(true);hideLines();
 let sequence=slices(),a=sequence[k],b=sequence[k+1],ang=radians(b-90);
 paper(master,current(),reverse);clipped(art,master,0,b);clipped(flap,master,b,a);flap.hidden=false;
 const from=view(a),to=view(b);
 function set(u){
  const f=Math.max(0,Math.min(1,u));
  const theta=Math.min(1,f/.93),raised=Math.sin(theta*PI);
  flap.style.transform='perspective(1350px) rotate3d('+Math.cos(ang)+','+Math.sin(ang)+',0,'+(theta*180)+'deg)';
  flap.style.filter='brightness('+(1+.13*raised-.07*theta)+') drop-shadow('+(5*raised)+'px '+(3+9*raised)+'px '+(2+13*raised)+'px #44160c4d)';
  art.style.opacity=1-.075*raised;
  const f2=ease(Math.max(0,(f-.34)/.66));
  shift(from.map((v,j)=>v+(to[j]-v)*f2))
 }
 set(reverse?1:0);
 return set;
}
function settle(k,set,u,goal,done){
 noise(.48);play(240+Math.abs(goal-u)*640,f=>set(u+(goal-u)*ease(f)),()=>{
  layer=k+goal;flap.hidden=true;art.style.opacity='1';freeze(false);snip(.07);done()
 })
}
function folded(){
 redoStack=[];
 if(layer===slices().length-1)phase='pick';
 draw();
}
let studioStamped=false;
svgPaths.stamp='M4 17V13Q4 11 8 11H10V9C5 3 10 2 12 2C14 2 19 3 14 9V11H16Q20 11 20 13V17Z M4 21H20';
function ceremony(){
 studioStamped=false;phase='shown';layer=0;freeze(false);
 if(!free){earned.add(index);storage.set('earned',[...earned])}
 draw();

 $('.letter').classList.remove('celebrate');void art.offsetWidth;$('.letter').classList.add('celebrate');
}
function disposeStudio(){
 leafStudio?.destroy();leafStudio=null;
}
function setupOpen(){
 disposeStudio();hideLines();paper(master,current(),true);
 leafStudio=Leaf.create({
  stage:area,holder:board,still:art,flipping:flap,source:master,
  steps:slices(),level:layer,host:document.body,color:colors[color],design:portrait()?null:current(),
  lift(){label(action,'wand',portrait()?t('展开剪细节','Open to cut'):t('纸上生春','Paper in bloom'));$('#meter').hidden=true;$('#hint').textContent=''},
  before(){freeze(true);$('#hint').textContent=t('纸页正在舒展…','Unfolding…')},
  change({left,total,no,arc}){
   layer=left;
   $('#undo').disabled=left<total;
   $('#meter').hidden=total===1;$('#meter').textContent=no+' / '+total;
   $('#hint').textContent=Leaf.direction(arc,en)+t('，或轻点纸面',' or tap the paper');
   label(action,'fold',Leaf.labelStep(left,total,en));
   $('#caption').textContent=t(paperTheme().zh+'剪纸  ·  ',paperTheme().en+'  ·  ')+(free?t('自由剪','DIY'):t(names[index],titles[index]));
  },
  after(){freeze(false)},
  final(){
   if(!portrait()){ceremony();return}
   // Continue on the opened paper so the two halves can differ.
   layer=0;phase='cut';freeze(false);draw()
  }
 });
}
function unfold(){
 if(phase==='cut'&&free&&cuts.length){
  phase='unfold';draw()
 }
 if(phase==='unfold')leafStudio?.open()
}
function setFoldLine(){
 const [deg,next]=slices().slice(layer);
 const a=$('#foldArrow'),line=$('#crease');let shapeD='M300 3 V597',tr='';
 if(next===90){shapeD='M300 300H599';tr='translate(447 300) rotate(-90) scale(.85) translate(-300 -300)'}
 if(next===120){shapeD='M300 300L559.8 450';tr='translate(434 376) rotate(-60) scale(.47) translate(-300 -300)'}
 if(next===60){shapeD='M300 300L559.8 150';tr='translate(434 224) rotate(-120) scale(.5) translate(-300 -300)'}
 if(next===45){shapeD='M300 300L600 0';tr='translate(436 164) rotate(-135) scale(.45) translate(-300 -300)'}
 if(free&&!shape&&next===180)shapeD='M300 19V581';
 line.setAttribute('d',shapeD);a.setAttribute('transform',tr);
 $('#foldLine').style.display='block';
}
const canDemo=()=>paperTheme().landmarks||paperTheme().flock;
function controls(){
 $('#models').replaceChildren();$('#palette').replaceChildren();
 for(const i of canDemo()?[index]:paperTheme().ids){
  const m=patterns[i];
  const tile=button('#models','tile',()=>{
   if(busy)return;
   if(paperTheme().flock){
    chooseRam({patterns:paperTheme().patterns,current:index,english:en,cut:id=>{if(id!==index)pickSheet(id,false)}})
   }else if(i!==index)pickSheet(i,false)
  });
  if(paperTheme().flock)tile.setAttribute('aria-haspopup','dialog');
  tile.dataset.sheet=i;
  title(tile,t(names[i],titles[i]));
  let packet=document.createElement('span');packet.className='packet';
  if(paperTheme().edition||calendarFront){
   packet.classList.add('cut-proof');packet.append(canvas(144))
  }else packet.innerHTML='<i>'+(['蝶','梅','兔','灯','囍','鲤','心','雪','莲','舞','羊','福','丹','窗'][i]||m.mark)+'</i>';
  tile.append(packet,document.createTextNode(t(names[i],titles[i])+(paperTheme().flock?'  ▾':'')));
  let seal=document.createElement('span');seal.className='seal';seal.innerHTML=icon('check');tile.append(seal)
 }
 if(canDemo()){
  const watch=button('#models','demo-button',()=>tour.playing?tour.stop():tour.play());
  watch.type='button';watch.id='demoCut';
  tour.label()
 }
 colors.forEach((s,i)=>{
  let b=button('#palette','swatch',()=>{if(!busy){color=i;draw();snip(.036)}});
  title(b,t(...colorNames[i].split('|')));b.style.setProperty('--c',s);label(b,'check')
 });
 const diy=button('#models','draw-own',()=>pickSheet(index,true));
 // Every holiday already has the DIY tab above the stock picker.
 diy.hidden=!!paperTheme().edition;
 title(diy,t('用这个折法自己剪','Use this fold for DIY'));
 diy.innerHTML='<span class="packet">'+icon('pen')+'</span><span>DIY</span>';
 $('#shapes').replaceChildren();$('#counts').replaceChildren();
 [t('圆纸','Circle'),t('方纸','Square')].forEach((s,i)=>button('#shapes','opt',()=>{if(shape!==i){shape=i;if(i&&fold===6)fold=4;resetStudio()}}).textContent=s);
 [2,4,6,8].forEach(n=>button('#counts','opt',()=>{if(fold!==n){fold=n;if(n===6)shape=0;resetStudio()}}).textContent=en?n+'×':({2:'两折',4:'四折',6:'六折',8:'八折'})[n]);
}
function resetStudio(){
 if(busy)return;
 redoStack=[];disposeStudio();endMotion();layer=step=along=0;cuts=[];phase='fold';route=[];draw();
 if(!reduce.matches)board.animate([{opacity:.25,translate:'-10px -12px',rotate:'-3deg'},{opacity:1,translate:'0px 0px',rotate:'0deg'}],{duration:450,easing:'ease-out'})
}
function pickSheet(i,f){
 const swap=()=>{
  const old=sides();
  if(f&&!free){fold=old;shape=1}
  if(!f&&free&&old<=4&&patterns[i].n!==old)i=paperTheme().ids.find(id=>patterns[id].n===old)??i;
  const preserve=!step&&!cuts.length&&!along&&phase!=='shown'&&layer>0&&(f?fold:patterns[i].n)===old&&(!free||shape===1);
  index=i;free=f;if(paperTheme().flock)controls();
  if(!f&&i>=14&&!paperTheme().edition)color=patterns[i].color;
  if(preserve){redoStack=[];endMotion();if(phase==='cut')phase='pick';draw()}else resetStudio();
  noise(.24)
 };
 if((step||along||cuts.length)&&phase!=='shown')ask(t('换一张纸？','Start a new sheet?'),t('当前这张纸的剪口会清空。','This clears the cuts on the current sheet.'),swap);
 else swap()
}
$('#two').onclick=()=>{if(!busy&&sides()!==2)pickSheet(paperTheme().ids.find(i=>patterns[i].n===2)??0,false)};
$('#four').onclick=()=>{if(!busy&&sides()!==4)pickSheet(paperTheme().ids.find(i=>patterns[i].n===4)??1,false)};
function chapters(){
 const active=phase==='fold'?0:portrait()?(step===0?1:phase==='unfold'?2:3):phase==='pick'||phase==='cut'?1:2;
 const stages=portrait()?[t('折纸','Fold'),t('修角','Trim'),t('展开','Open'),t('细剪','Cut')]:[t('折纸','Fold'),t('剪纸','Cut'),t('展开','Unfold')];
 $('#chapters').replaceChildren();
 stages.forEach((label,j)=>{
  let b=document.createElement('span');b.className=j===active?'now':j<active?'passed':'';
  b.innerHTML='<i>'+(j<active?icon('check'):'0'+(j+1))+'</i>'+label;
  $('#chapters').append(b)
 });
 $('#chapters').hidden=phase==='shown';$('.greeting').hidden=phase!=='shown';
}
function draw(){
 if(busy)return;
 const last=phase==='shown',m=model(),cutting=phase==='cut';
 if(canDemo())tour.label();
 endMotion();document.body.dataset.phase=phase;document.body.classList.toggle('freestyle',free);
 $('#saveArt').hidden=!last;
 $('#redo').hidden=last;$('#redo').disabled=!redoStack.length;
 $('#undo').hidden=last;
 if(!last)$('.letter').classList.remove('celebrate');
 chapters();selected($('#guide'),!free);selected($('#free'),free);
 $('#folds').hidden=!free;$('#models').hidden=free;
 $('#chooser').textContent=free?t('纸形','Paper'):paperTheme().landmarks?t('建筑纸样','Landmark'):paperTheme().flock?t('换一只羊','Change goat'):t('选个花样','Patterns');
 $('#chooseStack').hidden=free||singleFold();
 selected($('#two'),sides()===2);selected($('#four'),sides()===4);
 all('.swatch').forEach((b,i)=>selected(b,i===color));
 for(const b of all('#models .tile')){
  const i=+b.dataset.sheet;
  b.hidden=patterns[i].n!==model().n;
  const proof=b.querySelector('.cut-proof canvas');
  if(proof&&!b.hidden&&proof.dataset.ink!==String(color)){
   paper(proof,{v:2,i,c:color,s:patterns[i].paths.length});
   proof.dataset.ink=color
  }
  selected(b,i===index);b.querySelector('.seal').hidden=!earned.has(i)
 }
 all('#shapes button').forEach((b,i)=>{selected(b,i===shape);b.disabled=layer>0||last});
 all('#counts button').forEach((b,i)=>{selected(b,[2,4,6,8][i]===fold);b.disabled=layer>0||last});
 $('#caption').textContent=last?(free?t('随心剪纸','My paper cut'):t(['春蝶翩翩','梅开报喜','玉兔衔春','华灯初上','双喜临门','双鲤戏水','心心相印','瑞雪迎春','莲开如意','蝶舞成双','瑞羊迎春','福到万家','花开富贵','团圆窗花',...seasonalPatterns.map(x=>x.zh)][index],titles[index])):t(paperTheme().zh+'剪纸  ·  ',paperTheme().en+'  ·  ')+(free?t('自由剪','Freestyle'):t(names[index],titles[index]));
 if(portrait())$('#caption').textContent=m.title[en?0:1];
 const tracking=!free&&(m.preview&&cutting||portrait()&&step>0&&(cutting||phase==='detail'));
 $('#caption').classList.toggle('cut-progress',tracking);
 if(tracking)cutProgress(m.paths[step]);
 $('#imprint').hidden=!last||!studioStamped;
 if(last&&document.body.hasAttribute('data-window-cut'))label($('#make'),'check',t('贴到窗上','Place on window'));
 else if(last)label($('#make'),studioStamped?'mail':'stamp',studioStamped?t('写祝福','Add a wish'):t('盖上印章','Stamp card'));
 $('#undo').disabled=last||(!layer&&!along&&!step&&!cuts.length);
 $('#reset').disabled=!last&&!layer&&!step;
 $('#auto').hidden=!(last||free&&cutting);
 label($('#auto'),last?'next':'wand',last?t('再剪一张','New sheet'):t('灵感一刀','Surprise'));
 action.hidden=last;$('#make').hidden=!last;
 let hint=$('#hint'),meter=$('#meter');meter.replaceChildren();hint.textContent='';
 hideLines();render();
 if(portrait()&&!m.print){
  action.disabled=!m.failed;
  label(action,'fold',m.failed?t('重试','Retry'):t('加载中','Loading…'));
  hint.textContent=m.failed?t('剪纸图案加载失败，请重试','Pattern unavailable. Tap Retry.'):t('正在铺好剪纸图案…','Preparing your pattern…');
  meter.hidden=true;
  if(!m.failed&&!m.loading){
   const ready=()=>{if(portrait()&&model()===m)draw()};
   Portraits.prepare(m).then(ready,ready)
  }
  return
 }
 if(phase==='fold'){
  const count=slices().length-1,next=slices()[layer+1];
  label(action,'fold',layer?t('再折一次','Fold again'):t('对折红纸','Fold paper'));
  if(color!==0||free)label(action,'fold',layer?t('再折一次','Fold again'):t('对折纸张','Fold paper'));
  hint.textContent=next===180?t('按住亮点，把左边折到右边','Drag the dot from left to right'):next===90?t('把下边向上折，边角对齐','Fold the bottom edge up'):t('顺着箭头，沿虚线折叠','Fold along the dotted crease');
  if(count>1)meter.textContent=(layer+1)+' / '+count;
  setFoldLine();restTool()
 }else if(phase==='pick'){
  label(action,'cut',t('拿起剪刀','Pick up scissors'));restTool();
  hint.textContent=t('纸折好了，轻点金剪刀','Ready. Tap the gold scissors')
 }else if(cutting){
  if(free){
   label(action,'fold',cuts.length?Leaf.labelStep(layer,slices().length-1,en):t('展开看看','Unfold'));action.disabled=!cuts.length;
   hint.textContent=t('画出想剪掉的形状，松手剪下','Draw your cutout and release');
   meter.textContent=cuts.length+t(' 刀',cuts.length===1?' cut':' cuts');
   const a=radians(180/fold-90);
   pointTool(300+168*Math.cos(a),300+168*Math.sin(a),41)
  }else{
   label(action,'cut',t('按住跟剪','Hold to cut'));
   hint.textContent=guideHint();
   if(portrait()&&step>0)meter.textContent=step+' / 5';
   else if(!portrait())meter.textContent=(step+1)+' / '+m.paths.length;
   buildRoute(m.paths[step].d)
  }
 }else if(phase==='detail'){
  label(action,'cut',t('镂刻细纹','Cut details'));
  hint.textContent=t('轻点一次，刻出剩下的细纹','Tap to cut the fine details');
  meter.textContent='5 / 5';
 }else if(!last){
  setupOpen()
 }else if(document.body.hasAttribute('data-window-cut')){
  hint.textContent=t('窗花剪好啦！贴上去试试。','Your paper cut is ready for the window.')
 }else{hint.textContent=studioStamped?t('剪好啦！把它送给想念的人吧','Your paper cut is ready to send'):t('盖上印章，再写祝福','Press your seal before adding a wish')}
 if(!(cutting&&free))action.disabled=false;
 if(phase!=='unfold')meter.hidden=!meter.textContent;
}
function guideHint(){
 if(model().preview||portrait()&&step>0)return t('沿虚线拖动，或按住下方按钮跟剪','Trace the dots or hold to cut');
 const guide=model().paths[step];
 return t('沿虚线拖动剪刀 · ','Trace the dots · ')+t(guide.name,guide.en)
}
function cutProgress(guide){
 const name=document.createElement('span'),bar=document.createElement('progress'),number=document.createElement('span');
 name.textContent=t(guide.name,guide.en);bar.max=100;
 bar.setAttribute('aria-label',t('剪纸总进度','Cutting progress'));
 number.setAttribute('aria-hidden','true');
 $('#caption').replaceChildren(name,bar,number);
 updateProgress(0)
}
function updateProgress(fraction){
 const offset=portrait()?1:0;
 const amount=Math.floor((step-offset+fraction)*100/(model().paths.length-offset));
 const bar=$('#caption progress');
 if(bar.nextElementSibling.textContent!==amount+'%'){
  bar.value=amount;bar.nextElementSibling.textContent=amount+'%'
 }
}
function restTool(){
 tools.hidden=false;tools.classList.remove('lifted');tools.classList.add('rest');
 tools.style.cssText='left:88%;top:55%;--angle:63deg';tools.title=phase==='pick'?t('拿起剪刀','Pick up scissors'):''
}
function endMotion(){
 cancelAnimationFrame(hID);hID=0;hold=0;drag=null;area.classList.remove('held');action.classList.remove('pressed')
}
function xy(e,container=board){const r=container.getBoundingClientRect();return [(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*600/r.height]}
function pointTool(x,y,deg){
 const [dx,dy,z]=view(slices()[layer]);
 const u=300+(x-300+dx)*z,v=300+(y-300+dy)*z;
 tools.hidden=false;tools.classList.remove('rest');
 const px=area.clientWidth/600;
 const edge=Math.min(u,600-u,v,600-v);
 let size=Math.min(1,Math.max(.63,.63+edge/310));
 let width='';
 if(portrait()||!free&&model().preview&&phase==='cut'){
  const tool=Portraits.scissors(u,v,deg,portrait()&&step===0);
  width='width:'+tool.width/6+'%;';deg=tool.angle;size=1
 }
 tools.style.cssText=width+'left:0;top:0;transform:translate3d('+(u*px)+'px,'+(v*px)+'px,0) translate(-1%,-50%) rotate('+deg+'deg) scale('+size+')'
}
function setD(el,d){$(el).setAttribute('d',d)}
let lengthNow=0,heading=0,plot=null;
function buildRoute(d){
 trace.style.display='block';$('#bead').style.display='';setD('#halo',d);setD('#line',d);
 const path=$('#line');
 plot=null;tools.classList.remove('lifted');
 if(model().preview){
  plot=CutPath.make(model().paths[step],path);
  route=plot.points;lengthNow=2*(route.length-1);
  along=Math.min(along,route.length-1);heading=null;marker();
  return
 }
 lengthNow=path.getTotalLength();
 const samples=Math.max(40,Math.ceil(lengthNow/2));
 route=portrait()&&step>0?Portraits.route(d):Array.from({length:samples+1},(_,n)=>{
  const p=path.getPointAtLength(n*lengthNow/samples);return [p.x,p.y]
 });
 along=Math.min(along,route.length-1);
 $('#traveled').setAttribute('d',d);$('#traveled').style.strokeDasharray='0 '+(lengthNow+10);
 heading=null;marker();
}
function cuttingMark(n,x,y){
 const i=CutPath.at(plot,n),run=plot.runs[i],raised=n<run.first;
 CutPath.remove(plot,n,i,art);
 if(plot.painted!==i){
  plot.painted=i;
  setD('#traveled',run.d);
  $('#meter').textContent=(step+1)+' / '+model().paths.length;
  $('#caption span').textContent=t(runName().name,runName().en)+(plot.runs.length>1?' · '+(i+1)+'/'+plot.runs.length:'')
 }
 tools.classList.toggle('lifted',raised);
 $('#bead').style.display=raised?'none':'';
 const u=Math.max(n,run.first);
 const prompt=run.length>380?CutPath.part(route,u,Math.min(run.last,u+84)):run.d;
 setD('#line',prompt);setD('#halo',prompt);
 const drawn=run.length*(u-run.first)/(run.last-run.first);
 $('#traveled').style.strokeDasharray=drawn+' '+(run.length+14);
 // Tangents must also stay on the active path, even at a tight corner.
 const span=Math.min(12,Math.max(3,Math.round((run.last-run.first)/13)));
 const ahead=route[Math.min(run.last,u+span)],prev=route[Math.max(run.first,u-span)];
 const dir=Math.atan2(prev[1]-ahead[1],prev[0]-ahead[0])*180/PI;
 if(heading==null)heading=dir;else heading+=((dir-heading%360+540)%360-180)*.52;
 pointTool(x,y,heading);
 $('#bead').setAttribute('transform','translate('+x+' '+y+')');
 updateProgress(n/(route.length-1))
}
function runName(){return model().paths[step]}
function marker(){
 const n=Math.floor(along),[x,y]=route[n];
 if(plot){cuttingMark(n,x,y);return}
 const tracing=!!model().preview||portrait()&&step>0;
 const ahead=route[Math.min(route.length-1,n+(tracing?15:7))],prev=route[Math.max(n-(tracing?15:6),0)];
 const dir=Math.atan2(prev[1]-ahead[1],prev[0]-ahead[0])*180/PI;
 if(heading==null)heading=dir;else heading+=((dir-heading%360+540)%360-180)*.48;
 pointTool(x,y,heading);
 $('#bead').setAttribute('transform','translate('+x+' '+y+')');
 $('#traveled').style.strokeDasharray=(lengthNow*n/(route.length-1))+' '+(lengthNow+20);
 const fraction=n/(route.length-1);
 if(tracing){
  // On a phone, outlining every strand at once hides the illustration.
  // Keep the dotted lead immediately ahead of the blades on long paths.
  if(lengthNow>660){
   const d='M'+route.slice(n,n+115).map(([x,y])=>x.toFixed(1)+' '+y.toFixed(1)).join('L');
   setD('#line',d);setD('#halo',d)
  }
  updateProgress(fraction)
 }else $('#caption').textContent=t(names[index],titles[index])+'  ·  '+Math.floor(100*fraction)+'%';
}
function lift(){
 if(phase!=='pick'||busy)return;
 const old=tools.getBoundingClientRect();phase='cut';draw();snip(.11);
 if(!reduce.matches){
  const r=tools.getBoundingClientRect();
  tools.animate([{translate:(old.left-r.left)+'px '+(old.top-r.top)+'px',scale:.91},{scale:1.12,offset:.6},{translate:'0 0',scale:1}],{duration:550,easing:'cubic-bezier(.24,.71,.25,1)'})
 }
}
function startMotion(){
 area.classList.add('held');snip(.05);
}
function soundTick(){
 if(performance.now()-wasCut>126){snip(.095);wasCut=performance.now()}
}
function markProgress(n){
 if(!route.length||busy||n<=along)return;
 along=Math.min(route.length-1,n);marker();
 if(!tools.classList.contains('lifted'))soundTick();
 if(along>=route.length-1){finishGuide()}
}
function discard(before,after,done){
 const chip=canvas(1200),ctx=chip.getContext('2d');
 ctx.drawImage(before,0,0);ctx.globalCompositeOperation='destination-out';ctx.drawImage(after,0,0);
 chip.className='offcut';board.append(chip);freeze(true);hideLines();
 const rect=area.getBoundingClientRect(),p=route.at(-1);
 if(p&&!free){
  const r=board.getBoundingClientRect();bits(r.left+r.width*p[0]/600,r.top+r.height*p[1]/600,colors[color],7)
 }else bits(rect.left+rect.width*.55,rect.top+rect.height*.45,colors[color],6);
 snip(.22);
 play(475,f=>{
  chip.style.transform='translate('+f*14+'%,'+(-Math.sin(PI*f)*7+32*f*f)+'%) rotate('+f*f*26+'deg)';chip.style.opacity=1-f*f;
 },()=>{chip.remove();freeze(false);done()})
}
function cutPhase(){
 if(portrait()){
  if(step===1&&layer)return 'unfold';
  if(step===5)return 'detail';
  return 'cut'
 }
 return step===model().paths.length?'unfold':'cut'
}
function finishGuide(){
 if(busy||phase!=='cut'||free)return;
 endMotion();const old=canvas(1200);old.getContext('2d').drawImage(art,0,0);
 redoStack=[];step++;along=0;phase=cutPhase();render();
 discard(old,art,()=>{if(portrait()&&step===1)disposeStudio();draw()})
}
function finishDetails(){
 if(busy||phase!=='detail'||!portrait())return;
 const old=canvas(1200);old.getContext('2d').drawImage(art,0,0);
 updateProgress(1);
 step=model().paths.length;route=[];redoStack=[];phase='shown';
 render();discard(old,art,ceremony)
}
function holdCut(){
 if(phase!=='cut'||free||hold||busy||drag)return;
 let prev=performance.now();startMotion();hold=1;action.classList.add('pressed');
 function tick(now){
  if(!hold)return;
  const velocity=plot?Math.min(1160,Math.max(225,lengthNow/(step===model().holes.length?2.75:1.15))):portrait()?lengthNow/(step===4?3.2:1.2):Math.min(670,Math.max(172,lengthNow*.78));
  markProgress(along+Math.min(60,Math.max(0,now-prev))*velocity/1000*(route.length-1)/lengthNow);prev=now;
  if(hold)hID=requestAnimationFrame(tick)
 }
 hID=requestAnimationFrame(tick);
}
function release(){
 if(!hold)return;
 endMotion();if(phase==='cut'&&!free)$('#hint').textContent=t('松手暂停，接着沿虚线剪','Paused. Continue along the dotted line')
}
let pressedIn=null;
action.addEventListener('pointerdown',e=>{
 pressedIn=phase;
 if(!free&&phase==='cut'&&e.isPrimary&&e.button===0&&!busy){action.setPointerCapture(e.pointerId);holdCut()}
});
['pointerup','pointercancel','lostpointercapture'].forEach(s=>action.addEventListener(s,release));
action.onkeydown=e=>{if(e.repeat&&phase!=='cut'){e.preventDefault();return}if(!free&&phase==='cut'&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();if(!e.repeat)holdCut()}};
action.onkeyup=release;window.addEventListener('blur',release);
action.onclick=e=>{
 if(busy||drag||(e.detail>0&&phase!==pressedIn))return;
 if(portrait()&&!model().print){model().failed=false;draw();return}
 if(phase==='detail')finishDetails();
 else if(phase==='fold')settle(layer,hinge(layer),0,1,folded);
 else if(phase==='pick')lift();
 else if(phase==='unfold'||(phase==='cut'&&free&&cuts.length))unfold();
 else if(!free&&phase==='cut'&&!hold)$('#hint').textContent=t('按住可跟剪，松开暂停','Hold to cut and release to pause')
};
function addCut(raw){
 if(cuts.length>=32){draw();toast(t('已经剪了 32 刀，展开看看吧','32 cuts ready. Time to unfold.'));return}
 let path=compact(raw);
 function coverage(){
  const c=canvas(128).getContext('2d');c.drawImage(art,0,0,128,128);
  const d=c.getImageData(0,0,128,128).data;let n=0;for(let j=3;j<d.length;j+=4)n+=d[j];return n
 }
 const before=coverage(),old=canvas(1200);old.getContext('2d').drawImage(art,0,0);
 cuts.push(path);render();const after=coverage();
 if(after<3000||before-after<120){cuts.pop();draw();toast(after<3000?t('这一刀太大了，试着剪小一点','Try a smaller cut'):t('在折好的纸面上落剪','Cut inside the folded sheet'));return}
 redoStack=[];discard(old,art,draw)
}
function surprise(){
 const a=-PI/2+PI*2/fold*(.19+Math.random()*.62),rad=55+Math.random()*182,size=Math.min(rad*PI/fold*.8,12+Math.random()*35);
 let p=[];for(let k=0;k<=30;k++){
  let u=2*PI*k/30,w=Math.sin(u)*(.7+.2*Math.cos(u))*size,h=(Math.cos(u)+.1)*size*1.22;
  p.push([300+(rad+h)*Math.cos(a)-w*Math.sin(a),300+(rad+h)*Math.sin(a)+w*Math.cos(a)])
 }
 addCut(p)
}
function startFold(e){
 let a=slices()[layer+1],theta=radians(a-180),dx=Math.cos(theta),dy=Math.sin(theta);
 let size=area.getBoundingClientRect().width*(layer?.47:.68);
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx,dy,size,u:0,set:null};
}
function slideCut(e){
 const d=drag,[x0,y0]=xy(e),x=x0-d.ox,y=y0-d.oy;
 const moved=Math.hypot(x-d.lx,y-d.ly);
 if(moved<.4)return;
 d.lx=x;d.ly=y;
 const unit=lengthNow/(route.length-1);
 const tolerance=Math.min(45,Math.max(16,20*600/board.getBoundingClientRect().width));
 // Advance locally so crossing a narrow leaf never completes its opposite edge.
 const from=Math.floor(along),i=plot?CutPath.at(plot,from):-1;
 const end=plot?plot.runs[i].last:route.length-1;
 const to=Math.min(end,from+Math.ceil(Math.min(54,moved*1.8+12)/unit));
 let next=from,best=Math.hypot(route[from][0]-x,route[from][1]-y);
 for(let j=from+1;j<=to;j++){
  let dist=Math.hypot(route[j][0]-x,route[j][1]-y);
  if(dist<best){best=dist;next=j}
 }
 if(best>tolerance){
  $('#hint').textContent=t('靠近亮点，接着剪','Come back to the dot to continue');return;
 }
 if(next>from){
  $('#hint').textContent=guideHint();
  if(end-next<=4&&best<tolerance*.8)next=end;
  if(plot&&next===end&&end<route.length-1){
   const destination=plot.runs[i+1].first;
   endMotion();markProgress(destination);
   $('#hint').textContent=t('提起剪刀，从下一个亮点开始','Lift and start at the next dot');
   return
  }
  markProgress(next)
 }
}
area.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||drag||hold||busy||phase==='shown'||phase==='detail'||portrait()&&!model().print)return;
 e.preventDefault();area.setPointerCapture(e.pointerId);
 if(phase==='fold'){startFold(e);return}
 if(phase==='pick'){
  if(e.target.closest('#shears'))lift();
  else $('#hint').textContent=t('请轻点金色剪刀，准备开剪','Tap the gold scissors to start');
  return
 }
 if(phase==='unfold'){if(leafStudio?.grab(e))drag={id:e.pointerId,opening:true};return}
 let [x,y]=xy(e);
 if(free){
  let offset=[0,0];
  if(e.target.closest('#shears')){
   const a=radians(180/fold-90),u=300+168*Math.cos(a),v=300+168*Math.sin(a);
   offset=[x-u,y-v];x=u;y=v
  }
  let angle=(Math.atan2(y-300,x-300)+PI*2.5)%(2*PI);
  if(x<0||y<0||x>600||y>600||angle>2*PI/fold+.015||(!shape&&Math.hypot(x-300,y-300)>294)){
   toast(t('从折好的纸面开始剪','Start on the folded paper'));return
  }
  drag={id:e.pointerId,p:[[x,y]],offset};trace.style.display='block';$('#bead').style.display='none';setD('#halo','');setD('#line','');setD('#traveled','');pointTool(x,y,35)
 }else{
  if(plot){
   const run=plot.runs[CutPath.at(plot,Math.floor(along))];
   if(along<run.first)markProgress(run.first)
  }
  let [u,v]=route[Math.floor(along)],tol=29*600/board.getBoundingClientRect().width;
  if(!e.target.closest('#shears')&&Math.hypot(x-u,y-v)>tol){$('#hint').textContent=t('按住亮点或剪刀，沿虚线拖动','Drag the dot or scissors along the line');return}
  const grip=Math.hypot(x-u,y-v)>tol*.62;
  drag={id:e.pointerId,ox:grip?x-u:0,oy:grip?y-v:0,lx:u,ly:v};
 }
 startMotion()
});
area.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const d=drag;
 if(d.opening){leafStudio?.move(e);return}
 if(phase==='fold'){
  let u=((e.clientX-d.x)*d.dx+(e.clientY-d.y)*d.dy)/d.size;
  if(!d.set&&u>.025){d.set=hinge(layer);noise(.38)}
  if(d.set){d.u=Math.min(1,Math.max(0,u));d.set(d.u)}
 }else if(free){
  const p=xy(e).map((v,i)=>Math.max(0,Math.min(600,v-d.offset[i]))),last=d.p.at(-1);
  if(Math.hypot(p[0]-last[0],p[1]-last[1])<2.5)return;
  d.p.push(p);if(d.p.length>440)d.p=d.p.filter((v,i)=>i%2===0);
  const data='M'+d.p.map(v=>v.join(' ')).join('L');setD('#line',data);setD('#halo',data);
  pointTool(...p,Math.atan2(last[1]-p[1],last[0]-p[0])*180/PI);soundTick()
 }else slideCut(e)
});
function letGo(e){
 if(!drag||drag.id!==e.pointerId)return;
 const d=drag;endMotion();
 if(d.opening){leafStudio?.release(e);return}
 if(phase==='fold'){
  if(!d.set){$('#hint').textContent=t('沿箭头拖动纸面，或点下方折纸按钮','Drag along the arrow or use Fold below');return}
  let goal=d.u>.45?1:0;settle(layer,d.set,d.u,goal,folded);
 }else if(free&&e.type==='pointerup')addCut(d.p);
 else if(free)draw();
 else $('#hint').textContent=t('从亮点接着剪，松手会暂停','Resume at the dot. Lift to pause.')
}
['pointerup','pointercancel','lostpointercapture'].forEach(s=>area.addEventListener(s,letGo));
$('#auto').onclick=()=>{if(!busy){if(phase==='shown')resetStudio();else if(free&&phase==='cut')surprise()}};
$('#guide').onclick=()=>{if(free&&!busy)pickSheet(index,false)};
$('#free').onclick=()=>{if(!free&&!busy)pickSheet(index,true)};
$('#language').onclick=()=>{if(busy)return;en=!en;storage.set('en',en);localize();controls();draw();window.newLanguage?.()};
$('#undo').onclick=()=>{
 if(busy)return;
 if(phase==='unfold'){
  if(layer<slices().length-1)return;
  disposeStudio();phase='cut';
 }
 if(along>0){redoStack.push({route:along});along=0;draw()}
 else if(free&&cuts.length){redoStack.push({path:cuts.pop()});draw()}
 else if(!free&&step>0){
  redoStack.push({cut:step--});
  if(portrait()&&!step){disposeStudio();layer=1}
  phase='cut';draw()
 }
 else if(layer){redoStack.push({fold:layer,at:phase});phase='fold';const k=layer-1;settle(k,hinge(k,true),1,0,draw)}
};
$('#redo').onclick=()=>{
 if(busy||!redoStack.length||phase==='shown')return;
 const last=redoStack.pop();
 if(last.fold){const k=layer;settle(k,hinge(k),0,1,()=>{phase=last.at;draw()});return}
 if(last.route){draw();markProgress(last.route);return}
 if(last.path)cuts.push(last.path);
 if(last.cut){
  step=last.cut;along=0;
  if(portrait()&&step>1){disposeStudio();layer=0}
  phase=cutPhase()
 }
 draw()
};
$('#reset').onclick=()=>{
 if(busy)return;
 if(phase==='shown'||(!step&&!along&&!cuts.length)){resetStudio();return}
 ask(t('重新拿一张纸？','Start again?'),t('当前剪口将清空，保存过的贺卡仍在作品集里。','This clears your current cuts. Saved cards stay in My cards.'),resetStudio)
};
document.addEventListener('keydown',e=>{
 if(!busy&&!$('dialog[open]')&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$(e.shiftKey?'#redo':'#undo').click()}
});
window.addEventListener('resize',()=>{if(!busy&&phase==='cut'&&!free&&route.length)marker()});
localize();controls();draw();

// The demonstration runs the same fold, pick, path and hinge actions as
// the interactive lesson. A pause leaves every piercing available for undo.
const tour=(()=>{
 let on=false,call=0,waitUntil=0;
 function labelDemo(){
  const el=$('#demoCut');
  if(!el)return;
  el.setAttribute('aria-pressed',String(on));
  el.textContent=on?t('暂停演示','Pause demo'):phase==='shown'?t('重播','Replay'):
   along||step||layer?t('继续演示','Continue demo'):t('看演示','Watch demo')
 }
 function stop(){
  if(!on)return;
  on=false;cancelAnimationFrame(call);release();labelDemo()
 }
 function run(now){
  if(!on)return;
  if(free||!canDemo()||phase==='shown'||$('dialog[open]')){stop();return}
  if(!busy&&!hold&&now>=waitUntil){
   if(phase==='cut')holdCut();
   else action.click();
   waitUntil=now+310
  }
  call=requestAnimationFrame(run)
 }
 function play(){
  if(on||busy||free||drag||!canDemo()||$('dialog[open]'))return;
  if(phase==='shown')resetStudio();
  on=true;waitUntil=performance.now()+220;labelDemo();call=requestAnimationFrame(run)
 }
 const interact=e=>{if(on&&!e.target.closest?.('#demoCut'))stop()};
 document.addEventListener('pointerdown',interact,true);
 document.addEventListener('keydown',interact,true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 window.addEventListener('pagehide',stop);
 return {play,stop,label:labelDemo,get playing(){return on}}
})();
