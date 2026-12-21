// The URL fragment may choose a local scene by index. Never load remote art or audio from a link.
function encodeSnowCard({to,wish,from,music,design=0}){
 const fields=design>0?[2,to,wish,from,music,design]:[1,to,wish,from,music];
 const raw=new TextEncoder().encode(JSON.stringify(fields));
 const packed=packShareCard(raw);
 return btoa(String.fromCharCode(...(packed.length<raw.length?packed:raw)))
  .replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function decodeSnowCard(value,limits){
 if(!value||value.length>2400||!/^[\w-]+$/.test(value))return null;
 try{
  const bytes=Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  const raw=bytes[0]===1?unpackShareCard(bytes):bytes;
  const fields=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));
  if(!Array.isArray(fields))return null;
  const [,to,wish,from,music,design=0]=fields;
  const classic=fields[0]===1&&fields.length===5;
  const alternate=fields[0]===2&&fields.length===6&&Number.isInteger(design)&&design>0&&design<snowDesigns.length;
  if(!classic&&!alternate)return null;
  if(![to,wish,from].every((v,i)=>typeof v==='string'&&v.length<=limits[i]))return null;
  if(!wish.trim()||typeof music!=='boolean')return null;
  return {to,wish,from,music,design};
 }catch{return null}
}

function snowfall(canvas,toggle,showBulbs){
 const ctx=canvas.getContext('2d');
 if(!ctx){toggle.hidden=true;return}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let paused=reduced.matches,frame,then,width,height,flakes=[],inView=true,time=0;
 // Positions on the original 4:5 print. Follow the same crop as object-fit: cover.
 // Locations in a 560 px artist's proof. The star flares slowly, pin lights
 // come up in small groups, windows and street lamps stay nearly steady.
 const bulbs=[
  [192,159,30],[187,188],[201,196],[185,210],[209,227],[170,239],[181,253],
  [214,267],[159,285],[196,279],[175,302],[221,305],[150,335],[180,326],
  [216,349],[162,361],[210,381],[257,190],[310,196],[372,173],[442,142],
  [254,331],[282,350],[317,329],[348,350],[381,332],[330,375],
  [61,233,22],[100,339,22],[174,389,29],[441,346,23],[447,427,35],[145,453,36]
 ];
 const halo=document.createElement('canvas');
 halo.width=halo.height=40;
 const light=halo.getContext('2d'),falloff=light.createRadialGradient(20,20,0,20,20,20);
 falloff.addColorStop(0,'white');falloff.addColorStop(.19,'#fffff5d9');falloff.addColorStop(.45,'#ffe5a885');falloff.addColorStop(1,'#ffe09d00');
 light.fillStyle=falloff;light.fillRect(0,0,40,40);
 function draw(now){
  const dt=then?Math.min(50,now-then)/1000:0;
  then=now;
  ctx.clearRect(0,0,width,height);
  time+=dt;
  const scale=Math.max(width/560,height/700);
  if(showBulbs())bulbs.forEach(([x,y,r],i)=>{
   const glow=(.5+.5*Math.cos(time*(1.45+i%4*.41)+i*2.4))**2;
   const size=(r||13)*scale*(1+.32*glow);
   const cx=x*scale+(width-560*scale)*.5,cy=y*scale+(height-700*scale)*.43;
   ctx.globalAlpha=r&&i ? .38+glow*.22 : .1+glow*.9;
   ctx.drawImage(halo,cx-size/2,cy-size/2,size,size);
   if(!i){
    ctx.globalAlpha=glow*.86;
    ctx.drawImage(halo,cx-size,cy-size*.045,size*2,size*.09);
    ctx.drawImage(halo,cx-size*.045,cy-size,size*.09,size*2);
   }
  });
  // Use one breeze across the print. Large, out-of-focus flakes cross faster
  // than the fine snow behind the tree. Keep the inscription still and clear.
  const breeze=3+6*Math.sin(time*.59);
  ctx.fillStyle='white';
  for(const f of flakes){
   f.angle+=dt*f.speed;
   f.x+=(breeze+9*Math.sin(f.angle))*dt*f.size;
   f.y+=dt*(9+f.size*17);
   if(f.y>height+4){f.y=-4;f.x=Math.random()*width}
   if(f.x>width+4)f.x=-4;
   if(f.x< -4)f.x=width+4;
   ctx.globalAlpha=f.alpha*(.9+.1*Math.cos(f.angle*2));
   if(f.size>2.1){
    const r=f.size*1.85;
    ctx.drawImage(halo,f.x-r,f.y-r,r*2,r*2);
   }
   ctx.beginPath();ctx.arc(f.x,f.y,f.size,0,Math.PI*2);ctx.fill();
  }
 }
 function loop(now){
  draw(now);
  frame=requestAnimationFrame(loop);
 }
 function sync(){
  cancelAnimationFrame(frame);
  then=0;
  toggle.querySelector('span').textContent=paused?'Resume snow':'Pause snow';
  if(!paused&&inView&&!document.hidden)frame=requestAnimationFrame(loop);
 }
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h||w===width&&h===height)return;
  width=w;height=h;
  const dpr=Math.min(window.devicePixelRatio||1,2);
  canvas.width=w*dpr;canvas.height=h*dpr;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  flakes=Array.from({length:Math.max(120,Math.round(w*h/660))},()=>{
   const depth=Math.random()**3;
   return {x:Math.random()*w,y:Math.random()*h,angle:Math.random()*6.28,
    alpha:.59+.41*Math.random(),speed:.5+Math.random(),size:.62+depth*Math.min(2.3,w/159)};
  });
  then=0;draw(0);
 }
 resize();
 new ResizeObserver(resize).observe(canvas);
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync()}).observe(canvas);
 toggle.onclick=()=>{paused=!paused;sync()};
 reduced.addEventListener('change',()=>{paused=reduced.matches;sync()});
 document.addEventListener('visibilitychange',sync);
 sync();
}

