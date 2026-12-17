(()=>{
 const films=[...document.querySelectorAll('video[data-demo-src]')];
 const scenes=[...document.querySelectorAll('[data-demo-motion]')];
 const targets=[...films,...scenes];
 if(!targets.length)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const smallData=!!navigator.connection?.saveData;
 const visible=new Set();
 const getGroup=film=>film.closest('[data-demo-group]');
 const triggered=new Map();
 function enabled(group){return triggered.get(group)??(!reduce.matches&&!smallData)}
 function refresh(group){
  const active=enabled(group);
  const toggle=group.querySelector('[data-demo-toggle]');
  if(toggle)toggle.textContent=active?'Pause previews':'Play previews';
  for(const scene of scenes.filter(s=>getGroup(s)===group)){
   scene.classList.toggle('demo-running',active&&!document.hidden&&visible.has(scene));
  }
  for(const clip of films.filter(f=>getGroup(f)===group)){
   if(!active||document.hidden||!visible.has(clip)){clip.pause();continue;}
   if(!clip.src)clip.src=clip.dataset.demoSrc;
   clip.muted=true;
   const result=clip.play();
   result?.catch(()=>{});
  }
 }
 const groups=new Set(targets.map(getGroup).filter(Boolean));
 for(const group of groups){
  const button=group.querySelector('[data-demo-toggle]');
  if(button){button.hidden=false;button.addEventListener('click',()=>{triggered.set(group,!enabled(group));refresh(group);});}
  refresh(group);
 }
 for(const film of films){
  film.addEventListener('playing',()=>film.classList.add('demo-playing'));
  film.addEventListener('error',()=>film.classList.remove('demo-playing'));
 }
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(items=>{
   const changed=new Set();
   for(const entry of items){
    if(entry.isIntersecting)visible.add(entry.target);else visible.delete(entry.target);
    changed.add(getGroup(entry.target));
   }
   changed.forEach(refresh);
  },{threshold:.18});
  targets.forEach(target=>observer.observe(target));
 }else{
  const scan=()=>{for(const film of targets){const r=film.getBoundingClientRect();if(r.width&&r.top<innerHeight&&r.bottom>0)visible.add(film);else visible.delete(film);}groups.forEach(refresh);};
  addEventListener('scroll',scan,{passive:true});addEventListener('resize',scan,{passive:true});scan();
 }
 const update=()=>groups.forEach(refresh);
 document.addEventListener('visibilitychange',update);
 reduce.addEventListener?.('change',update);
})();
