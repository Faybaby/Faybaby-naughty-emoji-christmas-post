// Replace the unscheduled three-cover fallback only after the catalogue is
// ready. The gallery keeps its own search, saved items and in-progress dialogs.
function mountEdition(schedule,lookup,featured,display,translate){
 const el=selector=>document.querySelector(selector);
 const front=el('.shop-front'),bundle=el('.post-bundle'),pocket=el('.pocket');
 const title=el('.shop-title h1'),sub=el('.shop-title p'),stamp=el('#edition-date');
 const primary=el('#edition-link'),make=el('#edition-make'),also=el('#edition-also');
 const earlier=el('#earlier'),later=el('#later'),reset=el('#date-reset');
 const tag=(name,text)=>{
  const item=document.createElement(name);item.textContent=text;return item
 };
 const greeting=(event)=>{
  // A printed note for an occasion that has wishes but no published jacket.
  // It is a link to its own topic and never enters the random card deck.
  const card=tag('a','');
  card.className='date-letter';
  card.href=event.path;
  card.setAttribute('aria-label',translate(...event.name));
  const [first,last]=event.lettering;
  const cn=translate(false,true);
  const lines=cn?[event.name[1]]:[first,last];
  const ornament=tag('small','✦');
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
 let dates,position;
 function render(){
  const {list,current,date,next,active,approaching}=dates,item=list[position];
  const cn=translate(false,true),now=item.start<=date&&item.end>=date;
  const moment=new Date(item.start*86400000);
  const formatted=new Intl.DateTimeFormat(cn?'zh-CN':'en-US',{timeZone:'UTC',month:'long',
   ...(!item.month?{day:'numeric'}:{}),...(item.cycle===new Date().getFullYear()?{}:{year:'numeric'})}).format(moment);
  const timing=now?(item.month?translate('This month','本月'):item.start===date?translate('Today','今天'):translate('Happening now','进行中')):
   item.start===date+1?translate('Tomorrow','明天'):item===current?translate('Coming up','即将到来'):'';
  const qualifier=item.sunset?translate('at sundown','日落起'):item.tentative?translate('(est.)','前后'):'';
  stamp.dateTime=moment.toISOString().slice(0,item.month?7:10);
  stamp.textContent=(timing?timing+' · ':'')+formatted+(qualifier?' '+qualifier:'');
  earlier.disabled=!position;later.disabled=position===list.length-1;
  earlier.setAttribute('aria-label',translate('Previous holiday','上一个节日'));
  later.setAttribute('aria-label',translate('Next holiday','下一个节日'));
  reset.hidden=item===current;
  front.dataset.feature=item.id;
  front.style.setProperty('--edition-ink',item.colors[0]);
  front.style.setProperty('--edition-stock',item.colors[1]);
  title.classList.toggle('long-title',item.name[+cn].length>(cn?6:17));
  const label=translate(...item.name),illustrated=!!item.prints.length;
  const category=illustrated?translate('Greeting Cards','节日贺卡'):translate('Wishes','节日寄语');
  title.replaceChildren(tag('span',label),' ',tag('em',category));
  sub.textContent=illustrated?translate(...item.text):'“'+translate(...item.text)+'”';
  sub.classList.toggle('date-quote',!illustrated);
  primary.href=item.path;
  primary.firstElementChild.textContent=illustrated?translate('Explore cards','进入专题'):translate('Read wishes','挑选寄语');
  make.hidden=false;
  make.href=item.id==='lunar'?item.path+'#start':item.path+(illustrated&&item.id!=='christmas'?'?design=1':'')+'#paper';
  make.querySelector('span').textContent=translate('Fold & cut','折剪贺卡');
  also.replaceChildren();
  const others=list.filter(e=>e!==item&&(e.start===item.start||item===current&&active.includes(e)));
  if(item===current&&next&&next.start<item.start)others.push(next);
  if(item===current&&now&&approaching&&approaching.start-date<=3)others.push(approaching);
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
  bundle.querySelectorAll('.stationery,.date-letter').forEach(el=>el.remove());
  featured.length=0;
  for(const id of item.prints){
   const art=lookup.get(id).cloneNode(true);
   art.hidden=false;
   const photo=art.querySelector('img');
   photo.loading='eager';photo.fetchPriority='high';
   featured.push(art);bundle.insertBefore(art,pocket)
  }
  if(!illustrated)bundle.insertBefore(greeting(item),pocket);
  bundle.dataset.count=item.prints.length;
  display()
 }
 function select(index){
  if(index>=0&&index<dates.list.length){position=index;render()}
 }
 earlier.onclick=()=>select(position-1);
 later.onclick=()=>select(position+1);
 reset.onclick=()=>{select(dates.list.indexOf(dates.current));stamp.focus({preventScroll:true})};
 document.addEventListener('xmas-language-change',render);
 el('.date-ribbon').hidden=false;
 stamp.tabIndex=-1;
 title.setAttribute('aria-live','polite');
 el('.gallery-title').insertBefore(el('#surprise'),el('.all-dates'));
 HolidayClock.watch(now=>{
  dates=HolidayClock.calendar(now,schedule);
  select(dates.list.indexOf(dates.current))
 })
}
