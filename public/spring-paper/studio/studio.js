'use strict';
(()=>{
 const h=location.hash.slice(1),p=new URLSearchParams(h);
 const host=window.frameElement;
 const inFrame=!!host;
 if(inFrame)document.body.classList.add('framed');
 if(inFrame&&p.has('window')&&!p.has('gift')){
  document.body.dataset.windowCut='';
  $('#make').onclick=()=>{
   if(phase==='shown'&&!busy)parent.postMessage({kind:'windowCut',value:current()},location.origin)
  }
 }
 if(!p.has('gift')){
  if(p.has('lang'))en=p.get('lang')!=='zh';
  let i=p.has('p')?Number(p.get('p')):0;
  if(!Number.isInteger(i)||!patterns[i])i=0;
  const requested=p.get('occasion');
  const valid=knownOccasion(requested)&&acceptsSheet(paperSeasons[requested],i);
  setPaperTheme(valid?requested:i>=14?patternTheme(i):'spring');
  i=activeSheet(paperTheme(),i);
  calendarFront=valid&&inFrame&&p.get('calendar')==='1';
  index=i;color=paperTheme().color??patterns[i].color??0;
  localize();controls();newLanguage();free=p.has('free');fold=[2,4,6,8].includes(+p.get('free'))?+p.get('free'):2;
  if(fold===6)shape=0;
  draw();
  if(p.has('sample')){
   if(!p.has('draft')||!inFrame)sample()
  }else if(p.has('fold')){
   if(patterns[i].portrait){
    Portraits.prepare(patterns[i]).then(()=>{
     if(index===i&&phase==='fold'&&!free&&!busy)action.click()
    },()=>{}) // The sheet shows a retry button if its pattern could not load.
   }else action.click()
  }
 }
 function sample(note={}){
  const msg=note.msg||defaultPaperWish();
  openEnvelope({...current(),s:model().paths.length,seal:1,en,to:note.to??t('你','You'),from:note.from??t('一纸生花','Paper Bloom'),msg},false)
 }
 function incoming(msg){
  if(msg.kind==='watchCut'){tour.play();return}
  if(msg.kind==='stopCut'){tour.stop();return}
  if(msg.kind==='locale'&&['zh','en'].includes(msg.value)&&!receive.open&&en!==(msg.value==='en')){
   en=msg.value==='en';localize();controls();newLanguage();if(!busy)draw();
  }
  if(msg.kind==='wish'&&paperTheme().edition&&msg.value&&typeof msg.value==='object'){
   const {to,from,msg:body}=msg.value;
   if(typeof to!=='string'||to.length>42||typeof from!=='string'||from.length>42||typeof body!=='string'||body.length>450)return;
   draftNote={en,to,from,msg:body,auto:msg.value.auto===true};
   if(p.has('sample')&&!received)sample(draftNote);
   else if(phase==='shown'&&studioStamped&&(!popup.open||!$('#compose').hidden))freshCard();
   return
  }
  if(msg.kind==='wish'&&typeof msg.value==='string'&&msg.value.length<=64){
   draftNote={...(draftNote||{}),en,msg:msg.value};if(phase==='shown'&&studioStamped)freshCard();
   else toast(t('祝福已选好，盖章后可以修改','Wish saved. Edit it after stamping.'))
  }
 }
 window.addEventListener('message',e=>{if(e.source===parent&&e.origin===location.origin&&e.data)incoming(e.data)});
 $('#saveArt').onclick=()=>{if(phase==='shown')download(paper(canvas(1200),current(),true))};
 receive.addEventListener('close',()=>{if(!isTest&&inFrame)parent.postMessage({kind:'paperReply',index,day:paperTheme().item?.code},location.origin)});
 if(inFrame){
  // Only the selected ID and progress leave the game until a note is edited.
  let lastState='';
  const report=()=>{
   if(!paperTheme().edition&&!calendarFront&&!p.has('window')||receive.open)return;
   const dirty=!!(step||cuts.length||along||layer||busy);
   const state=index+'/'+dirty;
   if(lastState!==state){
    lastState=state;parent.postMessage({kind:'paperSheet',index,dirty,theme:paperOccasion,day:paperTheme().item?.code},location.origin)
   }
  };
  new MutationObserver(report).observe(document.body,{attributes:true,attributeFilter:['data-phase','class']});
  receive.addEventListener('close',report);
  report();
  const strip=$('#models'),more=$('#nextPattern');
  const showEnd=()=>{
   const end=strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-2;
   more.toggleAttribute('data-end',end);
   title(more,end?t('回到第一个图案','First patterns'):t('更多图案','More patterns'));
  };
  const layoutPatterns=()=>{
   if(strip.hidden||getComputedStyle(strip).display!=='flex'){more.hidden=true;return}
   const small=matchMedia('(max-width:369px)').matches;
   more.hidden=strip.querySelectorAll('button:not([hidden])').length<=(small?3:4);
   const item=strip.querySelector('.tile.active');
   if(item&&strip.clientWidth){
    const start=item.getBoundingClientRect().left-strip.getBoundingClientRect().left;
    if(start<0||start+item.offsetWidth>strip.clientWidth+1)strip.scrollLeft+=start;
   }
   showEnd();
  };
  more.onclick=()=>{
   const first=strip.querySelector('button:not([hidden])');
   const step=first.getBoundingClientRect().width+4;
   const count=Math.max(1,Math.round(strip.clientWidth/step)-1);
   strip.scrollTo({left:more.hasAttribute('data-end')?0:strip.scrollLeft+step*count,
    behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  };
  strip.addEventListener('scroll',showEnd,{passive:true});
  const patternsObserver=new MutationObserver(layoutPatterns);
  patternsObserver.observe(strip,{childList:true,subtree:true,attributeFilter:['class']});
  patternsObserver.observe($('#free'),{attributeFilter:['class']});
  window.addEventListener('resize',layoutPatterns);
  layoutPatterns();

  // While an envelope is open, its modal covers our controls. The host
  // keeps its own exit visible then, and while the desk is still loading.
  const back=$('#leaveStudio');
  back.hidden=false;
  // Keep the toolbar bound to this same-origin iframe. A forwarded
  // WebKit tap can otherwise be attributed to the parent window.
  back.onclick=()=>host.dispatchEvent(new Event('paperExit'));
  window.addEventListener('keydown',event=>{
   if(event.key==='Escape'&&!event.defaultPrevented&&!$('dialog[open]')){
    event.preventDefault();back.click();
   }
  });
  const syncToolbar=()=>host.toggleAttribute('data-tools',!receive.open);
  new MutationObserver(syncToolbar).observe(receive,{attributes:true,attributeFilter:['open']});
  syncToolbar();
  parent.postMessage({kind:'paperReady'},location.origin)
 }
})();
