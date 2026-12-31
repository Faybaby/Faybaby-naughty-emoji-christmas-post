'use strict';
// Share format is intentionally small, versioned and scoped to one holiday.
// Fragment text never goes in a query, a storage key, analytics or HTML.
const HolidayLink=(()=>{
 function valid(value,event){
  return Array.isArray(value)&&value.length===7&&[1,2].includes(value[0])&&value[1]===event&&
   Number.isInteger(value[2])&&value[2]>=0&&value[2]<3&&['en','zh'].includes(value[3])&&
   [42,450,42].every((n,i)=>typeof value[i+4]==='string'&&value[i+4].length<=n)&&!!value[5].trim();
 }
 function encode(data){
  if(!valid(data,data[1]))throw new TypeError('Invalid wish');
  return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(data))))
   .replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
 }
 function decode(token,id){
  if(!/^[a-zA-Z0-9_-]{1,4800}$/.test(token))return null;
  try{
   const bytes=Uint8Array.from(atob(token.replaceAll('-','+').replaceAll('_','/')),s=>s.charCodeAt(0));
   const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
   return valid(data,id)?data:null;
  }catch{return null}
 }
 // Version 1 is the original vector print. Keep that artwork on a sent
 // letter even when its slot in the picker gets a new illustration.
 const version=src=>src.endsWith('.webp')?2:1;
 const artwork=(src,v)=>v===1?src.replace(/\.webp$/,'.svg'):src;
 return {encode,decode,version,artwork};
})();
(()=>{
 const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
 const root=document.documentElement;
 const cn=()=>root.lang.startsWith('zh'),t=(en,zh)=>cn()?zh:en;
 const translate=()=>{
  for(const el of all('[data-hint]')){
   el.dataset.enHint??=el.placeholder;
   el.placeholder=t(el.dataset.enHint,el.dataset.hint);
  }
  for(const el of all('[data-label]')){
   el.dataset.enLabel??=el.getAttribute('aria-label');
   el.setAttribute('aria-label',t(el.dataset.enLabel,el.dataset.label));
  }
 };
 translate();
 document.addEventListener('xmas-language-change',translate);
 if($('#calendar')){
  const find=$('#find'),kind=$('#kind'),month=$('#month'),reset=$('#reset-list');
  const tiles=all('.ep-tile');
  const clean=value=>value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’.-]/g,'').trim();
  function filter(){
   const query=clean(find.value).split(/\s+/);
   let shown=0;
   for(const tile of tiles){
    const data=tile.dataset;
    const show=(!month.value||data.month===month.value)&&(!kind.value||data.group===kind.value)
     &&query.every(word=>clean(data.keywords).includes(word));
    tile.hidden=!show;
    if(show)shown++;
   }
   $('#matches').textContent=shown+' / '+tiles.length;
   $('#no-match').hidden=shown>0;
   reset.hidden=!month.value&&!kind.value&&!find.value;
  }
  reset.onclick=()=>{find.value=month.value=kind.value='';filter();find.focus()};
  find.oninput=kind.onchange=month.onchange=filter;
  window.addEventListener('pageshow',filter);
  filter();
  return;
 }
 const id=$('#collection').dataset.occasion;
 const options=all('.ep-choose [data-design]'),notes=all('.ep-stories article p span');
 const images=options.map(button=>button.querySelector('img').src);
 const writer=$('#writer'),reader=$('#reader'),note=$('#note'),to=$('#to'),from=$('#from');
 const cover=$('.ep-showcase .ep-stage'),letter=$('.ep-package .ep-stage');
 const savedKey='ax-saved-prints-v1',save=$('#save');
 const prefersStill=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 let current=0,active=null,received=false,suggestion=0,manual=false;
 const textAt=(i,zh=cn())=>zh?notes[i].dataset.cn:notes[i].dataset.en||notes[i].textContent;
 const caption=i=>options[i].querySelector('span').textContent;
 const scenes=new WeakMap();
 function stop(stage){
  const scene=scenes.get(stage);
  if(scene){scene.stop?.();scenes.delete(stage)}
  stage.classList.remove('ep-animating','ep-painted');
  stage.querySelector('.ep-film').shadowRoot?.replaceChildren();
 }
 // SVG groups live in their own shadow tree so pigment IDs never collide
 // across a preview and a second copy of the same artwork underneath.
 async function play(stage,i,version){
  stop(stage);
  const still=stage.querySelector('.ep-still'),layer=stage.querySelector('.ep-film');
  const src=HolidayLink.artwork(images[i],version),painted=src.endsWith('.webp');
  if(still.src!==src)still.src=src;
  still.alt=src===images[i]?caption(i):$('#reader-title').textContent;
  if(prefersStill()||!layer.attachShadow||!Element.prototype.animate)return;
  const pending={};
  scenes.set(stage,pending);
  try{
   const svg=await loadHolidayLayer(still);
   if(scenes.get(stage)!==pending||prefersStill())return;
   const tree=layer.shadowRoot||layer.attachShadow({mode:'open'});
   tree.replaceChildren(svg);
   stage.classList.toggle('ep-painted',painted);
   stage.classList.add('ep-animating');
   scenes.set(stage,performHolidayScene(tree.firstElementChild));
  }catch{
   if(scenes.get(stage)===pending)stop(stage);
  }
 }
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',()=>{
  if(prefersStill()){stop(cover);stop(letter)}
 });
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){stop(cover);stop(letter)}
 });
 const saved=()=>{
  try{
   const value=JSON.parse(localStorage.getItem(savedKey));
   if(Array.isArray(value))return new Set(value.filter(k=>typeof k==='string'));
  }catch{}
  return new Set();
 };
 const printId=()=>'holiday-'+id+'-'+(current+1);
 function syncSaved(list=saved()){
  const on=list.has(printId());
  save.setAttribute('aria-pressed',String(on));
  save.setAttribute('aria-label',on?t('Remove from saved','取消收藏'):t('Save this card','收藏贺卡'));
 }
 function tell(message){
  const area=$('#ep-flash');area.hidden=false;area.textContent=message;
 }
 save.onclick=()=>{
  const list=saved(),key=printId();
  list.has(key)?list.delete(key):list.add(key);
  try{localStorage.setItem(savedKey,JSON.stringify([...list]))}
  catch{tell(t('Saving is unavailable in this browser.','当前浏览器无法保存收藏。'));return}
  syncSaved(list);
  document.dispatchEvent(new Event('cards-saved'));
 };
 window.addEventListener('storage',()=>syncSaved());
 window.addEventListener('pageshow',()=>syncSaved());
 function count(){note.setCustomValidity('');$('#chars').textContent=note.value.length+' / '+note.maxLength}
 function choose(i,animate=true){
  current=i;
  for(const button of all('[data-design]'))button.setAttribute('aria-pressed',String(+button.dataset.design===i));
  for(const name of all('.ep-name'))name.textContent=caption(i);
  $('#slot').textContent='0'+(i+1)+' / 03';
  syncSaved();
  if(!manual){suggestion=i;note.value=textAt(i);count()}
  if(animate)play(cover,i);
  else{stop(cover);cover.querySelector('img').src=images[i];cover.querySelector('img').alt=caption(i)}
 }
 const turn=delta=>choose((current+delta+3)%3);
 all('[data-turn]').forEach(b=>b.onclick=()=>turn(+b.dataset.turn));
 all('[data-design]').forEach(b=>b.onclick=()=>choose(+b.dataset.design,!writer.open));
 $('.ep-showcase .ep-replay').onclick=()=>play(cover,current);
 let start=null;
 cover.onpointerdown=event=>{if(event.isPrimary)start=[event.clientX,event.clientY]};
 cover.onpointercancel=()=>{start=null};
 cover.onpointerup=event=>{
  if(!start||!event.isPrimary)return;
  const dx=event.clientX-start[0],dy=event.clientY-start[1];start=null;
  if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy)*1.2)turn(dx<0?1:-1);
  else if(Math.abs(dx)<8&&Math.abs(dy)<8)play(cover,current);
 };
 let shuffling=false;
 $('#draw').onclick=async()=>{
  if(shuffling)return;
  const next=(current+1+Math.floor(Math.random()*2))%3;
  if(prefersStill()||!cover.animate){choose(next);return}
  shuffling=true;
  const hand=options.map((button,j)=>{
   const face=button.querySelector('img').cloneNode();
   face.className='ep-deal';face.alt='';cover.append(face);
   const spread=(j-1)*41;
   return face.animate([
    {transform:'translateY(118%) rotate(-6deg)',opacity:0},
    {transform:'translateX('+spread+'%) rotate('+(spread*.4)+'deg)',opacity:1,offset:.48},
    {transform:'translateY('+(j===next?'0':'135%')+') rotate(0)',opacity:j===next?1:0}
   ],{duration:740,delay:40*j,easing:'ease-in-out',fill:'both'});
  });
  await Promise.allSettled(hand.map(a=>a.finished));
  hand.forEach(a=>a.effect.target.remove());
  if(!writer.open&&!reader.open)choose(next);
  shuffling=false;
 };
 document.addEventListener('xmas-language-change',()=>{
  for(const name of all('.ep-name'))name.textContent=caption(current);
  if(!manual){note.value=textAt(suggestion);count()}
  cover.querySelector('img').alt=caption(current);
  syncSaved();
 });
 function compose(){
  stop(cover);
  if(!writer.open){writer.showModal();window.xmasMeasure?.('card_start')}
  writer.scrollTop=0;
 }
 $('#write').onclick=compose;
 for(const el of all('[data-use]'))el.onclick=()=>{
  const i=+el.dataset.use;
  if(manual&&note.value.trim()&&note.value!==textAt(i)&&!confirm(t('Replace your current message with this wish?','用这句祝福替换你写的内容吗？')))return;
  manual=false;choose(i,false);compose();
 };
 note.oninput=()=>{manual=true;count()};
 $('#suggest').onclick=()=>{
  if(manual&&note.value.trim()&&!confirm(t('Replace your current message with a suggestion?','用推荐祝福替换现在的内容吗？')))return;
  suggestion=(suggestion+1)%3;note.value=textAt(suggestion);manual=true;count();
 };
 const draft=()=>[HolidayLink.version(images[current]),id,current,t('en','zh'),to.value.trim(),note.value.trim(),from.value.trim()];
 const status=message=>{$('.ep-status').textContent=message};
 let openTimer;
 function unwrap(){
  if(!reader.open||!reader.classList.contains('ep-sealed')||reader.classList.contains('ep-opening'))return;
  clearTimeout(openTimer);
  reader.classList.add('ep-opening');
  function reveal(){
   reader.classList.remove('ep-sealed','ep-opening');
   if(!reader.open||!active)return;
   play(letter,active[2],active[0]);
   reader.scrollTop=0;
   $('#reader-title').focus({preventScroll:true});
   if(received)window.xmasMeasure?.('card_reveal_complete');
  }
  if(prefersStill())reveal();
  else openTimer=setTimeout(reveal,720);
 }
 function view(data,recipient=false,opening=false){
  clearTimeout(openTimer);
  reader.classList.remove('ep-opening');
  stop(cover);stop(letter);
  active=data;received=recipient;
  const [version, ,i,lang,a,body,z]=data;
  $('#dear').textContent=a;$('#written').textContent=body;$('#signed').textContent=z;
  $('.ep-sheet').lang=lang;
  $('#ep-review').hidden=received;
  $('#reply').hidden=!received;
  $('#share').hidden=received||!navigator.share;
  $('#manual').hidden=true;$('#manual').value='';status('');
  if(writer.open)writer.close();
  const sealed=received||(opening&&!prefersStill());
  reader.classList.toggle('ep-sealed',sealed);
  if(sealed){
   const src=HolidayLink.artwork(images[i],version);
   $('.ep-stamp').src=src.replace(/\.svg$/,'-cut.svg');
   $('.ep-stamp').classList.toggle('ep-portrait',src.endsWith('.webp'));
   $('.ep-lining').style.backgroundImage='url("'+src+'")';
  }
  if(!reader.open)reader.showModal();
  reader.scrollTop=0;
  $('#reader-title').focus({preventScroll:true});
  if(!sealed)play(letter,i,version);
  else if(!received)openTimer=setTimeout(unwrap,460);
 }
 $('.ep-open').onclick=unwrap;
 $('.ep-letter .ep-replay').onclick=()=>{play(letter,active[2],active[0]);reader.scrollTo({top:0,behavior:prefersStill()?'instant':'smooth'})};
 $('#wish-form').onsubmit=event=>{
  event.preventDefault();
  if(!note.value.trim()){
   note.setCustomValidity(t('Write a message first.','请先写一句祝福。'));note.reportValidity();return;
  }
  view(draft());
 };
 $('#preview').onclick=()=>{
  if(!note.value.trim()){compose();note.focus();return}
  view(draft(),false,true);
 };
 function clearLink(){
  if(/^#(?:wish=|write|preview)/.test(location.hash)||new URLSearchParams(location.search).get('view')==='open')
   history.replaceState(history.state,'',location.pathname+'?design='+(current+1));
 }
 all('.ep-x').forEach(b=>b.onclick=()=>b.closest('dialog').close());
 for(const dialog of [reader,writer])dialog.addEventListener('close',()=>{
  if(dialog===reader&&!reader.open){clearTimeout(openTimer);stop(letter);active=null}
  if(!reader.open&&!writer.open){clearLink();play(cover,current)}
 });
 $('#revise').onclick=()=>{reader.close();compose()};
 $('#reply').onclick=()=>{
  const [, ,i,,sender,,receiver]=active;
  clearLink();reader.close();
  to.value=receiver;from.value=sender;manual=false;
  choose(i,false);compose();
 };
 const link=()=>location.origin+location.pathname+'#wish='+HolidayLink.encode(active);
 $('#copy').onclick=async()=>{
  const url=link(),card=active;
  try{
   await navigator.clipboard.writeText(url);
   if(active===card){window.xmasMeasure?.('card_link_copied');$('#manual').hidden=true;status(t('Link copied. Paste it into a message.','链接已复制，可以发给朋友了。'))}
  }catch{
   if(active!==card)return;
   const field=$('#manual');field.hidden=false;field.value=url;field.focus();field.select();
   status(t('Copy the selected link.','请手动复制选中的链接。'));
  }
 };
 $('#share').onclick=async()=>{
  try{await navigator.share({title:$('#reader-title').textContent,url:link()})}
  catch(e){if(e.name!=='AbortError')$('#copy').click()}
 };
 $('#png').onclick=async()=>{
  const data=active;
  try{
   const file=await makePostcard(HolidayLink.artwork(images[data[2]],data[0]),data);
   const url=URL.createObjectURL(file),a=document.createElement('a');
   a.download=id+'-card.png';a.href=url;
   document.body.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(url),45000);
  }catch{status(t('Image unavailable. Try the link instead.','暂时不能生成图片，试试分享链接。'))}
 };
 function route(){
  const h=location.hash,q=new URLSearchParams(location.search);
  if(h.startsWith('#wish=')){
   const data=HolidayLink.decode(h.slice(6),id);
   if(data){choose(data[2],false);view(data,true);return}
   tell(t('This link is incomplete. Ask the sender to copy the whole card link again.','链接不完整，请让发件人重新复制整条贺卡链接。'));
   if(reader.open)reader.close();
   clearLink();return;
  }
  if(reader.open&&received)reader.close();
  if($('#midnight')&&['#midnight','#ny-editor'].includes(h)){
   $('#midnight').open=true;$(h).scrollIntoView();
  }
  if(q.get('view')==='open'||h==='#preview')view(draft(),false,true);
  else if(h==='#write')compose();
 }
 $('.ep-game-link')?.addEventListener('click',()=>{$('#midnight').open=true});
 const design=Number(new URLSearchParams(location.search).get('design'));
 choose([1,2,3].includes(design)?design-1:0,!/^#(?:wish=|write|gift=|demo-|start)/.test(location.hash));
 route();
 window.addEventListener('hashchange',route);
})();

