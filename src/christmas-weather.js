(()=>{
const post=document.querySelector('#weather-post');
if(!post)return;
if(location.hash.startsWith('#card=')){post.hidden=true;return;}
const get=id=>document.getElementById('wx-'+id);
const inkSwitch=get('ink-switch');
const inkKey='north-pole-paper-ink';
const inkButtons=Array.from(inkSwitch.querySelectorAll('[data-wx-ink]'));
function paintInk(value){
 const ink=value==='color'?'color':'mono';
 post.dataset.ink=ink;
 inkButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.wxInk===ink)));
}
try{paintInk(localStorage.getItem(inkKey))}catch{paintInk('mono')}
inkSwitch.hidden=false;
inkButtons.forEach(b=>b.addEventListener('click',()=>{
 paintInk(b.dataset.wxInk);
 try{localStorage.setItem(inkKey,b.dataset.wxInk)}catch{}
}));
const select=get('city'), paperCity=()=>weatherCities.find(c=>c[0]===select.value)||weatherCities[0];
const fresh=ms=>Number.isFinite(ms)&&ms<=Date.now()+600000&&Date.now()-ms<36*3600000;
const seen=new Map();let currentIssue=null,revision=0;
const longDate=new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
const editorialZone='America/New_York';
// A single edition date keeps all six cities distinct across time zones.
const prints=JSON.parse(get('scene').dataset.prints||'[]');
// Prefer the holiday outlook. Until it is complete, use the local forecast period.
function printForecast(outlook,period){
 if(outlook==='snow'||outlook==='no-snow')return {mood:outlook,label:'Dec 25'};
 const text=period?.description?.trim();
 if(!text||/\b(?:wintry mix|sleet|snow level|unknown|unavailable)\b/i.test(text))
  return {mood:'waiting',label:'Awaiting forecast'};
 return {mood:/\b(?:snow(?:fall|y|storms?)?|flurries|blizzard)\b/i.test(text)?'snow':'no-snow',label:'Local forecast'};
}
let forecast=printForecast();
function drawPrint(){
 if(!prints.length)return;
 const day=Date.parse(localDay(Date.now(),editorialZone))/86400000;
 const city=paperCity();
 const pool=prints.filter(p=>p.grumpy===(forecast.mood==='no-snow'));
 const print=pool[(day+weatherCities.indexOf(city)*2)%pool.length];
 get('scene').dataset.mood=forecast.mood;
 const detail=forecast.mood==='waiting'?'':forecast.mood==='snow'?' · Snow possible':' · No snow forecast';
 get('byline').textContent=city[1].split(',')[0]+' · '+forecast.label+detail;
 const image=get('print-art');
 if(image.dataset.file===print.src)return;
 image.dataset.file=print.src;
 image.src=print.src;
 image.alt=print.alt;
 get('caption').textContent=print.caption;
}
let displayedPeriod=null,displayedDay=null;
const source=city=>'https://forecast.weather.gov/MapClick.php?lat='+city[3]+'&lon='+city[4];
function paintIssue(issue){
 if(!issue||issue.version!==1||!/^\d{4}-12-\d{2}$/.test(issue.edition)||!Number.isFinite(Date.parse(issue.publishedAt))||
   Date.parse(issue.publishedAt)>Date.now()+600000||issue.edition!==localDay(Date.parse(issue.publishedAt),editorialZone)||
   typeof issue.heading!=='string'||typeof issue.lead!=='string'||!Array.isArray(issue.briefs))return false;
 const dated=Date.parse(issue.edition+'T12:00:00Z');
 if(currentIssue&&issue.edition<currentIssue.edition)return false;
 currentIssue=issue;
 const latest=issue.edition===localDay(Date.now(),editorialZone)&&fresh(Date.parse(issue.publishedAt));
 get('date').dateTime=issue.edition;
 get('date').textContent=longDate.format(dated);
 get('edition-label').textContent=latest?'Today’s edition':'Last verified edition';
 get('joke').textContent=weatherWink(issue);
 get('heading').textContent=issue.heading;
 get('lead').textContent=issue.lead;
 const list=get('shorts');list.replaceChildren();
 for(const b of issue.briefs.slice(0,3)){
  if(typeof b?.city!=='string'||typeof b?.summary!=='string')continue;
  const li=document.createElement('li'),strong=document.createElement('strong');strong.textContent=b.city+': ';
  li.append(strong,b.summary);list.append(li);
 }
 get('brief').hidden=!list.children.length;
 return true;
}
async function json(url){
 const res=await fetch(url,{signal:AbortSignal.timeout(6500),referrerPolicy:'no-referrer',credentials:'omit'});
 if(!res.ok)throw Error('Data unavailable');
 return res.json();
}
async function live(city){
 const key=city[0];
 const cached=seen.get(key);
 if(cached&&Date.now()-cached.at<300000){
  const data=await cached.pending;
  if(!data?.today||validForecastPeriod(data.today,Date.now(),city[2]))return data;
 }
 const pending=(async()=>{
  const point=await json('https://api.weather.gov/points/'+city[3]+','+city[4]);
  const url=new URL(point.properties.forecast);
  if(url.origin!=='https://api.weather.gov')throw Error('Unrecognized forecast source');
  const data=await json(url);return normalizeNws(city,data.properties,Date.now());
 })().catch(()=>null);
 seen.set(key,{at:Date.now(),pending});
 return pending;
}
function paintCity(city,row){
 const now=Date.now(),zone=city[2];
 displayedDay=localDay(now,zone);
 const local=christmasClock(now,zone);
 const t=validForecastPeriod(row?.today,now,zone)?row.today:null;
 displayedPeriod=t;
 const pop=t&&Number.isFinite(t.pop)&&t.pop>=0&&t.pop<=100?' · '+t.pop+'% chance of precipitation':'';
 const time=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:zone});
 get('today').textContent=t?'Forecast: '+t.description+(t.temp!=null&&t.unit?' · '+t.temp+'°'+t.unit:'')+pop+
  ' · '+time.formatRange(Date.parse(t.startTime),Date.parse(t.endTime))+' local time.':'Current forecast period unavailable.';
 const inSeason=isChristmasForecastSeason(now,zone);
 const dated=inSeason&&row?.year===local.year, weather=dated?weatherText[row.christmas]:null;
 forecast=printForecast(dated?row.christmas:null,t);
 drawPrint();
 get('christmas').textContent=weather||(inSeason?'Christmas Day forecast unavailable.':'Daily Christmas coverage runs December 1–25.');
 get('stamp').textContent=row?'NWS update: '+new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeStyle:'short',timeZone:city[2]}).format(Date.parse(row.issued)):'No forecast figures verified. Use the official forecast link.';
 const partial=dated&&row.coverage&&row.christmas==='partial';
 get('coverage').hidden=!partial;
 if(partial){
  const fmt=new Intl.DateTimeFormat('en-US',{weekday:'short',hour:'numeric',minute:'2-digit',timeZone:city[2]});
  get('coverage').textContent='Available December 25 coverage: '+fmt.format(Date.parse(row.coverage.from))+' to '+fmt.format(Date.parse(row.coverage.to))+' local time.';
 }
}
async function showCity(){
 const token=++revision,city=paperCity();
 tick();
 get('source').href=source(city);
 const row=currentIssue?.cities?.[city[0]];
 const snapshot=row&&fresh(Date.parse(row.issued))?row:null;
 if(snapshot&&validForecastPeriod(snapshot.today,Date.now(),city[2])){paintCity(city,snapshot);return;}
 paintCity(city,snapshot);
 get('today').textContent='Checking the current forecast period…';
 const data=await live(city);
 if(token===revision)paintCity(city,data||snapshot);
}
function tick(){
 const city=paperCity(), target=christmasClock(Date.now(),city[2]),s=target.seconds;
 get('clock-zone').textContent='December 25, '+target.year+' · '+city[1]+' local time';
 get('holiday').hidden=!target.christmas;
 get('clock').hidden=target.christmas;
 const units=[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60];
 const display=get('display');
 if(get('reader').open){
  get('local').textContent=get('clock-zone').textContent;
  if(target.christmas)display.textContent=get('holiday').textContent;
  else if(!display.childElementCount)
   display.replaceChildren(...Array.from(get('clock').children,el=>el.cloneNode(true)));
 }
 for(const clock of get('reader').open?[get('clock'),display]:[get('clock')]){
  Array.from(clock.querySelectorAll('b')).forEach((b,i)=>b.textContent=String(units[i]).padStart(2,'0'));
 }
}
function refreshIfChanged(){
 drawPrint();
 const city=paperCity(),now=Date.now();
 if(displayedDay&&(displayedDay!==localDay(now,city[2])||
  (displayedPeriod&&!validForecastPeriod(displayedPeriod,now,city[2]))))showCity();
}
if(location.href){
 const params=new URL(location.href).searchParams;
 let city=params.get('city');
 if(!city)try{city=localStorage.getItem('wx-city')}catch{}
 if(weatherCities.some(c=>c[0]===city))select.value=city;
 if(['mono','color'].includes(params.get('ink')))paintInk(params.get('ink'));
}
function cityLink(){
 const url=new URL(location.pathname,location.origin);
 url.searchParams.set('city',select.value);
 url.searchParams.set('ink',post.dataset.ink);
 return url.href;
}
function syncLink(){
 get('url').hidden=true;
 get('status').textContent='';
 history.replaceState(null,'',cityLink());
}
inkButtons.forEach(button=>button.addEventListener('click',syncLink));
select.addEventListener('change',()=>{
 try{localStorage.setItem('wx-city',select.value)}catch{}
 syncLink();
 showCity();
});
get('focus').onclick=()=>{get('reader').showModal();tick()};
get('print').onclick=()=>window.print();
get('copy').onclick=async()=>{
 const url=cityLink();
 try{
  await navigator.clipboard.writeText(url);
  if(cityLink()===url)get('status').textContent='City link copied.';
 }catch{
  const field=get('url');
  field.hidden=false;field.value=cityLink();field.select();
  get('status').textContent='Copy the selected link.';
 }
};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();refreshIfChanged()}});
setInterval(()=>{if(!document.hidden)refreshIfChanged()},15000);
setInterval(()=>{if(!document.hidden&&displayedDay&&!displayedPeriod)showCity()},300000);
setInterval(()=>{if(!document.hidden)tick()},1000);tick();
let started=false;
async function loadDesk(){
 if(started)return;started=true;
 const local=json('/weather/latest.json').catch(()=>null);
 // The schedule writes a small public forecast issue; it never receives card data.
 const remote=json('https://raw.githubusercontent.com/Faybaby/Faybaby-naughty-emoji-christmas-post/main/public/weather/latest.json?slot='+Math.floor(Date.now()/900000)).catch(()=>null);
 const [backup,latest]=await Promise.all([local,remote]);paintIssue(backup);paintIssue(latest);
 if(!currentIssue)get('edition-label').textContent=isChristmasForecastSeason(Date.now(),editorialZone)?'Awaiting a verified edition':'Seasonal weather desk';
 showCity();
}
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();loadDesk();}},{rootMargin:'230px'});
 observer.observe(post);select.addEventListener('focus',loadDesk,{once:true});
}else loadDesk();
})();
