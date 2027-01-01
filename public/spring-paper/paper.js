'use strict';
(()=>{
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],root=document.documentElement,dialog=$('#studio'),space=$('#workspace');
const lang=$('#lang');let zh=false,ready=false,frame=null,chosen='',gift=false;
const fromNewYear=()=>/^#start=(?:[0-9]|1[0-6])&from=new-year$/.test(location.hash);
const easter=location.pathname==='/easter-cards/',newYear=location.pathname==='/animated-new-year-cards/';
const basePattern=easter?17:newYear?14:0;
function translate(){
 root.lang=zh?'zh-CN':'en-US';if(lang)lang.textContent=zh?'English':'简体中文';
 all('[data-cn]').forEach(el=>{el.dataset.en??=el.textContent;el.textContent=zh?el.dataset.cn:el.dataset.en});
 for(const img of all('[data-cn-alt]')){
  img.dataset.enAlt??=img.alt;
  img.alt=zh?img.dataset.cnAlt:img.dataset.enAlt;
 }
 for(const el of all('[data-cn-label]')){
  el.dataset.enLabel??=el.getAttribute('aria-label');
  el.setAttribute('aria-label',zh?el.dataset.cnLabel:el.dataset.enLabel);
 }
}
if(lang)lang.onclick=()=>{
 zh=!zh;translate();
 if(frame&&!gift){
  frame.title=zh?'一纸生花剪纸工坊':'Paper Bloom interactive paper cutting';
  syncLanguage();
 }
 document.dispatchEvent(new Event('xmas-language-change'));
};
try{
 const language=localStorage.getItem('spring-lang');
 zh=language==='zh'||(language===null&&localStorage.getItem('xmas-ui-language')==='zh-CN');
}catch{}
if(location.hash.startsWith('#demo-')&&location.hash.endsWith('-zh'))zh=true;
if(zh&&lang)translate();
// The holiday calendar uses the same language switch, without a paper studio.
if(!dialog)return;
function show(fragment){
 if(!dialog.open)dialog.showModal();
 document.body.classList.add('modal');
 root.classList.remove('opening');
 if(!fragment&&frame)return;
 ready=false;
 frame=document.createElement('iframe');
 frame.dataset.locale=zh?'zh':'en';
 frame.addEventListener('paperExit',e=>{if(e.currentTarget===frame&&dialog.open)close()});
 frame.title=zh?'一纸生花剪纸工坊':'Paper Bloom interactive paper cutting';
 frame.allow='clipboard-write; web-share';frame.src='/spring-paper/studio/#'+fragment;
 space.replaceChildren(frame);
}
// The host may have been closed and translated while the editor iframe was still starting.
function syncLanguage(){
 if(!frame||gift||!ready)return;
 const locale=zh?'zh':'en';
 if(frame.dataset.locale===locale)return;
 frame.dataset.locale=locale;
 frame.contentWindow.postMessage({kind:'locale',value:locale},location.origin);
}
function sendWish(){
 if(chosen&&ready){frame.contentWindow.postMessage({kind:'wish',value:chosen},location.origin);chosen=''}
}
window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==frame?.contentWindow)return;
 if(e.data?.kind==='paperReady'){ready=true;syncLanguage();sendWish()}
 if(e.data?.kind==='paperReply'){gift=false;history.replaceState(history.state,'',location.pathname+location.search)}
});
function start(fragment,wish=''){
 if(fragment&&frame&&!gift&&frame.contentWindow&&!confirm(zh?'开始新作品会清空当前剪口。继续吗？':'Starting a new sheet will clear your current cuts. Continue?'))return;
 // Do not leave a pending wish behind if the user keeps their current sheet.
 if(fragment||wish)chosen=wish;
 if(fragment)gift=fragment.startsWith('gift=')||fragment.includes('sample');
 show(fragment);sendWish();
}
function close(){dialog.close()}
$('#close').onclick=close;$('#return').onclick=close;
dialog.addEventListener('close',()=>{
 document.body.classList.remove('modal');
 if(fromNewYear()){
  const ref=document.referrer;
  if(ref&&new URL(ref).origin===location.origin&&new URL(ref).pathname==='/animated-new-year-cards/')history.back();
  else location.replace('/animated-new-year-cards/#paper='+Number(location.hash.slice(7).split('&')[0]));
  return;
 }
 if(gift){space.replaceChildren();ready=false;frame=null;gift=false}
 if(/^#(gift=|demo-|start)/.test(location.hash))history.replaceState(history.state,'',location.pathname+location.search)
});
const locale=()=>zh?'&lang=zh':'&lang=en';
function parse(){
 const h=location.hash.slice(1);
 if(h.startsWith('gift=')){gift=true;show(h)}
 else if(h.startsWith('demo-')){gift=true;show('p='+({plum:1,peony:12,butterfly:0,wings:9}[h.slice(5).split('-')[0]]??9)+'&sample=1'+(h.endsWith('-zh')?'&lang=zh':locale()))}
 else if(h==='start'||/^start=(?:[0-9]|1[0-9])(?:&from=new-year)?$/.test(h))start(h==='start'&&frame?'':'p='+(h==='start'?basePattern:Number(h.slice(6).split('&')[0]))+locale()+'&fold=1');
 else root.classList.remove('opening')
}
window.addEventListener('hashchange',parse);parse();
all('[data-play]').forEach(el=>{el.onclick=()=>{
 const main=el.closest('.hero,.related');
 if(main&&frame&&!gift){start('');return}
 start('p='+el.dataset.play+locale()+(el.hasAttribute('data-first')?'&fold=1':''))
}});
all('[data-sample]').forEach(el=>el.onclick=()=>start('p='+el.dataset.sample+'&sample=1'+locale()));
all('[data-free]').forEach(el=>el.onclick=()=>start('free='+el.dataset.free+locale()));
all('[data-msg]').forEach(el=>el.onclick=()=>{
 const row=el.closest('.wish,[data-pattern]');
 const message=row.querySelector('p').textContent;
 const pattern=row.dataset.pattern;
 // A pattern-specific wish always goes with that design. General wishes
 // still follow the sheet already in progress. The text stays out of the URL.
 start(!pattern&&frame&&!gift?'':'p='+(pattern||basePattern)+locale(),message);
});
const picker=$('#zodiac .zy-switch');
if(picker){
 const options=all('#zodiac .zy-switch button'),notes=all('#zodiac [data-pattern]');
 function select(i){
  options.forEach((button,j)=>button.setAttribute('aria-pressed',String(j===i)));
  notes.forEach((row,j)=>row.hidden=j!==i);
  // Retain both translations for the selected audience on a language change.
  const motto=notes[i].querySelector('h4 span:last-child');
  $('#zodiac .zy-motto').replaceChildren(motto.cloneNode(true));
 }
 options.forEach((button,i)=>button.onclick=()=>select(i));
 select(0);
 picker.hidden=false;
}
if($('#fold')){
 const fold=$('#fold'),level=$('#level');
 function filter(){
  let n=0;
  for(const a of all('[data-level]')){
   a.hidden=!!((fold.value&&fold.value!==a.dataset.n)||(level.value&&level.value!==a.dataset.level));if(!a.hidden)n++
  }
  $('output').textContent=n+' / 14';
 }
 fold.onchange=level.onchange=filter;$('#clear').onclick=()=>{fold.value=level.value='';filter()};filter()
}
})();
