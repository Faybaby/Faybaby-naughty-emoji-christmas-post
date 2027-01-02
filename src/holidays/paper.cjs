'use strict';
const {fold}=require('./folds/index.cjs');
const {subjects,byScene,priorScenes,occasions}=require('./folds/library.cjs');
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
const {slugs:springCuts}=require('../spring-patterns.cjs');
const sceneSheets=Object.fromEntries(Object.entries(byScene).map(([scene,key])=>{
 if(typeof key==='number')return [scene,{id:key,preview:'/spring-paper/print/'+springCuts[key]+'.webp'}];
 const {id,preview}=byKey[key];
 return [scene,{id,preview}]
}));
const changedScenes=Object.fromEntries(Object.keys(priorScenes).filter(k=>priorScenes[k]!==byScene[k]).map(k=>{
 const {id,preview}=byKey[priorScenes[k]];
 return [k,{id,preview}]
}));
const atlas=require('../landmarks/catalog.cjs');
const landmarks={
 en:'Paper Landmarks',zh:'纸上环游',route:atlas.path,ids:atlas.list.map(([k])=>byKey[k].id),
 views:Object.fromEntries(atlas.list.map(([k,,,en,zh,cell])=>[byKey[k].id,[cell,en,zh]])),
 edition:true,single:true,landmarks:true,year:'POST',greeting:['见字如面','Wish you were here'],
 wishes:[['把这座城折起来寄给你。下一次，我们一起去看吧。','I folded a little piece of this city for you. Let’s see it together one day.'],
  ['路过好看的风景，总想起你。','Every beautiful view makes me think of you.'],
  ['翻过山，越过海，寄一张小小的问候。','Across the mountains and over the sea, a little hello from me.']]
};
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

// A public holiday cover is the real unfolded sheet. Order stays in sync
// with the selectable slots of its workshop, including non-consecutive IDs.
const originalFile=i=>'/spring-paper/print/'+springCuts[i]+'.svg';
// The fold number is stored in already-sent cards. Change the order here,
// never the shelf indices in library.cjs. #10 is the original bell lamb.
const sheep=[
 byKey.ramRuyi,byKey.ramPearl,byKey.ramPlum,byKey.ramSun,
 byKey.ramPeach,byKey.ramBloom,byKey.ramMoon,byKey.ramStar,
 byKey.ramLotus,byKey.ramCrescent,byKey.ramDawn,
 {id:10,key:'goat',en:'Bell lamb',zh:'铃铛羊',preview:originalFile(10)}
].map(({id,key,en,zh,preview,cuts},i)=>({
 id,key,en,zh,preview,tier:2-Math.floor(i/4),
 strokes:id===10?10:cuts.reduce((total,c)=>total+1+(c.lace.match(/M/g)||[]).length,1)
}));
const flock={
 en:'Year of the Goat',zh:'羊年窗花',patterns:sheep,ids:sheep.map(m=>m.id),route:'/chinese-new-year-cards/',
 edition:true,single:true,flock:true,color:0,year:'2027',greeting:['新春快乐','Happy Lunar New Year'],
 wishes:[['把如意剪进羊角，把春天贴上窗。祝你新岁安康，万事顺意。','A little spring for your window. May the Year of the Goat bring you good health and good fortune.'],
  ['灯笼亮起来，家里就暖了。今年也要常回家吃饭。','When the lanterns glow, I think of our table at home. Here’s to more meals together this year.'],
  ['剪一朵窗花，隔着千里，跟你一起过年。','Though we’re miles apart, we can welcome the new year under the same moon.']]
};
const calendarSheets={lunar:[
 {id:sheep[0].id,preview:sheep[0].preview,theme:'flock',color:0},
 ...[0,3].map(id=>({id,preview:originalFile(id),theme:'spring',color:0}))
]};
for(const [theme,season] of Object.entries(themes)){
 const ids=season.paired?season.ids:season.ids.slice(0,1);
 calendarSheets[theme.slice(8)]=ids.map(id=>{
  const {preview,slot}=id<76?folds[id-48]:regional[id-76];
  return {id,preview,theme,color:season.color,...(slot!=null?{design:slot+1}:{})}
 })
}

function studioMetadata(){
 return 'paperSeasons.spring.files='+JSON.stringify(springCuts.map(key=>'/spring-paper/print/'+key+'.svg'))+';\n'+
  'Object.assign(paperSeasons,'+JSON.stringify({...themes,landmarks,flock})+');\nseasonalPatterns.push(...'+JSON.stringify([...portraits,...folds,...regional])+');';
}
module.exports={sheep,flock,calendarSheets,byKey,portraits,folds,regional,sceneSheets,changedScenes,landmarks,occasionSheet,themes,studioMetadata};