async function makePostcard(src,card){
 const picture=new Image();
 picture.src=src;await picture.decode();
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 const [, , ,lang,to,note,from]=card;
 const wrap=(content,size)=>{
  ctx.font=size+'px Georgia,serif';
  const out=[];
  const characters=typeof Intl.Segmenter==='function'?new Intl.Segmenter(lang,{granularity:'grapheme'}):null;
  for(const paragraph of content.split('\n')){
   let row='';
   for(const word of paragraph.split(/(\s+)/)){
    if(ctx.measureText(row+word).width<=804){row+=word;continue}
    if(row.trim())out.push(row.trimEnd());
    row='';
    const units=characters?Array.from(characters.segment(word),s=>s.segment):Array.from(word);
    for(const ch of units){
     if(ctx.measureText(row+ch).width>804){out.push(row);row=''}
     row+=ch;
    }
   }
   out.push(row.trim());
  }
  return out;
 };
 const lines=wrap(note.replace(/\n{3,}/g,'\n\n'),38);
 canvas.width=960;canvas.height=1280+140+lines.length*56+((to?1:0)+(from?1:0))*77;
 ctx.fillStyle='#fff7e4';ctx.fillRect(0,0,960,canvas.height);
 ctx.drawImage(picture,0,0,960,1280);
 ctx.textAlign='center';
 let y=1370;
 function ink(text,font,color,leading){
  ctx.font=font+' Georgia,serif';ctx.fillStyle=color;ctx.fillText(text,480,y,820);y+=leading;
 }
 if(to)ink(to,'bold 42px','#94362e',77);
 for(const row of lines)ink(row,'38px','#213c31',56);
 if(from){y+=21;ink(from,'italic 42px','#94362e',56)}
 return new Promise((ok,fail)=>canvas.toBlob(file=>file?ok(file):fail(Error('PNG encoding failed')),'image/png'));
}
