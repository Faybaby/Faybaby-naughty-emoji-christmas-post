(()=>{
 const root=document.documentElement,frame=document.getElementById('site-frame');
 if(!frame)return;
 const get=s=>frame.querySelector(s);
 const nav=get('.site-nav'),menu=get('.frame-menu'),veil=get('.frame-veil');
 const saved=get('.frame-saved'),total=get('.frame-total'),collapse=get('.frame-collapse');
 const tabs=get('.frame-tabs');
 const prefs=get('.frame-prefs'),options=get('.frame-options'),details=get('.frame-more');
 const translations=/* FRAME_LABELS */{};
 const word=en=>translations[en]?.[root.lang.split('-')[0]]||en;
 const strings=[...frame.querySelectorAll('.frame-skip span,.site-nav a span,.frame-saved span,.frame-menu span,.frame-tabs span,.frame-find span,.frame-scroll h3')].map(node=>[node,node.textContent]);
 const skip=get('.frame-skip');
 const heading=document.querySelector('h1');
 if(heading&&!document.querySelector('.inner-skip,.wx-skip')){
  skip.hidden=false;
  skip.onclick=()=>{
   const target=document.querySelector('#regional-topic:not([hidden]) h1')||heading;
   close();target.tabIndex=-1;
   target.focus({preventScroll:true});
   target.scrollIntoView({block:'nearest'})
  }
 }
 const monthList=get('.frame-scroll'),jumps=document.createElement('div');
 const W=typeof HolidayRegions==='undefined'?null:HolidayRegions;
 const originalRows=[...monthList.children].map(m=>[...m.querySelectorAll('a')]);
 const rowMap=new Map(),datesByPath=/* FRAME_DATES */{};
 function stampRow(link,item,plate){
  if(typeof WorldCards==='undefined'||!item?.id)return;
  if(!link.dataset.stamp){
   const stamp=document.createElement('i');
   stamp.className='calendar-stamp';stamp.setAttribute('aria-hidden','true');
   link.prepend(stamp)
  }
  WorldCards.postmark(link,item,plate)
 }
 const shortDate=get('.frame-country');
 const picker=get('.frame-jump select');
 jumps.className='frame-months';
 picker.parentElement.hidden=false;
 picker.add(new Option('',''));
 function jump(index){
  const month=monthList.children[index];
  if(!month||month.hidden)return;
  const first=month.querySelector('a');
  showMonth(first);
  first.focus({preventScroll:true})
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
 // Keep the 60 server-rendered U.S. destinations intact for no-script
 // readers and for an immediate switch back to the original calendar.
 const detailDate=document.querySelector('#collection .ep-way>span');
 let originalDate=null;
 function dateOnTopic(){
  if(!detailDate)return;
  const local=[...rowMap.values()].find(item=>item?.path===location.pathname);
  if(local){
   if(!originalDate)originalDate=[...detailDate.childNodes];
   detailDate.replaceChildren(document.createTextNode(W.countryName(local.country)+' · '+W.stamp(local)))
  }else if(originalDate){
   detailDate.replaceChildren(...originalDate);originalDate=null
  }
 }
 function listDates({events,time,country}){
  rowMap.clear();
  const grouped=originalRows.map(()=>[]);
  if(events)for(const item of events.list){
   if(item.cycle!==time.year)continue;
   const a=document.createElement('a'),b=document.createElement('b'),name=document.createElement('span');
   a.href=item.path;
   b.textContent=item.month?'·':String(item.d).padStart(2,'0');
   name.textContent=W.text(...item.name);
   if(item.tentative)a.dataset.estimate='';
   a.append(b,name);stampRow(a,item);rowMap.set(a,item);grouped[item.m-1].push(a)
  }
  monthButtons.forEach((button,i)=>{
   const month=monthList.children[i],rows=events?grouped[i]:originalRows[i];
   if(!events)for(const a of rows)stampRow(a,{country:'US',id:datesByPath[a.pathname]});
   month.replaceChildren(month.firstElementChild,...rows);
   month.hidden=button.hidden=!rows.length;
   picker.options[i+1].disabled=picker.options[i+1].hidden=!rows.length
  });
  monthList.scrollTop=0;
  localize();refresh();centerDate();
  // When the current page has no counterpart in this country, start at
  // the next local occasion, without mislabelling the page as selected.
  if(!monthList.querySelector('[aria-current]')&&events){
   const candidate=[...rowMap].find(([_,e])=>e===events.current)?.[0];
   if(candidate)showMonth(candidate)
  }
 }
 function localize(){
  const lang=root.lang.split('-')[0];
  nav.setAttribute('aria-label',({zh:'按月浏览节日专题',ja:'祝日一覧',es:'Fiestas por mes'})[lang]||'Holidays by month');
  for(const [node,en] of strings)node.textContent=word(en);
  for(const [link,entry] of rowMap){
   if(entry)link.querySelector('span').textContent=W.text(...entry.name);
  }
  dateOnTopic();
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
   const local=rowMap.get(link);
   const full=local?label+' · '+W.stamp(local):label;
   link.title=full;
   const day=link.querySelector('b')?.textContent;
   link.setAttribute('aria-label',!local&&day&&day!=='·'?label+' · '+link.parentElement.querySelector('h3').textContent+' '+day:full)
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
  const related=location.pathname==='/chinese-new-year-window-decorations/';
  const shown=home?document.getElementById('edition-link'):related?{pathname:'/chinese-new-year-cards/'}:location;
  const current=home&&document.querySelector('.post-bundle .cut-cover');
  const routeHash=shown?.hash?.split('&')[0];
  const regional=routeHash?.startsWith('#day=');
  const dir=get('.frame-holidays');
  if(!regional&&location.pathname===dir.pathname)dir.setAttribute('aria-current','page');
  else dir.removeAttribute('aria-current');
  for(const a of monthList.querySelectorAll('a')){
   const active=a.pathname===shown?.pathname&&(a.hash?a.hash===routeHash:!regional);
   if(home&&a.dataset.stamp&&(active||a.hasAttribute('aria-current'))){
    const item=rowMap.get(a)||{country:'US',id:datesByPath[a.pathname]};
    const plate=active&&current?WorldCards.designs(item).find(p=>String(p.id)===current.dataset.sheet):undefined;
    stampRow(a,item,plate)
   }
   if(active)a.setAttribute('aria-current',home||related?'true':'page');
   else a.removeAttribute('aria-current')
  }
 }
 // Near December the browser clamps scrollTop to the end of the list. Snap
 // back to a complete month (or row) so a sticky label does not slice a name.
 function showMonth(row){
  const height=monthList.clientHeight;
  if(!height)return;
  const heading=row.parentElement.querySelector('h3').offsetHeight;
  const min=Math.max(0,row.offsetTop+row.offsetHeight-height);
  const max=Math.min(monthList.scrollHeight-height,row.offsetTop-heading);
  const month=row.parentElement;
  const target=month.offsetTop>=min?month.offsetTop:row.offsetTop-heading;
  if(target<=max){monthList.scrollTop=target;return}
  const complete=node=>node.offsetTop>=min&&node.offsetTop<=max;
  const previous=[...monthList.children].reverse().find(node=>!node.hidden&&complete(node));
  if(previous){monthList.scrollTop=previous.offsetTop;return}
  const rows=[...monthList.querySelectorAll('a')].reverse();
  const first=rows.find(node=>node.offsetTop-heading>=min&&node.offsetTop-heading<=max);
  monthList.scrollTop=first?first.offsetTop-heading:max
 }
 function centerDate(){
  const current=monthList.querySelector('[aria-current]');
  for(const [i,button] of monthButtons.entries())button.toggleAttribute('data-current',monthList.children[i]===current?.parentElement);
  if(!current||!monthList.clientHeight)return;
  const top=current.offsetTop;
  const headingHeight=current.parentElement.querySelector('h3').offsetHeight;
  if(top<monthList.scrollTop+headingHeight||top+current.offsetHeight>monthList.scrollTop+monthList.clientHeight){
   showMonth(current)
  }
 }
 window.addEventListener('storage',refresh);
 window.addEventListener('hashchange',()=>{refresh();centerDate()});
 document.addEventListener('cards-saved',refresh);
 document.addEventListener('card-edition',()=>{refresh();centerDate()});
 const controls=prefs.firstElementChild,theme=prefs.querySelector('[data-theme-switch]');
 const oldParent=theme?.parentElement,oldPlace=theme?.nextSibling;
 const isOpen=()=>menu.getAttribute('aria-expanded')==='true';
 function close(focus=false){
  if(nav.contains(details))details.open=false;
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
  close();details.open=false;
  // Move the live links, including the language and audio controls in
  // More, so that their listeners and keyboard order survive a rotation.
  if(small.matches)shortDate.after(tabs);
  else prefs.before(tabs);
  setPanel();centerDate();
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
  const current=monthList.querySelector('[aria-current]')||shortDate;
  current.focus({preventScroll:true})
 };
 veil.onclick=()=>close(true);
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||document.querySelector('dialog.region-chooser[open]'))return;
  if(details.open&&e.key==='Escape'){
   e.preventDefault();details.open=false;details.querySelector('summary').focus({preventScroll:true});return
  }
  if(!isOpen())return;
  if(e.key==='Escape'){e.preventDefault();close(true)}
  if(e.key==='Tab'){
   const items=[menu,...[...nav.querySelectorAll('a,select,button,summary')].filter(el=>el.getClientRects().length)];
   e.preventDefault();
   items[(items.indexOf(document.activeElement)+(e.shiftKey?-1:1)+items.length)%items.length].focus()
  }
 });
 frame.addEventListener('click',e=>{
  if(isOpen()&&e.target.closest('a,.frame-find'))close();
 });
 window.addEventListener('pageshow',()=>{close();refresh()});
 small.addEventListener('change',resize);
 root.classList.add(dock?'with-rail':'with-drawer');
 frame.classList.add('frame-ready');
 resize();refresh();centerDate();
 if(W){
  mountRegionChooser(shortDate);
  W.listen(listDates);
  document.addEventListener('holiday-region-picked',()=>{if(isOpen())close(true)});
  document.addEventListener('card-edition',dateOnTopic)
 }
})();
