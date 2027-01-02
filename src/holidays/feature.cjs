'use strict';
const {events,year,sunsets,tentative}=require('./calendar.cjs');
const {available}=require('./covers.cjs');
const {palettes}=require('./print.cjs');
const {occasionSheet,sheep:[leadRam]}=require('./paper.cjs');
const specials={
 lunar:['fold-'+leadRam.id,'fold-0','fold-3'],
 christmas:['art-54','art-139','art-56']
};
// Only refer to published catalogue IDs. Do not duplicate URLs or include
// discontinued drawings in the dated front window.
const leadDays={'new-year':6,lunar:21,christmas:28};
function schedule(){
 return {year,events:events.map(e=>{
  const picks=available(e).map(i=>'holiday-'+e.id+'-'+(i+1));
  const prints=specials[e.id]||picks;
  const [stock,ink]=palettes[e.palette];
  return {id:e.id,month:e.month,date:e.date,name:[e.en,e.zh],path:e.path,prints,lead:prints.length?(leadDays[e.id]??14):0,
   colors:ink.startsWith('#f')?[stock,ink]:[ink,stock],
   ...(!prints.length?{cut:occasionSheet(e.id).preview}:{}),
   wish:e.notes[0],text:prints.length?e.description:e.notes[0],lettering:e.lettering.split('/'),
   ...(sunsets.has(e.id)?{sunset:true}:tentative.has(e.id)?{tentative:true}:{})};
 })};
}
module.exports={schedule};
