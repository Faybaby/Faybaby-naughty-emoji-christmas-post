import {flyEmoji} from './globe.js';

const period=2800, approach=1100, insert=480, settle=400;
// One lap, then wait at the departure point if the relay is still busy.
export function orbitProgress(elapsed){return Math.max(0,Math.min(1,elapsed/period))}
let receiptTimer;

export function beginFlight(label){
 const dialog=document.getElementById('mail-flight'),sky=dialog.querySelector('.flight-sky');
 const letter=document.getElementById('travel-letter'),title=document.getElementById('flight-title');
 const entry=document.getElementById('mail-entry'),slot=document.getElementById('entry-slot');
 const receipt=document.getElementById('entry-receipt');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let frame,departAt=Infinity,approachTime=0,slotAt,complete;
 function frameEntry(){
  if(!entry.getClientRects().length)return;
  // The slot, not the bottom of the button, must be visible even in an
  // embedded iPhone viewport. Center it before the close-up landing.
  const rect=slot.getBoundingClientRect();
  if(rect.top<innerHeight*.40||rect.bottom>innerHeight*.78)
   slot.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
 }
 clearTimeout(receiptTimer);
 receipt.textContent='';
 entry.classList.remove('mail-arrived');
 dialog.classList.remove('departing','landing');
 title.textContent=label;
 dialog.oncancel=event=>event.preventDefault();
 frameEntry();
 dialog.showModal();
 const stopGlobe=flyEmoji(document.getElementById('flight-world'),[40,-74],[32,120],'');
 const start=performance.now();
 // One continuous envelope. Sample the actual slot even when the phone rotates
 // or a localized label changes the height of the lobby during delivery.
 function paint(now){
  const globe=sky.getBoundingClientRect(),r=globe.width*.46;
  const cx=globe.left+globe.width/2,cy=globe.top+globe.height/2;
  const elapsed=now-start;
  let x,y,tilt,scale=1,cut=0;
  if(elapsed<departAt){
   const angle=orbitProgress(elapsed)*Math.PI*2;
   x=cx+r*Math.sin(angle);y=cy-r*Math.cos(angle);
   tilt=18*Math.sin(angle)-9;
  }else{
   dialog.classList.add('departing');
   const rect=slot.getBoundingClientRect(),tx=rect.left+rect.width/2,ty=rect.top+rect.height/2;
   // Do not skip the approach or the first contact on a busy frame.
   approachTime=Math.min(elapsed-departAt,approachTime+120);
   const t=Math.min(1,approachTime/approach),u=1-t;
   const size=rect.width*.90/letter.offsetWidth;
   const endY=ty-size*letter.offsetHeight/2;
   const reach=Math.min(innerWidth-26,Math.max(tx+26,cx+r));
   // Leave the orbit tangent to the top, then turn down over the brass lip.
   x=u*u*u*cx+3*u*u*t*reach+3*u*t*t*tx+t*t*t*tx;
   y=u*u*u*(cy-r)+3*u*u*t*(cy-r)+3*u*t*t*(endY-80)+t*t*t*endY;
   tilt=-9*u+24*Math.sin(t*Math.PI);
   scale=1+(size-1)*t*t;
   if(t===1){
    slotAt??=now;
    cut=Math.min(1,(now-slotAt)/insert);
   }
   y+=cut*letter.offsetHeight*size;
  }
  letter.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) rotate('+tilt+'deg) scale('+scale+')';
  letter.style.clipPath='inset(0 0 '+(cut*100)+'% 0)';
  // Keep the catch visible for a beat instead of closing on the first
  // fully clipped frame. The real postbox reacts behind the transparent layer.
  if(cut===1){
   entry.classList.add('mail-arrived');
   if(now-slotAt>=insert+settle){complete();return}
  }
  frame=requestAnimationFrame(paint);
 }
 if(!reduced)paint(start);
 return {
  async deliver(message,inline){
   if(inline){title.textContent=message;return}
   // Release the layout scroll lock while the top-layer overlay still
   // prevents taps. Safari otherwise keeps the slot outside the viewport.
   dialog.classList.add('landing');
   frameEntry();
   if(!reduced&&slot.getClientRects().length){
    // Complete precisely one lap, then make an unmistakable final approach.
    // A background-tab event must not resolve the delivery mid-flight.
    await new Promise(resolve=>{
     complete=resolve;
     departAt=Math.max(period,performance.now()-start);
    });
   }
   receipt.textContent=message;
   entry.classList.add('mail-arrived');
   receiptTimer=setTimeout(()=>{entry.classList.remove('mail-arrived');receipt.textContent=''},4800);
  },
  close(){
   cancelAnimationFrame(frame);stopGlobe();dialog.close();
  }
 };
}
