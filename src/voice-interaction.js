let voiceReturnFolio=false,lookYaw=0,lookPitch=0,lookPointer=null;
let voiceSpent=false,shardRun=0,shardTimer;
const shatter=document.createElement('div');shatter.className='howler-shatter';shatter.hidden=true;shatter.setAttribute('aria-hidden','true');rig.append(shatter);
function voiceLookStep(yaw,pitch,dx,dy){
 const turn=Math.PI*2;
 return [((yaw+dx*.017)%turn+turn)%turn,Math.min(1.35,Math.max(-1.35,pitch+dy*.013))];
}
function updateLook(dx,dy){[lookYaw,lookPitch]=voiceLookStep(lookYaw,lookPitch,dx,dy)}
function releaseLook(){
 const previous=lookPointer;lookPointer=null;
 if(previous&&stage.hasPointerCapture(previous.id))stage.releasePointerCapture(previous.id);
 stage.classList.remove('dragging-letter');
}
stage.tabIndex=0;stage.setAttribute('aria-hidden','false');stage.setAttribute('aria-label','Talking letter. Drag or use the arrow keys to rotate.');stage.title='Drag to rotate';
stage.addEventListener('pointerdown',e=>{
 if(e.button!==0||voiceEntrance||turning||stage.hidden)return;
 lookPointer={id:e.pointerId,x:e.clientX,y:e.clientY};
 stage.setPointerCapture(e.pointerId);stage.classList.add('dragging-letter');
});
stage.addEventListener('pointermove',e=>{
 if(lookPointer?.id!==e.pointerId)return;
 updateLook(e.clientX-lookPointer.x,e.clientY-lookPointer.y);
 lookPointer.x=e.clientX;lookPointer.y=e.clientY;
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(event,e=>{if(lookPointer?.id===e.pointerId)releaseLook()});
stage.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key)||stage.hidden||voiceEntrance||turning)return;
 e.preventDefault();
 if(e.key==='Home'){lookYaw=lookPitch=0;return}
 updateLook(e.key==='ArrowLeft'?-15:e.key==='ArrowRight'?15:0,e.key==='ArrowUp'?-15:e.key==='ArrowDown'?15:0);
});
function setVoiceBackLabel(dialog,label){quizLabel(dialog.querySelector('[data-back-label]'),label)}
function clearHowlerShards(){
 ++shardRun;clearTimeout(shardTimer);shatter.replaceChildren();shatter.hidden=true;shatter.style.removeProperty('--shard-texture');voiceSpent=false;
}
function endHowler(id){
 if(id!==voiceRun||!spell.open||turning)return;
 releaseLook();halt(true);clearHowlerShards();voiceSpent=true;
 const current=shardRun;
 let texture='';
 if(!reduced.matches&&!stage.hidden&&renderLetter){
  try{
   renderLetter(performance.now()*.001,level);
   const copy=document.createElement('canvas');copy.width=640;copy.height=410;
   copy.getContext('2d').drawImage(stage,0,0,640,410);
   texture=copy.toDataURL();
  }catch{}
 }
 cancelAnimationFrame(letterFrame);letterRendering=false;
 stage.hidden=true;voicePortrait.hidden=true;fallback.hidden=true;
 info.textContent=uiPhrase('The letter turned to confetti');
 if(reduced.matches)return;
 const list=document.createDocumentFragment(),colors=['#edd5a5','#fff3da','#9a4f42','#4e7a65'];
 if(texture)shatter.style.setProperty('--shard-texture','url('+texture+')');
 for(let y=0;y<4;y++)for(let x=0;x<6;x++)for(let t=0;t<2;t++){
  const piece=document.createElement('i');
  const l=100*x/6,r=100*(x+1)/6,u=25*y,d=25*(y+1);
  piece.style.clipPath=t?'polygon('+r+'% '+d+'%, '+l+'% '+d+'%, '+r+'% '+u+'%)':'polygon('+l+'% '+u+'%, '+r+'% '+u+'%, '+l+'% '+d+'%)';
  if(!texture) piece.style.backgroundColor=colors[(x+y+t)%colors.length];
  const dx=(x-2.5)*65+46*(Math.random()-.5),dy=(y-1.5)*32+35*(Math.random()-.65),turn=(Math.random()-.5)*580;
  piece.animate(
   [{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+dx+'px,'+(dy-50)+'px) rotate('+turn*.48+'deg) scale(.88)',opacity:.92,offset:.45},
    {transform:'translate('+dx*1.6+'px,'+(dy+150)+'px) rotate('+turn+'deg) scale(.48)',opacity:0}],
   {duration:720+Math.random()*250,delay:Math.random()*55,easing:'cubic-bezier(.21,.69,.32,1)',fill:'both'}
  );
  list.append(piece);
 }
 shatter.append(list);shatter.hidden=false;
 shardTimer=setTimeout(()=>{if(current===shardRun){shatter.replaceChildren();shatter.hidden=true;shatter.style.removeProperty('--shard-texture')}},1060);
}
