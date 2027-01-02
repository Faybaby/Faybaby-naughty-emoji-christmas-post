'use strict';
/* The editor and the recipient each own a set of folded panels. The cutout
   is the source texture, never a screenshot of the card or its message. */
const Leaf=(()=>{
 const clamp=v=>Math.min(1,Math.max(0,v));
 const cosEase=v=>(1-Math.cos(Math.PI*v))/2;
 const layers=n=>({2:[360,180],4:[360,180,90],6:[360,180,120,60],8:[360,180,90,45]})[n];
 const sidesOf=v=>v.v===2?patterns[v.i].n:(v.i===6?v.n:2);
 const transform=(node,[x,y,z])=>node.style.transform='scale('+z+') translate('+x/6+'%,'+y/6+'%)';
 function labelStep(left,total,english){
  if(left===1)return english?(total===1?'Unfold the paper':'Open the last fold'):(total===1?'展开剪纸':'展开最后一层');
  const k=total-left;
  return english?['Open the first fold','Open the next fold'][k]:'展开第'+['一','二'][k]+'层'
 }
 function direction(arc,english){
  if(arc===180)return english?'Pull the edge to the left':'向左拉开';
  if(arc===90)return english?'Pull the edge down':'向下拉开';
  if(arc===120)return english?'Pull down and left':'向左下拉开';
  return english?'Pull down and right':'向右下拉开'
 }
 function ensureGlow(anchor){
  let glow=anchor.querySelector(':scope > .paper-light');
  if(!glow){glow=document.createElement('div');glow.className='paper-light';anchor.prepend(glow)}
  return glow
 }
 function glint(surface,src,delay=0){
  if(reduce.matches)return ()=>{};
  const gold=canvas(700),g=gold.getContext('2d');
  gold.className='gilt-shine';gold.setAttribute('aria-hidden','true');
  g.drawImage(src,0,0,700,700);g.globalCompositeOperation='source-in';
  g.fillStyle='#ffedab';g.fillRect(0,0,700,700);
  // Highlight the actual cut edges as the leaf settles.
  g.globalCompositeOperation='destination-out';g.globalAlpha=.78;g.drawImage(src,2.6,2.8,700,700);
  surface.append(gold);
  const a=gold.animate([
    {maskPosition:'100% 0%',opacity:0},
    {opacity:1,offset:.39},{opacity:.85,offset:.64},
    {maskPosition:'0% 0%',opacity:0}],
    {duration:1280,delay,fill:'both',easing:'cubic-bezier(.28,.3,.3,.89)'});
  a.onfinish=()=>gold.remove();return ()=>{a.cancel();gold.remove()}
 }
 function score(steps,n){return {left:n,total:steps.length-1,no:steps.length-n,arc:steps[n]}}
 function create({stage,holder,still,flipping,source,steps,level,host,color,design,change,before,after,lift,final}){
  let depth=level,anim=0,mode='ready',finger=null,until=0,progress=0;
  let sparks=null,shine=null,performanceOff=null,light=ensureGlow(stage),seq=null;
  const state=()=>score(steps,depth);
  const ready=()=>mode==='ready'&&depth>0&&performance.now()>=until;
  const flash=(soft)=>{sparks?.();sparks=window.paperBloom?.({host,anchor:stage,color,soft})};
  function rest(){
   const deg=steps[depth];
   clipped(still,source,0,deg);flipping.hidden=true;still.style.opacity='';still.style.filter='';
   transform(holder,view(deg));holder.classList.toggle('multi',depth>0);
   stage.classList.remove('turning-leaf');
   light.style.opacity='0';
  }
  function drawFrame(u){
   progress=clamp(u);
   const {start,target,cx,cy,last}=seq;
   // Late in the last turn each side floats slightly before the two halves settle.
   const rotate=progress*180;
   const h=Math.sin(progress*PI);
   const mix=cosEase(clamp(progress*1.45));
   const map=start.map((v,i)=>v+(target[i]-v)*mix);
   map[2]*=1+(last?.068:.024)*h;
   transform(holder,map);
   flipping.style.transform='perspective(1150px) rotate3d('+cx+','+cy+',0,'+(180-rotate)+'deg)';
   flipping.style.filter='brightness('+(1+.23*h-.055*(1-progress))+') drop-shadow('+(4*h)+'px '+(2+12*h)+'px '+(2+11*h)+'px #4b140c55)';
   still.style.opacity=String(1-.08*h);
   light.style.opacity=String((last?.94:.45)*Math.pow(Math.sin(progress*2.05),2));
  }
  function start(){
   before?.(state());
   mode='drag';const b=steps[depth],a=steps[depth-1],ang=radians(b-90);
   seq={start:view(b),target:view(a),cx:Math.cos(ang),cy:Math.sin(ang),last:depth===1};
   stage.classList.add('turning-leaf');
   clipped(still,source,0,b);clipped(flipping,source,b,a);flipping.hidden=false;
   drawFrame(0);noise(.44)
  }
  function land(go){
   const wasLast=depth===1;
   if(go)depth--;
   if(go&&wasLast){
    mode='done';rest();light.style.opacity='';
    stage.classList.remove('petal-arrival');void stage.offsetWidth;stage.classList.add('petal-arrival');
    flash(false);lift?.();
    const settle=()=>{
     if(mode!=='done')return;
     mode='revealed';
     if(!reduce.matches&&typeof holder.animate==='function')shine=glint(holder,source,0);
     final?.(state())
    };
    // Only the original butterflies and rosettes have joints for a second
    // movement. A landmark or animal must land intact at its last crease.
    const flourish=design&&(design.v===1&&!design.front||design.v===2&&[0,1,6,7,8,9,12,13].includes(design.i));
    if(flourish&&!reduce.matches&&window.livePaper){
     try{performanceOff=window.livePaper({stage,still,source,design,finish:settle})}
     catch{settle()}
    }else settle();
    return
   }
   rest();mode='ready';until=performance.now()+(reduce.matches?0:110);
   if(go)flash(true);
   change?.(state());after?.(state(),go)
  }
  function run(go){
   mode='turn';const startAt=performance.now(),from=progress;
   const duration=go?(depth===1?1320:990)*(1-from)+70:140+from*500;
   function frame(now){
    if(mode!=='turn')return;
    const f=reduce.matches?1:clamp((now-startAt)/duration);
    let t=cosEase(f);
    drawFrame(from+((go?1:0)-from)*t);
    if(f===1){anim=0;land(go)}else anim=requestAnimationFrame(frame)
   }
   anim=requestAnimationFrame(frame)
  }
  function open(){
   if(!ready()||finger)return;
   start();run(true)
  }
  function grab(e){
   if(!ready()||finger||!e.isPrimary||e.button!==0)return false;
   const deg=steps[depth],h=radians(deg);
   const w=stage.getBoundingClientRect().width;
   finger={id:e.pointerId,x:e.clientX,y:e.clientY,dx:Math.cos(h),dy:Math.sin(h),span:w*(deg===180?.66:.6),dist:0};
   return true;
  }
  function move(e){
   if(!finger||finger.id!==e.pointerId||mode==='turn'||mode==='done')return;
   const f=finger,dx=e.clientX-f.x,dy=e.clientY-f.y;
   f.dist=Math.max(f.dist,Math.hypot(dx,dy));
   const u=clamp((dx*f.dx+dy*f.dy)/f.span);
   if(mode==='ready'&&u>.026)start();
   if(mode==='drag')drawFrame(Math.min(.88,u));
  }
  function release(e){
   if(!finger||finger.id!==e.pointerId)return;
   const wasTap=finger.dist<10,ok=e.type==='pointerup';finger=null;
   if(mode==='drag')run(ok&&(progress>=.28||wasTap));
   else if(wasTap&&ok)open()
  }
  function destroy(){
   cancelAnimationFrame(anim);mode='closed';finger=null;flipping.hidden=true;
   stage.classList.remove('turning-leaf','petal-arrival');
   still.style.opacity='';still.style.filter='';
   performanceOff?.();sparks?.();shine?.();light.remove()
  }
  rest();change?.(state());
  return {open,grab,move,release,destroy,state,ready}
 }
 return {create,layers,sidesOf,labelStep,direction}
})();
