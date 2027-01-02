'use strict';
// Calendar keys refer to the visitor's civil date. UTC is used only to
// number those dates, never to decide what day it is in the browser.
const HolidayClock=(()=>{
 const day=(year,month,date)=>Date.UTC(year,month-1,date)/86400000;
 const today=now=>day(now.getFullYear(),now.getMonth()+1,now.getDate());
 const weekday=(year,month,dow,n)=>{
  const first=n<0?day(year,month+1,0):day(year,month,1);
  const start=new Date(first*86400000).getUTCDay();
  return n<0?first-(start-dow+7)%7:first+(dow-start+7)%7+7*(n-1)
 };
 // Outside the published calendar, carry forward only dates with a known
 // recurrence. In particular, never roll a lunar date into the next year.
 const nth={
  'mlk-day':[1,1,3],'presidents-day':[2,1,3],'teacher-appreciation-day':[5,2,1],
  'arbor-day':[4,5,-1],'mothers-day':[5,0,2],'armed-forces-day':[5,6,3],
  'memorial-day':[5,1,-1],'fathers-day':[6,0,3],'parents-day':[7,0,4],
  'labor-day':[9,1,1],'indigenous-peoples-day':[10,1,2],'columbus-day':[10,1,2],
  thanksgiving:[11,4,4]
 };
 function easter(y){
  const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4;
  const f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30;
  const i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451);
  return day(y,3,h+l-7*m+22)
 }
 const offsets={'mardi-gras':-47,'ash-wednesday':-46,'palm-sunday':-7,'good-friday':-2,easter:0};
 // Civil dates for US greetings, in order from 2026. The published edition
 // overrides this table. Jewish observances start at sundown. Local dates
 // of Ramadan and the two Eids are estimates, just as in the US edition.
 const movable={
  lunar:'0217 0206 0126 0213 0203 0123 0211',
  ramadan:'0218 0208 0128 0116 0106,1226 1215 1204',
  'eid-al-fitr':'0320 0310 0227 0215 0205 0125 0114',
  holi:'0304 0322 0311 0301 0320 0309 0327',
  passover:'0401 0421 0410 0330 0417 0407 0326',
  'orthodox-easter':'0412 0502 0416 0408 0428 0413 0502',
  'eid-al-adha':'0527 0517 0505 0425 0414 0403 0323',
  'mid-autumn-festival':'0925 0915 1003 0922 0912 1001 0919',
  'rosh-hashanah':'0911 1001 0920 0909 0927 0917 0905',
  'yom-kippur':'0920 1010 0929 0918 1006 0926 0914',
  diwali:'1108 1028 1017 1105 1026 1114 1102',
  hanukkah:'1204 1224 1212 1201 1220 1209 1127'
 };
 function starts(e,y,edition){
  if(e.date.length===10)return +e.date.slice(0,4)===y?day(...e.date.split('-').map(Number)):null;
  if(y!==edition){
   if(movable[e.id]){
    const encoded=movable[e.id].split(' ')[y-2026];
    return encoded?encoded.split(',').map(s=>day(y,+s.slice(0,2),+s.slice(2))):null
   }
   if(nth[e.id])return weekday(y,...nth[e.id]);
   if(e.id in offsets)return easter(y)+offsets[e.id];
   if(e.id==='grandparents-day')return weekday(y,9,1,1)+6;
   if(e.id==='native-american-heritage-day')return weekday(y,11,4,4)+1;
   if(e.id==='election-day')return weekday(y,11,1,1)+1;
   if(e.id==='administrative-professionals-day')return weekday(y,4,6,-1)-3;
  }
  return day(y,e.month,+e.date.slice(3)||1)
 }
 const lengths={'day-of-the-dead':2,hanukkah:9,passover:9,'rosh-hashanah':3,'yom-kippur':2,kwanzaa:7};
 function calendar(now,{events,year}){
  const y=now.getFullYear(),date=today(now),list=[];
  for(const cycle of [y-1,y,y+1])for(const e of events){
   const result=starts(e,cycle,year);
   if(result===null)continue;
   const month=e.date.length===2;
   for(const start of Array.isArray(result)?result:[result]){
    const end=month?day(cycle,e.month+1,0):start+(lengths[e.id]||1)-1;
    list.push({...e,start,end,month,cycle})
   }
  }
  // The second Ramadan of 2030 runs into the following January.
  for(const month of list.filter(e=>e.id==='ramadan')){
   const eid=list.find(e=>e.id==='eid-al-fitr'&&e.start-month.start>=28&&e.start-month.start<=31);
   month.end=eid?eid.start-1:month.start+28
  }
  list.sort((a,b)=>a.start-b.start||Number(a.month)-Number(b.month));
  const active=list.filter(e=>e.start<=date&&date<=e.end);
  // A dated celebration wins over an overlapping month or one already under
  // way. Keep the others accessible even on dates shared by several holidays.
  const next=list.find(e=>e.start>date);
  // Give people time to make and send a card. For example, Christmas
  // Eve should not displace Christmas artwork for all of December.
  const approaching=list.find(e=>e.start>date&&e.start-date<=e.lead);
  const current=active.find(e=>e.start===date&&!e.month)
   ||active.find(e=>e.start===date)||approaching||active.find(e=>!e.month)
   ||(next?.start-date>7&&active[0])||next;
  return {list,current,active,date,next,approaching}
 }
 function watch(refresh){
  let last,timer;
  const check=()=>{
   clearTimeout(timer);
   const now=new Date(),key=today(now);
   if(key!==last){last=key;refresh(now)}
   // Let Date choose the next local midnight, including short and long DST days.
   const midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
   timer=setTimeout(check,Math.max(250,midnight-now+50))
  };
  check();
  window.addEventListener('pageshow',check);
  window.addEventListener('focus',check);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()})
 }
 return {calendar,watch};
})();
if(typeof module!=='undefined')module.exports=HolidayClock;
