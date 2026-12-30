'use strict';
// Artwork IDs are stable in shared links. Array positions in a box or a filter are not.
const covers=require('./covers.json');
const {patterns}=require('./spring.cjs');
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
const occasions={
 all:['All cards','全部'],christmas:['Christmas','圣诞节'],'new-year':['New Year','元旦'],
 lunar:['Lunar New Year','春节'],easter:['Easter','复活节'],thanks:['Thank you','感谢'],
 self:['For myself','写给自己'],santa:['Dear Santa','圣诞老人']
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
 return {id:'fold-'+pattern,pattern,occasion,roles:recipients.split(' '),keywords,name:[item.en,item.zh],
  src:'/spring-paper/'+source+'/'+item.slug+'.webp',url:'/#start='+pattern};
}
const hero=[
 print(43,'雪山与鹿','family bestie coworker','winter deer forest tartan 森林 格纹'),
 print(61,'月下心愿','bestie lover family coworker self','fox winter stars moon 冬夜 狐狸 星月','new-year'),
 print(124,'冬夜旋律','lover coworker','christmas tree gold 红色 圣诞树')
];
const selection=[
 print(47,'惊喜来啦','bestie family coworker','gift box kitten black cat 礼物 猫','thanks'),
 paper(10,'family coworker bestie','2027 chinese zodiac sheep ram lamb 中国生肖 羊年'),
 print(54,'胡桃夹子','family coworker lover bestie','christmas ballet soldier nutcracker 圣诞 士兵 芭蕾'),
 print(139,'小驯鹿','family bestie lover','rudolph reindeer bells 鹿 铃铛'),
 paper(18,'bestie family lover','rabbit purple 兔子'),
 print(56,'金色驯鹿','lover family coworker','deer gold blue winter 雪 鹿'),
 print(155,'寄给圣诞老人','santa','letter mail north pole 信 北极','santa'),
 paper(0,'family bestie lover','red wings butterflies 蝴蝶'),
 print(49,'喵星圣诞','bestie lover','kitten pet cat yellow tree 猫 圣诞树'),
 print(154,'长青','self','quiet ribbon tree 圣诞树','self'),
 paper(15,'bestie family coworker','2027 fireworks 烟花'),
 print(44,'圣诞故事书','family coworker bestie','horse red gold 马 金色'),
 print(55,'一份小小的快乐','coworker family bestie','trumpet music 喇叭 音乐','new-year'),
 paper(19,'family coworker bestie','garden flower bunny 兔子 花'),
 print(137,'围巾小狐','lover bestie','fox red scarf winter snow 狐狸 围巾 雪'),
 paper(5,'family coworker bestie','fish prosperity 鱼'),
 print(60,'圣诞乐队','coworker bestie family','trumpet black kitten music cat 猫 喇叭'),
 print(135,'树懒的假期','self','sloth candy cane rest 拐杖糖 树懒 休息','self'),
 paper(17,'family bestie','bunny egg 兔子 彩蛋'),
 print(126,'瞌睡小猫','bestie lover','kitten sleepy cat winter 睡觉 小猫'),
 paper(11,'family coworker','luck fu 福气'),
 print(157,'甜蜜圣诞','santa','gingerbread cookies 姜饼人','santa'),
 print(50,'点亮圣诞','lover bestie family','cat orange black pet kitten ornament 黑猫 宠物'),
 paper(16,'coworker family bestie','2027 countdown 倒计时'),
 print(59,'可可泡澡','bestie family','black cat kitten hot chocolate 猫 可可'),
 paper(3,'family bestie coworker','lantern 灯笼'),
 print(132,'圣诞大鹅','coworker bestie','scarf christmas ornament bird 围巾 鸟'),
 paper(12,'family coworker','peony flower flowers 牡丹花'),
 print(58,'滑冰小猫','bestie lover','skate skating black cat pet 猫 滑冰'),
 paper(14,'family lover self bestie','2027 gold stars 金星'),
 print(52,'开车回家','family bestie coworker','winter snow car 圣诞树 汽车','thanks'),
 print(53,'雪山小屋','bestie family coworker','lodge snow mountains 雪山 小屋','thanks'),
 paper(6,'lover','valentine love heart 心 爱情'),
 print(46,'节日格纹','coworker family bestie lover self','gold red plaid 金色 格纹','new-year'),
 paper(2,'family bestie','rabbit bunny 兔子'),
 print(133,'暖暖相拥','lover family bestie','hamster gift present 仓鼠 礼物'),
 paper(9,'bestie family','butterflies reunion 蝴蝶 团圆'),
 print(136,'北极熊的朋友','self','polar bear robin snow 熊 小鸟 雪','self'),
 paper(13,'family coworker','lattice window 窗花'),
 print(57,'圣诞投递员','santa','black cat mail letter postbox 黑猫 信 圣诞','santa'),
 paper(1,'lover family bestie','blossom flower 梅花'),
 print(125,'一棵红杉','lover coworker family','red tree vintage 圣诞树'),
 paper(7,'bestie coworker','snowflake winter 雪花'),
 print(62,'圣诞特快','family coworker','steam train winter snow 火车 冬天'),
 paper(4,'lover family bestie','love wedding marriage 婚礼 双喜'),
 paper(8,'family bestie coworker','lotus flower 莲花')
];
module.exports={hero,selection,occasions,recipients,printChoices};
