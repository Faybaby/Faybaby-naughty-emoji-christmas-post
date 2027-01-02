'use strict';
// All day numbers refer to local civil dates. UTC here just provides a uniform
// day scale so a spring-forward Sunday is exactly one day after Saturday.
function regionalCalendar(data, regions) {
 const direct={
  'new-years-day':'new-year','christmas-day':'christmas','spring-festival':'lunar',
  'saint-patricks-day':'st-patricks-day','valentines-day':'valentines-day',
  'mothers-day':'mothers-day','fathers-day':'fathers-day','easter':'easter',
  'diwali':'diwali',halloween:'halloween',hanukkah:'hanukkah'
 };
 const rank=new Map();
 function priority(value,ids){for(const key of ids.split(' '))rank.set(key,value)}
 priority(1,'international-womens-day easter-monday labor-day christmas-eve bonfire-night lantern-festival halloween');
 priority(2,'children-s-day childrens-day new-years-eve st-nicholas-day new-years-day valentines-day day-of-the-dead qixi-festival');
 priority(3,'national-day independence-day liberation-day constitution-day festival-of-lights republic-day german-unity-day canada-day australia-day bastille-day canadian-thanksgiving chuseok holi mid-autumn-festival dragon-boat-festival songkran-festival dia-de-los-muertos diwali');
 priority(4,'christmas-day spring-festival easter orthodox-easter seollal tet eid-al-fitr eid-al-adha mothers-day fathers-day');
 const fixedNames={
  CN:{'spring-festival':['Chinese New Year','春节']},
  HK:{'spring-festival':['Chinese New Year','春节']},
  SG:{'spring-festival':['Chinese New Year','春节'],diwali:['Deepavali','排灯节']},
  MY:{'spring-festival':['Chinese New Year','春节'],diwali:['Deepavali','排灯节']},
  JP:{'foundation-day':['National Foundation Day','建国纪念日']},
  IE:{'saint-patricks-day':['St. Patrick’s Day','圣帕特里克节']},
  GB:{'saint-patricks-day':['St. Patrick’s Day','圣帕特里克节']},
  CA:{'labor-day':['Labour Day','劳动节']},
  BR:{carnival:['Carnaval','狂欢节']},
  MX:{'independence-day':['Mexican Independence Day','墨西哥独立日']},
  TH:{'songkran-festival':['Songkran','宋干节（泼水节）']}
 };
 const dayMs=86400000;
 const available=code=>typeof code==='string'&&Object.hasOwn(regions,code);
 const anyZone=new Map();
 // The IANA table uses current names. Older Safari and Chromium versions still
 // report some earlier names (notably Calcutta/Kolkata and Kiev/Kyiv).
 const redirects={
  'Asia/Calcutta':'Asia/Kolkata','Europe/Kiev':'Europe/Kyiv','America/Godthab':'America/Nuuk',
  'Asia/Katmandu':'Asia/Kathmandu','Asia/Saigon':'Asia/Ho_Chi_Minh','Asia/Rangoon':'Asia/Yangon',
  'Asia/Kashgar':'Asia/Urumqi','Asia/Chongqing':'Asia/Shanghai','Asia/Harbin':'Asia/Shanghai',
  'America/Buenos_Aires':'America/Argentina/Buenos_Aires','America/Cordoba':'America/Argentina/Cordoba',
  'America/Mendoza':'America/Argentina/Mendoza','America/Jujuy':'America/Argentina/Jujuy',
  'America/Catamarca':'America/Argentina/Catamarca','America/Indianapolis':'America/Indiana/Indianapolis',
  'America/Louisville':'America/Kentucky/Louisville','Pacific/Truk':'Pacific/Chuuk',
  'Pacific/Ponape':'Pacific/Pohnpei','Pacific/Enderbury':'Pacific/Kanton',
  'Europe/Uzhgorod':'Europe/Kyiv','Europe/Zaporozhye':'Europe/Kyiv','Africa/Asmera':'Africa/Asmara',
  'America/Coral_Harbour':'America/Atikokan'
 };
 const canonical=zone=>redirects[zone]||zone;
 for(const [country,zones] of Object.entries(regions))for(const zone of zones){
  const key=canonical(zone);
  if(!anyZone.has(key))anyZone.set(key,[]);
  anyZone.get(key).push(country)
 }
 const formatters=new Map();
 function zoneClock(zone){
  if(formatters.has(zone))return formatters.get(zone);
  const fmt=new Intl.DateTimeFormat('en-GB-u-ca-gregory-nu-latn',{
   timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',
   hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'
  });
  formatters.set(zone,fmt);
  return fmt
 }
 function validZone(zone){
  try{zoneClock(zone);return true}catch{return false}
 }
 function regionFromLocale(locale){
  try{return new Intl.Locale(locale).region}catch{return /[-_]([a-z]{2})$/i.exec(locale)?.[1].toUpperCase()}
 }
 function detect(deviceZone,locales=[]){
  const candidates=anyZone.get(canonical(deviceZone))||[];
  const preferred=locales.map(regionFromLocale).filter(available);
  const country=preferred.find(c=>candidates.includes(c))||candidates[0]||preferred[0];
  if(country)return country;
  for(const locale of locales){
   try{
    const likely=new Intl.Locale(locale).maximize().region;
    if(available(likely))return likely
   }catch{}
  }
  return 'US'
 }
 function pickZone(country,deviceZone,chosen){
  const zones=regions[country];
  if(chosen&&zones.includes(chosen)&&validZone(chosen))return chosen;
  const local=canonical(deviceZone);
  if(zones.includes(local)&&validZone(deviceZone))return deviceZone;
  return zones.find(validZone)||'UTC'
 }
 function localTime(now,zone){
  const parts={};
  for(const {type,value} of zoneClock(zone).formatToParts(now))parts[type]=Number(value);
  const {year,month,day,hour,minute,second}=parts;
  const left=((24-hour%24)*3600-minute*60-second)*1000-now.getMilliseconds();
  return {year,month,day,hour:hour%24,minute,date:Date.UTC(year,month-1,day)/dayMs,untilMidnight:left}
 }
 const isEstimated=id=>/^(eid-al-|ramadan|ashura|prophets-birthday|islamic-new-year|day-of-arafah)/.test(id);
 function entries(country,cycle){
  const calendar=available(country)&&data.calendars[country];
  const items=[];
  if(!calendar)return items;
  for(const [key,dates] of Object.entries(calendar)){
   const domestic=country==='US'?data.usTopics[key]:null;
   const encoded=Array.isArray(dates)?dates[cycle-data.first]:dates;
   if(!encoded)continue; // Never recycle the last known lunar/movable date.
   for(const raw of encoded.split(',')){
    const mmdd=raw.slice(0,4),m=+mmdd.slice(0,2),d=+mmdd.slice(2);
    const start=Date.UTC(cycle,m-1,d)/dayMs;
    const length=Number(raw.replace('~','').split('/')[1]||1);
    const month=!!domestic?.month;
    const days=month?new Date(Date.UTC(cycle,m,0)).getUTCDate():key==='hanukkah'?9:key==='ramadan'&&length===1?29:length;
    const code=country+'.'+cycle+'.'+mmdd+'.'+key;
    // Dated designs (the choice game and the zodiac workshop) are tied to
    // the printed year. Other years receive an undated, editable postcard.
    const route=domestic?key:direct[key];
    const native=cycle!==(data.edition||2027)&&['lunar','new-year'].includes(route)?null:route;
    const href='/holiday-cards/#day='+code;
    const name=domestic?.name||fixedNames[country]?.[key]||data.titles[key];
    const sunset=!!domestic?.sunset||key==='hanukkah';
    items.push({id:key,country,code,cycle,start,end:start+days-1,month,m,d,mmdd,name,
     native,href,path:href,prints:[],priority:rank.get(key)||0,lead:domestic?.lead,
     tentative:!!domestic?.tentative||raw.endsWith('~')||isEstimated(key),sunset});
   }
  }
  items.sort((a,b)=>a.start-b.start||b.priority-a.priority);
  for(const event of items.filter(i=>i.id==='ramadan')){
   const end=items.find(i=>i.id==='eid-al-fitr'&&i.start-event.start>=28&&i.start-event.start<=31);
   if(end)event.end=end.start-1
  }
  return items
 }
 function resolve(code){
  const m=/^([A-Z]{2})\.(\d{4})\.\d{4}\.[a-z0-9-]{1,84}$/.exec(code);
  if(!m||!available(m[1])||+m[2]<1900||+m[2]>2200)return null;
  return entries(m[1],+m[2]).find(item=>item.code===code)||null
 }
 function calendar(country,{year,date}){
  const list=[year-1,year,year+1].flatMap(y=>entries(country,y));
  const active=list.filter(e=>e.start<=date&&date<=e.end);
  const next=list.find(e=>e.start>date);
  // Specific days have precedence over an ongoing season. A long observance
  // remains linked while the next holiday moves to the front.
  const now=active.find(e=>e.start===date&&!e.month)||active.find(e=>e.start===date);
  if(country==='US'){
   const approaching=list.find(e=>e.start>date&&e.start-date<=e.lead);
   const current=now||approaching||active.find(e=>!e.month)||(next?.start-date>7&&active[0])||next;
   return {list,current,active,next,date,approaching}
  }
  const underway=active.find(e=>e.id!=='ramadan');
  const upcoming=list.find(e=>e.start>date&&e.start-date<=
    (e.id==='christmas-day'?24:e.id==='spring-festival'?18:e.priority>=3?10:0));
  const imminent=next&&next.start-date<=2?next:null;
  const current=now||underway||imminent||upcoming||active[0]||next;
  return {list,current,active,next,date,approaching:upcoming}
 }
 const publishedUS=year=>year===data.edition||year<data.first||year>data.last;
 return {regions,publishedUS,available,entries,detect,pickZone,localTime,validZone,canonical,calendar,resolve}
}
if(typeof module!=='undefined')module.exports=regionalCalendar;
