'use strict';
const {pages}=require('./calendar.cjs');
const names=require('./names.cjs');
const {asset}=require('./print.cjs');
const audience={
 'valentines-day':'lover bestie family','mothers-day':'family','fathers-day':'family',
 'parents-day':'family','grandparents-day':'family','administrative-professionals-day':'coworker',
 'teacher-appreciation-day':'coworker bestie family','nurses-day':'coworker family bestie',
 'new-year':'bestie lover family coworker self','new-years-eve':'bestie lover family coworker self',
 'labor-day':'coworker family bestie',friendsgiving:'bestie family',halloween:'bestie family lover',
 thanksgiving:'family coworker bestie lover',easter:'family bestie lover coworker'
};
const occasions=pages.flatMap(e=>e.motifs.map((key,i)=>{
 const n=i+1;
 return {id:'holiday-'+e.id+'-'+n,occasion:['new-year','easter'].includes(e.id)?e.id:'holidays',
  event:[e.en,e.zh],keywords:[e.en,e.zh,e.aliases,key.replace(/([A-Z])/g,' $1'),e.group,'animated 动画'].join(' '),
  roles:(audience[e.id]||'bestie family coworker').split(' '),src:asset(e,i),name:names[key],
  url:e.path+'?design='+n+'#write'};
}));
// Alternate holidays before showing the second and third designs of an event.
const byId=new Map(occasions.map(item=>[item.id,item]));
const take=(id,n=1)=>{
 const key='holiday-'+id+'-'+n,item=byId.get(key);
 if(!item)throw Error('Unknown or repeated holiday print '+key);
 byId.delete(key);return item;
};
const hero=[take('valentines-day'),take('new-year'),take('easter')];
const highlights=[take('fourth-of-july'),take('mothers-day'),take('halloween',2),take('easter',2),
 take('thanksgiving'),take('st-patricks-day'),take('new-year',2),take('hanukkah'),take('fathers-day'),take('easter',3),
 take('valentines-day',2),take('new-year',3),take('diwali'),take('earth-day'),take('mardi-gras')];
const extras=[1,2,3].flatMap(i=>[...byId.values()].filter(item=>item.id.endsWith('-'+i)));
function album(originals){
 return originals.flatMap((item,i)=>i<highlights.length?[item,highlights[i]]:[item]).concat(extras);
}
module.exports={hero,album};
