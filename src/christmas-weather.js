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
const seen=new Map(),verifiedRows=new Map();let currentIssue=null,revision=0;
const longDate=new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
const editorialZone='America/New_York';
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
 for(const feature of stations.features.slice(0,2)){
  const {stationIdentifier:id,name}=feature.properties;
  if(!/^[A-Z0-9]{3,8}$/.test(id))continue;
  const report=await nws('https://api.weather.gov/stations/'+id+'/observations/latest',true).catch(()=>null);
  const data=stationReport(name||id,report?.properties,Date.now());
  if(data)return data;
 }
 return null;
}
async function checkLive(city){
 const point=await json(pointUrl(city),true).catch(()=>null);
 if(!point?.properties)return {};
 const {forecastHourly,observationStations}=point.properties;
 const [forecast,observation]=await Promise.all([
  nws(forecastHourly,true).then(r=>hourlyOutlook(city,r.properties,Date.now())).catch(()=>null),
  observe(observationStations).catch(()=>null)
 ]);
 return {forecast,observation};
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
function cityRow(city){
 const snapshot=currentIssue?.cities?.[city[0]],verified=verifiedRows.get(city[0]);
 const year=christmasClock(Date.now(),city[2]).year;
 if(verified?.year===year&&verified.hours?.some(h=>h.end>Date.now())&&fresh(Date.parse(verified.issued))){
  // Re-evaluate the remaining hours as local midnight or an hour boundary passes.
  if(!validForecastPeriod(verified.today,Date.now(),city[2])){
   const next=hourlyOutlook(city,{updateTime:verified.issued,periods:verified.hours},Date.now());
   verifiedRows.set(city[0],next);
   return next;
  }
  return verified;
 }
 return [verified,snapshot].filter(r=>r?.year===year&&fresh(Date.parse(r.issued)))
  .sort((a,b)=>Date.parse(b.issued)-Date.parse(a.issued))[0];
}
const observations=new Map();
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
function paintLive(city,row,requested=false){
 const observation=observations.get(city[0]);
 const age=Date.now()-observation?.at;
 const report=age<=6*3600000?observation:null;
 const hourly=row?.hours?.some(h=>h.end>Date.now());
 get('live').hidden=!requested&&!report&&!hourly;
 get('hourly').hidden=!hourly;
 get('condition').textContent=report?report.conditions:'Current observation unavailable.';
 const time=new Intl.DateTimeFormat('en-US',{timeZone:city[2],month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'});
 get('observed').textContent=report?(age>2*3600000?'Last observation: ':'Observed ')+time.format(report.at)+' · '+report.station:'';
 if(hourly)paintHours(city,row);
 else get('hours').replaceChildren();
}
for(const [id,period] of [['next-day','next'],['dec-25','christmas']]){
 get(id).addEventListener('click',()=>{
  range=period;
  const city=paperCity(),row=cityRow(city);
  if(row?.hours)paintHours(city,row);
 });
}
function refreshing(active,note=''){
 get('refresh').disabled=active;
 get('refresh-label').textContent=active?'Updating…':'Refresh live weather';
 get('refresh-note').textContent=note;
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
 paintLive(city,previous);
 if(available&&!manual)return;
 const {forecast,observation}=manual?await checkLive(city):{forecast:await live(city)};
 if(token!==revision)return;
 // Don't replace a freshly checked hourly forecast with a coarse day/night
 // summary or an older provider response that arrived later.
 if(forecast&&(!previous||manual&&!previous.hours||
     Date.parse(forecast.issued)>=Date.parse(previous.issued)&&(!previous.hours||manual))){
  verifiedRows.set(key,forecast);
 }
 const row=cityRow(city);
 const last=!forecast&&(row||currentIssue?.cities?.[key]);
 paintCity(city,row,{previous:last});
 if(!manual){paintLive(city,row);return;}
 if(row?.christmas==='not-yet'&&!previous?.hours)range='next';
 const oldObservation=observations.get(key);
 if(observation&&(!oldObservation||observation.at>=oldObservation.at))observations.set(key,observation);
 paintLive(city,row,true);
 const newer=forecast&&(!previous||Date.parse(row?.issued)>Date.parse(previous.issued))||
  observation&&(!oldObservation||observation.at>oldObservation.at);
 let note=newer?'Weather updated.':'No newer report yet.';
 if(!forecast)note='Hourly forecast unavailable.'+(row?' Showing the last verified forecast.':'');
 if(!observation&&oldObservation)note+=' Unable to refresh the station report.';
 refreshing(false,note);
}
function tick(){
 const city=paperCity(), target=christmasClock(Date.now(),city[2]),s=target.seconds;
 get('clock-zone').textContent='December 25, '+target.year+' · '+city[1]+' local time';
 get('holiday').hidden=!target.christmas;
 get('clock').hidden=target.christmas;
 const units=[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60];
 Array.from(get('clock').querySelectorAll('b')).forEach((b,i)=>b.textContent=String(units[i]).padStart(2,'0'));
}
function refreshIfChanged(){
 const city=paperCity(),now=Date.now();
 if(!get('refresh').disabled&&displayedDay&&(displayedDay!==localDay(now,city[2])||
  (displayedPeriod&&!validForecastPeriod(displayedPeriod,now,city[2]))))showCity();
}
select.addEventListener('change',()=>{range='christmas';showCity()});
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
