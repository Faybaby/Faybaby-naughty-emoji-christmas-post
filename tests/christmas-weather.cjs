const a=require('node:assert/strict'),fs=require('node:fs');
const {weatherCities,midnight,christmasClock,normalizeNws}=require('../src/christmas-weather-core.cjs');
const [ny,,denver]=weatherCities;
const east=ny[2], mountains=denver[2];
const iso=t=>new Date(t).toISOString();
a.equal(iso(midnight(2026,12,25,east)),'2026-12-25T05:00:00.000Z');
a.equal(iso(midnight(2026,12,25,mountains)),'2026-12-25T07:00:00.000Z');
const switchTime=Date.parse('2026-12-25T05:00:00Z');
a.equal(christmasClock(switchTime,east).christmas,true);
a.equal(christmasClock(switchTime,mountains).seconds,7200);
a.equal(christmasClock(Date.parse('2026-12-26T05:00:00Z'),east).year,2027);
const now=Date.parse('2026-12-24T18:00:00Z');
const period=(startTime,endTime,shortForecast='Sunny')=>({startTime,endTime,shortForecast,temperature:29,temperatureUnit:'F',probabilityOfPrecipitation:{value:45}});
const time=(h,day=25)=>'2026-12-'+day+'T'+h+':00:00-05:00';
const normalize=periods=>normalizeNws(ny,{updateTime:iso(now),periods},now);
a.equal(normalize([period(time('12',24),time('18',24))]).christmas,'not-yet');
a.equal(normalize([period(time('06'),time('18'))]).christmas,'partial');
a.equal(normalize([period(time('06'),time('18'),'Chance Snow Showers')]).christmas,'snow');
a.equal(normalize([period(time('18',24),time('06')),period(time('06'),time('18')),period(time('18'),time('06',26))]).christmas,'no-snow');
a.equal(normalize([period(time('18',24),time('06'),'Snow'),period(time('06'),time('18')),period(time('18'),time('06',26))]).christmas,'partial');
a.throws(()=>normalizeNws(ny,{updateTime:'2026-12-19T00:00:00Z',periods:[]},now),/stale/);
const snow=fs.readFileSync('dist/snowfall-christmas-cards/index.html','utf8');
const html=fs.readFileSync('dist/christmas-snow-forecast/index.html','utf8');
a.match(snow,/<h1>Animated Christmas Cards <em>with Falling Snow<\/em><\/h1>/);
a.match(snow,/href="\/christmas-snow-forecast\/"/);
a(!snow.includes('id="wx-city"')&&!snow.includes('id="daily-edition"'));
a.match(html,/<h1 id="wx-title">Will it snow on Christmas\?<\/h1>/);
a.match(html,/href="https:\/\/animatedxmascards\.com\/christmas-snow-forecast\/"/);
a.match(html,/href="\/snowfall-christmas-cards\/#studio" id="wx-open"/);
a.match(html,/<label for="wx-city">Christmas Day Snow Forecast by City<\/label>/);
a.match(html,/>Send a Snowy Christmas Card<\/a>/);
a.match(snow,/Check Your City’s Christmas Snow Forecast/);
const resultOrder=['wx-title','wx-quick-answer','wx-city','wx-christmas','wx-target','wx-stamp','wx-refresh','wx-open','daily-edition'];
for(let i=1;i<resultOrder.length;i++){
 const index=id=>html.indexOf('id="'+id+'"');
 a(index(resultOrder[i-1])>=0&&index(resultOrder[i-1])<index(resultOrder[i]),'city, result and issuance precede the paper');
}
a.equal((html.match(/<option value=/g)||[]).length,weatherCities.length);
const js=fs.readFileSync('dist'+html.match(/src="([^"]+christmas-weather[^"]+)"/)[1],'utf8');
a.match(js,/location.hash.startsWith\('#card='\)\)\{post.hidden=true;return;\}/);
a.equal(fs.existsSync('dist/weather/latest.json'),true);
console.log('Weather desk: complete/partial/missing forecast, source freshness, six cities, local Christmas midnight, annual rollover and private-card exclusion.');
const {weatherWink}=require('../src/christmas-weather-core.cjs');
a.match(weatherWink({cities:{denver:{christmas:'not-yet'}}}),/refuse to RSVP/);
a.match(weatherWink({cities:{denver:{christmas:'snow'}}}),/guest list/);
a.match(html,/data-wx-ink="mono" aria-pressed="true"/);
a.match(html,/data-wx-ink="color" aria-pressed="false"/);
a.match(js,/north-pole-paper-ink/);
const prints=JSON.parse(html.match(/data-prints="([^"]+)"/)[1].replaceAll('&quot;','"'));
a.equal(new Set(prints.map(p=>p.src)).size,18);
a.equal(prints.filter(p=>p.grumpy).length,7);
for(const print of prints){
 a(print.alt&&print.caption);
 a(fs.statSync('dist'+print.src).size<400000);
}
a.match(html,/A laughing goose leads/);
a.match(snow,/Snow falls over a pink carousel, twinkling Christmas tree and lamplit city street/);

