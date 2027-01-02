// This is an enhancement of /holiday-cards/, not hundreds of parameter pages.
// Keep the original links for no-script visitors and restore them verbatim in US mode.
function bindDirectory(W,art){
 const $=s=>document.querySelector(s),directory=$('#calendar'),t=W.text;
 const shelf=$('.ep-shelf'),other=$('.ep-dates>div'),header=$('.ep-intro .ep-kicker');
 const notes=$('.ep-notes'),kind=$('#kind'),label=$('.ep-dates h2');
 const base=[shelf,other,header,notes,kind,label].map(el=>[el,[...el.childNodes]]);
 const nativeTiles=new Map([...shelf.children].map(a=>[a.pathname,a]));
 const pick=el('button','ep-region');
 pick.type='button';pick.onclick=()=>document.dispatchEvent(new Event('choose-holiday-region'));
 header.after(pick);
 const filters=[
  ['','All occasions','所有场合'],['national','National days','国家节日'],
  ['family','Family & friends','亲友节日'],['tradition','Culture & traditions','文化与传统'],
  ['faith','Faith','信仰节日'],['community','Community','社区纪念日']
 ];
 let last,rendered=false;
 function draw({country,time,events}){
  const previous=kind.value;
  const reset=last!==country;
  const location=W.countryName(country);
  pick.textContent=location+' · '+time.year;
  pick.setAttribute('aria-label',t('Change country or region','切换国家或地区')+' · '+location);
  header.hidden=true;
  if(!events){
   if(last&&rendered){
    for(const [el,nodes] of base){
     el.replaceChildren(...nodes);
     el.querySelectorAll('[data-cn]').forEach(node=>{
      node.dataset.en??=node.textContent;
      node.textContent=t(node.dataset.en,node.dataset.cn);
     })
    }
   }
   pick.textContent=location+' · 2027'
  }else{
   const entries=events.list.filter(e=>e.cycle===time.year);
   // Only one print of each subject on the shelf. Other dates stay in the
   // text index below, fully searchable and with the same working editor.
   const choices=new Map();
   for(const item of entries){
    if(country==='US'&&item.native&&!nativeTiles.has(item.path))continue;
    const subject=item.native?'original-'+item.native:art.scene(item);
    if(!choices.has(subject)||choices.get(subject).priority<item.priority||item===events.current)choices.set(subject,item)
   }
   const illustrated=new Set(choices.values());
   shelf.replaceChildren();other.replaceChildren();
   for(const item of entries){
    const a=el('a','ep-tile'),title=t(...item.name);
    a.href=item.path;a.dataset.month=item.m;a.dataset.group=art.category(item);
    a.dataset.keywords=[...item.name,location,item.id.replaceAll('-',' '),item.mmdd,W.stamp(item)].join(' ');
    if(item===events.current)a.dataset.current='true';
    if(illustrated.has(item)){
     if(item.native&&nativeTiles.has(item.path)){
      const native=nativeTiles.get(item.path);
      a.className=native.className;
      a.append(native.firstElementChild.cloneNode(true));
      a.dataset.keywords+=' '+native.dataset.keywords
     }else{
      const face=el('div','ep-country-cover');
      face.append(art.cover(item,title));a.append(face)
     }
    }
    a.append(el('span','ep-date',W.stamp(item,true)),el('h3','',title));
    (illustrated.has(item)?shelf:other).append(a)
   }
   kind.replaceChildren(...filters.filter(([key])=>!key||entries.some(e=>art.category(e)===key))
    .map(([key,en,zh])=>new Option(t(en,zh),key)));
   label.textContent=t('More dates','其他节日');
   notes.replaceChildren(el('h2','',t('About these dates','日期说明')),
    el('p','',t('This calendar includes national holidays and a selection of regional, cultural and family occasions. The first day is shown for multi-day celebrations. Dates of celebration can differ from days off.',
     '这里收录全国性节日及部分地区、文化和家庭节日。连续多天的节日标注首日，庆祝日期可能与放假安排不同。')),
    el('p','',t('Dates marked “est.” may vary by community or moon sighting. Choose a country or region to see its calendar in local time.',
     '标有「前后」的日期可能随当地习俗或观月结果而变动。切换国家或地区后，日历会按当地时间更新。')))
  }
  if(!reset)kind.value=previous;
  last=country;rendered=!!events;
  document.dispatchEvent(new CustomEvent('calendar-tiles',{detail:{reset}}))
 }
 W.listen(draw);
 document.addEventListener('xmas-language-change',()=>draw(W.view))
}
