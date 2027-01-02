(()=>{
 const $=s=>document.querySelector(s);
 const all=s=>[...document.querySelectorAll(s)];
 const places=all('#places .place'),groups=all('#places [data-place]');
 const studio=$('#studio'),frame=$('#atlas'),proof=$('#landmark-proof');
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const zh=()=>document.documentElement.lang.startsWith('zh');
 const requested=location.hash.slice(1);
 let current=places.find(p=>p.dataset.key===requested)||places[0],pool=places;
 const count=n=>String(n).padStart(2,'0');
 function show(p,animate=true){
  const swap=p!==current||!proof.firstElementChild;
  current=p;
  const {key,strokes,code}=p.dataset;
  for(const row of places)row.querySelector('button').setAttribute('aria-pressed',p===row);
  $('#place-name').textContent=p.querySelector('.place-name').textContent;
  const country=typeof HolidayRegions==='undefined'?code:HolidayRegions.countryName(code);
  $('#place-location').textContent=p.querySelector('.place-city span').textContent+' · '+country;
  $('#place-cuts').textContent=zh()?strokes+' 道剪口':strokes+' cuts';
  $('#place-note').textContent=p.querySelector('p').textContent;
  $('#place-position').textContent=count(pool.indexOf(p)+1);
  $('#place-count').textContent=count(pool.length);
  $('#place-hang').href='/chinese-new-year-window-decorations/#place='+key;
  const file=p.querySelector('a');
  $('#place-save').href=file.href;$('#place-save').download=file.download;
  if(swap){
   const print=p.querySelector('.atlas-page').cloneNode(true);
   proof.replaceChildren(print);
   if(animate&&!reduce.matches)proof.animate([{transform:'translate(10%,5%) rotate(9deg)',opacity:.48},{}],{duration:360,easing:'cubic-bezier(.23,.76,.42,1)'})
  }
 }
 function pick(p){
  show(p);
  if(!location.hash.startsWith('#gift='))history.replaceState(history.state,'','#'+p.dataset.key)
 }
 function chooseGroup(filter){
  for(const b of groups)b.setAttribute('aria-pressed',b.dataset.place===filter);
  for(const p of places)p.hidden=filter!=='all'&&p.dataset.region!==filter;
  pool=places.filter(p=>!p.hidden);
  if(!pool.includes(current))pick(pool[0]);else show(current)
 }
 const turn=dir=>pick(pool[(pool.indexOf(current)+dir+pool.length)%pool.length]);
 $('#place-next').onclick=()=>turn(1);
 $('#place-back').onclick=()=>turn(-1);
 frame.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}
 });
 for(const b of groups)b.onclick=()=>chooseGroup(b.dataset.place);
 for(const p of places)p.querySelector('button').onclick=()=>{
  pick(p);
  $('#place-cut').focus({preventScroll:true});
  frame.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'})
 };
 function start(watch){
  studio.dispatchEvent(new CustomEvent('editionOpen',{detail:{index:+current.dataset.id,watch}}));
  if(studio.open&&!watch)window.xmasMeasure?.('card_start')
 }
 $('#place-cut').onclick=()=>start(false);
 $('#place-watch').onclick=()=>start(true);
 studio.addEventListener('editionSheet',e=>{
  const p=places.find(a=>+a.dataset.id===e.detail);
  if(!p||p===current)return;
  if(!pool.includes(p))chooseGroup('all');
  show(p)
 });
 document.addEventListener('xmas-language-change',()=>show(current,false));
 window.addEventListener('hashchange',()=>{
  const p=places.find(a=>a.dataset.key===location.hash.slice(1));
  if(!p)return;
  if(!pool.includes(p))chooseGroup('all');
  show(p)
 });
 show(current,false)
})();