const {isChristmasForecastSeason,validForecastPeriod}=require('../src/christmas-weather-core.cjs');
const seattle=weatherCities.find(city=>city[0]==='seattle');
const pacific=seattle[2];
const endOfEast=Date.parse('2026-12-26T05:01:00Z');
a.equal(isChristmasForecastSeason(endOfEast,east),false);
a.equal(isChristmasForecastSeason(endOfEast,pacific),true);
a.equal(isChristmasForecastSeason(Date.parse('2026-12-26T08:00:00Z'),pacific),false);
const issueCreated=Date.parse('2026-12-18T05:51:07Z');
const afterMidnight=Date.parse('2026-12-18T08:01:00Z');
const localPeriod=(end)=>period('2026-12-17T18:00:00-08:00',end,'Light Rain');
const ended=normalizeNws(seattle,{updateTime:iso(issueCreated),periods:[localPeriod('2026-12-18T00:00:00-08:00')]},issueCreated);
const overnight=normalizeNws(seattle,{updateTime:iso(issueCreated),periods:[localPeriod('2026-12-18T06:00:00-08:00')]},issueCreated);
a.equal(validForecastPeriod(ended.today,afterMidnight,pacific),false);
a.equal(validForecastPeriod(overnight.today,afterMidnight,pacific),true);
a.equal(validForecastPeriod({description:'Legacy snapshot'},afterMidnight,pacific),false);

