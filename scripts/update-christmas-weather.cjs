const fs=require('node:fs');
const {weatherCities,localDay,normalizeNws,weatherText}=require('../src/christmas-weather-core.cjs');
const file='public/weather/latest.json';
const now=Date.now(), edition=localDay(now,'America/New_York'), date=edition.slice(5);
const allowed=date>='12-01'&&date<='12-25';
const UA='AnimatedXmasCards North Pole Weather Post (https://animatedxmascards.com)';
async function readNws(url){
 const dest=new URL(url);
 if(dest.origin!=='https://api.weather.gov')throw Error('Unexpected forecast host');
 const response=await fetch(dest,{headers:{'User-Agent':UA,Accept:'application/geo+json'},signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw Error('HTTP '+response.status);
 return response.json();
}
async function run(){
 if(!allowed){console.log('Out of publishing season');return;}
 let previous;
 try{previous=JSON.parse(fs.readFileSync(file,'utf8'));}catch{}
 if(previous?.edition===edition&&!process.argv.includes('--force')){console.log('Edition already written');return;}
 const rows=await Promise.allSettled(weatherCities.map(async city=>{
  const [, , , lat,lon]=city;
  const points=await readNws('https://api.weather.gov/points/'+lat+','+lon);
  const raw=await readNws(points.properties.forecast);
  return [city[0],normalizeNws(city,raw.properties,now)];
 }));
 const results=Object.fromEntries(rows.filter(r=>r.status==='fulfilled').map(r=>r.value));
 rows.forEach((row,i)=>{if(row.status==='rejected')console.error(weatherCities[i][1],row.reason.message);});
 const cities=Object.keys(results);
 if(!cities.length)throw Error('No verifiable NWS city forecasts; keeping the last verified edition');
 const signal=cities.filter(k=>results[k].christmas==='snow');
 const forecasted=cities.filter(k=>results[k].christmas!=='not-yet');
 const heading=signal.length?'A Christmas snow signal in the city desk':forecasted.length?'Christmas Day is entering the forecast':'Christmas Day is still outside the city forecast window';
 const changed=cities.filter(k=>previous?.cities?.[k]&&previous.cities[k].christmas!==results[k].christmas);
 const story=signal.length?signal.map(k=>results[k].name).join('; ')+' '+(signal.length===1?'has':'have')+' a Christmas Day period mentioning snow. That is a forecast, not a guarantee of snow on the ground.':
  forecasted.length?'Some city forecasts now cover part or all of December 25. Coverage varies by city, and the outlook can change before Christmas morning.':
  'The available city forecasts do not yet cover December 25. Today’s weather is available in the city desk, but it doesn’t tell us whether snow will fall on Christmas.';
 const lead=story+' '+(changed.length?'Outlook status changed since our last edition for '+changed.map(k=>results[k].name).join('; ')+'.':previous?'None of the checked cities with a prior reading changed outlook category.':'This is our first verified edition.')+' '+cities.length+' of '+weatherCities.length+' cities were verified for this edition.';
 const briefs=[...new Set([...signal,...changed,...cities])].slice(0,3).map(k=>({city:results[k].name,summary:weatherText[results[k].christmas]}));
 const issue={version:1,edition,publishedAt:new Date(now).toISOString(),heading,lead,briefs,cities:results};
 fs.mkdirSync('public/weather',{recursive:true});fs.writeFileSync(file+'.tmp',JSON.stringify(issue,null,2)+'\n');fs.renameSync(file+'.tmp',file);
 console.log('Saved '+edition+' for '+cities.length+' cities');
}
run().catch(e=>{console.error(e.message);process.exitCode=1;});
