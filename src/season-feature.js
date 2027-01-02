// The day, cover, preview, and workshop share a single pattern number.
function mountEdition(schedule,display,translate){
 const el=selector=>document.querySelector(selector);
 const front=el('.shop-front'),bundle=el('.post-bundle');
 const title=el('.shop-title h1'),sub=el('.shop-title p'),stamp=el('#edition-date');
 const primary=el('#edition-link'),make=el('#edition-make'),also=el('#edition-also');
 const earlier=el('#earlier'),later=el('#later'),reset=el('#date-reset');
 const tag=(name,text)=>{
  const item=document.createElement(name);item.textContent=text;return item
 };
 const studio=el('#studio');
 const counter=el('#cover-position'),caption=el('#edition-name'),preview=el('#edition-preview');
 const subtitle=el('.shop-title h2');
 const W=typeof HolidayRegions==='undefined'?null:HolidayRegions;
 const byId=new Map(schedule.events.map(e=>[e.id,e]));
 const place=tag('button','');
 place.className='edition-place';place.type='button';place.hidden=true;
 place.onclick=()=>document.dispatchEvent(new Event('choose-holiday-region'));
 title.before(place);
 let dates,slides,position,today,region='US',localYear,localStamp;
 // Match the next collection row to the same local calendar. Keep distinct
 // subjects here so the same illustration never fills neighboring slots.
 const shelf=el('.season-shelf'),heading=el('#celebrations');
 const arrow=shelf.querySelector('svg');
 function collections(feature,design){
  const subject=e=>WorldCards.designs(e)[0].preview;
  const used=new Set([subject(feature),design.preview]);
  const topics=new Set([feature.id]);
  const next=[];
  for(const item of dates.list){
   if(item.start<=dates.date||used.has(subject(item))||topics.has(item.id))continue;
   next.push(item);topics.add(item.id);used.add(subject(item));
   if(next.length===4)break
  }
  heading.textContent=W?translate('Coming up in '+W.countryName(region),W.countryName(region)+' · 近期节日'):translate('Coming up','近期节日');
  shelf.classList.add('local-shelf');
  shelf.style.setProperty('--local-topics',String(Math.max(1,next.length)));
  shelf.replaceChildren(...next.map(item=>{
   const link=tag('a',''),label=translate(...item.name),date=W?W.stamp(item,item.cycle===localYear):item.date;
   link.href=item.path;
   const panel=tag('span','');panel.className='shelf-print';
   panel.setAttribute('aria-hidden','true');
   const cut=WorldCards.designs(item)[0];
   if(cut.id<14)link.dataset.upcomingPrint='fold-'+cut.id;
   panel.append(WorldCards.printCover(item,label,cut));
   const detail=tag('div','');
   detail.append(tag('h3',label),tag('p',date));
   link.append(panel,detail,arrow.cloneNode(true));
   return link
  }))
 }
 // Use a real link for opening in another tab and an inline workshop on
 // a normal click. A preview never replaces the visitor’s work in progress.
 function showCover(item,design){
  const link=tag('a',''),label=translate(...item.name);
  const url=new URL(item.path,location.origin);
  if(design.theme==='flock')url.hash='sheep';
  else if(design.theme==='spring')url.hash='start='+design.id;
  else if(design.theme.startsWith('day.'))url.hash+='&mode=paper';
  else{
   if(design.design)url.searchParams.set('design',design.design);
   url.hash='paper'
  }
  if(design.id<14)link.dataset.upcomingPrint='fold-'+design.id;
  make.href=url.href;
  preview.href=link.href=design.theme==='flock'?item.path+'#sheep-preview':item.path;
  link.className='world-sample';
  link.setAttribute('aria-label',translate('Preview ','预览')+label);
  link.append(WorldCards.printCover(item,label,design));
  const launch=sample=>event=>{
   if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   event.preventDefault();
   studio.dispatchEvent(new CustomEvent('calendarCut',{detail:{item,design,sample}}));
   if(!sample&&studio.open)window.xmasMeasure?.('card_start')
  };
  link.onclick=preview.onclick=launch(true);
  make.onclick=launch(false);
  bundle.replaceChildren(link);
  caption.textContent=translate('Paper cut','对称剪纸')
 }
 function render(){
  const {list,current,date,next,active,approaching}=dates;
  const {item,design}=slides[position];
  const cn=translate(false,true),now=item.start<=date&&item.end>=date;
  const moment=new Date(item.start*86400000);
  const formatted=new Intl.DateTimeFormat(cn?'zh-CN':'en-US',{timeZone:'UTC',month:'long',
   ...(!item.month?{day:'numeric'}:{}),...(item.cycle===localYear?{}:{year:'numeric'})}).format(moment);
  const timing=now?(item.month?translate('This month','本月'):item.start===date?translate('Today','今天'):translate('Happening now','进行中')):
   item.start===date+1?translate('Tomorrow','明天'):item===current?translate('Coming up','即将到来'):'';
  const qualifier=item.sunset?translate('at sundown','日落起'):item.tentative?translate('(est.)','前后'):'';
  stamp.dateTime=moment.toISOString().slice(0,item.month?7:10);
  stamp.textContent=(timing?timing+' · ':'')+formatted+(qualifier?' '+qualifier:'');
  earlier.setAttribute('aria-label',translate('Previous card','上一张贺卡'));
  later.setAttribute('aria-label',translate('Next card','下一张贺卡'));
  reset.hidden=position===today;
  const num=n=>String(n).padStart(2,'0');
  counter.replaceChildren(tag('em',num(position+1)),' / '+num(slides.length));
  front.dataset.feature=item.id;
  WorldCards.backdrop(front,item);
  el('#edition-window').hidden=!['lunar','laba-festival','chinese-new-years-eve','lantern-festival','spring-festival'].includes(item.native||item.id);
  front.style.setProperty('--edition-ink',item.colors[0]);
  front.style.setProperty('--edition-stock',item.colors[1]);
  const label=translate(...item.name);
  const length=label.length;
  title.classList.toggle('extra-long',length>(cn?10:26));
  title.classList.toggle('extended',length>(cn?16:42));
  if(W){
   place.hidden=false;
   place.setAttribute('aria-label',translate('Country or region','国家或地区')+' · '+W.countryName(region));
   place.textContent=W.countryName(region);
   place.title=translate('Change country or region','切换国家或地区')
  }
  const space=cn?-1:label.indexOf(' ');
  const lead=space>0?label.slice(0,space):label;
  const rest=space>0?label.slice(space+1):'';
  title.classList.toggle('long-title',label.length>(cn?6:16));
  title.replaceChildren(tag('span',lead));
  if(rest)title.append(' ',tag('em',rest));
  subtitle.hidden=false;
  subtitle.textContent=translate('Animated Paper-Cut Cards','剪纸动画贺卡');
  const wish=item.wish||WorldCards.wish(item);
  sub.textContent='“'+translate(...wish)+'”';
  sub.classList.add('date-quote');
  primary.href=item.path;
  primary.querySelector('span').textContent=translate('View holiday','节日专题');
  showCover(item,design);
  collections(item,design);
  el('.edition-line').hidden=false;
  also.replaceChildren();
  const others=list.filter(e=>e!==item&&(e.start===item.start||item===current&&active.includes(e)));
  if(item===current&&next&&next.start<item.start)others.push(next);
  if(item===current&&now&&approaching&&approaching.start-date<=3&&!others.includes(approaching))others.push(approaching);
  if(item===current&&item.start>date){
   const adjacent=list.find(e=>e.start===item.start+1&&e.start-date<=e.lead);
   if(adjacent)others.push(adjacent)
  }
  if(others.length){
   also.append(tag('span',translate('Also on the calendar','同期专题')));
   for(const e of others){
    const link=tag('a',translate(...e.name));link.href=e.path;also.append(link)
   }
  }
  also.hidden=!others.length;
  display();document.dispatchEvent(new Event('card-edition'))
 }
 function select(index){
  position=(index+slides.length)%slides.length;
  // A return from preview should still open the chosen cover. Keep this
  // selection local to the history entry and expire it at local midnight.
  const {item,id}=slides[position];
  const cardEdition={date:dates.date,topic:item.code||item.id,id,region};
  try{history.replaceState({...history.state,cardEdition},'')}catch{}
  render()
 }
 // The sidebar picks the holiday shown here. Its link stays useful to
 // keyboard modifiers and to anyone opening the article in another tab.
 document.addEventListener('click',event=>{
  if(!slides||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  const link=event.target.closest?.('#site-frame .frame-scroll a,.season-shelf a,#edition-also a');
  if(!link||link.origin!==location.origin||link.target||link.hasAttribute('download'))return;
  const path=link.pathname+link.hash;
  const index=slides.findIndex(s=>s.item.path===path);
  if(index<0)return;
  event.preventDefault();
  select(index);
  if(location.hash)history.replaceState(history.state,'',location.pathname+location.search);
  window.scrollTo({top:0,behavior:'instant'});
  if(!link.closest('.frame-scroll')||!link.getClientRects().length){
   title.tabIndex=-1;title.focus({preventScroll:true})
  }
 });
 earlier.onclick=()=>select(position-1);
 later.onclick=()=>select(position+1);
 reset.onclick=()=>{select(today);stamp.focus({preventScroll:true})};
 bundle.addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
  event.preventDefault();select(position+(event.key==='ArrowLeft'?-1:1));
  bundle.querySelector('a')?.focus({preventScroll:true})
 });
 document.addEventListener('xmas-language-change',render);
 el('.date-ribbon').hidden=false;
 stamp.tabIndex=-1;
 title.setAttribute('aria-live','polite');
 function loadEdition(now,view){
  region=view?.country||'US';
  localYear=now.getFullYear();
  localStamp=view?.time.date;
  dates=view?.events||HolidayClock.calendar(now,schedule);
  if(view?.events)for(const event of dates.list){
   const existing=byId.get(event.native);
   event.prints=existing?.prints||[];
   event.wish=existing?.wish||WorldCards.wish(event);
   event.colors=existing?.colors||['#772e20','#fff4db'];
   event.lettering=existing?.lettering;
   event.cut=existing?.cut;
   event.lead??=event.priority>=3?10:0
  }
  // Adjacent years inform overlap and lead times, but going back one
  // cover in January should not offer an expired version of a holiday.
  slides=dates.list.filter(item=>item.cycle===dates.current.cycle)
   .flatMap(item=>WorldCards.designs(item).map(design=>({id:design.id,item,design})));
  today=slides.findIndex(slide=>slide.item===dates.current);
  const saved=history.state?.cardEdition;
  const restore=dates.date===saved?.date&&(saved.region||'US')===region
   ?slides.findIndex(s=>(s.item.code||s.item.id)===saved.topic&&s.id===saved.id):-1;
  position=restore>=0?restore:today;
  render()
 }
 if(W)W.listen(view=>{
  const {year,month,day,date}=view.time;
  if(localStamp===date&&region===view.country)return;
  loadEdition(new Date(year,month-1,day,12),view)
 });
 else HolidayClock.watch(loadEdition);
}
