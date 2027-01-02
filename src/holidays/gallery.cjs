'use strict';
const {pages}=require('./calendar.cjs');
const {asset,available,names}=require('./covers.cjs');
const audience={
 'valentines-day':'lover bestie family','mothers-day':'family','fathers-day':'family',
 'parents-day':'family','grandparents-day':'family','administrative-professionals-day':'coworker',
 'teacher-appreciation-day':'coworker bestie family','nurses-day':'coworker family bestie',
 'new-year':'bestie lover family coworker self','new-years-eve':'bestie lover family coworker self',
 'labor-day':'coworker family bestie',friendsgiving:'bestie family',halloween:'bestie family lover',
 thanksgiving:'family coworker bestie lover',easter:'family bestie lover coworker'
};
const editions=pages.flatMap(e=>available(e).map(i=>{
 const n=i+1,key=e.motifs[i];
 return {id:'holiday-'+e.id+'-'+n,occasion:e.id,
  event:[e.en,e.zh],keywords:[e.en,e.zh,e.aliases,key.replace(/([A-Z])/g,' $1'),e.group,'animated 动画'].join(' '),
  roles:(audience[e.id]||'bestie family coworker').split(' '),src:asset(e,i),name:names[key],
  url:e.path+'?design='+n+'#write'};
}));
// These three prints are also used in the social preview. They stay in their
// holiday in the gallery, with the original edition number and sharing URL.
const hero=['valentines-day','new-year','easter'].map(id=>{
 const cover=editions.find(c=>c.id==='holiday-'+id+'-1');
 if(!cover)throw Error('Missing preview for '+id);
 return cover;
});
module.exports={hero,editions};
