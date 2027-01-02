const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const board=q('#window-cuts'),ink=board.getContext('2d'),photo=q('#win-view'),studio=q('#studio');
const reduce=matchMedia('(prefers-reduced-motion:reduce)'),frost=frostedPane(q('#frost'),reduce);
const t=(en,zh)=>document.documentElement.lang.startsWith('zh')?zh:en;
const {goatById,first,fit,bound,pack,unpack,freehand,strokes,limit,cap}=WindowScene;
const savedKey='paper-window-2027-v1',historyBack=[],historyForward=[],cache=new Map();
const button=key=>q('#win-'+key),paperNames=all('[data-motif]');
const status=button('status'),viewNames=['morning','evening'];
let state,focus=-1,selected=false,drag=null,show=null,paintId=0,glitter=[],sharing=false;
function makeCanvas(dim){
 const e=document.createElement('canvas');e.width=e.height=dim;return e
}
function motifName(id){
 const goat=goatById.get(id);
 if(goat)return t(goat.en,goat.zh);
 return cityNames[id]?t(...cityNames[id]):id===-1?t('Your cut','自由剪纸'):q('[data-motif="'+id+'"] span').textContent
}
function sheet(p){
 const key=p.id+':'+p.c+':'+(p.custom||'');
 if(cache.has(key))return cache.get(key);
 const a=makeCanvas(750),g=a.getContext('2d');
 g.scale(1.25,1.25);
 if(p.id===-1)mask(g,strokes(p.custom));
 else g.fill(new Path2D(templates[p.id][0]),'evenodd');
 g.globalCompositeOperation='source-in';g.fillStyle=colors[p.c];g.fillRect(0,0,600,600);
 g.globalCompositeOperation='source-atop';
 const l=g.createLinearGradient(0,0,600,140);
 for(const [stop,col] of [[0,'#ffc38829'],[.37,'#ffac6718'],[.95,'#4f0b0531']])l.addColorStop(stop,col);
 g.fillStyle=l;g.fillRect(0,0,600,600);
 const seam=g.createLinearGradient(269,0,334,0);
 for(const [stop,col] of [[0,'#ffeea300'],[.46,'#ffebba24'],[.5,'#640f1033'],[1,'#43000000']])seam.addColorStop(stop,col);
 g.fillStyle=seam;g.fillRect(0,0,600,600);
 let r=104;const random=()=>(r=r*16807%2147483647)/2147483647;
 for(let i=0;i<7600;i++){
  const x=random()*600,y=random()*600;
  g.fillStyle=i%3?'#fee9bc38':'#58050a38';g.fillRect(x,y,.6+random()*2,.72)
 }
 if(p.id>=0){
  g.fillStyle='#ffdc8a';
  for(const path of templates[p.id].slice(1))g.fill(new Path2D(path),'evenodd')
 }
 cache.set(key,a);
 if(cache.size>20)cache.delete(cache.keys().next().value);
 return a
}
// Rotate one leaf around the vertical crease, with its foreshortening,
// moving cast shadow and the last bit of curl as the edges meet the glass.
function place(g,p,amount=1,lift=0){
 const img=sheet(p),open=Math.min(1,amount*1.27);
 const air=1-amount;
 g.save();g.translate(p.x+air*95,p.y+air*380);
 g.rotate(p.angle*Math.PI/180-air*.38);
 g.scale(p.size/600*(1+air*.34+lift),p.size/600*(1+air*.34+lift));
 const pressure=Math.max(lift*4,Math.min(1,air*4));
 g.shadowColor='rgba(68,27,9,'+(.24+.16*pressure)+')';
 g.shadowOffsetY=1.6+pressure*19;g.shadowOffsetX=1+pressure*6;g.shadowBlur=2+pressure*16;
 if(open===1)g.drawImage(img,-300,-300,600,600);
 else{
  g.drawImage(img,375,0,375,750,0,-300,300,600);
  const a=(1-open)*Math.PI*.975,ca=Math.cos(a),sa=Math.sin(a);
  if(Math.abs(ca)>.009){
   // A Y rotation in perspective. Divide the moving leaf into narrow
   // vertical strips whose apparent height increases toward the viewer.
   g.save();g.scale(Math.sign(ca),1);
   for(let i=0;i<30;i++){
    const near=i*10,far=near+10;
    const z=x=>1140/(1140-x*sa);
    const x0=near*z(near)*Math.abs(ca),x1=far*z(far)*Math.abs(ca),h=600*z(near+5);
    g.drawImage(img,375-(i+1)*12.5,0,12.5,750,-x1,-h/2,x1-x0+.85,h);
    g.shadowColor='transparent'
   }
   g.restore()
  }
 }
 g.restore()
}
function sparkle(x,y,n=10){
 if(reduce.matches)return;
 for(let i=0;i<n;i++){
  const a=Math.PI*2*i/n,r=45+Math.random()*130;
  glitter.push({x,y,start:performance.now(),vx:r*Math.cos(a),vy:r*Math.sin(a),h:4+Math.random()*9})
 }
 schedule()
}
function schedule(){if(!paintId)paintId=requestAnimationFrame(draw)}
function draw(now){
 paintId=0;
 ink.setTransform(board.width/1000,0,0,board.height/1000,0,0);ink.clearRect(0,0,1000,1000);
 let more=false;
 for(const [i,p] of state.items.entries()){
  let fraction=1;
  if(show&&i>=show.from&&(!show.only||i===show.from)&&!reduce.matches){
   const delay=Math.min(440,3000/(state.items.length||1));
   const u=bound((now-show.start-delay*(i-show.from))/show.ms,0,1);
   if(u<1)more=true;
   if(!u)continue;
   fraction=1-(1-u)**2.2;
   if(u>=.67&&!show.arrived.has(i)){
    show.arrived.add(i);sparkle(p.x,p.y,8)
   }
  }
  place(ink,p,fraction,drag?.index===i ? .06 : 0)
 }
 if(!more)show=null;
 if(!more&&selected&&focus>=0&&!drag){
  const p=state.items[focus],r=p.size/2+6;
  ink.save();ink.translate(p.x,p.y);ink.rotate(p.angle*Math.PI/180);
  ink.strokeStyle='#fff9eccc';ink.lineWidth=6;ink.strokeRect(-r,-r,2*r,2*r);
  ink.strokeStyle='#932818';ink.setLineDash([9,7]);ink.lineWidth=2.5;ink.strokeRect(-r,-r,2*r,2*r);
  ink.fillStyle='#a62411';for(const x of [-r,r])for(const y of [-r,r])ink.fillRect(x-5,y-5,10,10);
  ink.restore()
 }
 glitter=glitter.filter(p=>now-p.start<690);
 for(const p of glitter){
  const d=Math.max(0,(now-p.start)/690),r=p.h*(1-d);
  ink.save();ink.translate(p.x+p.vx*d,p.y+p.vy*d+d*d*56);ink.rotate(d*2);ink.fillStyle='#ffcc6c';
  ink.beginPath();ink.moveTo(0,r*1.8);ink.lineTo(r*.32,r*.3);ink.lineTo(r,0);ink.lineTo(r*.32,-r*.3);
  ink.lineTo(0,-r*1.8);ink.lineTo(-r*.32,-r*.3);ink.lineTo(-r,0);ink.lineTo(-r*.32,r*.3);ink.fill();ink.restore()
 }
 if(more||glitter.length)schedule()
}
function fly(from=0,ms=1180,only=false){
 selected=false;
 show=reduce.matches?null:{start:performance.now(),ms,from,only,arrived:new Set()};schedule()
}
function say(s){status.textContent=s;button('copy').hidden=true}
// Only a new, untouched courtyard follows the site. A manual sky, a local
// draft or a received scene belongs to its author, even in another theme.
let followTheme=false;
const siteSky=()=>document.documentElement.dataset.xmasTheme==='day'?0:1;
new MutationObserver(()=>{
 if(!followTheme)return;
 state.sky=siteSky();
 controls()
}).observe(document.documentElement,{attributes:true,attributeFilter:['data-xmas-theme']});
function storeScene(){
 followTheme=false;
 if(sharing)return;
 try{localStorage.setItem(savedKey,pack(state))}catch{}
}
let sceneIndex=-1,lastIce;
function backdrop(){
 if(sceneIndex!==state.sky){
  sceneIndex=state.sky;
  photo.src='/postage/window/'+viewNames[sceneIndex]+'.webp'
 }else if(lastIce===state.ice)return;
 lastIce=state.ice;
 if(photo.complete&&photo.naturalWidth)showView()
}
function showView(){
 photo.dataset.loaded='';
 frost.prepare(photo,state.sky,state.ice)
}
photo.addEventListener('load',showView);
// Several goats can be placed by hand. A swap changes just the selected
// goat, or the first goat when another motif has focus.
function goatIndex(){
 return goatById.has(state.items[focus]?.id)?focus:state.items.findIndex(it=>goatById.has(it.id))
}
function hasGoal(items,id){
 return items.some(it=>id===10?goatById.has(it.id):it.id===id)
}
function controls(){
 const p=state.items[focus],n=state.items.length;
 const ram=goatById.get(state.items[goatIndex()]?.id)||goatPatterns[0];
 const tile=paperNames[0];
 if(+tile.dataset.motif!==ram.id){
  tile.dataset.motif=ram.id;tile.querySelector('img').src=ram.preview
 }
 tile.setAttribute('aria-label',motifName(ram.id));
 for(const [k,v] of Object.entries({
  undo:!historyBack.length,redo:!historyForward.length,reset:!n,smaller:!p||p.size<=90,bigger:!p||p.size>=550,
  remove:!p,up:!p||focus===n-1,rotate:!p,download:!n,link:!n,replay:!n,cut:n>=cap
 }))button(k).disabled=v;
 for(const b of paperNames)b.disabled=n>=cap;
 const wins=all('[data-goal]');
 let score=0;
 for(const b of wins){
  const has=hasGoal(state.items,+b.dataset.goal);if(has)score++;
  b.toggleAttribute('data-found',has)
 }
 button('count').textContent=score+'/3';
 button('ice').setAttribute('aria-pressed',state.ice);
 for(const [i,sky] of viewNames.entries())q('#'+sky).setAttribute('aria-pressed',state.sky===i);
 const placed=button('pieces');
 placed.replaceChildren(...state.items.map((piece,i)=>{
  const b=document.createElement('button');
  b.type='button';b.textContent=motifName(piece.id)+' '+(i+1);
  b.setAttribute('aria-pressed',focus===i);
  b.onclick=()=>{choose(i);board.focus({preventScroll:true})};
  return b
 }));
 backdrop();schedule()
}
function choose(i){
 focus=i;show=null;selected=i>=0;controls()
}
function readState(next){
 state=unpack(next);focus=state.items.length-1;selected=false;show=null;
 say('');controls();storeScene()
}
function success(items){
 return [1,10,11].every(id=>hasGoal(items,id))
}
function commit(before){
 const next=pack(state);if(next===before){controls();return}
 if(next.length>limit){readState(before);say(t('That design is too detailed for the link. Try a simpler cut.','这张纸样太复杂，链接放不下了。试试简单一点的剪法。'));return}
 if(!historyBack.length)window.xmasMeasure?.('card_start');
 historyForward.length=0;historyBack.push(before);
 if(historyBack.length>50)historyBack.shift();
 say('');
 if(success(state.items)&&!success(unpack(before).items)){
  say(t('Lucky trio complete! Share your window.','三福集齐！可以分享你的新春窗景了。'));
  sparkle(500,435,42)
 }else if(state.items.length>=cap)say(t('Window full. Remove a piece to add another.','窗户已贴满，移除一张再添加。'));
 else if(sharing)say(t('Editing a copy. Copy the new link to keep your changes.','正在编辑副本。复制新链接即可保留改动。'));
 controls();storeScene()
}
function firstSpace(){
 if(!state.items.length)return [500,445];
 const places=[[173,492],[825,542],[500,133],[492,774],[225,706],[762,736],[261,268],[706,307],[390,375],[610,562],[153,357],[574,245],[342,596]];
 const score=([x,y])=>Math.min(...state.items.map(p=>Math.hypot(x-p.x,y-p.y)-p.size*.39));
 return places.find(xy=>score(xy)>103)||places.sort((a,b)=>score(b)-score(a))[0]
}
function put(id,at,c=0,custom=''){
 if(drag||state.items.length>=cap)return;
 const before=pack(state),[x,y]=at||firstSpace();
 const size=!state.items.length?418:cityNames[id]?268:id===1||id===7?176:id===11?247:212;
 const p=fit({id,x,y,size,angle:0,c,custom});
 state.items.push(p);focus=state.items.length-1;
 commit(before);if(state.items[focus]===p)fly(focus,at?480:950)
}
function edit(fn){
 if(drag)return;
 const before=pack(state);show=null;
 fn(state.items[focus]);commit(before)
}
function changePiece(fn){
 if(focus<0)return;
 selected=true;edit(p=>{fn(p);fit(p)})
}
function changeHistory(source,dest){
 if(!source.length||drag)return;
 dest.push(pack(state));readState(source.pop())
}
button('undo').onclick=()=>changeHistory(historyBack,historyForward);
button('redo').onclick=()=>changeHistory(historyForward,historyBack);
button('rotate').onclick=()=>changePiece(p=>p.angle=(p.angle+15)%360);
for(const [key,delta] of [['smaller',-30],['bigger',30]])button(key).onclick=()=>changePiece(p=>p.size=bound(p.size+delta,90,550));
button('remove').onclick=()=>edit(()=>{
 state.items.splice(focus,1);focus=state.items.length-1;selected=false
});
button('up').onclick=()=>edit(()=>{
 state.items.push(...state.items.splice(focus,1));focus=state.items.length-1;selected=true
});
button('reset').onclick=()=>edit(()=>{state.items=[];focus=-1;selected=false});
button('ice').onclick=()=>edit(()=>state.ice=!state.ice);
viewNames.forEach((name,i)=>q('#'+name).onclick=()=>{
 followTheme=false;
 edit(()=>state.sky=i)
});
button('more').onclick=()=>{
 const more=button('extra');more.hidden=!more.hidden;
 button('more').setAttribute('aria-expanded',!more.hidden)
};
button('replay').onclick=()=>fly();
function replaceGoat(id,color){
 if(drag||!goatById.has(id))return;
 const target=goatIndex();
 if(target<0){
  if(state.items.length>=cap)say(t('Window full. Remove a piece to add another.','窗户已贴满，移除一张再添加。'));
  else put(id,null,color);
  return
 }
 focus=target;
 edit(p=>{p.id=id;p.c=color??p.c});
 fly(target,950,true)
}
function openCut(id){
 studio.dispatchEvent(new CustomEvent('windowOpen',{detail:id}))
}
function openGoats(wanted){
 if(drag)return;
 const i=goatIndex();
 chooseRam({patterns:goatPatterns,current:wanted??state.items[i]?.id,english:t(true,false),
  replace:i>=0,place:replaceGoat,cut:openCut})
}
button('sheep').onclick=()=>openGoats();


