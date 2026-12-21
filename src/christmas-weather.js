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
const seen=new Map(),verifiedRows=new Map(),hourlyRows=new Map(),observations=new Map();
let currentIssue=null,revision=0;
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
 if(currentIssue&&Date.parse(issue.publishedAt)<=Date.parse(currentIssue.publishedAt))return false;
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
async function json(url,refresh=false){
 const res=await fetch(url,{signal:AbortSignal.timeout(6500),referrerPolicy:'no-referrer',credentials:'omit',cache:refresh?'no-store':'default'});
 if(!res.ok)throw Error('Data unavailable');
 return res.json();
}
async function nws(url,refresh){
 const endpoint=new URL(url);
 if(endpoint.origin!=='https://api.weather.gov')throw Error('Unrecognized forecast source');
 return json(endpoint,refresh);
}
const pointUrl=city=>'https://api.weather.gov/points/'+city[3]+','+city[4];
async function observe(stationsUrl){
 const stations=await nws(stationsUrl,true);
 // The NWS station list is ordered by proximity to this forecast grid point.
 let latest=null;
 for(const feature of stations.features.slice(0,2)){
  const {stationIdentifier:id,name}=feature?.properties||{};
  if(!/^[A-Z0-9]{3,8}$/.test(id))continue;
  const report=await nws('https://api.weather.gov/stations/'+id+'/observations/latest',true).catch(()=>null);
  const data=stationReport(name||id,report?.properties,Date.now());
  if(data&&(!latest||data.at>latest.at))latest=data;
  if(latest&&Date.now()-latest.at<=2*3600000)break;
 }
 return latest;
}
async function live(city){
 const key=city[0];
 const cached=seen.get(key);
 if(cached&&Date.now()-cached.at<300000){
  const data=await cached.pending;
  if(data&&(!data.today||validForecastPeriod(data.today,Date.now(),city[2])))return data;
 }
 const pending=(async()=>{
  const point=await json(pointUrl(city));
  const data=await nws(point.properties.forecast);
  return normalizeNws(city,data.properties,Date.now());
 })().catch(()=>null);
 seen.set(key,{at:Date.now(),pending});
 return pending;
}
function christmasAnswer(city,row,inSeason){
 if(!inSeason||row?.christmas==='not-yet')return 'Christmas Day is not yet in the forecast window.';
 switch(row?.christmas){
  case 'snow':return 'Snow is possible on Christmas Day in '+city[1].split(',')[0]+'.';
  case 'no-snow':return 'The current forecast doesn’t show snow on Christmas Day.';
  // A partial day or a period crossing midnight can't support a negative answer.
  case 'partial':return 'The forecast is still unclear for part of Christmas Day.';
  default:return 'The forecast is temporarily unavailable.';
 }
}
function paintCity(city,row,{pending=false,previous=null}={}){
 const now=Date.now(),zone=city[2];
 displayedDay=localDay(now,zone);
 const local=christmasClock(now,zone);
 const t=validForecastPeriod(row?.today,now,zone)?row.today:null;
 displayedPeriod=t;
 const pop=t&&Number.isFinite(t.pop)&&t.pop>=0&&t.pop<=100?' · '+t.pop+'% chance of precipitation':'';
 const time=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:zone});
 get('today').textContent=t?'Current forecast: '+t.description+(t.temp!=null&&t.unit?' · '+t.temp+'°'+t.unit:'')+pop+
  ' · '+time.formatRange(Date.parse(t.startTime),Date.parse(t.endTime))+' local time.':pending?'Checking the current forecast period…':'Current forecast period unavailable.';
 const inSeason=isChristmasForecastSeason(now,zone);
 const dated=row?.year===local.year?row:null;
 forecast=printForecast(inSeason?dated?.christmas:null,t);
 drawPrint();
 get('christmas').textContent=pending&&!dated&&inSeason?'Checking the Christmas Day forecast…':christmasAnswer(city,dated,inSeason);
 get('target').textContent='December 25, '+local.year+' · '+city[1];
 const issued=Date.parse((row||previous)?.issued);
 const stamp=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit',timeZone:zone,timeZoneName:'short'});
 get('stamp').textContent=Number.isFinite(issued)&&issued<=now+600000?
  (previous?'Last NWS update: ':'NWS updated ')+stamp.format(issued):'';
 const coverage=inSeason&&dated?.christmas==='partial'&&dated.coverage;
 const start=Date.parse(coverage?.from),end=Date.parse(coverage?.to);
 const showCoverage=Number.isFinite(start)&&end>start;
 get('coverage').hidden=!showCoverage;
 get('coverage').textContent=showCoverage?'Forecast period: '+time.formatRange(start,end)+' local time.':'';
}
function cityHours(city){
 const key=city[0],now=Date.now();
 let row=hourlyRows.get(key);
 if(!row)return null;
 if(!fresh(Date.parse(row.issued))||!row.hours.some(h=>h.end>now)){
  hourlyRows.delete(key);
  return null;
 }
 // Re-evaluate the remaining hours at local midnight or after an hour expires.
 if(row.hours[0].end<=now||row.year!==christmasClock(now,city[2]).year){
  row=hourlyOutlook(city,{updateTime:row.issued,periods:row.hours},now);
  hourlyRows.set(key,row);
 }
 return row;
}
function cityRow(city){
 const year=christmasClock(Date.now(),city[2]).year;
 // The day/night forecast can extend beyond the hourly horizon. Keep both
 // timestamps, using the latest source that actually covers the holiday.
 const rows=[cityHours(city),verifiedRows.get(city[0]),currentIssue?.cities?.[city[0]]]
  .filter(r=>r?.year===year&&fresh(Date.parse(r.issued)))
  .sort((a,b)=>Date.parse(b.issued)-Date.parse(a.issued));
 return rows.find(r=>r.christmas!=='not-yet')||rows[0];
}
let range='christmas';
function paintHours(city,row){
 const zone=city[2],now=Date.now();
 const start=midnight(christmasClock(now,zone).year,12,25,zone),end=start+24*3600000;
 const remaining=row.hours.filter(h=>h.end>now);
 const holiday=remaining.filter(h=>h.start>=start&&h.end<=end);
 const christmas=range==='christmas';
 const hours=christmas?holiday:remaining.filter(h=>h.start<Math.floor(now/3600000)*3600000+24*3600000);
 get('next-day').setAttribute('aria-pressed',String(!christmas));
 get('dec-25').setAttribute('aria-pressed',String(christmas));
 const time=new Intl.DateTimeFormat('en-US',{hour:'numeric',timeZone:zone});
 const day=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:zone});
 const format=ms=>day.format(ms)+' '+time.format(ms);
 const ranges=snowIntervals(hours).map(r=>format(r.start)+'–'+(localDay(r.start,zone)===localDay(r.end,zone)?time.format(r.end):format(r.end)));
 get('timing').textContent=ranges.length?'Possible snow: '+ranges.join(', ')+'.':
  hours.some(h=>/wintry mix|sleet/i.test(h.shortForecast))?'Mixed precipitation is possible. Snow timing is uncertain.':
  hours.length?'No snow signal in the hours shown.':
  christmas&&row.christmas==='not-yet'?'December 25 is not yet in the hourly forecast window.':'Hourly data is unavailable for this period.';
 const list=get('hours');
 list.replaceChildren();
 list.hidden=!hours.length;
 for(const h of hours){
  const item=document.createElement('li'),label=document.createElement('time'),temp=document.createElement('strong');
  item.dataset.snow=String(h.snow);
  label.dateTime=new Date(h.start).toISOString();
  label.textContent=format(h.start);
  temp.textContent=h.temp;
  item.append(label,temp,h.shortForecast);
  list.append(item);
 }
 const firstSnow=christmas&&list.querySelector('[data-snow=true]');
 list.scrollLeft=firstSnow?firstSnow.offsetLeft:0;
 hourNavigation();
 const stamp=new Intl.DateTimeFormat('en-US',{timeZone:zone,month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'});
 get('hour-stamp').textContent='Local time · Hourly forecast updated '+stamp.format(Date.parse(row.issued));
}
function hourNavigation(){
 const list=get('hours'),limit=list.scrollWidth-list.clientWidth;
 get('hour-nav').hidden=limit<2;
 get('earlier').disabled=list.scrollLeft<1;
 get('later').disabled=list.scrollLeft>=limit-1;
}
const hourList=get('hours');
hourList.addEventListener('scroll',hourNavigation,{passive:true});
if('ResizeObserver' in window)new ResizeObserver(hourNavigation).observe(hourList);
for(const [id,step] of [['earlier',-1],['later',1]]){
 get(id).addEventListener('click',()=>{
  if(hourList.children.length<2)return;
  const stride=hourList.children[1].offsetLeft;
  hourList.scrollLeft+=step*stride*Math.max(1,Math.floor(hourList.clientWidth/stride));
 });
}
let displayedObservationExpiry=Infinity,displayedHourExpiry=Infinity;
function paintObservation(city,waiting=false){
 const observation=observations.get(city[0]);
 const age=Date.now()-observation?.at;
 const report=age<=6*3600000?observation:null;
 displayedObservationExpiry=report?report.at+(age>2*3600000?6:2)*3600000:Infinity;
 get('condition').textContent=report?report.conditions:waiting?'Checking local station…':'Current observation unavailable.';
 const time=new Intl.DateTimeFormat('en-US',{timeZone:city[2],month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'});
 get('observed').textContent=report?(age>2*3600000?'Last observation: ':'Observed ')+time.format(report.at)+' · '+report.station:'';
 return !!report;
}
function paintLive(city,waiting=false){
 const report=paintObservation(city,waiting);
 const hourly=cityHours(city);
 get('live').hidden=!report&&!hourly;
 get('hourly').hidden=!hourly;
 displayedHourExpiry=hourly?Math.min(hourly.hours[0].end,Date.parse(hourly.issued)+36*3600000):Infinity;
 if(hourly)paintHours(city,hourly);
 else get('hours').replaceChildren();
}
for(const [id,period] of [['next-day','next'],['dec-25','christmas']]){
 get(id).addEventListener('click',()=>{
  range=period;
  const city=paperCity(),row=cityHours(city);
  if(row?.hours)paintHours(city,row);
 });
}
function refreshing(active,note=''){
 get('refresh').disabled=active;
 get('refresh-label').textContent=active?'Updating…':'Refresh live weather';
 get('refresh-note').textContent=note;
}
async function refreshLive(city,token){
 const key=city[0],previous=cityHours(city),oldObservation=observations.get(key);
 const point=await json(pointUrl(city),true).catch(()=>null);
 if(token!==revision)return;
 const {forecastHourly,observationStations}=point?.properties||{};
 // Paint each result as it arrives. A slow fallback station must not block
 // the snow timeline, and a late station report must not reset a user's swipe.
 let waitingForStation=true;
 const hourlyRequest=nws(forecastHourly,true)
  .then(r=>hourlyOutlook(city,r.properties,Date.now())).catch(()=>null)
  .then(row=>{
   if(token!==revision||!row)return null;
   if(!previous||Date.parse(row.issued)>=Date.parse(previous.issued)){
    hourlyRows.set(key,row);
    if(!previous&&row.christmas==='not-yet')range='next';
    paintCity(city,cityRow(city));
    paintLive(city,waitingForStation);
   }
   return row;
  });
 const stationRequest=observe(observationStations).catch(()=>null).then(report=>{
  if(token!==revision)return null;
  waitingForStation=false;
  if(report&&(!oldObservation||report.at>=oldObservation.at))observations.set(key,report);
  paintObservation(city);
  get('live').hidden=false;
  return report;
 });
 const [forecast,observation]=await Promise.all([hourlyRequest,stationRequest]);
 if(token!==revision)return;
 const row=cityRow(city);
 if(!forecast)paintCity(city,row,{previous:row||currentIssue?.cities?.[key]});
 const newer=forecast&&(!previous||Date.parse(forecast.issued)>Date.parse(previous.issued))||
  observation&&(!oldObservation||observation.at>oldObservation.at);
 let note=newer?'Weather updated.':'No newer report yet.';
 if(!forecast)note='Hourly forecast unavailable.'+(row?' Showing the last verified forecast.':'');
 if(!observation&&oldObservation)note+=' Unable to refresh the station report.';
 refreshing(false,note);
}
async function showCity(manual=false){
 const token=++revision,city=paperCity(),key=city[0];
 tick();
 get('source').href=source(city);
 const previous=cityRow(city);
 const available=previous&&validForecastPeriod(previous.today,Date.now(),city[2]);
 // Clear every city-specific field before awaiting a network response.
 refreshing(manual,manual?'Checking local observations and hourly forecasts…':'');
 paintCity(city,previous,{pending:!available});
 paintLive(city,manual);
 if(manual)return refreshLive(city,token);
 if(available)return;
 const forecast=await live(city);
 if(token!==revision)return;
 if(forecast)verifiedRows.set(key,forecast);
 const row=cityRow(city);
 paintCity(city,row,{previous:!forecast&&(row||currentIssue?.cities?.[key])});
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
 if(get('refresh').disabled||!displayedDay)return;
 if(now>displayedObservationExpiry)paintObservation(city);
 if(now>=displayedHourExpiry||displayedDay!==localDay(now,city[2])||
    (displayedPeriod&&!validForecastPeriod(displayedPeriod,now,city[2])))showCity();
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
 range=cityHours(paperCity())?.christmas==='not-yet'?'next':'christmas';
 return showCity();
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
get('refresh').addEventListener('click',()=>showCity(true));
document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();refreshIfChanged()}});
setInterval(()=>{if(!document.hidden)refreshIfChanged()},15000);
setInterval(()=>{if(!document.hidden&&displayedDay&&!displayedPeriod&&!get('refresh').disabled)showCity()},300000);
setInterval(()=>{if(!document.hidden)tick()},1000);tick();
let started=false;
async function loadDesk(){
 if(started)return;started=true;
 const local=json('/weather/latest.json').catch(()=>null);
 // The schedule writes a small public forecast issue; it never receives card data.
 const remote=json('https://raw.githubusercontent.com/Faybaby/Faybaby-naughty-emoji-christmas-post/main/public/weather/latest.json?slot='+Math.floor(Date.now()/900000)).catch(()=>null);
 // Paint the first verified issue immediately, then replace it only with a newer one.
 await Promise.all([local,remote].map(async request=>{if(paintIssue(await request)&&!get('refresh').disabled)showCity()}));
 if(!currentIssue&&!get('refresh').disabled){
  get('edition-label').textContent=isChristmasForecastSeason(Date.now(),editorialZone)?'Awaiting a verified edition':'Seasonal weather desk';
  showCity();
 }
}
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();loadDesk();}},{rootMargin:'230px'});
 observer.observe(post);select.addEventListener('focus',loadDesk,{once:true});
}else loadDesk();
})();
