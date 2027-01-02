// Local, shared search for the masthead and the illustrated front page.
// The gallery reuses these exact matches, so a suggestion can't disappear
// when the visitor submits a search.
const CardFinder=(()=>{
 'use strict';
 const {topics,cards}=/* CARD_INDEX */{};
 const frame=document.getElementById('site-frame'),trigger=frame?.querySelector('.frame-find');
 const front=document.getElementById('print-search');
 const gallery=document.getElementById('gallery');
 const cn=()=>document.documentElement.lang.startsWith('zh');
 const t=(en,zh)=>cn()?zh:en;
 const normalize=text=>text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’.]/g,'')
  .replace(/[\s\-_–—/,&]+/g,' ').replace(/\bxmas\b/g,'christmas').trim();
 const prepare=item=>{
  item.title=normalize([...item.name,...(item.section||[])].join(' '));
  item.keys=normalize(item.title+' '+item.tags)
 };
 [...topics,...cards].forEach(prepare);
 let localTopics=topics;
 if(typeof HolidayRegions!=='undefined')HolidayRegions.listen(({events,time,country})=>{
  if(!events){localTopics=topics;return}
  const calendar=events.list.filter(e=>e.cycle===time.year).map(item=>{
   const topic={name:item.name,url:item.path,tags:[country,HolidayRegions.countryName(country,'en'),HolidayRegions.countryName(country,'zh'),
    item.id.replaceAll('-',' '),item.mmdd,HolidayRegions.stamp(item)].join(' ')};
   prepare(topic);return topic
  });
  localTopics=[...calendar,...topics.filter(topic=>!calendar.some(item=>item.url===topic.url))]
 });
 function search(value){
  const q=normalize(value);
  if(!q)return {topics:[],cards:[]};
  // Ignore the format when looking for "Mother’s Day cards" or "母亲节贺卡".
  const terms=q.replace(/\b(?:free|animated|greeting|e?cards?|for|a|the)\b|贺卡/g,' ').split(/\s+/).filter(Boolean);
  function rank(items){
   return items.filter(item=>terms.every(word=>item.keys.includes(word)))
    .sort((a,b)=>Number(b.title.includes(q))-Number(a.title.includes(q)))
  }
  return {topics:terms.length?rank(localTopics):[],cards:rank(cards)}
 }
 if(!trigger)return {search};
 const el=(tag,cls,text)=>{
  const node=document.createElement(tag);node.className=cls;
  if(text)node.textContent=text;
  return node
 };
 const modal=el('dialog','card-finder');
 modal.id='card-finder';modal.setAttribute('aria-labelledby','finder-title');
 const label=el('label','');label.htmlFor='finder-query';label.id='finder-title';
 const bar=el('form','finder-bar');bar.setAttribute('role','search');
 const input=el('input','');input.type='search';input.autocomplete='off';input.maxLength=64;
 input.id='finder-query';input.autofocus=true;input.enterKeyHint='search';
 const exit=el('button','finder-exit');exit.type='button';
 exit.onclick=()=>modal.close();
 bar.append(trigger.querySelector('svg').cloneNode(true),input,exit);
 modal.append(label,bar);document.body.append(modal);
 trigger.hidden=false;
 const open=()=>{
  if(modal.open)return;
  label.textContent=t('Search cards and holidays','搜索贺卡和节日');
  exit.textContent=t('Close','关闭');
  input.placeholder=t('Search cards and holidays…','搜索贺卡和节日…');
  input.value='';modal.showModal();input.focus()
 };
 trigger.addEventListener('click',open);
 modal.addEventListener('click',e=>{
  if(e.target!==modal)return;
  const r=modal.getBoundingClientRect();
  if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)modal.close()
 });
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.key!=='/'||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||
   e.target.closest?.('input,select,textarea,[contenteditable]')||
   document.querySelector('dialog[open],[aria-modal=true]:not([hidden])')||
   document.documentElement.classList.contains('drawer-open')||!trigger.getClientRects().length)return;
  e.preventDefault();open()
 });
 function attach(field,popup){
  const form=field.form,parent=popup?modal:form;
  const box=el('div','finder-results');
  const feedback=el('div','finder-feedback');
  box.id=popup?'finder-suggestions':'front-suggestions';
  box.setAttribute('role','listbox');box.hidden=true;
  feedback.setAttribute('role','status');parent.append(box,feedback);
  field.setAttribute('role','combobox');field.setAttribute('aria-autocomplete','list');
  field.setAttribute('aria-controls',box.id);field.setAttribute('aria-expanded','false');
  let active=-1,items=[],result;
  const close=()=>{
   box.hidden=true;active=-1;items=[];result=null;feedback.textContent='';
   box.replaceChildren();field.removeAttribute('aria-activedescendant');
   field.setAttribute('aria-expanded','false')
  };
  function add(item){
   const index=Number(cn()),a=el('a','finder-result');
   a.href=item.url;
   if(item.id){
    a.dataset.medium=item.medium;
    const img=el('img','');img.src=item.src;img.alt='';img.width=32;img.height=42;
    a.append(img)
   }else a.append(trigger.querySelector('svg').cloneNode(true));
   const text=el('span','',item.name[index]);
   if(item.section)text.append(el('small','',item.section[index]));
   a.append(text,frame.querySelector('.frame-holidays svg').cloneNode(true));
   a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    const matches=result.cards.map(x=>x.id);
    close();
    if(popup)modal.close();
    if(front&&item.id){
     const request=new CustomEvent('open-gallery-print',{cancelable:true,detail:{
      id:item.id,trigger:popup?trigger:field,matches
     }});
     if(!document.dispatchEvent(request))e.preventDefault()
    }
   });
   option(a)
  }
  function option(a){
   a.id=box.id+'-'+items.length;a.tabIndex=-1;a.setAttribute('role','option');
   a.setAttribute('aria-selected','false');items.push(a);box.append(a)
  }
  function filter(style){
   const value=field.value.trim();
   close();if(popup)modal.close();
   document.dispatchEvent(new CustomEvent('find-in-gallery',{detail:{value,style}}))
  }
  // One collection per suggestion list. An explicit link leads to matches in
  // the other collection; opening a suggestion keeps its arrows in that set.
  function suggestions(value,selected){
   const {topics,cards}=search(value);
   const medium=selected||gallery?.dataset.medium||'drawn';
   const current=cards.filter(item=>item.medium===medium);
   const other=cards.filter(item=>item.medium!==medium);
   if(!front&&!current.length)return {topics,cards:other,alternate:[]};
   return {topics:selected?[]:topics,cards:current,alternate:other}
  }
  function viewResults(list){
   if(!list.length)return;
   const medium=list[0].medium,n=list.length;
   const label=medium==='paper'?t(n+(n===1?' paper cut':' paper cuts'),n+' 张剪纸'):
    t(n+(n===1?' hand-drawn card':' hand-drawn cards'),n+' 张手绘贺卡');
   const see=el('button','finder-all',t('View ','查看 ')+label+' →');
   see.type='button';see.dataset.medium=medium;
   see.onclick=()=>{
    if(front)filter(medium);
    else{field.focus({preventScroll:true});render(medium)}
   };
   option(see)
  }
  function render(selected){
   close();
   const value=field.value.trim();
   if(!value)return;
   result=suggestions(value,selected);
   const pages=result.topics.length,prints=result.cards.length,count=pages+prints+result.alternate.length;
   // A short list on the main page, a scrollable set in the dialog.
   const pageLimit=popup||!prints?(popup?pages:5):2;
   const cardLimit=popup&&!front?prints:popup?8:4;
   result.topics.slice(0,pageLimit).forEach(add);
   result.cards.slice(0,cardLimit).forEach(add);
   if(front)viewResults(result.cards);
   viewResults(result.alternate);
   if(!count){
    box.append(el('p','finder-none',t('No matches. Try a holiday, a name or a recipient.','没有匹配项，试试节日、贺卡名称或收件人。')));
    const link=el('a','finder-all',t('Browse all holidays','浏览全部节日')+' →');
    link.href='/holiday-cards/';link.onclick=()=>{close();if(popup)modal.close()};option(link)
   }
   feedback.textContent=t(count+(count===1?' result':' results'),'共 '+count+' 项');
   box.hidden=false;box.scrollTop=0;field.setAttribute('aria-expanded','true')
  }
  field.addEventListener('input',()=>render());
  // Restoring focus after a preview must not reopen the suggestions.
  field.addEventListener('click',()=>{if(field.value&&box.hidden)render()});
  field.addEventListener('keydown',e=>{
   if(e.isComposing)return;
   if(e.key==='Escape'&&(!box.hidden||popup)){
    e.preventDefault();close();if(popup)modal.close();return
   }
   if(!['ArrowUp','ArrowDown'].includes(e.key))return;
   if(box.hidden&&field.value)render();
   if(!items.length)return;
   e.preventDefault();
   if(active>=0)items[active].setAttribute('aria-selected','false');
   active=(active<0?(e.key==='ArrowUp'?items.length-1:0):(active+(e.key==='ArrowUp'?-1:1)+items.length)%items.length);
   const selected=items[active];selected.setAttribute('aria-selected','true');
   field.setAttribute('aria-activedescendant',selected.id);
   selected.scrollIntoView({block:'nearest'})
  });
  form.addEventListener('submit',e=>{
   e.preventDefault();
   if(active>=0){items[active].click();return}
   const list=result||suggestions(field.value);
   if(front&&(list.cards.length||list.alternate.length||!list.topics.length)){
    filter((list.cards[0]||list.alternate[0])?.medium);return
   }
   if(list.topics.length||list.cards.length){
    if(box.hidden)render();
    items[0]?.click()
   }
  });
  if(popup)modal.addEventListener('close',close);
  else{
   document.addEventListener('pointerdown',e=>{if(!box.hidden&&!form.contains(e.target))close()});
   form.addEventListener('focusout',e=>{if(e.relatedTarget&&!form.contains(e.relatedTarget))close()})
  }
 }
 attach(input,true);
 if(front)attach(front,false);
 return {search}
})();