const byId=id=>document.getElementById(id);
const studio=byId('studio'),foil=byId('foil'),message=byId('message');
const fields=['to','wish','from'].map(byId),include=byId('include-music');
const sample={to:'',wish:byId('words').textContent,from:'',music:true,design:0};
let sampleDesign=0,editingDesign=0,shownDesign=0;
const personal=location.hash.startsWith('#card=');
if(personal)byId('weather-post').hidden=true;
const received=personal?decodeSnowCard(location.hash.slice(6),fields.map(input=>input.maxLength)):null;
const original=received||sample;
function sampleAt(i){return i===0?sample:{...sample,wish:snowDesigns[i].wish,design:i}}
function showArt(design=0){
 if(design===shownDesign)return;
 shownDesign=design;
 const source=snowDesigns[design],art=byId('snow-art');
 art.alt=source.alt;
 art.width=source.width;art.height=source.height;
 art.src=source.file;
 byId('snow-card').dataset.design=String(design);
}
const base=new URL(location.pathname,location.origin);
const music=createSnowMusic({play:byId('play'),mute:byId('mute'),status:byId('sound-status'),src:studio.dataset.track});

function reveal(){
 if(personal&&received)window.xmasMeasure?.('card_reveal_complete');
 foil.hidden=true;
 message.removeAttribute('aria-hidden');
 message.focus({preventScroll:true});
}
const surface=foil.querySelector('canvas');
const scratch=surface.getContext('2d',{willReadFrequently:true})?createScratchController(surface,reveal):null;
if(!scratch)foil.textContent='Tap to reveal';
// The shared scratch controller owns input and coverage. Size this card's
// champagne leaf to its actual label, including after fonts load or a rotation.
function paintLeaf(){
 if(!scratch||foil.hidden)return;
 scratch.paintFoil();
 const w=foil.clientWidth,h=foil.clientHeight,dpr=Math.min(window.devicePixelRatio||1,2);
 if(!w||!h)return;
 surface.width=w*dpr;surface.height=h*dpr;
 const c=surface.getContext('2d');
 c.setTransform(dpr,0,0,dpr,0,0);
 const gold=c.createLinearGradient(0,h,w,0);
 ['#c4a067','#f9e3b5','#e0bc85','#ffedca','#cda469'].forEach((v,i)=>gold.addColorStop(i/4,v));
 c.fillStyle=gold;c.fillRect(0,0,w,h);
 c.save();c.fillStyle=getNoisePattern(c,72);c.globalAlpha=.47;
 c.globalCompositeOperation='overlay';c.fillRect(0,0,w,h);c.restore();
 c.strokeStyle='#84522680';c.lineWidth=.7;c.strokeRect(4,4,w-8,h-8);
 c.fillStyle='#523315';c.textAlign='center';c.textBaseline='middle';
 c.font='italic '+(w>310?20:17)+'px Georgia,serif';
 c.fillText('Scratch to reveal',w/2,h/2,w-57);
 for(const x of [24,w-24]){
  c.beginPath();
  c.moveTo(x,h/2-7);c.quadraticCurveTo(x+1,h/2,x+6,h/2);
  c.quadraticCurveTo(x+1,h/2,x,h/2+7);c.quadraticCurveTo(x-1,h/2,x-6,h/2);
  c.quadraticCurveTo(x-1,h/2,x,h/2-7);c.fill();
 }
}
new ResizeObserver(paintLeaf).observe(foil);
let down=null,drag=false;
foil.addEventListener('pointerdown',e=>{down=e;drag=false});
foil.addEventListener('pointermove',e=>{
 if(down&&Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)>5)drag=true;
});
foil.onclick=e=>{
 if(!e.detail||!drag||!scratch){
  if(scratch)scratch.forceReveal();else reveal();
 }
 down=null;
};
function showWords(card){
 byId('dear').textContent=card.to?'To '+card.to:'';
 byId('words').textContent=card.wish;
 byId('signed').textContent=card.from?'— '+card.from:'';
}
const snowGuide=createCardGuide(text=>text,[
 'Swipe the card or use the arrows to choose a scene.',
 'Write a wish, choose music and preview the card. You can change the scene without losing your words.',
 'Open the recipient view to try the scratch foil. Then copy your link or choose a messaging app.'
]);
function snowProgress(view,complete=false){
 if(view==='received')return snowGuide.show(null);
 const host=byId(view);
 snowGuide.show(host,host.querySelector('h1,h2'),view==='sample'?1:view==='editor'?2:3,{complete});
}
function scene(view,card,keepMusic=false){
 snowProgress(view);
 if(!keepMusic)music.stop();
 studio.dataset.view=view;
 for(const id of ['sample','received','editor','sharing'])byId(id).hidden=id!==view;
 byId('make').hidden=view==='sharing'||view==='editor';
 byId('snow-preview').hidden=view!=='sample'||personal;
 byId('snow-rack').hidden=view!=='sample'||personal;
 byId('snow-card').tabIndex=view==='sample'&&!personal?0:-1;
 showArt(card.design);
 byId('make').querySelector('span').textContent=received?'Make your own card':'Use This Card';
 for(const id of ['play','mute','track'])byId(id).hidden=!card.music;
 showWords(card);
 const sealed=view==='sample'||view==='received';
 foil.hidden=!sealed;
 if(sealed){
  message.setAttribute('aria-hidden','true');
  paintLeaf();
 }else message.removeAttribute('aria-hidden');
}
function home(){
 byId('invalid').hidden=!personal||!!received;
 scene(received?'received':'sample',received||sampleAt(sampleDesign));
}
function current(){
 return {to:fields[0].value.trim(),wish:fields[1].value.trim(),from:fields[2].value.trim(),music:include.checked,design:editingDesign};
}
const prints=byId('snow-prints');
prints.innerHTML=snowDesigns.map((d,i)=>'<button type="button" data-print="'+i+'"><img alt="'+d.name+'" src="'+d.file+'"></button>').join('');
function updatePrint(){
 byId('print-name').textContent=snowDesigns[editingDesign].name;
 byId('wish-count').textContent=fields[1].value.length+' / 350';
 for(const button of document.querySelectorAll('#snow-prints button')){
  button.setAttribute('aria-pressed',String(Number(button.dataset.print)===editingDesign));
 }
}
prints.onclick=event=>{
 const button=event.target.closest('button');
 if(!button)return;
 editingDesign=Number(button.dataset.print);
 showArt(editingDesign);
 updatePrint();
};
function startEditing(){
 updatePrint();
 byId('invalid').hidden=true;
 scene('editor',current());
 byId('editor').querySelector('h2').focus({preventScroll:true});
 studio.scrollIntoView({block:'start'});
}
// Move the working postcard, not a copy. The selected print, foil, music and
// snow controls stay attached to the same nodes in and out of the preview.
const previewDialog=byId('snow-try'),stage=byId('snow-stage'),actions=byId('snow-actions');
function closePreview(){
 if(!previewDialog.open)return;
 previewDialog.close();
 previewDialog.before(stage,actions);
 byId('snow-preview').hidden=false;
 byId('snow-rack').hidden=false;
 byId('snow-preview').focus({preventScroll:true});
}
byId('snow-preview').onclick=()=>{
 if(personal||studio.dataset.view!=='sample'||previewDialog.open)return;
 scene('sample',sampleAt(sampleDesign),true);
 byId('try-title').textContent=snowDesigns[sampleDesign].name;
 byId('snow-preview').hidden=true;
 byId('snow-rack').hidden=true;
 byId('try-content').append(stage,actions);
 previewDialog.showModal();
 paintLeaf();
};
byId('try-close').onclick=closePreview;
previewDialog.addEventListener('cancel',event=>{event.preventDefault();closePreview()});
byId('make').onclick=()=>{
 closePreview();
 window.xmasMeasure?.('card_start');
 // A recipient starts fresh, without automatically forwarding the sender's text.
 fields[0].value=fields[2].value='';
 const chosen=received?sampleAt(received.design):sampleAt(sampleDesign);
 editingDesign=chosen.design;
 fields[1].value=chosen.wish;
 fields[1].setCustomValidity('');
 include.checked=original.music;
 startEditing();
};
byId('edit').onclick=startEditing;
byId('back').onclick=()=>{home();byId('make').focus({preventScroll:true})};
byId('editor').oninput=()=>{
 updatePrint();
 fields[1].setCustomValidity('');
 showWords(current());
};
byId('editor').onsubmit=event=>{
 event.preventDefault();
 const card=current();
 if(!card.wish){
  fields[1].setCustomValidity('Write a wish for your friend.');
  fields[1].reportValidity();return;
 }
 const url=base.href+'#card='+encodeSnowCard(card);
 byId('link').value=url;
 const body=encodeURIComponent('A snowy Christmas card for you! '+url);
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 byId('snow-test').href=url;
 byId('snow-mail').href='mailto:?subject=A%20snowy%20Christmas%20wish&body='+body;
 byId('snow-again').onclick=()=>{
  fields[0].value='';
  fields[1].value=sampleAt(editingDesign).wish;
  startEditing();
  fields[0].focus();
 };
 byId('sms').href=(ios?'sms:&body=':'sms:?body=')+body;
 byId('whatsapp').href='https://wa.me/?text='+body;
 byId('copy-status').textContent='';
 byId('preview-note').textContent='Your friend will scratch to reveal this wish.'+(card.music?' Music starts only when they press play.':' Music is off.');
 scene('sharing',card);
 byId('sharing').querySelector('h2').focus({preventScroll:true});
 studio.scrollIntoView({block:'start'});
};
byId('copy').onclick=async()=>{
 const field=byId('link'),url=field.value;
 let copied=false;
 try{await navigator.clipboard.writeText(url);copied=true}
 catch{
  field.focus();field.select();field.setSelectionRange(0,url.length);
  try{copied=document.execCommand('copy')}catch{}
 }
 if(copied)window.xmasMeasure?.('card_link_copied');
 if(copied&&field.value===url&&studio.dataset.view==='sharing')snowProgress('sharing',true);
 if(field.value===url)byId('copy-status').textContent=copied?'Link copied. Paste it into your message.':'Select and copy the link above.';
};

