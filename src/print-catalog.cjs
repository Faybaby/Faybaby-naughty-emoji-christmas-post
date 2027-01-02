'use strict';
// Artwork IDs are stable in shared links. Array positions in a box or a filter are not.
const covers=require('./covers.json');
const {patterns}=require('./spring.cjs');
const {difficulties,folds}=require('./spring-patterns.cjs');
const {sheep:[leadRam]}=require('./holidays/paper.cjs');
const {seasonalPatterns}=require('../public/spring-paper/studio/seasonal-patterns.js');
const {printChoices:topicChoices,openingPresets}=require('./occasion-pages.cjs');
// Keep all previously published ?collection=&print= numbers stable. These extra
// gallery editions let each design open to a different illustration.
const galleryEditions={self:[135,136],santa:[57]};
const printChoices=Object.fromEntries(Object.entries(topicChoices).map(([key,prints])=>
 [key,prints.concat((galleryEditions[key]||[]).map(image=>{
  const index=covers.findIndex(c=>c.image===image);
  return [covers[index].id,index];
 }))]
));
const {hero,editions}=require('./holidays/gallery.cjs');
const personal={
 thanks:['Thank you','感谢'],self:['For myself','写给自己'],santa:['Dear Santa','圣诞老人']
};
const occasions={
 all:['All occasions','所有场合'],...Object.fromEntries(editions.map(card=>[card.occasion,card.event])),
 christmas:['Christmas','圣诞节'],lunar:['Spring Festival','春节'],...personal
};
const recipients={
 all:['Anyone','所有人'],bestie:['A friend','朋友'],family:['Family','家人'],lover:['My partner','爱人'],
 coworker:['A colleague','同事'],self:['Myself','自己'],santa:['Santa Claus','圣诞老人']
};
function print(image,zh,recipients,keywords='',occasion='christmas'){
 const index=covers.findIndex(row=>row.image===image);
 const cover=covers[index];
 const print=printChoices[occasion]?.findIndex(([,i])=>i===index);
 const roles=recipients.split(' ');
 const query=new URLSearchParams({from:'gallery'});
 if(occasion==='christmas'){
  query.set('preset',roles[0]);
  query.set('edition','art-'+image);
 }else{
  if(!(print>=0))throw Error('Missing print '+image+' in '+occasion);
  query.set('collection',occasion);
  query.set('print',print);
  const sample=openingPresets[occasion].findIndex(sample=>sample.role===roles[0]);
  if(sample>=0)query.set('example',sample);
 }
 return {id:'art-'+image,image,occasion,roles,keywords,name:[cover.name,zh],src:'/art/'+image+'.webp',
  url:'/christmas-cards/?'+query+'#card-maker'};
}
function paper(pattern,recipients,keywords=''){
 const item=patterns[pattern]||seasonalPatterns.find(row=>row.id===pattern);
 const occasion=item.theme||'lunar';
 const source=occasion==='lunar'?'print':'seasonal';
 return {id:'fold-'+pattern,pattern,occasion,tier:difficulties[pattern],folds:folds[pattern],roles:recipients.split(' '),keywords,name:[item.en,item.zh],
  src:'/spring-paper/'+source+'/'+item.slug+'.webp',url:'/#start='+pattern};
}
const winter=[
 print(43,'雪山与鹿','family bestie coworker','winter deer forest tartan 森林 格纹'),
 print(61,'月下心愿','bestie lover family coworker self','fox winter stars moon 冬夜 狐狸 星月'),
 print(124,'冬夜旋律','lover coworker','christmas tree gold 红色 圣诞树')
];
const paperCuts=[
 {id:'fold-'+leadRam.id,pattern:leadRam.id,occasion:'lunar',roles:['family','coworker','bestie','lover'],
  name:[leadRam.en,leadRam.zh],tier:leadRam.tier,folds:2,src:leadRam.preview,url:'/chinese-new-year-cards/#sheep',
  keywords:'2027 chinese zodiac year of the goat sheep 羊年 中国生肖 如意'},
 paper(0,'family bestie lover','red wings butterflies 蝴蝶'),
 paper(5,'family coworker bestie','fish prosperity 鱼'),
 paper(11,'family coworker','luck fu 福气'),
 paper(3,'family bestie coworker','lantern 灯笼'),
 paper(12,'family coworker','peony flower flowers 牡丹花'),
 paper(6,'lover','love heart 心 爱情'),
 paper(2,'family bestie','rabbit bunny 兔子'),
 paper(9,'bestie family','butterflies reunion 蝴蝶'),
 paper(13,'family coworker','lattice window 窗花'),
 paper(1,'lover family bestie','blossom flower 梅花'),
 paper(7,'bestie coworker','snowflake winter 雪花'),
 paper(4,'lover family bestie','love wedding marriage 婚礼 双喜'),
 paper(8,'family bestie coworker','lotus flower 莲花'),
 {...paper(10,'family coworker bestie','2027 chinese zodiac sheep ram lamb year of the goat 中国生肖 羊年'),name:['Bell lamb','铃铛羊']}
];
const originals=[
 print(47,'惊喜来啦','bestie family coworker','gift box kitten black cat 礼物 猫','thanks'),
 print(54,'胡桃夹子','family coworker lover bestie','christmas ballet soldier nutcracker 圣诞 士兵 芭蕾'),
 print(139,'小驯鹿','family bestie lover','rudolph reindeer bells 鹿 铃铛'),
 print(56,'金色驯鹿','lover family coworker','deer gold blue winter 雪 鹿'),
 print(155,'寄给圣诞老人','santa','letter mail north pole 信 北极','santa'),
 print(49,'喵星圣诞','bestie lover','kitten pet cat yellow tree 猫 圣诞树'),
 print(154,'长青','self','quiet ribbon tree 圣诞树','self'),
 print(44,'圣诞故事书','family coworker bestie','horse red gold 马 金色'),
 print(55,'一份小小的快乐','coworker family bestie','trumpet music 喇叭 音乐'),
 print(137,'围巾小狐','lover bestie','fox red scarf winter snow 狐狸 围巾 雪'),
 print(60,'圣诞乐队','coworker bestie family','trumpet black kitten music cat 猫 喇叭'),
 print(135,'树懒的假期','self','sloth candy cane rest 拐杖糖 树懒 休息','self'),
 print(126,'瞌睡小猫','bestie lover','kitten sleepy cat winter 睡觉 小猫'),
 print(157,'甜蜜圣诞','santa','gingerbread cookies 姜饼人','santa'),
 print(50,'点亮圣诞','lover bestie family','cat orange black pet kitten ornament 黑猫 宠物'),
 print(59,'可可泡澡','bestie family','black cat kitten hot chocolate 猫 可可'),
 print(132,'圣诞大鹅','coworker bestie','scarf christmas ornament bird 围巾 鸟'),
 print(58,'滑冰小猫','bestie lover','skate skating black cat pet 猫 滑冰'),
 print(52,'开车回家','family bestie coworker','winter snow car 圣诞树 汽车','thanks'),
 print(53,'雪山小屋','bestie family coworker','lodge snow mountains 雪山 小屋','thanks'),
 print(46,'节日格纹','coworker family bestie lover self','gold red plaid 金色 格纹'),
 print(133,'暖暖相拥','lover family bestie','hamster gift present 仓鼠 礼物'),
 print(136,'北极熊的朋友','self','polar bear robin snow 熊 小鸟 雪','self'),
 print(57,'圣诞投递员','santa','black cat mail letter postbox 黑猫 信 圣诞','santa'),
 print(125,'一棵红杉','lover coworker family','red tree vintage 圣诞树'),
 print(62,'圣诞特快','family coworker','steam train winter snow 火车 冬天')
];
// Previously saved folding designs live in the Saved view only.
const archived=[14,15,16,17,18,19].map(id=>paper(id,'family bestie lover coworker'));
// Keep nearby prints together even before the interactive gallery starts.
// Group by the stable occasion key, never a translated name or a URL prefix.
function collections(items){
 const byOccasion=new Map();
 for(const card of items){
  if(!byOccasion.has(card.occasion))byOccasion.set(card.occasion,[]);
  byOccasion.get(card.occasion).push(card);
 }
 return Array.from(byOccasion,([key,cards])=>({
  key,cards,band:Object.hasOwn(personal,key)?'notes':cards.length>1?'holidays':'singles'
 }));
}
const illustrated=collections([...editions,...originals,...winter]);
const bands=['holidays','singles','notes'];
const drawn=bands.flatMap(band=>illustrated.filter(group=>group.band===band).flatMap(group=>group.cards));
const galleries={drawn,paper:paperCuts};
const selection=drawn.filter(card=>!hero.includes(card)).concat(paperCuts);
module.exports={hero,selection,galleries,collections,archived,occasions,recipients,printChoices};
