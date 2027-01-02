// One local date for every surface. Manual choices survive navigation. The
// anonymous network hint is ephemeral, contains only a country code, and must
// never win a race against a manual choice or an explicitly opened occasion.
const dates=regionalCalendar(/* COUNTRY_DATES */{},/* COUNTRY_ZONES */{});
// Studio iframes only need the lookup table. Skip location and header listeners.
if(typeof document!=='undefined'&&document.currentScript?.hasAttribute?.('data-calendar-only'))return {dates};
const nativeRoutes=/* EDITION_ROUTES */{};
const prefKey='ax-holiday-calendar-v1',hintKey='ax-country-hint-v1';
const root=document.documentElement;
const chinese=()=>root.lang.startsWith('zh');
const text=(en,zh)=>chinese()?zh:en;
const named=new Map();
function countryName(code,locale=text('en','zh')){
 try{
  if(!named.has(locale))named.set(locale,new Intl.DisplayNames([locale],{type:'region',fallback:'none'}));
  return named.get(locale).of(code)||code
 }catch{return code}
}
const codes=Object.keys(dates.regions);
const device=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
function preferences(){
 try{
  const value=JSON.parse(localStorage.getItem(prefKey));
  if(value&&dates.available(value.country))return {country:value.country,zone:typeof value.zone==='string'?value.zone:''}
 }catch{}
 return null
}
let preference=preferences(),hint=null,timer,view,request,retryAt=0;
const now=()=>new Date();
function guess(){
 const zone=device();
 if(hint&&hint.zone===zone&&hint.end>Date.now())return hint.country;
 return dates.detect(zone,[navigator.language,...(navigator.languages||[])])
}
function stamp(item,short=false){
 const locale=text('en-US','zh-CN');
 const format=new Intl.DateTimeFormat(locale,{timeZone:'UTC',month:short?'short':'long',...(!item.month?{day:'numeric'}:{}),...(!short?{year:'numeric'}:{})});
 return format.format(new Date(item.start*86400000))+(item.tentative?text(' (est.)','前后'):item.sunset?text(' at sundown',' 日落起'):'')
}
function resolveRoutes(calendar){
 for(const event of calendar.list){
  const path=nativeRoutes[event.native];
  if(path)event.path=path
 }
 return calendar
}
function tick(reason='clock'){
 clearTimeout(timer);
 const country=preference?.country||guess();
 const zone=dates.pickZone(country,device(),preference?.zone);
 const time=dates.localTime(now(),zone);
 const manual=!!preference;
 if(!view||view.country!==country||view.zone!==zone||view.time.date!==time.date||view.manual!==manual){
  view={country,zone,time,manual,events:country==='US'&&dates.publishedUS(time.year)?null:resolveRoutes(dates.calendar(country,time))};
  root.dataset.holidayRegion=country;
  document.dispatchEvent(new CustomEvent('holiday-region-change',{detail:{reason}}))
 }else view.time=time;
 // Recheck once a minute for DST or a system time zone change, and always
 // exactly at the next local date boundary, even in half/quarter-hour zones.
 timer=setTimeout(()=>tick(),Math.min(60000,Math.max(50,time.untilMidnight+15)));
}
function set(country,zone){
 if(country&&!dates.available(country))return;
 preference=country?{country,zone:zone&&dates.regions[country].includes(zone)?zone:''}:null;
 try{
  if(preference)localStorage.setItem(prefKey,JSON.stringify(preference));
  else localStorage.removeItem(prefKey)
 }catch{}
 request?.abort();
 tick('choice');
 if(!country){retryAt=0;locate()}
 document.dispatchEvent(new Event('holiday-region-picked'))
}
function listen(callback){
 document.addEventListener('holiday-region-change',e=>callback(view,e.detail.reason));
 callback(view,'initial')
}
async function locate(){
 if(preference||location.hostname!=='animatedxmascards.com'||location.protocol!=='https:')return;
 const zone=device();
 try{
  const saved=JSON.parse(sessionStorage.getItem(hintKey));
  if(saved&&saved.zone===zone&&dates.available(saved.country)&&saved.end>Date.now()&&saved.end-Date.now()<1800001){
   hint=saved;tick('network');return
  }
 }catch{}
 // A country remembered on the homepage still applies on its topic pages.
 // Never start a new lookup while viewing a named occasion or a private link.
 if(/^#(?:card|letter|world|gift|day|receive|open|choice|wish|window|goat|place)=/.test(location.hash))return;
 if(request||!navigator.onLine||!window.AbortController||Date.now()<retryAt)return;
 // Repeated tab switches must not hammer a failing or blocked service.
 retryAt=Date.now()+300000;
 const controller=new AbortController();
 request=controller;
 const timeout=setTimeout(()=>controller.abort(),1800);
 try{
  // Same country-only endpoint as Emoji Post. No message, cookies, precise
  // position, URL, referrer, or analytics identifier is sent.
  const res=await fetch('https://emoji-post-match-relay.workspace-223531.chatgpt.site/api/emoji/country',{
   method:'POST',headers:{'Content-Type':'application/json'},body:'{}',signal:controller.signal,
   credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
  if(!res.ok)return;
  const {country}=await res.json();
  if(controller.signal.aborted||!dates.available(country)||preference||zone!==device())return;
  retryAt=0;
  hint={country,zone,end:Date.now()+1800000};
  try{sessionStorage.setItem(hintKey,JSON.stringify(hint))}catch{}
  tick('network')
 }catch{/* Browser zone and locale already supplied a usable calendar. */}
 finally{clearTimeout(timeout);request=null}
}
function revisit(){
 if(document.hidden)return;
 preference=preferences()||preference;
 tick();locate()
}
window.addEventListener('storage',e=>{
 if(e.key!==null&&e.key!==prefKey)return;
 preference=preferences();tick('storage');
 if(!preference)locate()
});
window.addEventListener('pageshow',e=>{if(e.persisted)revisit()});
window.addEventListener('focus',revisit);
document.addEventListener('visibilitychange',revisit);
tick();
locate();
return {dates,codes,stamp,countryName,guess,listen,set,get view(){return view},chinese,text};
