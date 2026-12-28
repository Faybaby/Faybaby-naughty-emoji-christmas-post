'use strict';
(()=>{
 const h=location.hash.slice(1),p=new URLSearchParams(h);
 const inFrame=parent!==window;
 if(inFrame)document.body.classList.add('framed');
 if(!p.has('gift')){
  if(p.has('lang'))en=p.get('lang')!=='zh';
  localize();controls();newLanguage();
  let i=p.has('p')?Number(p.get('p')):1;
  if(!Number.isInteger(i)||!patterns[i])i=1;
  index=i;free=p.has('free');fold=[2,4,6,8].includes(+p.get('free'))?+p.get('free'):4;
  if(fold===6)shape=0;
  draw();
  if(p.has('sample')){
   openEnvelope({v:2,i,c:0,s:patterns[i].paths.length,seal:1,en,to:t('你','You'),from:t('一纸生花','Paper Bloom'),msg:t('愿每一朵花，都为你打开一件好事。春节快乐！','May a little good news find you every day this spring.')},false)
  }else if(p.has('fold'))action.click();
 }
 function incoming(msg){
  if(msg.kind==='wish'&&typeof msg.value==='string'&&msg.value.length<=64){
   draftNote={...(draftNote||{}),en,msg:msg.value};if(phase==='shown'&&studioStamped)freshCard();
   else toast(t('祝福已选好，盖章后可以修改','Wish saved. Edit it after stamping.'))
  }
 }
 window.addEventListener('message',e=>{if(e.source===parent&&e.origin===location.origin&&e.data)incoming(e.data)});
 $('#saveArt').onclick=()=>{if(phase==='shown')download(paper(canvas(1200),current(),true))};
 receive.addEventListener('close',()=>{if(!isTest&&inFrame)parent.postMessage({kind:'paperReply'},location.origin)});
 if(inFrame)parent.postMessage({kind:'paperReady'},location.origin)
})();
