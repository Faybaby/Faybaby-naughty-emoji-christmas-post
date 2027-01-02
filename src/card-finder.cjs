'use strict';

const {events,when}=require('./holidays/calendar.cjs');
const {galleries,recipients,occasions}=require('./print-catalog.cjs');

// Use the same names, IDs and targets as the cards themselves. An archived
// design remains available by saved ID, never by browsing or searching.
function index(links){
 const extras=new Map([
  ['/chinese-paper-cutting/','Paper Bloom paper cut fold 剪纸工坊 折剪'],
  ['/chinese-paper-cutting/templates/','download printable paper cutting PDF SVG 下载 打印'],
  ['/christmas-snow-forecast/','weather snow countdown 天气 倒计时'],
  ['/christmas-cards/?hero=box','blind box sets batch send email 批量发送 套盒'],
  ['/christmas-thank-you-cards/','thanks thank you 感谢卡'],
  ['/christmas-card-for-myself/','self 自己'],['/snowfall-christmas-cards/','falling snow snowfall 飘雪'],
  ['/emoji-connect/','emoji connect emoji post 表情']
 ]);
 const topics=events.map(e=>({
  url:e.path,name:[e.en,e.zh],tags:[e.aliases,e.id.replaceAll('-',' '),...when(e)].join(' ')
 }));
 for(const [url,en,zh] of links){
  if(!topics.some(t=>t.url===url))topics.push({url,name:[en,zh],tags:extras.get(url)||''})
 }
 const cards=Object.values(galleries).flat().map(({id,url,src,name,event,keywords,roles,occasion,pattern})=>({
  id,url,name,medium:pattern==null?'drawn':'paper',section:event||occasions[occasion],src:src.replace('/holiday-art/','/holiday-thumbs/'),
  tags:[keywords,...roles.flatMap(key=>[key,...recipients[key]]),
   pattern!=null?'fold paper cuts papercuts 折剪 剪纸 窗花':'hand drawn painted illustrated envelope 手绘 插画 信封',
   occasion==='lunar'?'chinese new year spring festival lunar 生肖 农历新年 新春':occasion==='thanks'?'thanks':''].join(' ')
 }));
 return {topics,cards};
}
module.exports={index};
