// Read-only compatibility with links issued by the original Lunar New Year desk.
(()=>{
 'use strict';
 const dialog=document.createElement('dialog');
 dialog.id='ln-receipt';
 dialog.setAttribute('aria-label','Lunar New Year card');
 dialog.innerHTML='<canvas id="ln-canvas" role="img" width="1080" height="1350"></canvas><p id="ln-read"></p>'+
  '<div><button id="ln-motion" type="button">Pause</button><button id="ln-save" type="button">Save PNG</button>'+
  '<button id="ln-close" type="button">Make a paper card</button></div>';
 document.body.append(dialog);
 const $=id=>dialog.querySelector('#ln-'+id);
 const canvas=$('canvas'),art=lunarPainter(canvas),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let paused=reduce.matches,frame=0,last=0,card=null;
 function parse(token){
  if(!/^[a-zA-Z0-9_-]{1,2400}$/.test(token))return null;
  try{
   const bytes=Uint8Array.from(atob(token.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
   const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
   for(const [key,max] of Object.entries({lang:2,who:2,subject:2,heading:1,design:3})){
    if(!Number.isInteger(data[key])||data[key]<0||data[key]>max)return null;
   }
   for(const key of ['from','to','note']){
    if(typeof data[key]!=='string'||data[key].length>(key==='note'?170:28))return null;
   }
   return data.note.trim()?data:null;
  }catch{return null}
 }
 function tick(time){
  if(time-last>=48){last=time;art.paint(time/1000)}
  frame=requestAnimationFrame(tick);
 }
 function motion(){
  cancelAnimationFrame(frame);
  if(!card||!dialog.open)return;
  $('motion').textContent=paused?'Play':'Pause';
  art.paint(0);
  if(!paused&&!document.hidden)frame=requestAnimationFrame(tick);
 }
 function restore(){
  if(!location.hash.startsWith('#card=')){dialog.close();return}
  card=parse(location.hash.slice(6));
  canvas.hidden=$('motion').hidden=$('save').hidden=!card;
  $('read').textContent=card?[card.to,card.note,card.from].filter(Boolean).join('\n'):
   'This link looks incomplete. Ask for the full link or a PNG.';
  if(card){
   canvas.lang=['en','zh-Hans','zh-Hant'][card.lang];
   canvas.setAttribute('aria-label',$('read').textContent);
   art.build(card);
  }
  if(!dialog.open)dialog.showModal();
  motion();
 }
 $('save').onclick=()=>{
  const a=document.createElement('a');
  a.download='lunar-new-year-2027.png';a.href=canvas.toDataURL('image/png');a.click();
 };
 $('motion').onclick=()=>{paused=!paused;motion()};
 $('close').onclick=()=>dialog.close();
 dialog.onclose=()=>{
  cancelAnimationFrame(frame);card=null;
  if(location.hash.startsWith('#card='))history.replaceState(history.state,'',location.pathname+location.search);
 };
 reduce.addEventListener('change',()=>{paused=reduce.matches;motion()});
 document.addEventListener('visibilitychange',motion);
 window.addEventListener('hashchange',restore);
 restore();
})();
