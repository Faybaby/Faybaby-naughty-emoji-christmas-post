import {flyEmoji} from './globe.js';
import {viewerCards,cards,artUrl,nativeEmoji,isAcceptedEmoji,groups,groupIcons} from './catalog.mjs';
import {translateMessage,safeEmojiDraft} from './wish.mjs';

export function createMailbox({api,T,active,openCard,orbit,onHandoffSent}){
 const $=id=>document.getElementById(id), make=(tag,cl='',txt='')=>{const e=document.createElement(tag);e.className=cl;if(txt)e.textContent=txt;return e};
 const btn=(txt,fn,cl='')=>{const e=make('button',cl,txt);e.type='button';e.onclick=fn;return e};
 const max=16;
 let version=0,art=cards[0],choices=[...cards],icons=[],letters=[],replyId=null,viewerReply=null,safetyId=null,busy=false,timer,mode='compose',handoff=false,savedDraft=null,requestId=crypto.randomUUID(),knownReplies=new Set(),loaded=false,refreshing=false;
 function status(key){$('mail-status').textContent=T(key)}
 function show(which){mode=which;$('mail-compose').hidden=which!=='compose';$('mail-inbox').hidden=which!=='inbox';$('mail-compose-tab').setAttribute('aria-pressed',String(which==='compose'));$('mail-inbox-tab').setAttribute('aria-pressed',String(which==='inbox'));if(which==='inbox')renderList();}
 function sendLabel(){
  const pending=$('mail-input').value.trim();
  $('mail-send').textContent=T(pending?'mailConvert':replyId?'mailSendReply':'mailSend');
 }
 function labels(){
  $('mail-compose-heading').textContent=T(replyId?'mailReplyChoose':'mailChoose');
  $('mail-groups').setAttribute('aria-label',T('mailGroups'));
  $('mail-groups').firstElementChild.setAttribute('aria-label',T('mailQuick'));
  const more=$('mail-quick').querySelector('.picker-more');
  if(more)more.textContent=T('moreEmoji');
  $('mail-input').placeholder=T('mailWords');
  $('mail-convert').setAttribute('aria-label',T('convertWish'));
  $('mail-back').setAttribute('aria-label',T('mailBack'));
  $('mail-cancel-reply').hidden=!replyId;
  sendLabel();renderArt();renderIcons();renderList();
 }
 function selectArt(id){
  art=id;requestId=crypto.randomUUID();$('mail-print').src=artUrl(id);
  for(const b of $('mail-art').children)b.setAttribute('aria-pressed',String(Number(b.dataset.art)===art));
 }
 function renderArt(){
  $('mail-print').src=artUrl(art);
  const row=$('mail-art');row.replaceChildren();
  for(const id of choices){
   const b=btn('',()=>selectArt(id),'mail-art-card');
   b.dataset.art=id;
   b.setAttribute('aria-label',T('mailDesign')+' '+id);
   b.setAttribute('aria-pressed',String(id===art));
   const im=make('img');im.alt='';im.src=artUrl(id);b.append(im);row.append(b);
  }
 }
 function renderIcons(){
  const box=$('mail-tokens');box.replaceChildren();
  icons.forEach((icon,i)=>{const b=btn(icon,()=>{icons.splice(i,1);requestId=crypto.randomUUID();renderIcons()},'mail-token');b.setAttribute('aria-label',T('mailRemoveEmoji')+' '+icon);box.append(b)});
  $('mail-count').textContent=icons.length+'/'+max;
  $('mail-review').textContent='';
  $('mail-prompt').hidden=icons.length>0;
  $('mail-prompt').textContent=T('mailPrompt');
  sendLabel();
 }
 const quick=['🎄','✨','💌','🎁','❤️','❄️','🤗','⭐','🥰','🦌','🍪','🎅'];
 const palettes=[quick,...groups];
 const categories=$('mail-groups'),grid=$('mail-quick');
 function addIcon(icon){
  if(icons.length>=max){$('mail-review').textContent=T('mailTooLong');return}
  icons=safeEmojiDraft([...icons,icon]);requestId=crypto.randomUUID();renderIcons();
 }
 function pickGroup(index){
  const options=palettes[index];
  Array.from(categories.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  grid.replaceChildren();grid.scrollTop=0;
  // Keep even the largest Unicode categories inexpensive to open on phones.
  let offset=0;
  function more(){
   grid.querySelector('.picker-more')?.remove();
   for(const icon of options.slice(offset,offset+72))grid.append(btn(icon,()=>addIcon(icon),'mail-token'));
   offset+=72;
   if(offset<options.length)grid.append(btn(T('moreEmoji'),more,'picker-more'));
  }
  more();
 }
 ['✦',...groupIcons].forEach((icon,i)=>{
  const b=btn(icon,()=>{pickGroup(i);b.scrollIntoView({block:'nearest',inline:'nearest'})});
  b.setAttribute('aria-controls','mail-quick');categories.append(b);
 });
 pickGroup(0);
 $('mail-preview').onclick=()=>{
  if(!convert())return;
  openCard({value:art,em:icons},false,true);
 };
 function convert(){
  const raw=$('mail-input').value.trim();if(!raw)return true;
  const native=nativeEmoji(raw);const r=native?{icons:native,matched:true}:translateMessage(raw);
  const safe=safeEmojiDraft([...icons,...r.icons.filter(isAcceptedEmoji)]);
  if(r.clipped||safe.length>max){$('mail-review').textContent=T('mailTooLong');return false}
  icons=safe;requestId=crypto.randomUUID();$('mail-input').value='';renderIcons();$('mail-review').textContent=T(r.matched?'messageReview':'wishPartial');return true;
 }
 $('mail-convert').onclick=convert;
 $('mail-input').oninput=sendLabel;
 $('mail-input').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();convert()}});
 $('mail-shuffle').onclick=()=>{choices=[...viewerCards].sort(()=>Math.random()-.5).slice(0,6);art=choices[0];requestId=crypto.randomUUID();renderArt()};
 function setLetters(next,animate=false){
  if(!Array.isArray(next))return;const newReplies=next.filter(x=>x.mine&&x.state==='replied'&&!x.replyOpened);
  if(animate&&loaded&&newReplies.some(x=>!knownReplies.has(x.id))&&active()){orbit();status('mailNewReply')}
  knownReplies=new Set(newReplies.map(x=>x.id));loaded=true;letters=next;
  const count=newReplies.length+letters.filter(x=>!x.mine&&x.state==='delivered').length;
  for(const id of ['mail-badge','mail-entry-badge']){$(id).hidden=!count;$(id).textContent=String(count)}
  renderList();
 }
 async function refresh(animate=true){
  if(refreshing||busy||sending)return;
  const current=version;refreshing=true;
  try{
   const r=await api('list',{collect:active()});
   if(current===version)setLetters(r.letters,animate);
  }catch{if(current===version&&active())status('mailUnavailable')}
  finally{refreshing=false}
 }
 async function action(name,body={},success,after,signal){
  if(busy)return false;version++;busy=true;for(const b of [$('mail-send'),$('mail-claim'),$('mail-refresh')])b.disabled=true;
  try{const r=await api(name,body,signal);setLetters(r.letters);if(success)status(success);after?.(r);return true}catch(e){status(e.status===429?'mailRate':'mailUnavailable');return false}
  finally{busy=false;for(const b of [$('mail-send'),$('mail-claim'),$('mail-refresh')])b.disabled=false}
 }
 // A reply borrows the same composer without replacing an unsent letter.
 // Only the artwork and validated emoji may cross into a live match.
 function draft(){return {art,choices,icons,requestId,handoff,input:$('mail-input').value}}
 function restore(d){
  art=d?.art??cards[0];choices=d?.choices??[...cards];icons=d?.icons??[];
  requestId=d?.requestId??crypto.randomUUID();handoff=!!d?.handoff;
  $('mail-input').value=d?.input??'';
  replyId=null;viewerReply=null;
  categories.scrollLeft=0;pickGroup(0);
 }
 function finishDraft(){
  restore(savedDraft);savedDraft=null;labels();show('inbox');
 }
 function beginReply(id){
  if(replyId!==id){
   if(!replyId)savedDraft=draft();
   restore();replyId=id;
  }
  labels();show('compose');$('mail-compose-heading').scrollIntoView({block:'nearest'});
 }
 function handoffCard(){
  const d=savedDraft||draft();
  return d.handoff?{id:d.art,em:[...d.icons]}:null;
 }
 function cardOpen(letter,which){
  const incoming=which==='incoming',reply=which==='reply';
  const present=x=>{const mayReply=incoming&&x.state==='opened';viewerReply=mayReply?x.id:null;openCard({value:reply?x.replyArt:x.art,em:reply?x.replyEmoji:x.emoji},mayReply)};
  if((incoming&&letter.state==='delivered')||(reply&&!letter.replyOpened)){
   // The recipient explicitly opens the sealed letter; animation occurs before the card is shown.
   action('open',{id:letter.id},null,r=>{const x=r.letters.find(l=>l.id===letter.id);if(x)present(x)});
  }else present(letter);
 }
 function renderList(){
  const list=$('mail-list');list.replaceChildren();const visible=letters.filter(l=>l.state!=='closed');$('mail-empty').hidden=visible.length>0;
  for(const l of visible){
   const item=make('article','mail-letter'),head=make('div','mail-letter-head'),seal=make('span','mail-seal',l.mine?'📮':'💌');
   const name=make('div','mail-letter-title');name.append(make('strong','',T(l.mine?'mailOutgoing':'mailIncoming')),make('small','',new Date(l.created).toLocaleDateString(document.documentElement.lang||'en',{month:'short',day:'numeric'})));
   head.append(seal,name);item.append(head);
   const state=l.mine?(l.state==='replied'?(l.replyOpened?'mailReplyRead':'mailNewReply'):'mailWaiting'):(l.state==='replied'?'mailReplySent':l.state==='opened'?'mailOpened':'mailSealed');item.append(make('p','mail-state',T(state)));
   const actions=make('div','mail-letter-actions');
   if(l.mine){
    actions.append(btn(T('mailViewSent'),()=>cardOpen(l,'sent')));
    if(l.state==='replied')actions.append(btn(T(l.replyOpened?'mailReadReply':'mailOpenReply'),()=>cardOpen(l,'reply'),'mail-action-main'));
   }else{
    actions.append(btn(T('mailOpen'),()=>cardOpen(l,'incoming'),'mail-action-main'));
    if(l.state==='opened')actions.append(btn(T('reply'),()=>beginReply(l.id)));
   }
   if(!l.mine||l.state==='replied'){const shield=btn('🛡',()=>{safetyId=l.id;$('mail-safety-status').textContent='';$('mail-safety').showModal()},'mail-safety-icon');shield.setAttribute('aria-label',T('safetyTitle'));shield.title=T('safetyTitle');actions.append(shield)}
   const discard=btn(T('mailDiscard'),()=>action('close',{id:l.id},'mailDiscarded'),'mail-discard');actions.append(discard);item.append(actions);list.append(item);
  }
 }
 // The lobby globe can be above the viewport on phones. Keep the envelope
 // visible during the request, and acknowledge only a confirmed queue entry.
 const flight=$('mail-flight');
 const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 let sending=false;
 flight.oncancel=e=>e.preventDefault();
 async function send(){
  if(busy||sending)return;
  if($('mail-input').value.trim()){convert();return}
  const currentReply=replyId,wasHandoff=handoff;
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),15000);
  sending=true;
  $('mail-status').textContent='';
  $('flight-title').textContent=T('mailSending');
  flight.classList.remove('sent');
  flight.showModal();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start=performance.now();
  const stop=flyEmoji($('flight-world'),[40,-74],[32,120],'');
  try{
   const ok=await action(currentReply?'reply':'send',
    {...(currentReply?{id:currentReply}:{request:requestId}),art,emoji:icons},
    currentReply?'mailReplySent':'mailWaiting',null,controller.signal);
   if(!ok)return;
   if(wasHandoff)onHandoffSent();
   finishDraft();
   if(!reduced)await pause(Math.max(0,1250-(performance.now()-start)));
   flight.classList.add('sent');
   $('flight-title').textContent=T(currentReply?'mailReplySent':'mailSent');
   await pause(680);
  }finally{
   clearTimeout(timeout);stop();flight.close();sending=false;
   const target=mode==='inbox'?$('mail-inbox-tab'):$('mail-status');
   target.scrollIntoView({block:'nearest'});
   if(mode==='inbox')target.focus({preventScroll:true});
  }
 }
 $('mail-send').onclick=send;
 $('mail-compose-tab').onclick=()=>{show('compose')};
 $('mail-inbox-tab').onclick=()=>{show('inbox');refresh()};
 $('mail-cancel-reply').onclick=finishDraft;
 $('mail-claim').onclick=()=>action('claim',{},null,r=>status(r.found?'mailFound':'mailNone'));
 $('mail-refresh').onclick=()=>refresh();
 async function safety(kind){
  if(!safetyId)return;
  const ok=await action(kind,{id:safetyId,...(kind==='report'?{reason:$('mail-reason').value}:{})},kind==='report'?'reportDone':'blockDone');
  if(ok)$('mail-safety').close();else $('mail-safety-status').textContent=T('safetyFailed');
 }
 $('mail-block').onclick=()=>safety('block');$('mail-report').onclick=()=>safety('report');
 function start(card){
  clearInterval(timer);
  if(card&&!handoffCard()){
   restore({art:card.id,choices:[...new Set([card.id,...cards])].slice(0,6),icons:card.em.slice(0,max),handoff:true});
  }else if(!card&&handoffCard()){
   // Removed in the lobby or already delivered to a live match.
   if(replyId)savedDraft=null;else restore();
  }
  labels();
  const unread=letters.some(x=>x.mine&&x.state==='replied'&&!x.replyOpened||!x.mine&&x.state==='delivered');
  show(!card&&unread?'inbox':'compose');
  refresh();timer=setInterval(()=>{if(active()&&!document.hidden)refresh()},15000);
 }
 return {start,handoffCard,stop(){clearInterval(timer)},refresh,refreshBadge:()=>refresh(false),localize:labels,replyFromViewer(){if(viewerReply)beginReply(viewerReply)}};
}
