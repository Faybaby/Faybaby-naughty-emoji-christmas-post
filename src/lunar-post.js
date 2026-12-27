(()=>{
'use strict';
const $=id=>document.getElementById('ln-'+id),desk=document.querySelector('.ln-desk'),canvas=$('canvas');
const wishes=JSON.parse($('wishes').textContent),color=lunarPainter(canvas);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const num=(id)=>Number($(id).value);
const announce=(s,data='')=>{
 $('status').textContent=s;$('manual').hidden=!data;
 if(data){$('manual').value=data;$('manual').focus();$('manual').select()}
};
const styles=Array.from(document.querySelectorAll('[data-print-id]')),examples=Array.from(document.querySelectorAll('[data-wish]'));
let design=0,paused=reduce.matches,playing=0,visible=true,open=false,received=false,original='',last=0;
const queued=new Set();
function record(name){
 if(!window.xmasMeasure?.(name))queued.add(name)
}
addEventListener('xmas-analytics-ready',()=>{for(const item of queued)window.xmasMeasure?.(item);queued.clear()});
const current=()=>({design,lang:num('lang'),heading:num('heading'),who:num('who'),subject:num('subject'),to:$('to').value.trim(),from:$('from').value.trim(),note:$('note').value.trim()});
const suggested=()=>wishes[3*num('who')+num('subject')][num('lang')];
function update(){
 const m=current();
 if(!m.note)m.note=suggested();
 color.build(m);color.paint(paused?0:last/1000);
 $('count').textContent=$('note').value.length+' / 170';
 $('note').lang=['en','zh-Hans','zh-Hant'][m.lang];
 $('read').lang=$('note').lang;
 $('read').textContent=[m.to,m.note,m.from].filter(Boolean).join('\n');
 canvas.setAttribute('aria-label',heading(m)+'. '+$('read').textContent);
 canvas.lang=$('note').lang;
 for(const [i,el] of styles.entries())el.setAttribute('aria-pressed',String(i===design));
 for(const [i,el] of examples.entries()){const s=el.querySelector('span');s.lang=$('note').lang;s.textContent=wishes[i][m.lang]}
}
const heading=m=>m.lang===0?(m.heading?'Happy Chinese New Year':'Happy Lunar New Year'):m.lang===1?(m.heading?'春节快乐':'农历新年快乐'):(m.heading?'春節快樂':'農曆新年快樂');
function tick(t){if(t-last>48){last=t;color.paint(t/1000)}playing=requestAnimationFrame(tick)}
function motion(){
 cancelAnimationFrame(playing);
 if(!paused&&visible&&!document.hidden)playing=requestAnimationFrame(tick);
 else color.paint(0);
 $('motion').textContent=paused?'Play animation':'Pause animation';
 $('motion').setAttribute('aria-pressed',String(paused))
}
$('motion').onclick=()=>{paused=!paused;motion()};
reduce.addEventListener?.('change',e=>{paused=e.matches;motion()});
document.addEventListener('visibilitychange',motion);
if('IntersectionObserver'in window)new IntersectionObserver(([item])=>{visible=item.isIntersecting;motion()}).observe(canvas);
function suggest(){original=suggested();$('note').value=original;update()}
function receipt(on){
 open=on;desk.classList.toggle('ln-open',on);$('receipt').hidden=!on;
 $('own').textContent=received?'Make your own card':'Back to editing';
 if(on)desk.scrollIntoView({block:'start'});
}
function reset(){
 for(const id of ['who','lang','heading','subject'])$(id).value='0';
 $('from').value=$('to').value='';design=0;received=false;receipt(false);suggest();announce('Ready for a new greeting.')
}
$('reset').onclick=reset;
$('own').onclick=()=>{
 if(received){try{history.replaceState(null,'',location.pathname)}catch{} reset()}
 else {receipt(false);announce('')}
 $('to').focus({preventScroll:true});desk.scrollIntoView({block:'start'});
};
$('preview').onclick=()=>{if(valid()){record('card_create');announce('');receipt(true)}};
for(const id of ['who','subject','lang','heading'])$(id).onchange=()=>{
 if(id!=='heading'&&($('note').value===original||!$('note').value.trim())){suggest();announce('')}
 else{update();announce(id==='heading'?'':'Your own words are still here. Generate a wish to replace them.')}
};
for(const id of ['to','from','note'])$(id).oninput=()=>{update();announce('')};
$('gen').onclick=()=>{
 if($('note').value===suggested())$('subject').value=String((num('subject')+1)%3);
 suggest();record('card_create');announce('New wish ready. Edit it to make it yours.');
};
styles.forEach((el,i)=>el.onclick=()=>{design=i;update();announce('')});
examples.forEach((el,i)=>el.onclick=()=>{
 $('who').value=String(Math.floor(i/3));$('subject').value=String(i%3);
 suggest();announce('Wish added to your card.');record('card_create');desk.scrollIntoView({block:'start'})
});
function valid(){
 if(current().note)return true;
 announce('Write a wish or generate one before sharing.');$('note').focus();return false
}
function encode(data){
 return btoa(Array.from(new TextEncoder().encode(JSON.stringify(data)),b=>String.fromCharCode(b)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
function link(){return 'https://animatedxmascards.com/lunar-new-year-cards/#card='+encode(current())}
function restore(){
 const raw=location.hash.slice(6);
 if(!/^#card=/.test(location.hash)){received=false;receipt(false);suggest();announce('');return}
 try{
  if(!raw||raw.length>2400||!/^[a-zA-Z0-9_-]+$/.test(raw))throw Error();
  const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(raw.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))));
  for(const [k,n] of Object.entries({lang:2,who:2,subject:2,heading:1,design:3}))if(!Number.isInteger(data[k])||data[k]<0||data[k]>n)throw Error();
  for(const k of ['from','to','note'])if(typeof data[k]!=='string'||data[k].length>(k==='note'?170:28))throw Error();
  if(!data.note.trim())throw Error();
  for(const k of ['lang','heading','who','subject','to','from','note'])$(k).value=String(data[k]);
  design=data.design;received=true;original=suggested();update();receipt(true);record('recipient_open');announce('');
 }catch{
  reset();announce('This link looks incomplete. Ask for the full link or a PNG. You can also write a new card below.');
  desk.prepend(document.querySelector('.ln-feedback'));
 }
}
async function copy(value,event){
 try{
  await navigator.clipboard.writeText(value);
  if(event)record(event);
  announce(event?'Card link copied. Paste it into a message.':'Wish copied.');
 }catch{announce('Select and copy the text below.',value)}
}
$('copy').onclick=()=>{if(valid())copy(current().note)};
$('link').onclick=()=>{if(valid()){record('card_create');copy(link(),'copy_link')}};
$('share').onclick=async()=>{
 if(!valid())return;record('card_create');
 if(!navigator.share)return copy(link(),'copy_link');
 try{await navigator.share({title:heading(current()),url:link()});announce('Share sheet closed.')}
 catch(e){if(e.name==='AbortError')announce('Sharing canceled. Your card is still here.');else await copy(link(),'copy_link')}
};
$('save').onclick=()=>{
 if(!valid())return;
 if(!received)record('card_create');
 const a=document.createElement('a');a.download='lunar-new-year-2027.png';a.href=canvas.toDataURL('image/png');
 document.body.append(a);a.click();a.remove();announce('PNG ready. Save the image if your browser opens it in a new tab.')
};
const local=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC',zone=$('zone');
const common=[local,'America/New_York','America/Chicago','America/Denver','America/Los_Angeles','Pacific/Honolulu','Europe/London','Asia/Shanghai','Asia/Hong_Kong','Asia/Taipei','Asia/Singapore','Asia/Tokyo','Australia/Sydney','UTC'];
for(const z of new Set([...common,...(Intl.supportedValuesOf?.('timeZone')||[])]))zone.add(new Option(z.replaceAll('_',' '),z));
function countdown(){
 const now=new Date(),target=Date.UTC(2027,1,6),tz=zone.value;
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:tz,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'});
 function wall(d){const p=Object.fromEntries(parts.formatToParts(d).filter(x=>x.type!=='literal').map(x=>[x.type,+x.value]));return Date.UTC(p.year,p.month-1,p.day,p.hour%24,p.minute)}
 const diff=target-(wall(target)-target)-now.getTime(),min=Math.max(0,Math.ceil(diff/60000));
 $('when').textContent=diff>0?Math.floor(min/1440)+'d '+Math.floor(min%1440/60)+'h '+(min%60)+'m remaining':wall(now)<target+86400000?'Happy Lunar New Year!':'Lunar New Year began on February 6, 2027.';
}
zone.onchange=countdown;countdown();setInterval(countdown,30000);
restore();motion();addEventListener('hashchange',restore);
document.fonts.ready.then(update);
})();
