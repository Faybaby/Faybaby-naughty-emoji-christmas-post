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
stage.tabIndex=0;stage.setAttribute('aria-hidden','false');stage.setAttribute('aria-label','Talking letter. Drag or use the arrow keys to rotate.');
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
const SHATTER_TOTAL_MS=3500;
function shatterTiming(extra,delay){
 const scale=SHATTER_TOTAL_MS/5990;
 return {duration:(5450+extra)*scale,delay:delay*scale,fill:'both'};
}
function paperCuts(count,phase){
 const cuts=[0],weights=Array.from({length:count},(_,i)=>[.61,1.26,.8,1.55,.46,1.12,.93][(i+phase)%7]);
 const total=weights.reduce((a,b)=>a+b,0);
 for(const weight of weights)cuts.push(cuts.at(-1)+100*weight/total);
 cuts[count]=100;
 return cuts;
}
function paperShardFrames(dx,dy,spin,fall){
 const pose=(offset,x,y,r,scale,opacity,easing='ease-out')=>({offset,
  transform:'translate3d('+x+'px,'+y+'px,0) rotate('+r+'deg) scale('+scale+')',opacity,easing});
 return [pose(0,0,0,0,1,1,'cubic-bezier(.37,0,.67,.98)'),
  pose(.105,dx*.066,dy*.085,spin*.045,1.015,1,'cubic-bezier(.13,.67,.25,1)'),
  pose(.35,dx*.69,dy*.73,spin*.51,.98,1,'cubic-bezier(.2,.62,.4,1)'),
  pose(.69,dx*.9,dy*.55+fall*.24,spin*.83,.84,.94,'ease-in-out'),
  pose(.88,dx*.97,dy*.37+fall*.45,spin*.93,.71,.75,'ease-in'),
  pose(1,dx*1.06,dy*.3+fall*.72,spin,.55,0)];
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
 const w=innerWidth,h=innerHeight,cols=9,rows=6;
 const xCuts=paperCuts(cols,0),yCuts=paperCuts(rows,3);
 if(texture)shatter.style.setProperty('--shard-texture','url('+texture+')');
 let shard=0;
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)for(let t=0;t<2;t++){
  const piece=document.createElement('i');
  const l=xCuts[x],r=xCuts[x+1],u=yCuts[y],d=yCuts[y+1];
  const px=l+(r-l)*(t?2/3:1/3),py=u+(d-u)*(t?2/3:1/3);
  piece.style.transformOrigin=px+'% '+py+'%';
  piece.style.clipPath=t?'polygon('+r+'% '+d+'%, '+l+'% '+d+'%, '+r+'% '+u+'%)':'polygon('+l+'% '+u+'%, '+r+'% '+u+'%, '+l+'% '+d+'%)';
  if(!texture)piece.style.backgroundColor=colors[(x+y+t)%colors.length];
  const side=px>=50?1:-1,spread=(px-50)/100;
  const dx=w*(1.83*spread+side*.14+.22*(Math.random()-.5));
  const dy=h*(1.74*((py-50)/100)-.19+.3*(Math.random()-.5));
  const spin=side*(160+Math.random()*470);
  piece.animate(paperShardFrames(dx,dy,spin,h),
   shatterTiming((shard%8)*27,Math.abs(y-2.5)*57+(shard++%5)*34));
  list.append(piece);
 }
 // Keep a single cut texture. The nearest flecks fly past the edges first,
 // while smaller, slower pieces flutter in the wake of the initial tear.
 const flecks=42,layers=w<600?2:3;
 for(let layer=0;layer<layers;layer++)for(let i=0;i<flecks;i++){
  const bit=document.createElement('i');bit.className='paper-fleck'+(i%3!==1?' paper-snow':'');
  const depth=layer/(layers-1),side=i%2?1:-1;
  const theta=2*Math.PI*(i+depth*.55+Math.random()*.45)/flecks;
  const reach=(.82+Math.random()*.45)*(1-depth*.58);
  const size=(4+Math.random()*(i%7===0?14:9))*(1-depth*.5);
  bit.style.cssText='left:'+(29+Math.random()*42)+'%;top:'+(24+Math.random()*52)+'%;width:'+size+'px;height:'+(size*(i%3===1?1.7:1))+'px;background-color:'+colors[(i+layer)%colors.length];
  const frames=paperShardFrames(w*reach*Math.cos(theta),h*(reach*Math.sin(theta)-.09),
   side*(310+Math.random()*650),h*(1.15-depth*.45));
  frames[0].opacity=0;
  for(const frame of frames){
   const turn=frame.offset*(5+depth*3)+i;
   frame.transform+=' scaleX('+(.16+.84*Math.abs(Math.cos(turn)))+')';
  }
  bit.animate(frames,shatterTiming(i%6*30,45+depth*210+i%6*27));
  list.append(bit);
 }
 shatter.append(list);shatter.hidden=false;
 shardTimer=setTimeout(()=>{if(current===shardRun){shatter.replaceChildren();shatter.hidden=true;shatter.style.removeProperty('--shard-texture')}},SHATTER_TOTAL_MS);
}
