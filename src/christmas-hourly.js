// A station report describes observed conditions. Only forecast periods can
// describe future snow. Both use the selected city's clock, not the browser's.
function hourlyOutlook(city,properties,now){
 const periods=(properties?.periods||[]).filter(p=>{
  const duration=Date.parse(p.endTime)-Date.parse(p.startTime);
  return duration>0&&duration<=3600000&&Date.parse(p.endTime)>now&&
   typeof p.shortForecast==='string'&&p.shortForecast.trim()&&p.shortForecast.length<220;
 });
 const row=normalizeNws(city,{...properties,periods},now);
 const hours=periods.map(({startTime,endTime,shortForecast,temperature,temperatureUnit,probabilityOfPrecipitation})=>({
  startTime,endTime,shortForecast,temperature,temperatureUnit,probabilityOfPrecipitation,
  start:Date.parse(startTime),end:Date.parse(endTime),
  temp:Number.isFinite(temperature)&&['F','C'].includes(temperatureUnit)?temperature+'°'+temperatureUnit:'',
  snow:/\b(?:snow(?!\s+level)|flurries|blizzard)\b/i.test(shortForecast)
 })).sort((a,b)=>a.start-b.start);
 return {...row,hours};
}
function snowIntervals(hours){
 const ranges=[];
 for(const p of hours){
  if(!p.snow)continue;
  const last=ranges[ranges.length-1];
  if(last&&last.end===p.start)last.end=p.end;
  else ranges.push({start:p.start,end:p.end});
 }
 return ranges;
}
function stationReport(station,properties,now){
 const at=Date.parse(properties?.timestamp);
 if(!Number.isFinite(at)||at>now+600000||now-at>6*3600000)return null;
 const t=properties.temperature;
 const degrees=Number.isFinite(t?.value)&&t.qualityControl!=='X'?
  t.unitCode?.endsWith(':degC')?t.value*9/5+32:t.unitCode?.endsWith(':degF')?t.value:null:null;
 const description=typeof properties.textDescription==='string'?properties.textDescription.trim():'';
 const conditions=[description,degrees==null?'':Math.round(degrees)+'°F'].filter(Boolean).join(' · ');
 return conditions?{at,station,conditions}:null;
}