function xy(e){
 const box=board.getBoundingClientRect();
 return [1000*(e.clientX-box.left)/box.width,1000*(e.clientY-box.top)/box.height]
}
function hit(x,y,cycle=false){
 const hits=[];
 for(let i=state.items.length-1;i>=0;i--){
  const p=state.items[i],a=-p.angle*Math.PI/180;
  const px=Math.cos(a)*(x-p.x)-Math.sin(a)*(y-p.y);
  const py=Math.sin(a)*(x-p.x)+Math.cos(a)*(y-p.y);
  if(Math.max(Math.abs(px),Math.abs(py))<p.size*.49)hits.push(i)
 }
 // A tap cycles overlapping layers, while a drag moves the chosen one.
 if(selected&&hits.includes(focus))return cycle?hits[(hits.indexOf(focus)+1)%hits.length]:focus;
 return hits[0]??-1
}
board.onpointerdown=e=>{
 if(!e.isPrimary||drag||e.button!==0)return;
 board.setPointerCapture(e.pointerId);
 const [x,y]=xy(e),index=hit(x,y),next=hit(x,y,true),p=state.items[index];
 drag={pid:e.pointerId,index,next,x,y,px:p?.x,py:p?.y,before:pack(state)};
 if(index===-1){selected=false;frost.warm(x,y,true);schedule()}
 else {frost.leave();choose(index);board.style.cursor='grabbing'}
};
board.onpointermove=e=>{
 const [x,y]=xy(e);
 if(!drag){
  if(e.pointerType==='mouse'||e.pointerType==='pen'){
   const over=hit(x,y)!==-1;
   board.style.cursor=over?'grab':'default';
   if(over)frost.leave();else frost.warm(x,y)
  }
  return
 }
 if(drag.pid!==e.pointerId)return;
 if(drag.index===-1){frost.warm(x,y,true);return}
 const p=state.items[drag.index];
 if(!drag.moved&&Math.hypot(x-drag.x,y-drag.y)<7)return;
 drag.moved=true;
 p.x=drag.px+x-drag.x;p.y=drag.py+y-drag.y;fit(p);schedule()
};
board.onpointerleave=()=>frost.leave();
window.addEventListener('blur',()=>frost.leave());
board.onkeyup=e=>{if(e.key===' ')frost.leave()};
board.onblur=()=>frost.leave();
function endDrag(e){
 if(!drag||drag.pid!==e.pointerId)return;
 const {index,next,before}=drag;drag=null;board.style.cursor='';frost.leave();
 if(index===-1)return;
 if(e.type==='pointerup'){
  if(next!==index&&pack(state)===before)choose(next);
  commit(before)
 }
 else readState(before)
}
board.onpointerup=board.onpointercancel=board.onlostpointercapture=endDrag;
board.onkeydown=e=>{
 if(drag)return;
 const d=e.shiftKey?35:8,delta={ArrowUp:[0,-d],ArrowDown:[0,d],ArrowLeft:[-d,0],ArrowRight:[d,0]}[e.key];
 if(delta&&focus>=0){
  e.preventDefault();
  changePiece(p=>{p.x+=delta[0];p.y+=delta[1]})
 }else if(e.key==='Delete'&&focus>=0){e.preventDefault();button('remove').click()}
 else if(e.key==='Enter'&&state.items.length){e.preventDefault();choose((focus+1)%state.items.length)}
 else if(e.key==='Escape'){selected=false;schedule()}
 else if(e.key===' '){e.preventDefault();frost.warm(300,570,true)}
};
for(const b of paperNames){
 let src,ghost,suppress=false;
 b.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||drag||b.disabled)return;
  b.setPointerCapture(e.pointerId);
  src={x:e.clientX,y:e.clientY,pid:e.pointerId};suppress=false
 };
 b.onpointermove=e=>{
  if(!src||e.pointerId!==src.pid)return;
  if(!ghost&&Math.hypot(e.clientX-src.x,e.clientY-src.y)>7){
   ghost=b.querySelector('img').cloneNode();ghost.className='win-ghost';
   document.body.append(ghost);suppress=true
  }
  if(ghost){
   const [x,y]=xy(e);
   ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';
   ghost.classList.toggle('outside',x<0||y<0||x>1000||y>1000)
  }
 };
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
  if(!src||e.pointerId!==src.pid)return;
  src=null;
  if(!ghost)return;
  ghost.remove();ghost=null;
  if(e.type==='pointerup'){
   const at=xy(e);
   if(at.every(v=>v>=0&&v<=1000))put(+b.dataset.motif,at)
  }
 };
 b.onclick=e=>{if(!suppress||!e.detail)put(+b.dataset.motif);suppress=false}
}
button('link').onclick=async()=>{
 const url=location.origin+location.pathname+'#window='+pack(state);
 selected=false;schedule();
 try{
  await navigator.clipboard.writeText(url);
  window.xmasMeasure?.('card_link_copied');
  say(t('Link copied. They’ll see the paper cuts unfold.','已复制链接，对方打开后会看到窗花依次展开。'))
 }catch{
  say(t('Select and copy the link below.','请手动复制下方链接。'));
  const input=button('copy');input.value=url;input.hidden=false;input.focus();input.select()
 }
};
button('download').onclick=async()=>{
 try{
  selected=false;schedule();await photo.decode();
  const output=makeCanvas(1600),c=output.getContext('2d');
  c.scale(1.6,1.6);c.drawImage(photo,0,0,1000,1000);
  if(state.ice)c.drawImage(frost.still,0,0,1000,1000);
  for(const item of state.items)place(c,item);
  const file=await new Promise(resolve=>output.toBlob(resolve,'image/png'));
  if(!file)throw Error('Image');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(file);a.download='Spring-Window-2027.png';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }catch{say(t('Image unavailable. Try saving again.','暂时无法保存图片，请重试。'))}
};
button('cut').onclick=()=>{
 if(drag)return;
 const i=state.items[focus]?.id;
 openCut(i>=0?i:goatPatterns[0].id)
};
studio.addEventListener('windowPaper',e=>{
 const {v,i,c}=e.detail||{};
 if(!Number.isInteger(c)||c<0||c>=colors.length)return;
 if(v===2&&goatById.has(i))replaceGoat(i,c);
 else if(v===2&&Number.isInteger(i)&&i>=0&&templates[i])put(i,null,c);
 else if(v===1&&i===6)try{put(-1,null,c,freehand(e.detail))}catch{say(t('Could not add this cut.','无法添加该剪纸。'))}
});
function labels(){
 for(const b of all('.window-game button[aria-label]'))b.title=b.getAttribute('aria-label')
}
document.addEventListener('xmas-language-change',()=>{labels();say('');controls()});
function start(){
 if(drag){drag=null;board.style.cursor=''}
 glitter=[];frost.leave();
 const token=location.hash.match(/^#window=(.*)$/)?.[1];
 let invalid=false;
 sharing=false;state=null;
 if(token!==undefined){
  try{state=unpack(token);sharing=true;window.xmasMeasure?.('card_reveal_complete')}
  catch{invalid=true}
 }
 if(!state)try{const data=localStorage.getItem(savedKey);if(data)state=unpack(data)}catch{}
 const arriving=location.hash.startsWith('#place=');
 const address=arriving&&Object.keys(cityNames).find(id=>cityNames[id][2]===location.hash.slice(7));
 followTheme=!state;
 if(followTheme){
  state=first();state.sky=siteSky();
  if(address)state.items=[]
 }
 historyBack.length=historyForward.length=0;
 focus=state.items.length-1;
 labels();controls();fly();
 q('#win-poster').hidden=true;
 const paper=goatPatterns.find(m=>location.hash==='#goat='+m.key);
 if(paper){
  history.replaceState(history.state,'',location.pathname+location.search);
  openGoats(paper.id)
 }
 if(address){
  history.replaceState(history.state,'',location.pathname+location.search);
  if(state.items.length>=cap)say(t('Your window is full. Remove a cut first.','窗花已贴满，请先移除一张。'));
  else put(+address);
  return
 }
 say(invalid?t('Incomplete link. Showing your own window.','链接不完整，已打开你自己的窗景。'):sharing?t('A window for you. Try moving a paper cut.','收到了新年窗景，试试挪动一张窗花。'):'')
}
window.addEventListener('hashchange',start);start();
