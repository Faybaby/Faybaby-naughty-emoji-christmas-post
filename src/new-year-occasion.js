(()=>{
 // An optional in-page demo, using the same published midnight wish as the
 // editor example. No personal data, no tracking and no change to the card.
 const root=document.querySelector('.season-page[data-topic="new-year"]');
 if(!root)return;
 // Existing preset numbers and saved Back navigation stay untouched.
 if(!history.state?.occasion)root.querySelector('[data-lesson="1"]')?.click();
 const preview=root.querySelector('[data-foil-preview]');
 if(preview){
  const cover=preview.querySelector('button'), canvas=cover.querySelector('canvas');
  const label=cover.querySelector('.midnight-foil-label'),status=preview.querySelector('[data-foil-status]'),message=preview.querySelector('blockquote');
  let context=null,done=false,pointer=null,travel=0,last=null;
  function paint(){
   if(done||!cover.offsetWidth)return;
   const w=cover.clientWidth,h=cover.clientHeight,dpr=Math.min(2,devicePixelRatio||1);
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
   context=canvas.getContext('2d');if(!context)return;
   context.scale(dpr,dpr);
   const g=context.createLinearGradient(0,0,w,h);
   for(const [p,c] of [[0,'#9e6a2b'],[.22,'#f5d890'],[.43,'#e7bd64'],[.67,'#ffe7a5'],[1,'#b17b32']])g.addColorStop(p,c);
   context.fillStyle=g;context.fillRect(0,0,w,h);
   context.strokeStyle='rgba(95,57,14,.13)';context.lineWidth=.6;
   for(let x=-h;x<w+h;x+=5){context.beginPath();context.moveTo(x,0);context.lineTo(x+h,h);context.stroke()}
  }
  function reveal(){
   if(done)return;done=true;preview.dataset.revealed='';cover.setAttribute('aria-label','New Year sample revealed');cover.setAttribute('aria-disabled','true');message.removeAttribute('aria-hidden');status.textContent='Sample New Year wish revealed.';
   setTimeout(()=>{cover.hidden=true},420);
  }
  function erase(a,b){
   if(!context)return;
   context.save();context.globalCompositeOperation='destination-out';context.lineCap='round';context.lineJoin='round';context.lineWidth=36;context.beginPath();context.moveTo(a.x,a.y);context.lineTo(b.x,b.y);context.stroke();context.restore();
  }
  const position=e=>{const r=cover.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  cover.hidden=false;message.setAttribute('aria-hidden','true');paint();
  if('ResizeObserver' in window){new ResizeObserver(()=>{if(!pointer)paint()}).observe(cover)}
  cover.addEventListener('pointerdown',e=>{
   if(done||!e.isPrimary||e.button!==0)return;
   pointer=e.pointerId;last=position(e);travel=0;cover.setPointerCapture?.(pointer);
  });
  cover.addEventListener('pointermove',e=>{
   if(pointer!==e.pointerId||done)return;
   const next=position(e),distance=Math.hypot(next.x-last.x,next.y-last.y);
   if(distance<2)return;
   travel+=distance;label.style.opacity=travel>16?'0':'1';erase(last,next);last=next;
   if(travel>Math.max(100,cover.clientWidth*.46))reveal();
  });
  cover.addEventListener('pointerup',e=>{if(pointer===e.pointerId){pointer=null;if(travel<12)reveal();else if(!done){label.style.opacity='1'}}});
  cover.addEventListener('pointercancel',()=>{pointer=null;if(!done)label.style.opacity='1'});
  // Keyboard and assistive technology activate the button without a pointer.
  cover.addEventListener('click',e=>{if(e.detail===0||travel<12){reveal();if(e.detail===0){message.tabIndex=-1;message.focus({preventScroll:true})}}});
 }
})();
