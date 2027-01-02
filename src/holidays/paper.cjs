'use strict';
const {fold}=require('./folds/index.cjs');
const {subjects,byScene,occasions}=require('./folds/library.cjs');
const {events,year}=require('./calendar.cjs');
const {names,asset,available}=require('./covers.cjs');

// Append only. A Paper Bloom #gift records this number, independently of
// calendar order, the design's place in a gallery and the older #wish IDs.
const prints=[
 ['clock','Waltz','钟下舞会'],['calendar','Lamb','飞羊'],['cork','Cheers','开瓶'],
 ['mask','Ball','假面舞会'],
 ['loveMail','Express','情书列车'],['lovebirds','Swallows','双燕'],['heartBox','Sweets','巧克力'],
 ['shamrock','Irish jig','跳舞兔'],
 ['bunny','Parade','帽中兔'],['lily','Sunrise','晨光仙子'],['chick','Band','小鸡乐队'],
 ['jackBox','Sardine','沙丁鱼'],['fish','Violin','提琴鱼'],['moustache','Lunch','钓鱼鼠'],
 ['globe','Globe','地球与蝶'],
 ['carnations','A kiss','亲吻'],['teacup','Breakfast','送早餐'],['nest','Nest','归巢'],
 ['sailboat','Sailing','掌舵'],['fireworks','Fireworks','烟花'],
 ['diya','Firefly','小猫与灯'],['rangoli','Peacock','孔雀'],['toran','Marigold','小象接花'],
 ['jackLantern','Witch','女巫'],['blackCat','Kitten','南瓜猫'],['hauntedHouse','Manor','古堡'],
 ['pumpkinPie','A slice','南瓜派'],['hanukkiah','Candles','烛光']
];
// Original sheet IDs (two per occasion) and ink. Keep old mail readable
// and preserve the quarter-fold option alongside the new half fold.
const sheets={
 epiphany:[14,15,2],'mlk-day':[0,6,4],'black-history-month':[14,12,3],'groundhog-day':[2,7,1],
 ramadan:[3,8,4],'ash-wednesday':[0,8,5],'presidents-day':[14,7,4],
 'international-womens-day':[0,12,5],'eid-al-fitr':[3,15,3],'palm-sunday':[0,8,3],
 holi:[0,19,1],'good-friday':[0,8,5],'administrative-professionals-day':[0,12,3],
 passover:[14,19,4],'arbor-day':[0,1,3],'orthodox-easter':[17,19,0],
 'teacher-appreciation-day':[14,12,1],'cinco-de-mayo':[0,15,3],'nurses-day':[0,6,4],
 'armed-forces-day':[14,6,4],'eid-al-adha':[10,8,3],'memorial-day':[14,12,4],
 pride:[0,6,7],'flag-day':[14,15,0],juneteenth:[14,15,0],'parents-day':[0,6,0],
 'womens-equality-day':[14,9,5],'labor-day':[14,15,4],'patriot-day':[14,6,4],
 'grandparents-day':[0,6,5],'mid-autumn-festival':[2,8,2],'rosh-hashanah':[5,1,2],
 'yom-kippur':[0,8,4],'indigenous-peoples-day':[0,9,3],'columbus-day':[5,7,4],
 friendsgiving:[0,6,1],'day-of-the-dead':[0,12,1],'election-day':[14,15,4],
 'veterans-day':[14,6,4],'native-american-heritage-day':[0,9,3],
 'christmas-eve':[14,7,3],christmas:[14,7,0],kwanzaa:[3,6,3],'new-years-eve':[16,15,2],
 'inauguration-day':[14,15,4]
};
const portraits=prints.map(([key,en,zh],pos)=>{
 const e=events.find(row=>row.motifs.includes(key));
 const slot=e.motifs.indexOf(key);
 return {id:20+pos,key,en,zh,n:2,theme:'holiday-'+e.id,color:0,slot,
  cover:asset(e,slot).replace('/holiday-art/','/holiday-thumbs/'),title:names[key],
  portrait:'/spring-paper/portraits/'+key+'.svg'};
});
// Slots 20–47 are old one-piece illustrations. Keep them read-only: a
// received gift must never change its outline, number of cuts or cover.
const folds=portraits.map(({portrait,...m},pos)=>({...m,...fold(m.key,48+pos)}));
const regional=subjects.map((key,pos)=>({...fold(key,76+pos),contextual:true}));
const byKey=Object.fromEntries([...folds,...regional].map(m=>[m.key,m]));
const springCuts=require('../spring.cjs').patterns.map(p=>p.slug);
const sceneSheets=Object.fromEntries(Object.entries(byScene).map(([scene,key])=>{
 if(typeof key==='number')return [scene,{id:key,preview:'/spring-paper/print/'+springCuts[key]+'.webp'}];
 const {id,preview}=byKey[key];
 return [scene,{id,preview}]
}));
const occasionSheet=id=>byKey[occasions[id]];
const themes={};
for(const e of events){
 if(e.id==='lunar')continue;
 const slots=available(e),paired=!!slots.length;
 const legacyIds=paired?slots.map(i=>portraits.find(p=>p.key===e.motifs[i]).id):sheets[e.id].slice(0,2);
 const ids=paired?slots.map(i=>byKey[e.motifs[i]].id):
  [occasionSheet(e.id).id,legacyIds[1]];
 themes['holiday-'+e.id]={en:e.en,zh:e.zh,route:e.path,ids,legacyIds,paired,edition:true,color:paired?0:sheets[e.id][2],
  year:e.date.length>5?e.date.slice(0,4):String(year),greeting:[e.zh,e.lettering.replaceAll('/',' ')],wishes:e.notes.map(([en,zh])=>[zh,en])};
}

function studioMetadata(){
 return 'paperSeasons.spring.files='+JSON.stringify(springCuts.map(key=>'/spring-paper/print/'+key+'.svg'))+';\n'+
  'Object.assign(paperSeasons,'+JSON.stringify(themes)+');\nseasonalPatterns.push(...'+JSON.stringify([...portraits,...folds,...regional])+');';
}
module.exports={byKey,portraits,folds,regional,sceneSheets,occasionSheet,themes,studioMetadata};
