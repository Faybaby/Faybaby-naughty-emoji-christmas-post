'use strict';
(()=>{
 const node=id=>document.getElementById(id);
 const root=document.documentElement,gallery=node('gallery');
 const tabs=[...node('gallery-tabs').children];
 const panels={drawn:node('prints-drawn'),paper:node('prints-paper')};
 const categories={drawn:node('card-occasion'),paper:node('cut-level')};
 const filters=node('gallery-filters'),toggle=node('gallery-filter');
 const styleOf=card=>card.hasAttribute('data-fold')?'paper':'drawn';
 // Prior paper favorites still open the same workshop. Keep those six
 // out of discovery, even when someone searches for Easter.
 const archive=node('saved-paper').content;
 for(const card of archive.children){card.dataset.archive='';card.hidden=true}
 panels.paper.append(archive);
 const cards=Object.values(panels).flatMap(panel=>[...panel.children]);
 const lookup=new Map(cards.map(card=>[card.dataset.print,card]));
 const rolesByMedium=Object.fromEntries(Object.entries(panels).map(([key,panel])=>[
  key,new Set(['all',...[...panel.children].flatMap(card=>card.dataset.roles.split(' '))])
 ]));
 const search=node('print-search'),role=node('for-whom'),nextPage=node('more-prints');
 const empty=node('no-prints'),status=node('gallery-status'),modal=node('quick-print');
 const modalSave=modal.querySelector('.save-print');
 const recipientChoices=/* @roles */{};
 const roleExamples=/* @examples */{};
 const savedKey='ax-saved-prints-v1';
 const translate=(en,zh)=>root.lang.startsWith('zh')?zh:en;
 const reset=node('clear-prints');
 const title=card=>card.querySelector('.print-name>span').textContent;
 const savedList=()=>{
  try{
   const ids=JSON.parse(localStorage.getItem(savedKey));
   if(Array.isArray(ids))return new Set(ids.filter(id=>lookup.has(id)));
  }catch{}
  return new Set();
 };
 let favorites=savedList(),filter='all',last='',focusItem=null,current=null;
 let matches=[],pool=[],limit=10;
 const initial=history.state?.cardShelf;
 const preferredKey='ax-card-medium-v1';
 let medium=initial?.medium;
 if(!medium)try{medium=localStorage.getItem(preferredKey)}catch{}
 if(!Object.hasOwn(panels,medium))medium='drawn';
 const other=()=>medium==='drawn'?'paper':'drawn';
 function rememberMedium(){
  try{localStorage.setItem(preferredKey,medium)}catch{}
 }
 function setFilters(expanded){
  filters.hidden=!expanded;
  toggle.setAttribute('aria-expanded',String(expanded))
 }
 toggle.onclick=()=>setFilters(filters.hidden);
 filters.addEventListener('keydown',event=>{
  if(event.key==='Escape'){setFilters(false);toggle.focus()}
 });
 let query='';
 const pageSize=()=>innerWidth>=1450?12:innerWidth>=1050?8:innerWidth>=741?9:6;
 const viewSwitcher=document.querySelector('.view-switch');
 function view(mode){
  if(mode!=='list')mode='grid';
  for(const panel of Object.values(panels))panel.classList.toggle('print-list',mode==='list');
  for(const button of viewSwitcher.children)button.setAttribute('aria-pressed',String(button.dataset.view===mode))
 }
 viewSwitcher.hidden=false;
 viewSwitcher.onclick=e=>{
  const button=e.target.closest('button');if(!button)return;
  view(button.dataset.view);
  try{localStorage.setItem('ax-card-layout',button.dataset.view)}catch{}
 };
 try{view(localStorage.getItem('ax-card-layout'))}catch{view('grid')}
 const queryChip=node('query-chip');
 function noteState(){
  // Keep discovery state in this history entry. No search or filter URL is indexed.
  const cardShelf={medium,filter,role:role.value,query,limit};
  try{history.replaceState({...history.state,cardShelf},'')}catch{}
 }
 function setSave(button,id){
  const on=favorites.has(id);
  button.setAttribute('aria-pressed',String(on));
  const action=on?translate('Remove from saved','取消收藏'):translate('Save card','收藏贺卡');
  button.title=action;
  button.setAttribute('aria-label',action+' · '+title(lookup.get(id)));
 }
 function updateSaved(){
  for(const card of cards)setSave(card.querySelector('.save-print'),card.dataset.print);
  if(current)setSave(modalSave,current.dataset.print);
 }
 function save(id,button){
  const on=favorites.has(id);
  if(on)favorites.delete(id);else favorites.add(id);
  let stored=true;
  try{localStorage.setItem(savedKey,JSON.stringify([...favorites]))}catch{stored=false}
  document.dispatchEvent(new Event('cards-saved'));
  const before=matches.indexOf(lookup.get(id));
  updateSaved();
  if(filter==='saved'){
   display();
   if(on&&modal.open&&pool.includes(lookup.get(id))&&before>=0){
    pool=matches;
    if(pool.length)inspect(pool[Math.min(before,pool.length-1)]);
    else modal.close()
   }else if(on){
    const sibling=matches[before]||matches[before-1];
    (sibling?.querySelector('.save-print')||node('reset-gallery')).focus({preventScroll:true});
   }
  }
  const label=on?translate('Removed from saved','已取消收藏'):translate('Saved','已收藏');
  const live=modal.open?node('quick-status'):status;
  live.textContent=label+' · '+title(lookup.get(id))+(stored?'':translate(' · For this visit only',' · 仅本次有效'));
  if(!stored)button.title=live.textContent;
 }
 function display(){
  const cuts=medium==='paper',category=categories[medium];
  gallery.dataset.medium=medium;
  for(const choice of role.options){
   choice.disabled=choice.hidden=!rolesByMedium[medium].has(choice.value)
  }
  if(!rolesByMedium[medium].has(role.value))role.value='all';
  search.placeholder=cuts?translate('Search paper cuts','搜索剪纸图案'):translate('Search hand-drawn cards','搜索手绘贺卡');
  const searchSet=query?new Set(CardFinder.search(query).cards.map(hit=>hit.id)):null;
  const original=filter==='all'&&role.value==='all'&&!searchSet;
  for(const tab of tabs){
   const key=tab.dataset.medium,selected=key===medium,panel=panels[key];
   tab.setAttribute('aria-selected',String(selected));
   tab.tabIndex=selected?0:-1;
   panel.hidden=categories[key].hidden=!selected;
   // Filters belong to their own medium. Only the saved view spans both tabs.
   const list=[];
   for(const card of panel.children){
    const {category,roles,print}=card.dataset;
    const visible=filter==='saved'?favorites.has(print):!card.hasAttribute('data-archive');
    const match=visible&&(!selected||(
     (filter==='all'||filter==='saved'||filter===category)
     &&(role.value==='all'||roles.split(' ').includes(role.value))
     &&(!searchSet||searchSet.has(print))));
    if(match)list.push(card);
    card.hidden=!selected||!match||list.length>limit
   }
   tab.querySelector('small').textContent=list.length;
   if(selected)matches=list
  }
  category.value=filter;
  const none=!matches.length,unfilled=filter==='saved'&&!query&&role.value==='all';
  empty.hidden=!none;
  if(none){
   const clear=unfilled?translate('Browse cards','浏览贺卡'):translate('Clear filters','清除筛选');
   empty.querySelector('h3').textContent=unfilled?
    (cuts?translate('No saved paper cuts','还没有收藏剪纸'):translate('No saved hand-drawn cards','还没有收藏手绘贺卡')):
    translate('No cards found','没找到符合条件的贺卡');
   empty.querySelector('p').textContent=unfilled?translate('Tap the heart on a card to save it here.','轻点贺卡旁的爱心，就能把它收在这里。'):translate('Try a different word or clear your filters.','换个关键词，或清除筛选条件再试试。');
   node('reset-gallery').textContent=clear
  }
  node('gallery-name').textContent=filter==='saved'?translate('Saved cards','我的收藏'):translate('Card gallery','贺卡馆');
  const active=[filter!=='all'&&filter!=='saved'&&category.selectedOptions[0]?.textContent,
   role.value!=='all'&&role.selectedOptions[0]?.textContent].filter(Boolean);
  toggle.querySelector('b').hidden=!active.length;
  toggle.querySelector('b').textContent=active.length;
  node('filter-summary').textContent=active.join(' · ');
  reset.parentNode.hidden=original||none;
  reset.querySelector('span').textContent=filter==='saved'?translate('Back to gallery','返回贺卡馆'):translate('Reset','重置');
  queryChip.hidden=!query;
  queryChip.querySelector('span').textContent=query;
  queryChip.setAttribute('aria-label',translate('Clear search','清除搜索')+' '+query);
  nextPage.hidden=matches.length<=limit;
  const count=Math.min(limit,matches.length);
  status.textContent=translate('Showing '+count+' of '+matches.length+' cards','已显示 '+count+' 张，共 '+matches.length+' 张')
 }
 function selectSaved(){
  const hasSaved=key=>[...panels[key].children].some(c=>favorites.has(c.dataset.print));
  if(!hasSaved(medium)&&hasSaved(other()))medium=other()
 }
 function chooseMedium(key){
  if(medium===key)return;
  medium=key;
  rememberMedium();
  setFilters(false);
  // Selecting an empty Saved tab on purpose is different from entering Saved.
  if(filter!=='saved')filter='all';
  role.value='all';query=search.value='';limit=pageSize();
  display();noteState()
 }
 tabs.forEach((tab,index)=>{
  tab.onclick=()=>chooseMedium(tab.dataset.medium);
  tab.onkeydown=event=>{
   const {key}=event;
   if(!['ArrowRight','ArrowLeft','Home','End'].includes(key))return;
   event.preventDefault();
   const next=key==='Home'?tabs[0]:key==='End'?tabs.at(-1):tabs[(index+(key==='ArrowRight'?1:-1)+tabs.length)%tabs.length];
   next.focus();chooseMedium(next.dataset.medium)
  }
 });
 function changeFilter(next,reset){
  filter=next;
  if(next==='saved')selectSaved();
  if(reset){query=search.value='';role.value='all'}
  if((next==='saved'||location.hash==='#saved')&&location.hash!==(next==='saved'?'#saved':'#gallery')){
   history.replaceState(history.state,'',next==='saved'?'#saved':'#gallery');
   document.dispatchEvent(new Event('cards-saved'));
  }
  limit=pageSize();display();noteState();
 }
 function address(){
  if(location.hash==='#saved'){
   changeFilter('saved',true);
   node('gallery').scrollIntoView({block:'start'});
   node('tab-'+medium).focus({preventScroll:true});
  }else if(location.hash==='#gallery'&&filter==='saved')changeFilter('all',true);
 }
 function language(){
  display();updateSaved();
 }
 function urlFor(card){
  const url=new URL(card.querySelector('a').href);
  if(role.value!=='all'&&card.dataset.roles.split(' ').includes(role.value)){
   if(url.searchParams.has('preset'))url.searchParams.set('preset',role.value);
   const group=url.searchParams.get('collection');
   const example=roleExamples[group];
   if(example?.[role.value]!=null)url.searchParams.set('example',example[role.value]);
  }
  return url;
 }
 function inspect(card){
  current=card;last=card.dataset.print;
  const {fold}=card.dataset;
  const cover=card.querySelector('.print-face').cloneNode(true);
  const image=cover.querySelector('img');
  image.removeAttribute('srcset');
  image.loading='eager';
  node('quick-art').replaceChildren(cover);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  if(!motion.matches&&cover.attachShadow&&image.getAttribute('src').startsWith('/holiday-art/')&&image.src.endsWith('.webp')){
   loadHolidayLayer(image).then(svg=>{
    if(!cover.isConnected||!modal.open||motion.matches)return;
    const layer=document.createElement('span');
    layer.className='quick-motion';
    layer.setAttribute('aria-hidden','true');
    cover.append(layer);
    layer.attachShadow({mode:'open'}).append(svg);
   }).catch(()=>{}); // The static cover remains usable if motion can't load.
  }
  node('quick-name').textContent=title(card);
  modal.querySelector('.quick-kicker').textContent=card.querySelector('.print-occasion').textContent;
  node('quick-status').textContent='';
  const paper=fold!==undefined;
  const make=modal.querySelector('[data-play]'),sample=modal.querySelector('[data-sample]');
  node('about-cut').hidden=make.hidden=sample.hidden=!paper;
  const holiday=card.dataset.print.startsWith('holiday-');
  node('about-holiday').hidden=!holiday;
  const cut=node('fold-print');
  cut.hidden=!holiday;
  if(holiday){const url=urlFor(card);url.hash='paper';cut.href=url.href}
  else cut.removeAttribute('href');
  node('about-ink').hidden=paper||holiday;
  node('open-print').hidden=node('write-on-print').hidden=paper;
  if(paper){
   make.dataset.play=sample.dataset.sample=fold;
  }else{
   const url=urlFor(card);
   node('write-on-print').href=url.href;
   url.searchParams.set('view','open');
   node('open-print').href=url.href;
  }
  setSave(modalSave,last);
  modal.querySelectorAll('[data-step]').forEach(b=>b.hidden=pool.length<2);
  if(!modal.open)modal.showModal();
 }
 function open(card,selection,trigger){
  focusItem=trigger;
  // Quick look, keyboard arrows and swipes cannot cross into the other collection.
  pool=selection.filter(item=>styleOf(item)===styleOf(card));
  if(!pool.includes(card))pool=[card];
  inspect(card);
 }
 function step(dir){
  if(pool.length<2)return;
  inspect(pool[(pool.indexOf(current)+dir+pool.length)%pool.length]);
 }
 function activate(event){
  const item=event.target.closest('[data-print]');
  if(!item||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const id=item.dataset.print;
  const favorite=event.target.closest('.save-print');
  if(favorite){save(id,favorite);return}
  if(!event.target.closest('.print-link'))return;
  event.preventDefault();
  open(lookup.get(id),matches,item.querySelector('a'));
 }
 for(const panel of Object.values(panels))panel.addEventListener('click',activate);
 // Only live prints can be drawn. Historical paper favorites and vector
 // cards from previously delivered holiday links are never draw candidates.
 const draws=cards.filter(card=>{
  if(card.hasAttribute('data-archive'))return false;
  const id=card.dataset.print;
  if(!id.startsWith('holiday-'))return true;
  return card.querySelector('img').getAttribute('src')==='/holiday-art/'+id.slice(8)+'.webp'
   &&!/^holiday-(memorial-day|patriot-day|good-friday|yom-kippur|ash-wednesday|day-of-the-dead)-/.test(id);
 });
 function surprise(trigger){
  const options=draws.filter(card=>styleOf(card)===medium);
  if(!options.length)return;
  const items=options.filter(card=>options.length===1||card.dataset.print!==last);
  open(items[Math.floor(Math.random()*items.length)],options,trigger);
 }
 document.querySelector('.frame-random').addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();surprise(e.currentTarget)
 });
 document.addEventListener('open-gallery-print',event=>{
  const {id,trigger,matches:ids}=event.detail;
  const card=lookup.get(id);
  if(!card||card.hasAttribute('data-archive'))return;
  event.preventDefault();
  const results=ids.map(key=>lookup.get(key)).filter(c=>c&&!c.hasAttribute('data-archive'));
  open(card,results,trigger)
 });
 for(const category of Object.values(categories))category.onchange=()=>changeFilter(category.value,category.value==='saved');
 const clear=()=>{
  changeFilter('all',true);
  (filters.hidden?node('tab-'+medium):categories[medium]).focus({preventScroll:true})
 };
 reset.onclick=node('reset-gallery').onclick=clear;
 const revise=()=>{limit=pageSize();display();noteState()};
 role.onchange=revise;
 const goToGallery=()=>{
  const locationURL=new URL(location.href);locationURL.hash='gallery';
  history.replaceState(history.state,'',locationURL);
  document.dispatchEvent(new Event('cards-saved'));
  node('gallery-name').focus({preventScroll:true});node('gallery').scrollIntoView({block:'start'})
 };
 function find({value,style}){
  if(Object.hasOwn(panels,style)&&style!==medium){
   medium=style;rememberMedium();setFilters(false)
  }
  query=search.value=value;filter='all';role.value='all';revise();goToGallery()
 }
 document.addEventListener('find-in-gallery',e=>find(e.detail));
 gallery.querySelector('.gallery-tools').hidden=false;
 search.addEventListener('input',()=>{
  if(!search.value&&query){query='';revise()}
 });
 queryChip.onclick=()=>{
  query=search.value='';revise();search.focus({preventScroll:true})
 };
 nextPage.onclick=()=>{
  const first=matches[limit];
  limit+=pageSize();display();noteState();
  if(first)first.querySelector('a').focus();
 };
 modal.querySelector('.quick-close').onclick=()=>modal.close();
 modal.addEventListener('click',e=>{
  if(e.target===modal){
   const rect=modal.getBoundingClientRect();
   if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)modal.close();
   return;
  }
  const stepper=e.target.closest('[data-step]');
  if(stepper)step(Number(stepper.dataset.step));
 });
 modal.addEventListener('close',()=>{
  if(modal.open)return;
  node('quick-art').replaceChildren();
  current=null;
  if(node('studio').open)return;
  const restore=focusItem?.closest('[hidden]')?node('tab-'+medium):focusItem;
  restore?.focus({preventScroll:true});
 });
 modalSave.onclick=()=>save(current.dataset.print,modalSave);
 // paper.js binds the original buttons. Close quick look before the studio
 // opens so there is exactly one focus trap and one Escape action.
 modal.addEventListener('click',event=>{
  const action=event.target.closest('[data-play],[data-sample],#open-print,#write-on-print,#fold-print');
  if(!action)return;
  noteState();
  if(action.tagName==='A'&&!(event.ctrlKey||event.metaKey||event.shiftKey)){
   try{sessionStorage.setItem('ax-return-gallery',JSON.stringify({path:action.search,at:Date.now()}))}catch{}
  }
  modal.close();
 },true);
 modal.addEventListener('keydown',event=>{
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();step(event.key==='ArrowLeft'?-1:1)}
 });
 const picture=modal.querySelector('.quick-picture');
 let point;
 picture.addEventListener('touchstart',e=>{point=e.touches.length===1?e.touches[0]:null},{passive:true});
 picture.addEventListener('touchend',e=>{
  if(!point||!e.changedTouches.length)return;
  const dx=e.changedTouches[0].clientX-point.clientX,dy=e.changedTouches[0].clientY-point.clientY;
  if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.7)step(dx<0?1:-1);
  point=null;
 },{passive:true});
 window.addEventListener('hashchange',address);
 document.querySelectorAll('#site-frame a[href="/#saved"]').forEach(el=>el.addEventListener('click',()=>{
  if(location.hash==='#saved')address()
 }));
 document.querySelector('#site-frame a[href="/#gallery"]').addEventListener('click',()=>{
  changeFilter('all',true)
 });
 document.addEventListener('xmas-language-change',language);
 const reloadSaved=()=>{favorites=savedList();updateSaved();display()};
 window.addEventListener('storage',e=>{if(!e.key||e.key===savedKey)reloadSaved()});
 window.addEventListener('pageshow',e=>{if(e.persisted)reloadSaved()});
 filter=[...categories[medium].options].some(option=>option.value===initial?.filter)?initial.filter:'all';
 if(initial){
  query=search.value=initial.query||'';
  if(Object.hasOwn(recipientChoices,initial.role))role.value=initial.role;
 }
 limit=initial?.limit||pageSize();
 if(location.hash==='#saved'){filter='saved';selectSaved();query=search.value='';role.value='all'}
 mountEdition(/* @holidays */{},display,translate);
 root.classList.add('gallery-ready');
 language();
 if(location.hash==='#saved')requestAnimationFrame(address);
 if(location.hash==='#surprise'){
  history.replaceState(history.state,'',location.pathname+location.search);
  surprise(document.querySelector('.frame-random'))
 }
})();
