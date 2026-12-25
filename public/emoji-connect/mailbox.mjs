import {flyEmoji} from './globe.js';
import {viewerCards,cards,artUrl,nativeEmoji,isAcceptedEmoji,groups,groupIcons} from './catalog.mjs';
import {translateMessage,safeEmojiDraft} from './wish.mjs';
import {neutralColor,safeColor,dragColor,installColorFilter} from './card-color.mjs';

export function createMailbox({api,T,active,openCard,orbit,onHandoffSent,embedded=false,editorOnly=false,inboxOnly=false,onReplyNavigate=()=>{},onEditorSent=()=>{},onEditorCancel=()=>{}}){
 const $=id=>document.getElementById(id), make=(tag,cl='',txt='')=>{const e=document.createElement(tag);e.className=cl;if(txt)e.textContent=txt;return e};
 const btn=(txt,fn,cl='')=>{const e=make('button',cl,txt);e.type='button';e.onclick=fn;return e};
 const max=16;
 const allChoices=()=>[...new Set([...cards,...viewerCards])];
 let wish=[],stamp=0,color=neutralColor(),feedbackTimer,retrying=false,pendingError=null,lastActionError=null;
 let renderedListKey="",shelf="received",opening=false,version=0,art=cards[0],choices=allChoices(),icons=[],letters=[],replyId=null,viewerReply=null,safetyId=null,busy=false,timer,mode='compose',handoff=null,lockedHandoff=false,requestId=crypto.randomUUID(),knownReplies=new Set(),loaded=false,refreshing=false,listFailed=false,savedDraft=null,reviewing=false;
 function status(key){$(mode==='inbox'?'mail-inbox-status':'mail-status').textContent=T(key)}
 function show(which){$('mail-status').textContent='';$('mail-inbox-status').textContent='';mode=which;$('mail-compose').hidden=which!=='compose';$('mail-inbox').hidden=which!=='inbox';$('mail-compose-tab').setAttribute('aria-pressed',String(which==='compose'));$('mail-inbox-tab').setAttribute('aria-pressed',String(which==='inbox'));if(which==='inbox')renderList();}
 function sendLabel(){
  const pending=$('mail-input').value.trim();
  $('mail-send').textContent=T(pending?'mailConvert':retrying?'retryCard':replyId?'mailSendReply':'mailSend');
 }
 function labels(){
  $('mail-compose').classList.toggle('mail-locked',lockedHandoff);
  document.querySelector('.mail-tabs').hidden=editorOnly||inboxOnly||lockedHandoff&&!retrying;
  $('mail-back').hidden=lockedHandoff&&embedded&&!retrying;
  $('mail-art').hidden=lockedHandoff;
  $('mail-art-count').hidden=lockedHandoff;
  $('mail-art-count').textContent='↔ '+choices.length;
  $('mail-art').setAttribute('aria-label',T('mailChoose'));
  $('mail-print').tabIndex=lockedHandoff?-1:0;
  $('mail-print').setAttribute('aria-label',T(lockedHandoff?'mailDesign':'mailColorGesture'));
  $('mail-print').title=lockedHandoff?'':T('mailColorGesture');
  document.querySelector('.mail-editor').hidden=lockedHandoff;
  $('mail-compose-heading').textContent=T(lockedHandoff||reviewing?'yourCard':replyId?'mailReplyChoose':'mailChoose');
  $('mail-groups').setAttribute('aria-label',T('mailGroups'));
  $('mail-groups').children[0]?.setAttribute('aria-label',T('mailQuick'));
  const more=$('mail-quick').querySelector('.picker-more');if(more)more.textContent=T('moreEmoji');
  $('mail-preview').hidden=lockedHandoff;
  $('mail-input').placeholder=T('mailWords');
  $('mail-convert').setAttribute('aria-label',T('convertWish'));
  $('mail-back').setAttribute('aria-label',T('mailBack'));
  $('mail-cancel-reply').hidden=!replyId;
  sendLabel();renderArt();renderIcons();renderList();renderPending();renderBadge();
 }
 function renderPending(){
  const panel=$('mail-pending');panel.hidden=!(lockedHandoff&&retrying&&pendingError);
  if(panel.hidden)return;
  const im=$('mail-pending-art');im.src=artUrl(art);
  im.style.filter=color[0]===100&&color[1]===0?'none':installColorFilter(document,'mail-pending-color',color);
  $('mail-pending-note').textContent=T(pendingError);
 }
 function edited(){
  requestId=crypto.randomUUID();retrying=false;
  $('mail-status').textContent='';sendLabel();
 }
 function selectArt(id){
  art=id;edited();$('mail-print').src=artUrl(id);color=neutralColor();paintColor();feedback.hidden=true;
  for(const b of $('mail-art').children)b.setAttribute('aria-pressed',String(Number(b.dataset.art)===art));
 }
 function renderArt(){
  $('mail-print').src=artUrl(art);
  paintColor();
  const row=$('mail-art'),left=row.scrollLeft;row.replaceChildren();
  if(lockedHandoff)return;
  for(const id of choices){
   const b=btn('',()=>selectArt(id),'mail-art-card');
   b.dataset.art=id;
   b.setAttribute('aria-label',T('mailDesign')+' '+id);
   b.setAttribute('aria-pressed',String(id===art));
   const im=make('img');im.alt='';im.loading='lazy';im.decoding='async';im.draggable=false;im.width=72;im.height=96;im.src=artUrl(id);b.append(im);row.append(b);
  }
  row.scrollLeft=left;
 }
 const row=$('mail-art'),print=$('mail-print'),feedback=$('mail-color-feedback');
 let railDrag=null,suppressClick=false,gesture=null,lastTap=0;
 // Native touch scrolling; mouse drag uses the same rail without accidental selection.
 row.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0){railDrag={id:e.pointerId,x:e.clientX,left:row.scrollLeft,moved:false};}});
 row.addEventListener('pointermove',e=>{if(railDrag?.id!==e.pointerId)return;const dx=e.clientX-railDrag.x;if(!railDrag.moved&&Math.abs(dx)<6)return;if(!railDrag.moved){railDrag.moved=true;row.setPointerCapture(e.pointerId);row.classList.add('dragging')}row.scrollLeft=railDrag.left-dx;});
 const endRail=e=>{if(railDrag?.id!==e.pointerId)return;suppressClick=railDrag.moved;railDrag=null;row.classList.remove('dragging');if(suppressClick)setTimeout(()=>suppressClick=false,0)};
 row.addEventListener('pointerup',endRail);row.addEventListener('pointercancel',endRail);row.addEventListener('lostpointercapture',endRail);
 row.addEventListener('click',e=>{if(suppressClick){e.preventDefault();e.stopImmediatePropagation();suppressClick=false}},true);
 row.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&row.scrollWidth>row.clientWidth){const before=row.scrollLeft;row.scrollLeft+=e.deltaY;if(row.scrollLeft!==before)e.preventDefault()}},{passive:false});
 function paintColor(){
  const filter=installColorFilter(document,'mail-preview-color',color);
  print.style.filter=color[0]===100&&color[1]===0?'none':filter;
 }
 function setColor(value,axis){
  color=safeColor(value);paintColor();edited();
  feedback.textContent=axis==='x'?T('mailColorTone')+' '+(color[1]>0?'+':'')+color[1]:axis==='y'?T('mailColorSat')+' '+color[0]+'%':T('mailColorReset');
  feedback.hidden=false;clearTimeout(feedbackTimer);feedbackTimer=setTimeout(()=>feedback.hidden=true,1000);
 }
 print.addEventListener('pointerdown',e=>{if(reviewing||lockedHandoff||!e.isPrimary||e.button!==0)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY,start:[...color],axis:null};print.setPointerCapture(e.pointerId)});
 print.addEventListener('pointermove',e=>{if(gesture?.id!==e.pointerId)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;if(!gesture.axis){if(Math.max(Math.abs(dx),Math.abs(dy))<7)return;gesture.axis=Math.abs(dx)>Math.abs(dy)?'x':'y'}setColor(dragColor(gesture.start,dx,dy,gesture.axis),gesture.axis)});
 const endColor=e=>{if(gesture?.id!==e.pointerId)return;if(e.type==='pointerup'&&!gesture.axis){const now=performance.now();if(now-lastTap<320){setColor(neutralColor());lastTap=0}else lastTap=now}gesture=null};
 print.addEventListener('pointerup',endColor);print.addEventListener('pointercancel',endColor);print.addEventListener('lostpointercapture',endColor);
 print.addEventListener('keydown',e=>{if(reviewing||lockedHandoff)return;const keys={ArrowUp:[0,-8,'y'],ArrowDown:[0,8,'y'],ArrowLeft:[-8,0,'x'],ArrowRight:[8,0,'x']};if(e.key==='Home'){e.preventDefault();setColor(neutralColor())}else if(keys[e.key]){e.preventDefault();setColor(dragColor(color,...keys[e.key]),keys[e.key][2])}});
 function renderIcons(){
  const box=$('mail-tokens');box.replaceChildren();
  icons.forEach((icon,i)=>{const b=btn(icon,()=>{icons.splice(i,1);edited();renderIcons()},'mail-token');b.setAttribute('aria-label',T('mailRemoveEmoji')+' '+icon);b.disabled=lockedHandoff;box.append(b)});
  $('mail-count').textContent=icons.length+'/'+max;
  $('mail-review').textContent='';
  $('mail-prompt').hidden=icons.length>0&&!lockedHandoff;
  $('mail-prompt').textContent=T(lockedHandoff?'mailLocked':'mailPrompt');
  sendLabel();
 }
 const quick=['🎄','✨','💌','🎁','❤️','❄️','🤗','⭐','🥰','🦌','🍪','🎅'];
 const palettes=[quick,...groups];
 const categories=$('mail-groups'),grid=$('mail-quick');
 function addIcon(icon){
  if(icons.length>=max){$('mail-review').textContent=T('mailTooLong');return}
  icons=safeEmojiDraft([...icons,icon]);edited();renderIcons();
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
  if(lockedHandoff||!convert())return;
  openCard({value:art,em:icons,color,stamp,wish},false,true);
 };
 function convert(){
  const raw=$('mail-input').value.trim();if(!raw)return true;
  const native=nativeEmoji(raw);const r=native?{icons:native,matched:true}:translateMessage(raw);
  const safe=safeEmojiDraft([...icons,...r.icons.filter(isAcceptedEmoji)]);
  if(r.clipped||safe.length>max){$('mail-review').textContent=T('mailTooLong');return false}
  icons=safe;$('mail-input').value='';edited();renderIcons();$('mail-review').textContent=T(r.matched?'messageReview':'wishPartial');return true;
 }
 $('mail-convert').onclick=convert;
 $('mail-input').oninput=sendLabel;
 $('mail-input').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();convert()}});
 function setLetters(next,animate=false){
  if(!Array.isArray(next))return;const newReplies=next.filter(x=>x.mine&&x.state==='replied'&&!x.replyOpened);
  if(animate&&active()){
   if(loaded&&newReplies.some(x=>!knownReplies.has(x.id))){orbit();status('mailNewReply')}
   knownReplies=new Set(newReplies.map(x=>x.id));
  }
  loaded=true;listFailed=false;letters=next;
  renderBadge();renderList();
 }
 const unread=x=>x.mine?x.state==='replied'&&!x.replyOpened:x.state==='delivered';
 function renderBadge(){
  const count=letters.filter(unread).length;
  const label=T('unreadMail').replace('{n}',String(count));
  for(const id of ['mail-badge','mail-entry-badge']){
   const badge=$(id);badge.hidden=count===0;badge.textContent=count?(count>99?'99+':String(count)):'';badge.setAttribute('aria-label',label);badge.title=label;
  }
 }
 async function refresh(animate=true,quiet=false,collect=active()){
  if(refreshing||busy||sending)return;
  const current=version;refreshing=true;if(!quiet)$('mail-refresh').disabled=true;
  try{
   const r=await api('list',{collect:!!collect});
   if(current===version)setLetters(r.letters,animate);
  }catch{if(current===version){listFailed=true;renderList();if(active()&&!quiet)status('mailUnavailable')}}
  finally{refreshing=false;if(!busy)$('mail-refresh').disabled=false}
 }
 async function action(name,body={},success,after,signal){
  if(busy)return false;version++;busy=true;lastActionError=null;for(const b of [$('mail-send'),$('mail-pending-retry'),$('mail-claim'),$('mail-refresh')])b.disabled=true;
  try{const r=await api(name,body,signal);setLetters(r.letters);if(success)status(success);after?.(r);return true}catch(e){lastActionError=e.status===429?(String(e.message).includes('daily limit')?'mailDailyLimit':String(e.message).includes('outstanding')?'mailOutstandingLimit':String(e.message).includes('safety')?'mailSafetyCooldown':'mailSlowDown'):'mailPendingError';status(e.status===429?lastActionError:'mailUnavailable');return false}
  finally{busy=false;for(const b of [$('mail-send'),$('mail-pending-retry'),$('mail-claim'),$('mail-refresh')])b.disabled=false}
 }
 function reset(){
  retrying=false;pendingError=null;replyId=null;viewerReply=null;art=cards[0];choices=allChoices();
  wish=[];stamp=0;color=neutralColor();feedback.hidden=true;row.scrollLeft=0;icons=[];handoff=null;lockedHandoff=false;
  requestId=crypto.randomUUID();$('mail-input').value='';
 }
 function draft(){
  return {art,choices,icons:[...icons],color:[...color],stamp,wish:[...wish],requestId,handoff,lockedHandoff,retrying,pendingError,
   input:$('mail-input').value,scroll:row.scrollLeft};
 }
 // Never pass the local conversion input or an in-progress reply to a live match.
 function handoffCard(){
  const d=savedDraft||{art,icons,color,stamp,wish,handoff};
  return d.handoff?{id:d.art,em:[...d.icons],color:[...d.color],stamp:d.stamp,wish:[...(d.wish||[])]}:null;
 }
 function finishDraft(){
  reset();
  if(savedDraft){
   ({art,choices,icons,color,stamp,wish,requestId,handoff,lockedHandoff,retrying,pendingError}=savedDraft);
   $('mail-input').value=savedDraft.input;
  }
  labels();row.scrollLeft=savedDraft?.scroll||0;savedDraft=null;show(editorOnly?'compose':'inbox');
 }
 function beginReply(id){
  if(inboxOnly){onReplyNavigate(id);return}
  if(replyId!==id){if(!replyId)savedDraft=draft();reset();replyId=id}
  labels();show('compose');$('mail-compose-heading').scrollIntoView({block:'nearest'})
 }
 const mailDialog=$('mail-unseal');
 mailDialog.oncancel=e=>e.preventDefault();
 async function cardOpen(letter,which){
  if(opening||busy)return;
  const incoming=which==='incoming',reply=which==='reply';
  const present=x=>{const mayReply=incoming&&x.state==='opened';viewerReply=mayReply?x.id:null;openCard({value:reply?x.replyArt:x.art,em:reply?x.replyEmoji:x.emoji,color:reply?x.replyColor:x.color,stamp:reply?x.replyStamp:x.stamp,wish:reply?x.replyWish:x.wish},mayReply)};
  if((incoming&&letter.state==='delivered')||(reply&&!letter.replyOpened)){
   opening=true;let opened=null;
   try{
    const ok=await action('open',{id:letter.id},null,r=>{opened=r.letters.find(l=>l.id===letter.id)});
    if(!ok||!opened){if(ok)status('mailUnavailable');return}
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
     mailDialog.showModal();await new Promise(resolve=>setTimeout(resolve,730));mailDialog.close();
    }
    if(active())present(opened);
   }finally{opening=false;if(mailDialog.open)mailDialog.close()}
  }else present(letter);
 }
 function renderList(){
  const list=$('mail-list'),visible=letters.filter(l=>l.state!=='closed');
  const arrivals=visible.filter(l=>!l.mine||l.state==='replied').sort((a,b)=>Number(unread(b))-Number(unread(a))||b.created-a.created);
  const sent=visible.filter(l=>l.mine).sort((a,b)=>b.created-a.created);
  const count=visible.filter(unread).length,waiting=sent.filter(l=>l.state!=='replied').length;
  $('mail-summary').textContent=T(listFailed?'mailDeskOffline':!loaded?'mailLoading':count===1?'mailUnreadOne':count?'mailUnreadCount':'mailQuietBox').replace('{n}',String(count));
  $('mail-summary-detail').textContent=loaded&&!listFailed&&waiting?T('mailDeskWaiting').replace('{n}',String(waiting)):'';
  $('postbox-received-count').textContent=count?String(count):'';
  $('postbox-received-count').hidden=count===0;
  $('postbox-sent-count').textContent=String(sent.length);
  for(const tab of ['received','sent'])$('postbox-'+tab).setAttribute('aria-pressed',String(shelf===tab));
  $('mail-claim').hidden=shelf==='sent';
  const chosen=shelf==='sent'?sent:arrivals;
  $('mail-empty').hidden=chosen.length>0;
  $('mail-empty').classList.toggle('mail-quiet-scene',loaded&&!listFailed&&!chosen.length);
  $('mail-empty').textContent=T(listFailed?'mailLoadFailed':!loaded?'mailLoading':shelf==='sent'?'mailSentEmpty':'mailEmpty');
  const key=JSON.stringify([document.documentElement.lang,shelf,chosen]);
  if(key===renderedListKey)return;renderedListKey=key;
  list.replaceChildren();
  for(const l of chosen){
   const reply=shelf==='received'&&l.mine&&l.state==='replied',sealed=shelf==='received'&&unread(l),which=reply?'reply':l.mine?'sent':'incoming';
   const item=make('article','mail-letter'+(sealed?' mail-letter-new':''));item.dataset.id=l.id;
   const name=make('span','mail-letter-title'),image=make('span','mail-letter-art');
   if(sealed){const stamp=make('span','mail-mini-envelope');stamp.append(make('span','mail-mini-wax'));image.append(stamp)}
   else{
    const id=reply?l.replyArt:l.art;
    if(Number.isInteger(id)&&allChoices().includes(id)){
     const im=make('img');im.src=artUrl(id);im.alt='';im.loading='lazy';im.decoding='async';im.draggable=false;image.append(im);
     const c=safeColor(reply?l.replyColor:l.color);if(c[0]!==100||c[1]!==0)im.style.filter=installColorFilter(document,'mail-thumb-'+l.id,c);
    }else image.append(make('span','mail-mini-envelope'));
   }
   image.setAttribute('aria-hidden','true');
   name.append(make('strong','',T(reply?'mailReplyTitle':l.mine?'mailOutgoing':'mailIncoming')));
   const state=sealed?'mailSealedHint':reply?'mailReplyRead':l.mine?(l.state==='replied'?'mailReplyTitle':l.state==='opened'?'mailOpened':l.state==='delivered'?'mailDelivered':'mailWaiting'):(l.state==='replied'?'mailReplySent':'mailOpened');
   name.append(make('span','mail-state',T(state)));
   const stamp=make('span','mail-letter-date',new Date(l.created).toLocaleDateString(document.documentElement.lang||'en',{month:'short',day:'numeric'}));
   const open=btn('',()=>cardOpen(l,which),'mail-letter-open');open.setAttribute('aria-label',T(reply?(sealed?'mailOpenReply':'mailReadReply'):l.mine?'mailViewSent':'mailOpen'));open.append(image,name,stamp);item.append(open);
   const menu=make('details','mail-letter-menu'),toggle=make('summary','mail-letter-more','···');toggle.setAttribute('aria-label',T('mailActions'));menu.append(toggle);
   const actions=make('div','mail-letter-actions');
   const add=(text,fn,cl)=>actions.append(btn(text,()=>{menu.open=false;fn()},cl));
   if(reply)add(T('mailViewSent'),()=>cardOpen(l,'sent'));
   if(!l.mine&&l.state==='opened')add(T('reply'),()=>beginReply(l.id));
   if(!l.mine||reply)add(T('safetyTitle'),()=>{safetyId=l.id;$('mail-safety-status').textContent='';$('mail-safety').showModal()});
   add(T('mailDiscard'),()=>action('close',{id:l.id},'mailDiscarded'),'mail-discard');menu.append(actions);item.append(menu);list.append(item);
  }
 }
 for(const tab of ['received','sent'])$('postbox-'+tab).onclick=()=>{shelf=tab;renderList();$('mail-inbox-status').textContent=''};
 // The lobby globe can be above the viewport on phones. Keep the envelope
 // visible during the request, and acknowledge only a confirmed queue entry.
 const flight=$('mail-flight');
 const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 let sending=false;
 flight.oncancel=e=>e.preventDefault();
 async function send(){
  if(busy||sending||inboxOnly&&!lockedHandoff||editorOnly&&!reviewing)return;
  if($('mail-input').value.trim()){convert();return}
  const currentReply=replyId,wasHandoff=handoff;let refreshAfterFailure=false,completed=false;
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),15000);
  sending=true;
  $('mail-status').textContent='';
  $('flight-title').textContent=T('mailSending');
  flight.classList.remove('sent','landed');
  flight.showModal();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start=performance.now();
  const stop=flyEmoji($('flight-world'),[40,-74],[32,120],'');
  try{
   const ok=await action(currentReply?'reply':'send',
    {...(currentReply?{id:currentReply}:{request:requestId}),art,emoji:icons,color,stamp,wish},
    null,null,controller.signal);
   if(!ok){
    retrying=true;sendLabel();
    if(wasHandoff&&lockedHandoff){
     pendingError=lastActionError||'mailPendingError';shelf=currentReply?'received':'sent';labels();show('inbox');
     $('mail-status').textContent='';refreshAfterFailure=true;
    }
    return;
   }
   completed=true;if(!editorOnly)shelf=currentReply?'received':'sent';if(wasHandoff)onHandoffSent();
   finishDraft();$('mail-status').textContent='';
   if(!reduced){
    const elapsed=performance.now()-start;
    await pause(Math.max(0,Math.ceil(Math.max(1,elapsed)/1250)*1250-elapsed));
   }
   // Postal drop represents successful submission; it does not imply another
   // person has received or opened this letter yet.
   stop();flight.classList.add('sent');
   if(!reduced)await pause(870);
   flight.classList.add('landed');
   $('flight-title').textContent=T(currentReply?'mailReplySent':'mailSent');
   await pause(reduced?300:500);
  }finally{
   clearTimeout(timeout);stop();flight.close();sending=false;
   if(refreshAfterFailure)await refresh(false,true);
   const target=mode==='inbox'?$('mail-claim'):$('mail-status');
   target.scrollIntoView({block:'nearest'});
   if(mode==='inbox')$('mail-claim').focus({preventScroll:true});
   if(completed&&editorOnly){setReview(false);onEditorSent(currentReply?'received':'sent')}
  }
 }
 $('mail-send').onclick=send;$('mail-pending-retry').onclick=send;
 $('mail-compose-tab').onclick=()=>{if(!inboxOnly)show('compose')};
 $('mail-inbox-tab').onclick=()=>{show('inbox');refresh()};
 $('mail-cancel-reply').onclick=()=>{finishDraft();if(editorOnly){setReview(false);onEditorCancel()}};
 $('mail-claim').onclick=()=>action('claim',{},null,r=>{shelf='received';renderList();status(r.found?'mailFound':'mailNone')});
 $('mail-refresh').onclick=()=>refresh();
 async function safety(kind){
  if(!safetyId)return;
  const ok=await action(kind,{id:safetyId,...(kind==='report'?{reason:$('mail-reason').value}:{})},kind==='report'?'reportDone':'blockDone');
  if(ok)$('mail-safety').close();else $('mail-safety-status').textContent=T('safetyFailed');
 }
 $('mail-block').onclick=()=>safety('block');$('mail-report').onclick=()=>safety('report');
 function setReview(value){
  if(!editorOnly||busy||sending)return false;
  if(value&&!convert())return false;
  reviewing=!!value;document.body.toggleAttribute('data-mail-review',reviewing);
  $('mail-compose-heading').textContent=T(reviewing?'yourCard':replyId?'mailReplyChoose':'mailChoose');
  $('mail-tokens').querySelectorAll('button').forEach(b=>b.disabled=reviewing);
  $('mail-print').tabIndex=reviewing?-1:0;return true;
 }
 function start(card,{sendNow=false,inbox=false,reply='',shelf:initialShelf=''}={}){
  if(initialShelf==='sent'||initialShelf==='received')shelf=initialShelf;
  clearInterval(timer);
  const current=savedDraft?.handoff||handoff;
  if(card&&card.ref!==current){
   savedDraft=null;reset();
   art=card.id;wish=Array.isArray(card.wish)?card.wish.filter(isAcceptedEmoji).slice(0,16):[];stamp=Number.isInteger(card.stamp)&&card.stamp>=0&&card.stamp<18?card.stamp:0;color=safeColor(card.color);choices=[...new Set([art,...allChoices()])];
   icons=card.em.slice(0,max);handoff=card.ref;
   // Only old maker tabs can explicitly request immediate delivery.
   lockedHandoff=sendNow&&!!card.locked;
   if(/^[a-f0-9-]{36}$/.test(card.ref||''))requestId=card.ref;
  }else if(!card&&current){
   // The attached letter was removed or delivered during a live match.
   if(replyId)savedDraft=null;else reset();
  }
  if((editorOnly||lockedHandoff)&&/^[a-f0-9-]{36}$/.test(reply))replyId=reply;
  labels();
  if(editorOnly)show('compose');
  else if(inboxOnly&&!sendNow)show('inbox');
  else if(card)show('compose');
  else show(inbox||letters.some(unread)?'inbox':mode);
  if(!editorOnly)timer=setInterval(()=>{if(active()&&!document.hidden)refresh()},15000);
  if(sendNow&&lockedHandoff)return send();
  return editorOnly?refresh(false,true,false):refresh();
 }
 return {start,setReview,handoffCard,stop(){clearInterval(timer)},refresh,refreshBadge:({collect=false}={})=>refresh(false,true,collect),localize:labels,replyFromViewer(){if(viewerReply)beginReply(viewerReply)}};
}
