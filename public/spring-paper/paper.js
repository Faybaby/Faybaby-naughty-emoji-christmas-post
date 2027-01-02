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
// Static articles also use the language switch.
if(!dialog)return;
const edition=dialog.dataset?.edition,regional=edition==='regional';
const allowed=edition&&!regional?dialog.dataset.sheets.split(',').map(Number):[];
let selected=null,selectedDay,dirty=false,suspended=null,watching=false;
const travel=dialog.dataset?.travel?.split(',').map(Number)||[];
const sheep=dialog.dataset?.sheep?.split(',').map(Number)||[];
const leadRam=dialog.dataset?.lead;
const isWindow=location.pathname==='/chinese-new-year-window-decorations/';
const springPage=location.pathname==='/chinese-new-year-cards/';
function isSheet(index,day){
 if(!regional)return allowed.includes(index);
 if(typeof day!=='string'||!Number.isInteger(index))return false;
 const item=HolidayRegions.dates.resolve(day);
 return !!item&&WorldCards.paper(item)?.id===index
}
// A partly cut sheet can stay mounted while the visitor changes themes outside it.
function syncPaperTheme(){
 for(const editor of [frame,suspended?.frame]){
  const doc=editor?.contentDocument;
  if(!doc)continue;
  if(root.dataset.xmasTheme==='day')doc.documentElement.dataset.xmasTheme='day';
  else delete doc.documentElement.dataset.xmasTheme;
 }
}
if(typeof MutationObserver==='function')new MutationObserver(syncPaperTheme).observe(root,{attributes:true,attributeFilter:['data-xmas-theme']});
function suspend(){
 if(!frame||gift||!ready||suspended)return;
 suspended={frame,selected,selectedDay,dirty};
 frame.hidden=true;frame=null
}
function restore(){
 if(!suspended)return;
 frame?.remove();
 ({frame,selected,selectedDay,dirty}=suspended);
 frame.hidden=false;suspended=null;gift=false;ready=true
}
function show(fragment){
 if(!dialog.open)dialog.showModal();
 document.body.classList.add('modal');
 root.classList.remove('opening');
 if(!fragment&&frame)return;
 ready=false;
 frame=document.createElement('iframe');
 frame.dataset.locale=fragment.match(/(?:^|&)lang=(zh|en)(?:&|$)/)?.[1]||(zh?'zh':'en');
 frame.addEventListener('paperExit',e=>{if(e.currentTarget===frame&&dialog.open)close()});
 frame.title=zh?'一纸生花剪纸工坊':'Paper Bloom interactive paper cutting';
 frame.allow='clipboard-write; web-share';frame.src='/spring-paper/studio/#'+fragment;
 if(suspended)space.append(frame);
 else space.replaceChildren(frame);
}
// The host may have been closed and translated while the editor iframe was still starting.
function syncLanguage(){
 if(!frame||gift||!ready)return;
 const locale=root.lang?.startsWith('zh')?'zh':zh?'zh':'en';
 if(frame.dataset.locale===locale)return;
 frame.dataset.locale=locale;
 frame.contentWindow.postMessage({kind:'locale',value:locale},location.origin);
}
document.addEventListener?.('xmas-language-change',()=>{zh=root.lang?.startsWith('zh')??zh;syncLanguage()});
function sendWish(){
 if(chosen&&ready){frame.contentWindow.postMessage({kind:'wish',value:chosen},location.origin);chosen=''}
}
window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==frame?.contentWindow)return;
 if(e.data?.kind==='windowCut'&&isWindow&&dialog.open&&!gift){
  close();space.replaceChildren();frame=null;ready=false;
  dialog.dispatchEvent(new CustomEvent('windowPaper',{detail:e.data.value}));return
 }
 if(e.data?.kind==='paperReady'){
  ready=true;syncPaperTheme();syncLanguage();sendWish();
  if(watching&&dialog.open)frame.contentWindow.postMessage({kind:'watchCut'},location.origin)
 }
 if(e.data?.kind==='paperReply'){
  gift=false;
  const replyDay=regional&&isSheet(e.data.index,e.data.day)?e.data.day:null;
  if(replyDay){selectedDay=replyDay;selected=e.data.index}
  if(suspended){
   const same=suspended.selected===selected&&suspended.selectedDay===selectedDay;
   if(same||suspended.dirty&&!confirm(zh?'换一张会清空当前剪口。继续吗？':'Changing designs will clear these cuts. Continue?')){
    const previewNote=suspended.note;
    restore();
    dialog.dispatchEvent(new CustomEvent('editionSheet',{detail:selected}));
    if(previewNote){chosen=previewNote;sendWish()}
   }else{
    suspended.frame.remove();suspended=null
   }
  }
  const target=replyDay&&selectedDay?'#day='+selectedDay:'';
  history.replaceState(history.state,'',location.pathname+location.search+target);
  if(target)window.dispatchEvent(new Event('hashchange'))
 }
 if((isWindow||springPage||location.pathname==='/')&&e.data?.kind==='paperSheet'&&!gift){
  selected=e.data.index;selectedDay=e.data.theme;dirty=e.data.dirty
 }
 if(edition&&e.data?.kind==='paperSheet'&&!gift&&isSheet(e.data.index,e.data.day)){
  dirty=e.data.dirty;selected=e.data.index;selectedDay=e.data.day;
  dialog.dispatchEvent(new CustomEvent('editionSheet',{detail:selected}))
 }
 if(edition&&e.data?.kind==='paperNote'&&!gift&&e.data.value){
  dialog.dispatchEvent(new CustomEvent('editionNote',{detail:regional?{...e.data.value,day:selectedDay}:e.data.value}))
 }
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
 if(edition==='landmarks'||isWindow||springPage||selectedDay==='flock'){
  watching=false;frame?.contentWindow?.postMessage({kind:'stopCut'},location.origin)
 }
 if(fromNewYear()){
  const ref=document.referrer;
  if(ref&&new URL(ref).origin===location.origin&&new URL(ref).pathname==='/animated-new-year-cards/')history.back();
  else location.replace('/animated-new-year-cards/#paper='+Number(location.hash.slice(7).split('&')[0]));
  return;
 }
 if(suspended)restore();
 else if(gift){space.replaceChildren();ready=false;frame=null;gift=false;selected=null;selectedDay=undefined;dirty=false}
 if(edition&&['#paper','#paper-preview'].includes(location.hash))history.replaceState(history.state,'',location.pathname+location.search);
 if(/^#(gift=|demo-|start|sheep(?:-preview)?$)/.test(location.hash))history.replaceState(history.state,'',location.pathname+location.search)
});
const locale=()=>zh?'&lang=zh':'&lang=en';
// A preview gets a separate iframe. Leave the editor mounted so a sample
// cannot erase a half-finished cut or overwrite the user's message.
function openEdition({index=allowed[0],note,sample=false,day,watch=false}={}){
 if(!edition||!isSheet(index,day))return;
 watching=edition==='landmarks'&&watch&&!sample;
 if(!sample&&frame&&!gift&&selected===index&&selectedDay===day){
  start('',note);
  if(ready&&watching)frame.contentWindow.postMessage({kind:'watchCut'},location.origin);
  return
 }
 if(sample){
  suspend();
  if(suspended?.selected===index&&suspended.selectedDay===day)suspended.note=note
 }
 if(!sample&&frame&&!gift&&dirty&&!confirm(zh?'换一张会清空当前剪口。继续吗？':'Changing designs will clear these cuts. Continue?'))return;
 selected=index;selectedDay=day;dirty=false;gift=sample;chosen=note||'';
 const mode=sample?'&sample=1'+(note?'&draft=1':''):'';
 const language=root.lang?.startsWith('zh')?'zh':'en';
 show('p='+index+'&occasion='+(regional?'day.'+day:edition)+'&lang='+language+mode)
}
dialog.addEventListener('editionOpen',event=>openEdition(event.detail));
// The homepage uses the same calendar die for a preview and for editing.
// Look it up again here so the host cannot pass a URL into the workshop.
dialog.addEventListener('calendarCut',({detail:{item,design,sample}})=>{
 if(location.pathname!=='/'||typeof WorldCards==='undefined')return;
 const cut=WorldCards.designs(item).find(m=>m.id===design.id&&m.theme===design.theme);
 if(!cut)return;
 const same=selected===cut.id&&selectedDay===cut.theme;
 if(!sample&&same&&frame&&!gift){start('');return}
 if(sample)suspend();
 else if(frame&&!gift&&dirty&&!confirm(zh?'换一张会清空当前剪口。继续吗？':'Changing designs will clear these cuts. Continue?'))return;
 selected=cut.id;selectedDay=cut.theme;dirty=false;chosen='';gift=sample;
 show('p='+cut.id+'&occasion='+encodeURIComponent(cut.theme)+'&calendar=1'+locale()+(sample?'&sample=1':''))
});
dialog.addEventListener('windowOpen',({detail:i})=>{
 if(!isWindow||!Number.isInteger(i)||i<0||i>13&&!travel.includes(i)&&!sheep.includes(i))return;
 if(frame&&!gift){
  if(selected===i)return start('');
  if(dirty&&!confirm(zh?'换一张会清空当前剪口。继续吗？':'Changing designs will clear these cuts. Continue?'))return
 }
 selected=i;dirty=false;gift=false;chosen='';
 const theme=travel.includes(i)?'landmarks':sheep.includes(i)?'flock':'';
 show('p='+i+'&window=1'+(theme?'&occasion='+theme:'')+locale())
});
all('[data-fold-card]').forEach(el=>el.onclick=()=>openEdition({sample:el.hasAttribute('data-example')}));
function springSheet(i){
 return 'p='+i+(leadRam&&String(i)===leadRam?'&occasion=flock':'')+locale()
}
function previewSpring(id){
 if(springPage||location.pathname==='/'){
  suspend();
  selected=Number(id);selectedDay=String(id)===leadRam?'flock':'spring'
 }
 start(springSheet(id)+'&sample=1')
}
function parse(){
 const h=location.hash.slice(1);
 if(h.startsWith('gift=')){if(edition)suspend();gift=true;chosen='';show(h)}
 else if(h==='sheep'&&springPage&&leadRam)start(springSheet(leadRam));
 else if(h==='sheep-preview'&&springPage&&leadRam)previewSpring(leadRam);
 else if(regional)root.classList.remove('opening')
 else if((h==='paper'||h==='paper-preview')&&edition&&!$('#writer'))openEdition({sample:h==='paper-preview'})
 else if(h.startsWith('demo-')){gift=true;show('p='+({plum:1,peony:12,butterfly:0,wings:9}[h.slice(5).split('-')[0]]??9)+'&sample=1'+(h.endsWith('-zh')?'&lang=zh':locale()))}
 else if(h==='start'||/^start=(?:[0-9]|1[0-9]|[23][0-9]|4[0-7])(?:&from=new-year)?$/.test(h))start(h==='start'&&frame?'':'p='+(h==='start'?basePattern:Number(h.slice(6).split('&')[0]))+locale()+'&fold=1');
 else root.classList.remove('opening')
}
window.addEventListener('hashchange',parse);parse();
all('[data-play]').forEach(el=>{el.onclick=()=>{
 const main=el.closest('.hero,.related');
 const resume=el.closest('#quick-print')&&selected===Number(el.dataset.play);
 if((main||resume)&&frame&&!gift){start('');return}
 start(springSheet(el.dataset.play)+(el.hasAttribute('data-first')?'&fold=1':''))
}});
all('[data-sample]').forEach(el=>el.onclick=()=>previewSpring(el.dataset.sample));
all('[data-free]').forEach(el=>el.onclick=()=>start('free='+el.dataset.free+locale()));
all('[data-msg]').forEach(el=>el.onclick=()=>{
 const row=el.closest('.wish,[data-pattern]');
 const message=row.querySelector('p').textContent;
 const pattern=row.dataset.pattern;
 // A pattern-specific wish always goes with that design. General wishes
 // still follow the sheet already in progress. The text stays out of the URL.
 const first=springPage&&leadRam||basePattern;
 start(!pattern&&frame&&!gift?'':springSheet(pattern||first),message);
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
