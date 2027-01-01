(()=>{
 const root=document.documentElement,frame=document.getElementById('site-frame');
 if(!frame)return;
 const get=s=>frame.querySelector(s);
 const nav=get('.site-nav'),menu=get('.frame-menu'),veil=get('.frame-veil');
 const saved=get('.frame-saved'),total=get('.frame-total'),collapse=get('.frame-collapse');
 const prefs=get('.frame-prefs'),options=get('.frame-options'),details=get('.frame-more');
 const translations=/* FRAME_LABELS */{};
 const word=en=>translations[en]?.[root.lang.split('-')[0]]||en;
 const strings=[...frame.querySelectorAll('.frame-skip span,.site-nav span,.frame-saved span,.frame-menu span,.frame-tabs span,.frame-find span,.frame-scroll h3')].map(node=>[node,node.textContent]);
 const skip=get('.frame-skip');
 const heading=document.querySelector('h1');
 if(heading&&!document.querySelector('.inner-skip,.wx-skip')){
  skip.hidden=false;
  skip.onclick=()=>{
   close();heading.tabIndex=-1;
   heading.focus({preventScroll:true});
   heading.scrollIntoView({block:'nearest'})
  }
 }
 const monthList=get('.frame-scroll'),jumps=document.createElement('div');
 const picker=get('.frame-jump select');
 jumps.className='frame-months';
 picker.parentElement.hidden=false;
 picker.add(new Option('',''));
 function jump(index){
  const month=monthList.children[index];
  monthList.scrollTop=month.offsetTop;
  month.querySelector('a').focus({preventScroll:true})
 }
 picker.onchange=()=>{
  if(picker.value!=='')jump(+picker.value);
  picker.value=''
 };
 const monthButtons=[...monthList.children].map((month,i)=>{
  const button=document.createElement('button');
  picker.add(new Option('',i));
  button.type='button';button.addEventListener('click',()=>{togglePanel();jump(i)});
  jumps.append(button);return button
 });
 monthList.after(jumps);
 const small=matchMedia('(max-width: 1040px)');
 // Holiday pages, including the Christmas lobby, share the same rail.
 // Full-width tools (the globe and snow desk) have a left drawer.
 const dock=!!frame.closest('.season-home-header,.seo-top,.hero-header');
 const docked=()=>dock&&!small.matches;
 const narrowKey='ax-shelf-compact';
 let compact=false;
 try{compact=localStorage.getItem(narrowKey)==='1'}catch{}
 function labelPanel(){
  const name=word(compact?'Expand':'Collapse');
  collapse.querySelector('span').textContent=name;
  collapse.setAttribute('aria-label',name);
  collapse.setAttribute('aria-expanded',String(!compact));
  collapse.title=name;
 }
 function localize(){
  const lang=root.lang.split('-')[0];
  nav.setAttribute('aria-label',({zh:'按月浏览节日专题',ja:'祝日一覧',es:'Fiestas por mes'})[lang]||'Holidays by month');
  for(const [node,en] of strings)node.textContent=word(en);
  const prompt=word('Jump to month');
  picker.options[0].textContent=prompt;picker.options[0].disabled=true;
  picker.setAttribute('aria-label',prompt);picker.parentElement.title=prompt;
  monthButtons.forEach((button,i)=>{
   const name=monthList.children[i].querySelector('h3').textContent;
   picker.options[i+1].textContent=name;
   button.textContent=name.slice(0,3);button.title=name;button.setAttribute('aria-label',name)
  });
  for(const link of frame.querySelectorAll('.site-nav a,.frame-saved,.frame-find,.frame-menu,.frame-random,.frame-tabs a,.frame-more summary')){
   const label=link.querySelector('span')?.textContent;
   if(!label)continue;
   link.title=label;link.setAttribute('aria-label',label)
  }
  labelPanel()
 }
 localize();
 new MutationObserver(localize).observe(root,{attributes:true,attributeFilter:['lang']});
 document.addEventListener('xmas-language-change',()=>{
  const lang=root.lang.split('-')[0];
  if(!['en','zh','ja','es'].includes(lang))return;
  try{
   localStorage.setItem('xmas-ui-language',lang==='zh'?'zh-CN':lang);
   localStorage.setItem('emoji-post-language',lang);
   if(lang==='en'||lang==='zh')localStorage.setItem('spring-lang',lang)
  }catch{}
 });
 // Keep only valid identifiers, including cards saved before the current edition.
 const key='ax-saved-prints-v1';
 const prints=new Set(/* FRAME_PRINTS */[]);
 function refresh(){
  let count=0;
  try{
   const ids=JSON.parse(localStorage.getItem(key));
   if(Array.isArray(ids))count=new Set(ids.filter(id=>prints.has(id))).size
  }catch{}
  total.textContent=count;total.hidden=!count;
  saved.toggleAttribute('data-filled',count>0);
  const home=location.pathname==='/';
  const section=home&&['#saved','#gallery'].includes(location.hash)?location.hash:'';
  saved.toggleAttribute('data-current',section==='#saved');
  get('.frame-tabs a[href="/#gallery"]').toggleAttribute('data-current',section==='#gallery');
  const spotlight=home&&document.getElementById('edition-link')?.pathname;
  if(home)for(const anchor of monthList.querySelectorAll('a')){
   if(spotlight===anchor.pathname)anchor.setAttribute('aria-current','true');
   else anchor.removeAttribute('aria-current')
  }
 }
 function centerDate(){
  const current=monthList.querySelector('[aria-current]');
  for(const [i,button] of monthButtons.entries())button.toggleAttribute('data-current',monthList.children[i]===current?.parentElement);
  if(!current||!monthList.clientHeight)return;
  const top=current.offsetTop;
  const headingHeight=current.parentElement.querySelector('h3').offsetHeight;
  if(top<monthList.scrollTop+headingHeight||top+current.offsetHeight>monthList.scrollTop+monthList.clientHeight)
   monthList.scrollTop=top-(monthList.clientHeight-current.offsetHeight)/2
 }
 window.addEventListener('storage',refresh);
 window.addEventListener('hashchange',refresh);
 document.addEventListener('cards-saved',refresh);
 document.addEventListener('card-edition',()=>{refresh();centerDate()});
 const controls=prefs.firstElementChild,theme=prefs.querySelector('[data-theme-switch]');
 const oldParent=theme?.parentElement,oldPlace=theme?.nextSibling;
 const isOpen=()=>menu.getAttribute('aria-expanded')==='true';
 function close(focus=false){
  root.classList.remove('drawer-open');veil.hidden=true;menu.setAttribute('aria-expanded','false');
  if(focus)menu.focus({preventScroll:true})
 }
 function setPanel(){
  const pin=docked();
  root.classList.toggle('rail-compact',pin&&compact);
  collapse.hidden=!pin;menu.hidden=pin;
  jumps.hidden=!pin||!compact;
  labelPanel()
 }
 function resize(){
  close();setPanel();centerDate();
  // Preserve language and audio handlers in the Christmas app. On phones
  // reserve the top row for the theme switch, move all other tools together.
  if(!controls||controls.querySelector('#lang')||controls.classList.contains('settings'))return;
  if(small.matches){
   if(theme)prefs.append(theme);
   options.append(controls)
  }else{
   prefs.append(controls);
   if(theme)oldParent.insertBefore(theme,oldPlace?.parentElement===oldParent?oldPlace:null)
  }
 }
 function togglePanel(){
  compact=!compact;
  try{localStorage.setItem(narrowKey,compact?'1':'0')}catch{}
  setPanel();centerDate()
 }
 collapse.onclick=togglePanel;
 document.addEventListener('pointerdown',e=>{
  if(details.open&&!details.contains(e.target))details.open=false
 });
 document.addEventListener('focusin',e=>{
  if(details.open&&!details.contains(e.target))details.open=false
 });
 details.addEventListener('click',e=>{if(e.target.closest('a'))details.open=false});
 menu.onclick=()=>{
  if(isOpen()){close(true);return}
  root.classList.add('drawer-open');veil.hidden=false;menu.setAttribute('aria-expanded','true');
  details.open=false;centerDate();
  const current=nav.querySelector('[aria-current],[data-current]')||nav.querySelector('a');
  current.focus({preventScroll:true})
 };
 veil.onclick=()=>close(true);
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented)return;
  if(details.open&&e.key==='Escape'){
   e.preventDefault();details.open=false;details.querySelector('summary').focus({preventScroll:true});return
  }
  if(!isOpen())return;
  if(e.key==='Escape'){e.preventDefault();close(true)}
  if(e.key==='Tab'){
   const items=[menu,...nav.querySelectorAll('a,select')];
   e.preventDefault();
   items[(items.indexOf(document.activeElement)+(e.shiftKey?-1:1)+items.length)%items.length].focus()
  }
 });
 frame.addEventListener('click',e=>{
  if(isOpen()&&e.target.closest('a,.frame-find,.frame-more summary'))close();
 });
 window.addEventListener('pageshow',()=>{close();refresh()});
 small.addEventListener('change',resize);
 root.classList.add(dock?'with-rail':'with-drawer');
 frame.classList.add('frame-ready');
 resize();refresh();centerDate()
})();