(async()=>{
 const vm=require('node:vm');
 const {startTime,endTime,...undated}=overnight.today;
 const verifiedIssue={version:1,edition:'2026-12-18',publishedAt:iso(issueCreated),
  heading:'Fixture issue',lead:'Fixture report',briefs:[],
  cities:{seattle:{...overnight,today:undated}}};
 const core=fs.readFileSync('src/christmas-weather-core.cjs','utf8')+'\n'+fs.readFileSync('src/christmas-hourly.js','utf8');
 async function desk({now,issues,livePeriods=[],fail=false,manualFetch,href}){
  const calls=[],before=[],els=new Map();
  const elem=()=>({children:[],events:{},dataset:{},querySelectorAll:()=>[],querySelector:()=>null,
   replaceChildren(){this.children=[]},append(...args){this.children.push(...args)},setAttribute(name,val){this[name]=val},
   addEventListener(name,fn){this.events[name]=fn}});
  const get=id=>{if(!els.has(id))els.set(id,elem());return els.get(id)};
  get('wx-city').value='seattle';
  get('wx-scene').dataset.prints=JSON.stringify(prints);
  const Clock=class extends Date{static now(){return now}};
  vm.runInNewContext(core+'\n'+fs.readFileSync('src/christmas-weather.js','utf8'),{
   document:{querySelector:()=>get('weather'),getElementById:get,createElement:elem,addEventListener(){},hidden:false},
   Date:Clock,location:{hash:'',href,pathname:'/christmas-snow-forecast/',origin:'https://animatedxmascards.com'},history:{replaceState(){}},window:{},AbortSignal,URL,setInterval(fn,ms){before.push([fn,ms])},
   async fetch(input,options){const url=String(input);calls.push(url);
    if(options.cache==='no-store'&&manualFetch)return manualFetch(url);
    if(url.includes('latest.json'))return {ok:true,json:()=>issues};
    if(fail)return {ok:false};
    if(url.includes('/points/'))return {ok:true,json:()=>({properties:{forecast:'https://api.weather.gov/gridpoints/SEW/124,68/forecast'}})};
    return {ok:true,json:()=>({properties:{updateTime:iso(now),periods:livePeriods}})};
   }
  });
  const flush=()=>new Promise(resolve=>setImmediate(resolve));
  await flush();
  return {calls,get,async advance(at){now=at;before.find(([,ms])=>ms===15000)[0]();await flush()}};
 }
 const asOf=Date.parse('2026-12-24T22:00:00Z');
 const full=Array.from({length:40},(_,i)=>period(iso(asOf+i*3600000),iso(asOf+(i+1)*3600000),
  [17,18,19,24].includes(i)?'Chance Rain And Snow':'Cloudy'));
 let outage=false,delayed;
 const response=body=>({ok:true,json:()=>body});
 function manualFetch(url){
  if(outage)return {ok:false};
  if(url.includes('/points/'))return response({properties:{forecastHourly:'https://api.weather.gov/forecast/hourly',observationStations:'https://api.weather.gov/stations'}});
  if(url.endsWith('/stations'))return response({features:[{properties:{name:'Nearby station',stationIdentifier:'KBFI'}}]});
  if(url.endsWith('/observations/latest'))return response({properties:{timestamp:iso(asOf-60000),textDescription:'Light Rain',temperature:{unitCode:'wmoUnit:degC',value:0}}});
  a(url.endsWith('/forecast/hourly'));
  if(delayed)return delayed;
  return response({properties:{updateTime:iso(asOf),periods:full}});
 }
 const realtime=await desk({now:asOf,issues:null,fail:true,manualFetch});
 const widget=id=>realtime.get('wx-'+id);
 const click=id=>widget(id).events.click();
 a.equal(widget('christmas').textContent,'The forecast is temporarily unavailable.');
 await click('refresh');
 a.equal(widget('condition').textContent,'Light Rain · 32°F');
 a.match(widget('observed').textContent,/PST.*Nearby station/);
 a.equal(widget('christmas').textContent,'Snow is possible on Christmas Day in Seattle.');
 a.equal(widget('hours').children.length,24);
 a.match(widget('timing').textContent,/Dec 25 7 AM–10 AM, Dec 25 2 PM–3 PM/);
 a.equal(widget('stamp').textContent,'NWS updated Dec 24, 2026, 2:00 PM PST');
 click('next-day');a.equal(widget('next-day')['aria-pressed'],'true');
 a.match(widget('timing').textContent,/Dec 25 7 AM–10 AM\.$/);
 await click('refresh');a.equal(widget('refresh-note').textContent,'No newer report yet.');
 a.equal(realtime.calls.filter(url=>url.endsWith('/observations/latest')).length,2,'manual refresh bypasses the automatic cache');
 outage=true;
 await click('refresh');
 a.match(widget('stamp').textContent,/Last NWS update/);
 a.match(widget('refresh-note').textContent,/unavailable.*last verified/);
 a.equal(widget('hours').children.length,24,'do not erase the last good hourly data');
 outage=false;
 let release;
 delayed=new Promise(resolve=>{release=resolve});
 // A live station result can arrive before the hourly grid, or vice versa.
 const turn=()=>new Promise(resolve=>setImmediate(resolve));
 let slowStation=false, releaseStation, stationAge=60, stamp=asOf;
 const gated=await desk({now:asOf,issues:null,fail:true,manualFetch(url){
  if(url.endsWith('/observations/latest')){
   if(slowStation)return new Promise(resolve=>{releaseStation=resolve});
   return response({properties:{timestamp:iso(asOf-stationAge*1000),textDescription:'Light Snow'}});
  }
  if(url.endsWith('/forecast/hourly')&&!delayed)
   return response({properties:{updateTime:iso(stamp),periods:full}});
  return manualFetch(url);
 }});
 const field=id=>gated.get('wx-'+id);
 const update=()=>field('refresh').events.click();
 const stationFirst=update();
 await turn();
 a.equal(field('refresh').disabled,true);
 a.equal(field('condition').textContent,'Light Snow');
 a.equal(field('live').hidden,false);
 a.equal(field('hourly').hidden,true);
 release(response({properties:{updateTime:iso(stamp),periods:full}}));
 await stationFirst;
 delayed=null;
 slowStation=true;
 stamp+=120000;
 const hourlyFirst=update();
 await turn();
 a.equal(field('refresh').disabled,true);
 a.match(field('hour-stamp').textContent,/2:02 PM PST/);
 a.equal(field('hours').children.length,24);
 field('hours').scrollLeft=280;
 releaseStation({ok:false});
 await hourlyFirst;
 a.equal(field('hours').scrollLeft,280,'a late station response must not reset the timeline');
 a.match(field('refresh-note').textContent,/Unable to refresh/);
 a.equal(field('condition').textContent,'Light Snow');
 slowStation=false;
 stamp=asOf;
 stationAge=120;
 await update();
 a.match(field('hour-stamp').textContent,/2:02 PM PST/,'ignore superseded weather reports');
 a.match(field('observed').textContent,/1:59 PM PST/);
 await gated.advance(asOf+3600000);
 a.match(field('today').textContent,/3:00/);
 await gated.advance(asOf+3*3600000);
 a.match(field('observed').textContent,/Last observation/);
 await gated.advance(asOf+7*3600000);
 a.match(field('condition').textContent,/unavailable/);
 a.equal(field('observed').textContent,'');
 // An old city's late station report must not touch the newly selected city.
 slowStation=true;
 const obsolete=update();
 await turn();
 field('city').value='chicago';
 field('city').events.change();
 releaseStation(response({properties:{timestamp:iso(asOf+7*3600000),textDescription:'Wrong city'}}));
 await obsolete;
 a.equal(field('live').hidden,true);
 a.doesNotMatch(field('condition').textContent,/Wrong city/);
 // A stale nearby station should yield to a fresher one in the same area.
 const alternative=await desk({now:asOf,issues:null,fail:true,manualFetch(url){
  if(url.endsWith('/stations'))return response({features:['KBFI','KSEA'].map(id=>({properties:{stationIdentifier:id,name:id}}))});
  if(url.includes('KBFI/'))return response({properties:{timestamp:iso(asOf-4*3600000),textDescription:'Cloudy'}});
  if(url.includes('KSEA/'))return response({properties:{timestamp:iso(asOf-300000),textDescription:'Light Snow'}});
  return manualFetch(url);
 }});
 await alternative.get('wx-refresh').events.click();
 a.match(alternative.get('wx-observed').textContent,/KSEA/);
 a.equal(alternative.get('wx-condition').textContent,'Light Snow');
 // Switching back to an out-of-window city should still show the next 24 hours.
 const early=await desk({now:asOf,issues:null,fail:true,manualFetch(url){
  if(url.endsWith('/forecast/hourly'))return response({properties:{updateTime:iso(asOf),periods:full.slice(0,8)}});
  return manualFetch(url);
 }});
 const earlyGet=id=>early.get('wx-'+id);
 await earlyGet('refresh').events.click();
 a.equal(earlyGet('next-day')['aria-pressed'],'true');
 for(const city of ['chicago','seattle']){
  earlyGet('city').value=city;
  earlyGet('city').events.change();
  await turn();
 }
 a.equal(earlyGet('hours').children.length,8);
 a.equal(earlyGet('next-day')['aria-pressed'],'true');
 delayed=new Promise(resolve=>{release=resolve});
 const slow=click('refresh');
 a.equal(widget('refresh').disabled,true);
 widget('city').value='new-york';
 const changed=widget('city').events.change();
 a(!widget('christmas').textContent.includes('Seattle'));
 a.equal(widget('live').hidden,true);
 a.equal(widget('hours').children.length,0);
 release(response({properties:{updateTime:iso(asOf),periods:full}}));
 await Promise.all([slow,changed]);
 a.equal(widget('christmas').textContent,'The forecast is temporarily unavailable.');
 a.match(widget('target').textContent,/New York/);
 a.equal(widget('refresh').disabled,false);
 const dry=await desk({now:asOf,issues:null,livePeriods:full.map(p=>({...p,shortForecast:'Sunny'}))});
 a.equal(dry.get('wx-christmas').textContent,'The current forecast doesn’t show snow on Christmas Day.');
 const some=await desk({now:asOf,issues:null,livePeriods:[full[12]]});
 a.match(some.get('wx-christmas').textContent,/still unclear/);
 a.equal(some.get('wx-coverage').hidden,false);

 const picture=async(city,now)=>(await desk({now,issues:verifiedIssue,fail:true,href:'https://animatedxmascards.com/?city='+city})).get('wx-print-art').src;
 const daily=await Promise.all(weatherCities.map(([key])=>picture(key,afterMidnight)));
 a.equal(new Set(daily).size,6);
 a.notEqual(await picture('seattle',afterMidnight+86400000),daily[5]);
 const shared=await desk({now:afterMidnight,issues:verifiedIssue,fail:true,href:'https://animatedxmascards.com/christmas-snow-forecast/?city=seattle&ink=color'});
 a.equal(shared.get('weather').dataset.ink,'color');
 a.match(shared.get('wx-clock-zone').textContent,/Seattle/);
 const p0=period('2026-12-18T00:00:00-08:00','2026-12-18T06:00:00-08:00','Clear');
 p0.probabilityOfPrecipitation.value=0;
 const current=await desk({now:afterMidnight,issues:verifiedIssue,livePeriods:[p0,period('2026-12-18T06:00:00-08:00','2026-12-18T18:00:00-08:00','Partly Sunny')]});
 a(current.calls.some(url=>url.includes('/points/')),'untimed editions must use NWS fallback');
 a.equal(current.get('wx-scene').dataset.mood,'no-snow');
 a.match(current.get('wx-print-art').src,/grumpy-/);
 a.match(current.get('wx-today').textContent,/Clear.*0% chance.*Dec 18/);
 a.doesNotMatch(current.get('wx-today').textContent,/Light Rain|Today:/);
 await current.advance(Date.parse('2026-12-18T14:01:00Z'));
 a.match(current.get('wx-today').textContent,/Partly Sunny/);
 const unavailable=await desk({now:afterMidnight,issues:verifiedIssue,fail:true});
 a.equal(unavailable.get('wx-scene').dataset.mood,'waiting');
 a.match(unavailable.get('wx-today').textContent,/unavailable/);
 a.match(unavailable.get('wx-christmas').textContent,/not yet in the forecast window/);
 const holiday=await desk({now:endOfEast,issues:null,livePeriods:[period('2026-12-25T18:00:00-08:00','2026-12-26T00:00:00-08:00','Snow')]});
 a.match(holiday.get('wx-christmas').textContent,/Snow is possible on Christmas Day in Seattle/);

 a.equal(holiday.get('wx-scene').dataset.mood,'snow');
 a.doesNotMatch(holiday.get('wx-print-art').src,/grumpy-/);
 a.equal(holiday.get('wx-holiday').hidden,false);
 await holiday.advance(Date.parse('2026-12-26T08:01:00Z'));
 a.match(holiday.get('wx-christmas').textContent,/not yet in the forecast window/);
 a.equal(holiday.get('wx-holiday').hidden,true);
 console.log('Weather desk UI: legacy/expired periods, fallback and failure, zero precipitation, and Seattle’s local holiday rollover.');
})().catch(err=>{console.error(err);process.exitCode=1});
