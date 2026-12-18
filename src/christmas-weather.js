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
const season=(ms)=>{const day=localDay(ms,'America/New_York').slice(5);return day>='12-01'&&day<='12-25'};
const source=city=>'https://forecast.weather.gov/MapClick.php?lat='+city[3]+'&lon='+city[4];
function paintIssue(issue){
 if(!issue||issue.version!==1||!/^\d{4}-12-\d{2}$/.test(issue.edition)||!Number.isFinite(Date.parse(issue.publishedAt))||
   Date.parse(issue.publishedAt)>Date.now()+600000||issue.edition!==localDay(Date.parse(issue.publishedAt),'America/New_York')||
   typeof issue.heading!=='string'||typeof issue.lead!=='string'||!Array.isArray(issue.briefs))return false;
 const dated=Date.parse(issue.edition+'T12:00:00Z');
 if(currentIssue&&issue.edition<currentIssue.edition)return false;
 currentIssue=issue;
 const latest=issue.edition===localDay(Date.now(),'America/New_York')&&fresh(Date.parse(issue.publishedAt));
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
function live(city){
 const key=city[0];
 if(!seen.has(key))seen.set(key,(async()=>{
  const point=await json('https://api.weather.gov/points/'+city[3]+','+city[4]);
  const url=new URL(point.properties.forecast);
  if(url.origin!=='https://api.weather.gov')throw Error('Unrecognized forecast source');
  const data=await json(url);return normalizeNws(city,data.properties,Date.now());
 })().catch(()=>null));
 return seen.get(key);
}
function paintCity(city,row){
 const local=christmasClock(Date.now(),city[2]);
 const t=row?.today; const pop=t&&Number.isFinite(t.pop)&&t.pop>=0&&t.pop<=100?' · '+t.pop+'% chance of precipitation':'';
 get('today').textContent=t?'Today: '+t.description+(t.temp!=null&&t.unit?' · '+t.temp+'°'+t.unit:'')+pop:row?'No usable forecast period for today.':'Today: forecast temporarily unavailable.';
 const dated=season(Date.now())&&row?.year===local.year, weather=dated?weatherText[row.christmas]:null;
 get('christmas').textContent=weather||(season(Date.now())?'Christmas Day forecast unavailable.':'Daily Christmas coverage runs December 1–25.');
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
 if(row&&fresh(Date.parse(row.issued))){paintCity(city,row);return;}
 get('today').textContent='Checking today’s forecast…';get('christmas').textContent='';get('stamp').textContent='';get('coverage').hidden=true;
 const data=await live(city);
 if(token===revision)paintCity(city,data);
}
function tick(){
 const city=paperCity(), target=christmasClock(Date.now(),city[2]),s=target.seconds;
 get('clock-zone').textContent='December 25, '+target.year+' · '+city[1]+' local time';
 get('holiday').hidden=!target.christmas;
 get('clock').hidden=target.christmas;
 const units=[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60];
 Array.from(get('clock').querySelectorAll('b')).forEach((b,i)=>b.textContent=String(units[i]).padStart(2,'0'));
}
select.addEventListener('change',showCity);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
get('open').addEventListener('click',()=>{const foil=document.getElementById('foil');if(foil&&!foil.hidden&&!foil.disabled)foil.focus({preventScroll:true});});
setInterval(()=>{if(!document.hidden)tick()},1000);tick();
let started=false;
async function loadDesk(){
 if(started)return;started=true;
 const local=json('/weather/latest.json').catch(()=>null);
 // The schedule writes a small public forecast issue; it never receives card data.
 const remote=json('https://raw.githubusercontent.com/Faybaby/Faybaby-naughty-emoji-christmas-post/main/public/weather/latest.json?slot='+Math.floor(Date.now()/900000)).catch(()=>null);
 const [backup,latest]=await Promise.all([local,remote]);paintIssue(backup);paintIssue(latest);
 if(!currentIssue)get('edition-label').textContent=season(Date.now())?'Awaiting a verified edition':'Seasonal weather desk';
 showCity();
}
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();loadDesk();}},{rootMargin:'230px'});
 observer.observe(post);select.addEventListener('focus',loadDesk,{once:true});
}else loadDesk();
})();