// In-page navigation must keep the full card fragment in the address bar.
if(personal)for(const a of document.querySelectorAll('header nav a,.card-return')){
 a.onclick=event=>{event.preventDefault();document.querySelector(a.hash).scrollIntoView()};
}
window.addEventListener('hashchange',()=>{
 if(personal||location.hash.startsWith('#card='))location.reload();
});
home();
snowfall(byId('flakes'),byId('snow'),()=>shownDesign===0);

function moveSnowRack(delta){
 if(personal||previewDialog.open||studio.dataset.view!=='sample')return;
 sampleDesign=(sampleDesign+delta+snowDesigns.length)%snowDesigns.length;
 const card=byId('snow-card');
 scene('sample',sampleAt(sampleDesign),true);
 byId('snow-choice').textContent=String(sampleDesign+1).padStart(2,'0')+' / '+String(snowDesigns.length).padStart(2,'0')+' · '+snowDesigns[sampleDesign].name;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  card.getAnimations?.().forEach(a=>a.cancel());
  card.animate?.([{transform:'translateX('+(delta*17)+'px)',opacity:.68},{transform:'translateX(0)',opacity:1}],{duration:235,easing:'cubic-bezier(.2,.73,.24,1)'});
 }
}
if(!personal){
 const card=byId('snow-card');
 byId('snow-prev').onclick=()=>moveSnowRack(-1);
 byId('snow-next').onclick=()=>moveSnowRack(1);
 card.addEventListener('keydown',e=>{
  if(e.target!==card||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();moveSnowRack(e.key==='ArrowRight'?1:-1);
 });
 let swipe=null;
 card.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||studio.dataset.view!=='sample'||e.target.closest('.secret'))return;
  swipe={id:e.pointerId,x:e.clientX,y:e.clientY};
  card.setPointerCapture?.(e.pointerId);
 });
 card.addEventListener('pointerup',e=>{
  if(!swipe||swipe.id!==e.pointerId)return;
  const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
  swipe=null;
  if(Math.abs(dx)>=44&&Math.abs(dx)>1.35*Math.abs(dy))moveSnowRack(dx<0?1:-1);
 });
 for(const name of ['pointercancel','lostpointercapture'])card.addEventListener(name,e=>{if(swipe?.id===e.pointerId)swipe=null});
}
