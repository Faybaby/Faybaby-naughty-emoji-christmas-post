'use strict';
// Reuse the existing US calendar for subsequent editions of the sidebar and
// directory. The original 2027 navigation also includes the next inauguration.
const {calendar}=require('../holiday-clock.js');
const schedule=require('../holidays/feature.cjs').schedule();
const data=require('./dates.json');
const usTopics={},usDates={};
for(const {id,name,date,sunset,tentative,lead} of schedule.events){
 usTopics[id]={name,month:date.length===2,sunset,tentative,lead};
 usDates[id]=Array(data.last-data.first+1).fill('')
}
for(let year=data.first;year<=data.last;year++){
 const {list}=calendar(new Date(year,5,1,12),schedule);
 for(const {cycle,id,start,end,month} of list){
  if(cycle!==year)continue;
  const date=new Date(start*86400000).toISOString().slice(5,10).replace('-','');
  const part=date+(month||end===start?'':'/'+(end-start+1));
  const i=year-data.first;
  usDates[id][i]=[usDates[id][i],part].filter(Boolean).join(',')
 }
}
module.exports={...data,calendars:{...data.calendars,US:usDates},edition:schedule.year,usTopics};
