// The card on the desk always has the same destination as the matching
// gallery proof. A date change must not reset the visitor's gallery or note.
function mountEdition(schedule,lookup,featured,display,translate){
 const el=selector=>document.querySelector(selector);
 const front=el('.shop-front'),bundle=el('.post-bundle');
 const title=el('.shop-title h1'),sub=el('.shop-title p'),stamp=el('#edition-date');
 const primary=el('#edition-link'),make=el('#edition-make'),also=el('#edition-also');
 const earlier=el('#earlier'),later=el('#later'),reset=el('#date-reset');
 const tag=(name,text)=>{
  const item=document.createElement(name);item.textContent=text;return item
 };
 const greeting=(event)=>{
  // A printed note for an occasion that has wishes but no published jacket.
  // Opening it previews the same pattern that the main button starts.
  const card=tag('a','');
  card.className='date-letter';
  card.href=event.path+'#paper-preview';
  card.setAttribute('aria-label',translate('Preview ','预览')+translate(...event.name));
  const [first,last]=event.lettering;
  const cn=translate(false,true);
  const name=event.name[1],split=name.length>5?Math.ceil(name.length/2):name.length;
  const lines=cn?[name.slice(0,split),name.slice(split)]:[first,last];
  const ornament=tag('b','');
  ornament.className='date-fold';
  ornament.style.setProperty('--die','url("'+event.cut+'")');
  ornament.setAttribute('aria-hidden','true');
  card.append(ornament);
  for(const line of lines.filter(Boolean)){
   const type=tag('span',line);
   type.style.fontSize=Math.min(cn?15:16,(cn?88:163)/line.length)+'cqw';
   card.append(type)
  }
  const end=tag('i','❧');end.setAttribute('aria-hidden','true');card.append(end);
  return card
 };
 const counter=el('#cover-position'),caption=el('#edition-name'),preview=el('#edition-preview');
 const sample=el('#edition-sample'),fold=el('#edition-fold'),subtitle=el('.shop-title h2');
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
 const published=[...shelf.children],arrow=shelf.querySelector('svg');
 const headingNodes=[...heading.childNodes];
 function collections(feature){
  if(region==='US'){
   if(shelf.classList.contains('local-shelf')){
    heading.replaceChildren(...headingNodes);
    shelf.replaceChildren(...published);
    shelf.classList.remove('local-shelf');
    for(const n of document.querySelectorAll('.season-choices [data-cn]')){
     n.dataset.en??=n.textContent;
     n.textContent=translate(n.dataset.en,n.dataset.cn)
    }
   }
   return
  }
  const subject=e=>e.prints.length?'edition-'+e.native:WorldCards.scene(e);
  const used=new Set([subject(feature)]);
  const topics=new Set([feature.id]);
  const next=[];
  for(const item of dates.list){
   if(item.start<=dates.date||used.has(subject(item))||topics.has(item.id))continue;
   next.push(item);topics.add(item.id);used.add(subject(item));
   if(next.length===4)break
  }
  heading.textContent=translate('Coming up in '+W.countryName(region),W.countryName(region)+' · 近期节日');
  shelf.classList.add('local-shelf');
  shelf.style.setProperty('--local-topics',String(Math.max(1,next.length)));
  shelf.replaceChildren(...next.map(item=>{
   const link=tag('a',''),label=translate(...item.name),date=W.stamp(item,item.cycle===localYear);
   link.href=item.path;
   const panel=tag('span','');panel.className='shelf-print';
   panel.setAttribute('aria-hidden','true');
   const existing=lookup.get(item.prints[0])?.querySelector('img');
   if(existing){
    link.dataset.upcomingPrint=item.prints[0];
    const photo=existing.cloneNode(true);
    photo.alt='';photo.loading='lazy';photo.removeAttribute('fetchpriority');
    panel.append(photo)
   }else panel.append(WorldCards.cover(item,label));
   const detail=tag('div','');
   detail.append(tag('h3',label),tag('p',date));
   link.append(panel,detail,arrow.cloneNode(true));
   return link
  }))
 }
 // A single pair of arrows advances physical cards, then moves to the next
 // occasion. The date, artwork and one-click editor are updated together.
 function showCover(item,id){
  bundle.replaceChildren();
  featured.length=0;
  sample.hidden=true;preview.hidden=false;fold.hidden=true;
  const postcard=!!item.country&&!id&&!item.native;
  front.toggleAttribute('data-world-cover',!id);
  if(postcard){
   const link=tag('a','');
   link.href=item.path+'&mode=open';link.className='world-sample';
   link.setAttribute('aria-label',translate('Preview ','预览')+translate(...item.name));
   link.append(WorldCards.cover(item,translate(...item.name)));
   bundle.append(link);
   make.href=item.path+'&mode=write';
   preview.href=link.href;
   fold.href=item.path+'&mode=paper';fold.hidden=false;
   caption.textContent=W.countryName(region);
   return
  }
  if(!id){
   bundle.append(greeting(item));
   make.href=item.path+'#paper';
   preview.href=item.path+'#paper-preview';
   caption.textContent=translate('Paper wish','剪纸祝福');
   return
  }
  const art=lookup.get(id).cloneNode(true);
  art.hidden=false;
  const photo=art.querySelector('img');
  photo.loading='eager';photo.fetchPriority='high';
  featured.push(art);bundle.append(art);
  const link=art.querySelector('a'),url=new URL(link.href);
  caption.textContent=art.querySelector('.print-name>span').textContent;
  link.title=translate('Preview ','预览')+caption.textContent;
  make.href=link.href;
  if(art.dataset.fold!==undefined){
   sample.dataset.sample=art.dataset.fold;
   sample.hidden=false;preview.hidden=true;
  }else{
   url.searchParams.set('view','open');
   preview.href=url.href;
   if(url.searchParams.has('design')){
    url.searchParams.delete('view');url.hash='paper';fold.href=url.href;fold.hidden=false
   }
  }
 }
 function render(){
  const {list,current,date,next,active,approaching}=dates;
  const {item,id}=slides[position];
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
  front.style.setProperty('--edition-ink',item.colors[0]);
  front.style.setProperty('--edition-stock',item.colors[1]);
  const label=translate(...item.name),illustrated=!!id;
  const regional=!!item.country&&!item.native&&!illustrated;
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
  subtitle.textContent=regional?translate('Send a holiday card','寄一张节日贺卡'):illustrated?translate('Free Animated Greeting Cards','免费动画贺卡'):translate('Paper Cards & Wishes','剪纸贺卡与节日寄语');
  sub.textContent=illustrated?translate(...item.text):'“'+translate(...item.text)+'”';
  sub.classList.toggle('date-quote',!illustrated);
  primary.href=item.path;
  primary.querySelector('span').textContent=illustrated||regional?translate('View holiday','节日专题'):translate('More wishes','更多寄语');
  showCover(item,id);
  collections(item);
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
   event.text=existing?.text||WorldCards.wish(event);
   event.colors=existing?.colors||['#772e20','#fff4db'];
   event.lettering=existing?.lettering;
   event.cut=existing?.cut;
   event.lead??=event.priority>=3?10:0
  }
  // Adjacent years inform overlap and lead times, but going back one
  // cover in January should not offer an expired version of a holiday.
  slides=dates.list.filter(item=>item.cycle===dates.current.cycle)
   .flatMap(item=>item.prints.length?item.prints.map(id=>({id,item})):[{item}]);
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
