const weatherCities=[
 ['new-york','New York, NY','America/New_York',40.7829,-73.9654],
 ['chicago','Chicago, IL','America/Chicago',41.8781,-87.6298],
 ['denver','Denver, CO','America/Denver',39.7392,-104.9903],
 ['boston','Boston, MA','America/New_York',42.3601,-71.0589],
 ['minneapolis','Minneapolis, MN','America/Chicago',44.9778,-93.2650],
 ['seattle','Seattle, WA','America/Los_Angeles',47.6062,-122.3321]
];
function localParts(ms,zone){
 return Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(ms).map(x=>[x.type,x.value]));
}
function localDay(ms,zone){const p=localParts(ms,zone);return [p.year,p.month,p.day].join('-')}
function midnight(year,month,day,zone){
 const wanted=Date.UTC(year,month-1,day);let guess=wanted;
 for(let i=0;i<3;i++){const p=localParts(guess,zone);guess+=wanted-Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second);}
 return guess;
}
function christmasClock(ms,zone){
 const p=localParts(ms,zone),year=+p.year,day=p.month+p.day;
 if(day==='1225')return {year,christmas:true,seconds:0};
 const next=year+(day>'1225'?1:0);
 return {year:next,christmas:false,seconds:Math.max(0,Math.ceil((midnight(next,12,25,zone)-ms)/1000))};
}
function isChristmasForecastSeason(ms,zone){
 const day=localDay(ms,zone).slice(5);
 return day>='12-01'&&day<='12-25';
}
function validForecastPeriod(period,now,zone){
 const start=Date.parse(period?.startTime),end=Date.parse(period?.endTime);
 return Number.isFinite(start)&&end>start&&end>now&&
  (start<=now||localDay(start,zone)===localDay(now,zone));
}
function normalizeNws(city,properties,now){
 const [,name,zone,lat,lon]=city;
 const issued=Date.parse(properties?.updateTime||properties?.generatedAt||'');
 if(!Number.isFinite(issued)||issued>now+600000||now-issued>36*3600000)throw Error('NWS issuance time is missing or stale');
 const ps=(properties.periods||[]).filter(p=>typeof p.shortForecast==='string'&&p.shortForecast&&p.shortForecast.length<220)
  .map(p=>({...p,start:Date.parse(p.startTime),end:Date.parse(p.endTime)}))
  .filter(p=>Number.isFinite(p.start)&&p.end>p.start).sort((a,b)=>a.start-b.start);
 if(!ps.length)throw Error('No usable forecast periods');
 const local=localParts(now,zone);
 const target=+local.year+(local.month+local.day>'1225'?1:0);
 const start=midnight(target,12,25,zone),end=midnight(target,12,26,zone);
 const candidates=ps.filter(p=>p.start<end&&p.end>start);
 // NWS day/night periods can straddle midnight. Do not assign a following
 // evening's snow to Christmas when the provider doesn't say which date.
 const snow=ps.filter(p=>p.start>=start&&p.end<=end&&/\b(?:snow(?!\s+level)|flurries|blizzard)\b/i.test(p.shortForecast));
 const continuous=candidates.reduce((edge,p)=>p.start<=edge?Math.max(edge,p.end):edge,start)>=end;
 const ambiguous=candidates.some(p=>/\b(?:snow|flurries|blizzard|wintry mix|sleet)\b/i.test(p.shortForecast));
 const christmas=snow.length?'snow':continuous&&!ambiguous?'no-snow':candidates.length?'partial':'not-yet';
 const today=ps.find(p=>p.start<=now&&p.end>now)||ps.find(p=>p.end>now&&localDay(p.start,zone)===localDay(now,zone));
 return {name,issued:new Date(issued).toISOString(),source:'https://forecast.weather.gov/MapClick.php?lat='+lat+'&lon='+lon,
  today:today?{startTime:new Date(today.start).toISOString(),endTime:new Date(today.end).toISOString(),description:today.shortForecast,temp:Number.isFinite(today.temperature)?today.temperature:null,unit:['F','C'].includes(today.temperatureUnit)?today.temperatureUnit:null,pop:today.probabilityOfPrecipitation?.value??null}:null,
  christmas,year:target,coverage:candidates.length?{from:new Date(Math.max(start,candidates[0].start)).toISOString(),to:new Date(Math.min(end,Math.max(...candidates.map(p=>p.end)))).toISOString()}:null};
}
const weatherText={snow:'Snow appears in a Christmas Day forecast period.', 'no-snow':'No snow signal in the current full-day forecast.',partial:'Only part of the Christmas outlook is clear. Check the official forecast for timing.', 'not-yet':'Christmas Day isn’t in the forecast yet.'};

function weatherWink(issue){
 const statuses=Object.values(issue?.cities||{}).map(c=>c?.christmas);
 if(statuses.includes('snow'))return 'Snowflakes spotted on the guest list.';
 if(statuses.some(s=>s==='partial'||s==='no-snow'))return 'Christmas forecasts trickle in. Snow still has not RSVP’d.';
 if(statuses.length)return 'Clouds refuse to RSVP for Christmas.';
 return 'Santa’s weather desk would like a word with the clouds.';
}
if(typeof module!=='undefined')module.exports={weatherCities,localParts,localDay,midnight,christmasClock,isChristmasForecastSeason,validForecastPeriod,normalizeNws,weatherText,weatherWink};
