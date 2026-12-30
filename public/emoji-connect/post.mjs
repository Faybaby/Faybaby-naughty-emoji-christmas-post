import {safeColor,installColorFilter} from './card-color.mjs';
import {humanAvatars,regionFlag,cards,allCards,artUrl,isAcceptedEmoji,groups,groupIcons,nativeEmoji,MAX_EMOJI} from './catalog.mjs';
import {labels} from './labels.mjs';
import {flyEmoji} from './globe.js';
import {helpers,pickHelper,response,helperNames,shouldSurprise} from './practice.mjs';
import {translateMessage,safeEmojiDraft} from './wish.mjs';
import {createMailbox} from './mailbox.mjs';
import {postCardModel,printedCard} from './printed-card.mjs';
const $=id=>document.getElementById(id);
const RELAY=['localhost','127.0.0.1'].includes(location.hostname)?'':'https://emoji-post-match-relay.workspace-223531.chatgpt.site';
let language=localStorage.getItem('emoji-post-language')||'en',animal=humanAvatars[0],token='',partner=null,phase='setup',draft=[],huge=false,pollTimer,practiceTimer,practiceJob,epoch=0,busy=false,practice=null,lastHelper='',practiceTurn=0,practiceRewarded=false,practiceContext={};
const history=[], letters=new Map(),seenEvents=new Set(),acks=new Set();
let selectedDraftIndex=null,stickerTarget=null,countryCode=null,countrySource='unknown',flagHidden=false;
const T=k=>labels[language]?.[k]||labels.en[k]||k;
let safetyDevice;
try{ safetyDevice=localStorage.getItem('emoji-post-safety-id');if(!/^[a-f0-9-]{36}$/.test(safetyDevice||'')){safetyDevice=crypto.randomUUID();localStorage.setItem('emoji-post-safety-id',safetyDevice)} }catch{safetyDevice=crypto.randomUUID()}
let safetyBusy=false;
function localizeSafety(){for(const [id,key] of [['save','downloadChat'],['safety','safetyTitle']]){const b=$(id);b.title=T(key);b.setAttribute('aria-label',T(key));}}
$('safety').onclick=()=>{if(practice||!token||phase!=='room')return;$('safety-status').textContent='';$('safety-dialog').showModal()};
async function safetyAction(action){
 if(safetyBusy||practice||!token||phase!=='room')return;
 safetyBusy=true;const t=token,n=epoch;const dialog=$('safety-dialog');$('block-visitor').disabled=$('report-visitor').disabled=true;
 try{await api(action,action==='report'?{reason:$('report-reason').value}:{},t);
  if(n!==epoch)return;dialog.close();leaveLocal();status(T(action==='report'?'reportDone':'blockDone'));
 }catch(e){if(n===epoch)$('safety-status').textContent=T('safetyFailed')}
 finally{safetyBusy=false;$('block-visitor').disabled=$('report-visitor').disabled=false;}
}
$('block-visitor').onclick=()=>safetyAction('block');$('report-visitor').onclick=()=>safetyAction('report');
const handoffParams=new URLSearchParams(location.hash.slice(1));
let pendingCard=null,sendingHandoff=false;
try{
 const id=Number(handoffParams.get('art')),ref=handoffParams.get('ref'),em=safeEmojiDraft(JSON.parse(handoffParams.get('em')||'[]').filter(isAcceptedEmoji));
 if(allCards.includes(id)&&ref&&/^[a-f0-9-]{36}$/.test(ref))pendingCard={id,ref,em:em.slice(0,16),wish:safeEmojiDraft(JSON.parse(handoffParams.get('wish')||'[]').filter(isAcceptedEmoji)).slice(0,16),color:safeColor(JSON.parse(handoffParams.get('color')||'null')),stamp:Math.max(0,Math.min(17,Number(handoffParams.get('stamp'))||0))|0,locked:handoffParams.get('mode')==='stranger'};
}catch{}
const modeParam=handoffParams.get('mode');
const resultEditor=modeParam==='result'&&window.parent!==window&&!!pendingCard;
const embeddedInbox=modeParam==='inbox'&&window.parent!==window;
const embedded=window.parent!==window&&(!!pendingCard||embeddedInbox);
const inboxOnly=!resultEditor&&!(embedded&&pendingCard&&modeParam==='compose');
const editorRef=resultEditor?pendingCard.ref:null;
let editorActive=true;
const editorReply=resultEditor&&/^[a-f0-9-]{36}$/.test(handoffParams.get('reply')||'')?handoffParams.get('reply'):'';
if(resultEditor)document.body.classList.add('post-result-editor');
if(inboxOnly)document.body.classList.add('mailbox-inbox-only');
if(embedded){
 document.body.classList.add('post-embedded');
 const lang=handoffParams.get('lang');if(['en','zh','ja','es'].includes(lang))language=lang;
}
if(pendingCard&&!resultEditor)historyReplace();
function historyReplace(){window.history.replaceState(null,'',location.pathname+location.search)}
function renderHandoff(){
 const preview=$('handoff-card');preview.hidden=!pendingCard||pendingCard.locked;
 // An anonymous postal handoff is never an attachment for a live match.
 if(pendingCard?.locked){$('match-action').textContent=T('matchLive');return}
 $('match-action').textContent=T(pendingCard?'matchSend':'matchLive');
 if(pendingCard){$('handoff-art').src=artUrl(pendingCard.id);$('handoff-art').style.filter=installColorFilter(document,'handoff-color',pendingCard.color);$('handoff-em').textContent=pendingCard.em.join(' ')}
}
async function sendHandoff(){
 if(!pendingCard||pendingCard.locked||sendingHandoff||phase!=='room')return;
 const card=pendingCard;sendingHandoff=true;
 // Automatic characters are practice, never a delivery receipt for a real user.
 if(practice){await send('card',card.id,card.em.length?card.em:undefined,card.color);sendingHandoff=false;return;}
 const ok=await send('card',card.id,card.em.length?card.em:undefined,card.color);
 sendingHandoff=false;
 if(ok){pendingCard=null;$('handoff-retry').hidden=true;renderHandoff();if(typeof BroadcastChannel==='function'){const bc=new BroadcastChannel('xmas-post-handoff-v1');bc.postMessage({type:'sent',ref:card.ref});bc.close()}if(window.parent!==window)window.parent.postMessage({type:'sent',ref:card.ref},location.origin)}
 else {$('handoff-retry').hidden=false;status(T('handoffFailed'));}
}
$('handoff-remove').onclick=()=>{pendingCard=null;renderHandoff()};$('handoff-retry').onclick=sendHandoff;
const status=s=>{$('status').textContent=s;clearTimeout(status.t);status.t=setTimeout(()=>$('status').textContent='',3500)};
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n}
function button(text,fn,label){const b=el('button','',text);b.type='button';if(label)b.setAttribute('aria-label',label);b.onclick=fn;return b}
function avatar(a,f=''){const p=el('span','avatar',a);if(f){const mark=el('span','flag'+(f==='🏳️'?' unknown-flag':''),f);if(f==='🏳️')mark.setAttribute('aria-label',T('unknownRegion'));p.append(mark)}return p}
function characterName(key){return helperNames[language]?.[key]||helperNames.en[key]}
function roleName(a){const role=helpers.find(h=>h.animal===a);return role?characterName(role.key):T('stranger')}
function updateSelected(){const role=helpers.find(h=>h.animal===animal);$('selected-character').textContent=role?T('selectedRole')+' '+characterName(role.key):'';for(const b of $('animals').children)b.setAttribute('aria-label',b.textContent+' '+roleName(b.textContent));}
function updatePartner(){if(!partner)return;const title=practice?characterName(practice.key):T('stranger');const text=el('span','match-label');text.append(el('strong','',title));text.append(el('small','practice-badge',practice?T('autoLabel'):T('humanLabel')));$('match').replaceChildren(avatar(partner.animal,partner.flag),text);$('real-match').hidden=!practice;$('safety').hidden=!!practice||!token;$('room-tip').textContent=practice?(practice.key==='santa'?T('santaOpening'):T('practiceTip')):T('tip')}
function localize(){if(embedded){const brand=document.querySelector('header .brand');brand.textContent='← '+T('backToCard');brand.setAttribute('aria-label',T('backToCard'))}$('language-code').textContent=({en:'EN',zh:'中',ja:'日',es:'ES'})[language]||'EN';$('language-options').querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-current',String(b.dataset.lang===language)));document.documentElement.lang=language==='zh'?'zh-CN':language;document.querySelectorAll('[data-text]').forEach(e=>e.textContent=T(e.dataset.text));if(embedded)document.querySelector('#setup .friend').textContent=T('backToCard');updateCountry();$('wish-input').placeholder=T('typeMessage');$('wish-input').setAttribute('aria-label',T('typeMessage'));updateSelected();updatePartner();localizeSafety();renderDraft();renderHandoff();mail.localize();if(inboxOnly){document.querySelector('.mail-intro').textContent=T('mailInboxIntro');}updateOnlineLabel()}
function show(state){phase=state;$('mailbox').hidden=state!=='mailbox';document.body.classList.toggle('mailbox-mode',state==='mailbox');if(state!=='mailbox')mail.stop();$('setup').hidden=state!=='setup';$('waiting').hidden=state!=='waiting';$('lobby').hidden=state==='room';$('room').hidden=state!=='room';document.body.classList.toggle('chatting',state==='room')}
function renderDraft(){
 const tray=$('draft'),x=tray.scrollLeft;
 tray.replaceChildren();tray.hidden=!draft.length;
 if(selectedDraftIndex!==null&&selectedDraftIndex>=draft.length)selectedDraftIndex=null;
 draft.forEach((emoji,i)=>{
  const b=button(emoji,()=>{
   selectedDraftIndex=selectedDraftIndex===i?null:i;
   $('wish-feedback').textContent=selectedDraftIndex===null?'':T('replaceEmoji');
   renderDraft();
   if(selectedDraftIndex!==null)tray.children[selectedDraftIndex]?.focus({preventScroll:true});
  },emoji+' '+(i+1));
  b.className='draft-token';b.setAttribute('aria-pressed',String(selectedDraftIndex===i));tray.append(b)
 });
 tray.scrollLeft=x;
 const raw=$('wish-input').value.trim(),native=nativeEmoji(raw),pending=!!raw&&native===null,action=$('send');
 $('count').textContent=(draft.length+(native?.length||0))+'/'+MAX_EMOJI;
 if(pending)action.textContent='✨';
 else action.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 21 3l-7.5 18-3.2-7.3L3 11.5Z"/><path d="m10.3 13.7 5.9-5.9"/></svg>';
 action.setAttribute('aria-label',pending?T('convertWish'):T('send'));
 action.title=pending?T('convertWish'):T('send');
 action.classList.toggle('translating',pending);
 action.disabled=busy||(!pending&&!draft.length&&!native?.length);
 $('undo').disabled=!draft.length;tray.classList.toggle('large',huge)
}
function picker(i){
 $('picker').classList.toggle('prints',i==='cards');$('picker').replaceChildren();$('picker').scrollTop=0;
 if(i==='cards'){for(const id of cards){const b=button('',()=>send('card',id),'Illustrated card '+id),im=el('img');im.src=artUrl(id);im.alt='Christmas card';b.append(im);$('picker').append(b)}}
 else{
  const options=practice&&i===0?[...new Set([...groups[i],'🍟','🥕','🦴','💨','🤢','🐦','🌊','🐾','🪽','🧂','🧼','🫧','🥛'])]:groups[i];
  let offset=0;const page=144;
  const addPage=()=>{
   $('picker').querySelector('.picker-more')?.remove();
   for(const emoji of options.slice(offset,offset+page))$('picker').append(button(emoji,()=>{if(selectedDraftIndex!==null){draft[selectedDraftIndex]=emoji;draft=safeEmojiDraft(draft);selectedDraftIndex=null;$('wish-feedback').textContent='';renderDraft()}else if(draft.length<MAX_EMOJI){draft.push(emoji);renderDraft()}},emoji));
   offset+=page;
   if(offset<options.length){const more=button(T('moreEmoji'),addPage,T('moreEmoji'));more.className='picker-more';$('picker').append(more)}
  };
  addPage();
 }
 $('cards').setAttribute('aria-pressed',String(i==='cards'));Array.from($('groups').children).forEach((x,j)=>x.setAttribute('aria-pressed',String(j===i)))
}
async function api(action,b={},t=token,signal){const r=await fetch(RELAY+'/api/emoji/'+action,{method:'POST',signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({...b,token:t}),cache:'no-store'});const x=await r.json();if(!r.ok){const e=Error(x.error);e.status=r.status;throw e}return x}
function leaveLocal(){clearTimeout(pollTimer);clearTimeout(practiceTimer);clearTimeout(practiceJob);epoch++;token='';$('safety').hidden=true;if($('safety-dialog').open)$('safety-dialog').close();practice=null;practiceTurn=0;practiceRewarded=false;practiceContext={};$('real-match').hidden=true;$('save').disabled=true;partner=null;busy=false;draft=[];selectedDraftIndex=null;huge=false;for(const letter of history)letter.cancel?.();history.length=0;letters.clear();seenEvents.clear();acks.clear();$('messages').replaceChildren();$('wish-input').value='';$('wish-feedback').textContent='';$('notice').textContent='';show('setup');renderDraft();renderHandoff();}
async function disconnect(){const t=token;leaveLocal();if(t)try{await api('leave',{},t)}catch{}}
function scroll(){requestAnimationFrame(()=>$('log').scrollTop=$('log').scrollHeight)}
function resetCardViewer(){
 const frame=$('cardView');
 $('viewer').querySelector('.post-print-fallback')?.remove();
 frame.hidden=false;
 frame.src='about:blank';
}
function showCard(m,mayReply=true,preview=false){
 resetCardViewer();$('reply').hidden=!mayReply;$('preview-title').hidden=!preview;
 const model=postCardModel(m,language),frame=$('cardView');
 if(model.kind==='interactive'){
  frame.src='/c/#'+new URLSearchParams({post:String(model.id),stamp:String(model.stamp),lang:language,...(preview?{preview:'1'}:{}),...(model.color[0]!==100||model.color[1]!==0?{color:JSON.stringify(model.color)}:{}),...(model.icons.length?{em:JSON.stringify(model.icons)}:{}),...(model.wish.length?{wish:JSON.stringify(model.wish)}:{})});
 }else{
  // Old queued letters must retain their original artwork and actual emoji.
  // The existing viewer header / Reply controls remain fully intact.
  frame.hidden=true;
  frame.after(printedCard(model));
 }
 if(!$('viewer').open)$('viewer').showModal();
}
$('cardView').addEventListener('load',()=>{
 const frame=$('cardView');try{
  const doc=frame.contentDocument;
  if(!doc||doc.location.origin!==location.origin||doc.location.pathname!=='/c/'||!doc.location.hash.startsWith('#post='))return;
  const style=doc.createElement('style');
  style.textContent=':is(button,a,summary,[role=button]):focus-visible{outline:none!important;outline-offset:0!important} :is(.hero-sound,.xmas-sfx,.christmas-music,.xmas-language,#folio-sound):focus-visible{filter:brightness(1.12)} #jacket button:focus-visible .prompt{outline:none!important;box-shadow:none;text-decoration:underline;text-underline-offset:5px} #jacket .prompt{border-bottom:0}';
  if($('reply').hidden){
   // Sent letters and read replies cannot receive another reply.
   style.textContent+='#recipient-actions>#btn-roast-back{display:none!important}#screen-unwrap.recipient-redesign:not(.locked) #recipient-actions{grid-template-columns:repeat(4,minmax(0,1fr))}';
  }
  doc.head.append(style);
 }catch{}
});
function sticker(m){stickerTarget=m.id;$('sticker-options').replaceChildren();for(const e of groups[0])$('sticker-options').append(button(e,async()=>{try{if(!practice)await api('sticker',{id:stickerTarget,value:e});renderSticker(m.id,e);$('stickers').close()}catch(err){status(T(err.status===429?'slowDown':'error'))}},e));$('stickers').showModal()}
function renderSticker(id,value){const m=letters.get(id);if(!m||!m.opened)return;m.content.querySelector('.sticker')?.remove();m.content.append(el('span','sticker',value));}
$('viewer').onclose=resetCardViewer;
window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===$('cardView').contentWindow&&e.data==='emoji-post-reply'&&!$('reply').hidden)$('reply').click()});
function renderLetter(m,mine){const p=el('article','letter'+(mine?' mine':''));const other=mine?{animal,flag:$('country').value}:partner;p.append(avatar(other?.animal||'💌',other?.flag||''));const content=el('div','content');const receipt=el('small','receipt',T('sealed'));const rec={...m,mine,opened:mine,receipt,content};letters.set(m.id,rec);history.push(rec);$('save').disabled=false;if(history.length>200){const old=history.shift();letters.delete(old.id);old.cancel?.();old.content.parentElement.remove()}
 function opened(automatic=false){rec.opened=true;const b=el(m.kind==='card'?'button':'div','bubble'+(m.huge?' huge':'')+(m.kind==='card'?' print-card':''));if(m.kind==='card'){const im=el('img');im.src=artUrl(m.value);im.alt='Christmas card';if(m.color)im.style.filter=installColorFilter(document,'chat-card-'+m.id,safeColor(m.color));b.append(im,el('span','',T('tapCard')));if(m.em?.length)b.append(el('span','card-emoji',m.em.join(' ')));b.onclick=()=>showCard(m)}else{b.textContent=m.value.join(' ');if(!mine)b.onclick=()=>sticker(m)}content.replaceChildren(b,receipt);receipt.textContent=mine?T('sealed'):T(automatic?'autoRevealed':'opened');scroll();}
 if(mine)opened();else{
  const n=epoch;let timer,observer,visible=false;
  const cancel=()=>{clearTimeout(timer);observer?.disconnect();document.removeEventListener('visibilitychange',schedule)};
  rec.cancel=cancel;
  async function openEnvelope(automatic=false){
   if(rec.opened||rec.opening||n!==epoch||!content.isConnected)return;
   cancel();rec.opening=true;env.setAttribute('aria-disabled','true');env.classList.add('opening');
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   await new Promise(resolve=>setTimeout(resolve,reduced?0:760));
   if(n!==epoch||!content.isConnected)return;
   opened(automatic);content.firstElementChild.classList.add('revealed-letter');if(m.kind==='card'&&!automatic&&!$('viewer').open)showCard(m);
   if(!practice)try{await api('open',{id:m.id,automatic})}catch{status(T('error'))}
  }
  const env=button('',()=>openEnvelope(false),T('openEnvelope'));
  env.className='envelope';env.append(el('span','envelope-paper'),el('span','envelope-flap'),el('span','seal','♥'));content.append(env,receipt);
  function schedule(){
   clearTimeout(timer);
   if(visible&&!document.hidden&&!rec.opened&&!rec.opening&&n===epoch)timer=setTimeout(()=>openEnvelope(true),2000);
  }
  if(typeof IntersectionObserver==='function'){
   observer=new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting&&e.intersectionRatio>=.3);schedule()},{root:$('log'),threshold:[0,.3,1]});
   observer.observe(env);
  }else{visible=true;schedule()}
  document.addEventListener('visibilitychange',schedule);

 }
 p.append(content);$('messages').append(p);scroll();}
async function send(kind,value,em,color){if(practice&&phase==='room'&&!busy){practiceSend(kind,value,em,color);return true}if(!token||phase!=='room'||busy)return false;busy=true;renderDraft();try{const r=await api('send',{kind,value,...(em?{em}:{}),...(kind==='card'&&color?{color}:{}),huge:huge&&kind==='emoji'&&value.length===1});renderLetter(r.letter,true);if(kind==='emoji'){draft=[];selectedDraftIndex=null;$('wish-feedback').textContent=''}return true}catch(e){status(T(e.status===429?'slowDown':'error'));return false}finally{busy=false;renderDraft()}}
async function beginPractice(manual){
 if(practice||phase==='room'||(!manual&&phase!=='waiting'))return;
 const n=epoch,t=token;
 clearTimeout(practiceTimer);
 if(phase==='waiting'&&t){
  try{await api('cancel_wait',{},t)}catch(e){if(e.status===409){return}/* Offline fallback: unmatched session will expire. */}
  if(n!==epoch||phase==='room')return;
 }
 leaveLocal();
 practice=pickHelper(Math.random,lastHelper);lastHelper=practice.key;
 partner={animal:practice.animal,flag:''};practiceTurn=0;practiceContext={seed:Math.floor(Math.random()*3)};
 updatePartner();show('room');picker(0);renderDraft();
 const activeEpoch=epoch,helper=practice;
 renderLetter({id:crypto.randomUUID(),kind:'emoji',value:helper.hello},false);
 if(pendingCard&&!pendingCard.locked)sendHandoff();else practiceJob=setTimeout(()=>{if(epoch===activeEpoch&&practice===helper){renderLetter({id:crypto.randomUUID(),kind:'card',value:helper.cards[0]},false)}},900);
}
function practiceSend(kind,value,em,color){
 if(!practice||busy)return;
 clearTimeout(practiceJob);busy=true;renderDraft();
 const n=epoch,helper=practice,id=crypto.randomUUID(),turn=++practiceTurn;
 renderLetter({id,kind,value,...(em?{em}:{}),...(kind==='card'&&color?{color}:{}),huge:huge&&kind==='emoji'&&value.length===1},true);if(kind==='emoji'){draft=[];selectedDraftIndex=null;$('wish-feedback').textContent=''};
 const outgoing=letters.get(id);
 const reply=response(helper,turn,kind,value,practiceContext);
 practiceJob=setTimeout(()=>{if(epoch!==n||practice!==helper)return;if(outgoing)outgoing.receipt.textContent=T('autoOpened');renderLetter({id:crypto.randomUUID(),...reply},false);if(reply.goal&&!practiceRewarded){practiceRewarded=true;renderLetter({id:crypto.randomUUID(),kind:'card',value:reply.bonus},false)}busy=false;renderDraft()},650+Math.floor(Math.random()*600));
}
async function poll(n){if(!token||n!==epoch)return;try{const sent=[...acks].slice(0,100);const r=await api('poll',{ack:sent});if(n!==epoch)return;sent.forEach(x=>acks.delete(x));for(const e of r.events){if(e.eventId){acks.add(e.eventId);if(seenEvents.has(e.eventId))continue;seenEvents.add(e.eventId);if(seenEvents.size>300)seenEvents.delete(seenEvents.values().next().value)}if(e.type==='matched'){if(phase==='room'&&partner)continue;clearTimeout(practiceTimer);partner=e;updatePartner();show('room');sendHandoff()}else if(e.type==='letter')renderLetter(e,false);else if(e.type==='open'){const m=letters.get(e.id);if(m&&m.mine){m.receipt.textContent=T(e.automatic?'autoRevealed':'humanOpened');m.receipt.classList.toggle('confirmed',!e.automatic)}}else if(e.type==='sticker')renderSticker(e.id,e.value);else if(e.type==='left'){leaveLocal();status(T('ended'));return}}
 pollTimer=setTimeout(()=>poll(n),phase==='waiting'?1500:2200);
 }catch{if(n===epoch){const wasWaiting=phase==='waiting';leaveLocal();if(wasWaiting)beginPractice(true);else status(T('error'))}}}
// Decorative flags are shuffled independently of appearance and never sent as a location.
const decorativeRegions=['US','JP','BR','FR','GB','KR','SE'];
for(let i=decorativeRegions.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[decorativeRegions[i],decorativeRegions[j]]=[decorativeRegions[j],decorativeRegions[i]]}
for(const [i,a] of humanAvatars.entries()){const b=button(a,()=>{animal=a;Array.from($('animals').children).forEach(x=>x.setAttribute('aria-pressed',String(x.textContent===a)));updateSelected()},a);b.className='avatar';const flag=el('span','avatar-decoration','');flag.dataset.decorativeFlag=regionFlag(decorativeRegions[i]);flag.setAttribute('aria-hidden','true');b.append(flag);b.setAttribute('aria-pressed',String(a===animal));$('animals').append(b)}
function updateCountry(){
 const label=countryCode?new Intl.DisplayNames([language==='zh'?'zh-CN':language],{type:'region'}).of(countryCode):T('unknownRegion');
 const flag=countryCode?regionFlag(countryCode):'🏳️';
 $('country').value=flagHidden?'':flag;
 $('country-status').textContent=flagHidden?T('flagHidden'):flag+' '+label+(countrySource==='browser'?' · '+T('browserRegion'):'');
 $('country-hide').textContent=T(flagHidden?'showFlag':'hideFlag');
}
function fallbackCountry(){
 try{const code=new Intl.Locale(navigator.language).region;if(code&&regionFlag(code)!=='🏳️'){countryCode=code;countrySource='browser'}}catch{}
 updateCountry();
}
fallbackCountry();
const countryDetection=(async()=>{
 try{
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),1200);
  try{
   const r=await fetch(RELAY+'/api/emoji/country',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',cache:'no-store',signal:controller.signal});
   const data=await r.json();
   if(r.ok&&data.country&&regionFlag(data.country)!=='🏳️'){countryCode=data.country;countrySource='network';updateCountry()}
  }finally{clearTimeout(timer)}
 }catch{}
})();
$('country-hide').onclick=()=>{flagHidden=!flagHidden;updateCountry()};
groups.forEach((g,i)=>$('groups').append(button(groupIcons[i],()=>picker(i),groupIcons[i])));
$('cards').onclick=()=>picker('cards');$('undo').onclick=()=>{if(selectedDraftIndex!==null){draft.splice(selectedDraftIndex,1);selectedDraftIndex=null;$('wish-feedback').textContent=''}else draft.pop();draft=safeEmojiDraft(draft);renderDraft()};$('send').onclick=()=>{
 const raw=$('wish-input').value.trim(),native=nativeEmoji(raw);
 if(raw&&native===null){convertDraft();return}
 const combined=[...draft,...(native||[])];
 if(combined.length>MAX_EMOJI){$('wish-feedback').textContent=T('messageTooLong');return}
 if(native?.length){$('wish-input').value='';draft=safeEmojiDraft(combined);renderDraft()}
 if(draft.length)send('emoji',[...draft]);
};
async function startFind(forceReal=false){if(busy)return;if(!forceReal&&shouldSurprise()){await countryDetection;beginPractice(true);return}busy=true;const n=++epoch;$('waitingAnimal').textContent=animal;show('waiting');try{await countryDetection;if(n!==epoch)return;const r=await api('join',{animal,flag:$('country').value,device:safetyDevice});if(n!==epoch){await api('leave',{},r.token);return}token=r.token;busy=false;poll(n);practiceTimer=setTimeout(()=>beginPractice(false),3000)}catch{if(n===epoch){leaveLocal();$('notice').textContent=T('error');beginPractice(true)}}}
$('find').onclick=()=>startFind(false);
$('real-match').onclick=async()=>{await disconnect();startFind(true)};$('cancel').onclick=disconnect;$('leave').onclick=()=>$('quit').showModal();let returnToMaker=false;
async function returnCard(){await disconnect();window.parent.postMessage({type:'xmas-post-returned'},location.origin)}
$('confirm').onclick=async()=>{const returning=returnToMaker;returnToMaker=false;if(returning)await returnCard();else await disconnect()};
$('quit').addEventListener('close',()=>{if($('quit').returnValue!=='leave')returnToMaker=false});
window.addEventListener('message',event=>{
 if(window.parent===window||event.source!==window.parent||event.origin!==location.origin||event.data?.type!=='xmas-maker-return')return;
 if(phase==='room'&&partner){returnToMaker=true;if(!$('quit').open){$('quit').returnValue='';$('quit').showModal()}}
 else returnCard();
});$('reply').onclick=()=>{if(phase==='mailbox'){if(!$('reply').hidden){$('viewer').close();mail.replyFromViewer()}return;}$('viewer').close();picker('cards');$('cards').focus()};function closeLanguage(){ $('language-options').hidden=true;$('language').setAttribute('aria-expanded','false') }
$('language').onclick=()=>{const open=$('language-options').hidden;$('language-options').hidden=!open;$('language').setAttribute('aria-expanded',String(open))};
$('language-options').onclick=e=>{
 const b=e.target.closest('[data-lang]');if(!b)return;
 language=b.dataset.lang;localStorage.setItem('emoji-post-language',language);
 localize();document.dispatchEvent(new Event('xmas-language-change'));
 closeLanguage();$('language').focus({preventScroll:true});
};
document.addEventListener('click',e=>{if(!e.target.closest('.post-language'))closeLanguage()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('language-options').hidden){closeLanguage();$('language').focus({preventScroll:true})}});

$('wish-input').oninput=()=>{$('wish-feedback').textContent='';renderDraft()};
function convertDraft(){
 const input=$('wish-input').value.trim();if(!input)return;
 const result=translateMessage(input);
 const combined=[...draft,...result.icons];
 if(result.clipped||combined.length>MAX_EMOJI){$('wish-feedback').textContent=T('messageTooLong');return;}
 draft=safeEmojiDraft(combined);selectedDraftIndex=null;huge=false;
 $('wish-input').value='';
 $('wish-feedback').textContent=result.matched?T('messageReview'):T('wishPartial');
 renderDraft();$('send').focus();
}
$('wish-input').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&$('wish-input').value.trim()){e.preventDefault();if(!busy)$('send').click()}});
function paintTheme(){
 const day=document.documentElement.dataset.xmasTheme==='day';
 $('theme').innerHTML=day?'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M20.9 15.1A9.1 9.1 0 0 1 9 3.2a9.1 9.1 0 1 0 11.9 11.9Z"/></svg>';
 $('theme').setAttribute('aria-pressed',String(day));
}
$('theme').onclick=()=>{
 const t=document.documentElement.dataset.xmasTheme==='day'?'night':'day';
 document.documentElement.dataset.xmasTheme=t;localStorage.setItem('emoji-post-theme',t);
 localStorage.setItem('animated-xmas-theme',t);
 paintTheme()
};
document.documentElement.dataset.xmasTheme=embedded?(handoffParams.get('theme')==='day'?'day':'night'):(localStorage.getItem('animated-xmas-theme')||localStorage.getItem('emoji-post-theme')||document.documentElement.dataset.xmasTheme||'night');
paintTheme();
$('save').onclick=async()=>{if(!history.length)return;const pages=Math.ceil(history.length/10);for(let i=0;i<pages;i++){const rows=history.slice(i*10,i*10+10),canvas=document.createElement('canvas');canvas.width=900;canvas.height=160+rows.length*160;const c=canvas.getContext('2d');c.fillStyle='#fbefd6';c.fillRect(0,0,900,canvas.height);c.fillStyle='#184639';c.font='42px Georgia';c.fillText('Emoji Post · '+(i+1)+'/'+pages,40,70);if(practice){c.font='24px system-ui';c.fillText(T('autoLabel')+' · '+(helperNames[language]?.[practice.key]||helperNames.en[practice.key]),40,102)}for(const [j,m] of rows.entries()){const y=100+j*160;c.fillStyle=m.mine?'#cfe6cd':'#fff9ec';c.fillRect(m.mine?130:35,y,735,145);c.fillStyle='#184639';c.font='35px system-ui';if(!m.opened)c.fillText('💌  '+T('sealed'),m.mine?150:55,y+60);else if(m.kind==='emoji'){c.font='27px system-ui';for(let k=0;k<m.value.length;k+=12)c.fillText(m.value.slice(k,k+12).join(' '),m.mine?150:55,y+30+Math.floor(k/12)*30);}else{const img=new Image;img.src=artUrl(m.value);try{await img.decode();c.drawImage(img,m.mine?150:55,y+8,62,83)}catch{}c.fillText('✉',m.mine?235:135,y+62)}}const a=document.createElement('a');a.download='emoji-post-'+(i+1)+'.png';a.href=canvas.toDataURL('image/png');a.click();}};
window.addEventListener('pagehide',()=>{if(token)fetch(RELAY+'/api/emoji/leave',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token}),keepalive:true}).catch(()=>{})});
let onlineCount=null;
function updateOnlineLabel(){const box=$('post-online');box.hidden=onlineCount===null;if(onlineCount!==null)$('online-count').textContent=T('onlineNow').replace('{n}',String(onlineCount))}
async function presence(){if(document.hidden)return;try{const r=await api('presence',{device:safetyDevice});onlineCount=Number.isFinite(r.online)?r.online:null}catch{onlineCount=null}updateOnlineLabel()}
function goReply(id){
 if(!/^[a-f0-9-]{36}$/.test(id||''))return;
 if(embedded)window.parent.postMessage({type:'xmas-reply-result',id},location.origin);
 else location.href='/#'+new URLSearchParams({'stranger-reply':id}).toString();
}
// Keep failed submissions with their retry button on the lobby, too.
if(embedded&&pendingCard?.locked)document.querySelector('.post-routes').after($('mail-pending'));
const mail=createMailbox({onReturnToLobby:()=>show('setup'),embedded,editorOnly:resultEditor,inboxOnly,onReplyNavigate:goReply,onEditorSent:shelf=>{if(resultEditor)window.parent.postMessage({type:'xmas-editor-sent',ref:editorRef,shelf},location.origin)},onEditorCancel:()=>{if(resultEditor)window.parent.postMessage({type:'xmas-editor-sent',ref:editorRef},location.origin)},api:(action,body={},signal)=>api('mail_'+action,{...body,device:safetyDevice},token,signal),T,language:()=>language,active:()=>phase==='mailbox'&&(!resultEditor||editorActive),openCard:showCard,onHandoffSent:()=>{if(pendingCard){const card=pendingCard;pendingCard=null;renderHandoff();if(card.locked&&window.parent!==window)window.parent.postMessage({type:'queued',ref:card.ref},location.origin)}},orbit:()=>{const o=$('mail-orbit');o.hidden=false;o.classList.remove('flying');void o.offsetWidth;o.classList.add('flying');clearTimeout(o.done);o.done=setTimeout(()=>{o.hidden=true;o.classList.remove('flying')},1900)}});
function openMailbox(){
 show('mailbox');mail.start(inboxOnly&&!pendingCard?.locked?null:pendingCard,{inbox:inboxOnly,reply:editorReply,shelf:embeddedInbox&&handoffParams.get('shelf')==='sent'?'sent':'received'});
 $('mail-back').focus({preventScroll:true});
}
$('mail-entry').onclick=()=>{
 openMailbox();
 document.querySelector('.paper').scrollIntoView({block:'start'});
};
$('mail-back').onclick=()=>{
 if(pendingCard){Object.assign(pendingCard,mail.handoffCard());renderHandoff()}
 show('setup');mail.refreshBadge({collect:!pendingCard});$('mail-entry').focus();
};
// One quiet lobby check per heartbeat. The relay only collects a letter for
// a browser that has already sent one; new visitors aren't silently enrolled.
function refreshLobby(){if(!document.hidden&&!resultEditor&&!embeddedInbox){presence();if(phase==='setup')mail.refreshBadge({collect:!pendingCard})}}
setInterval(refreshLobby,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden){refreshLobby();if(phase==='mailbox'&&!resultEditor)mail.refresh()}});
$('save').disabled=true;localize();picker(0);renderDraft();flyEmoji($('world'),[40.71,-74.01],[35.68,139.69],'💌',true);

if(resultEditor||embeddedInbox||pendingCard&&modeParam==='compose'&&embedded)openMailbox();
if(resultEditor){
 window.addEventListener('message',event=>{
  if(event.source!==window.parent||event.origin!==location.origin)return;
  const data=event.data;
  if(data?.type==='xmas-editor-review'&&data.ref===editorRef){
   if(mail.setReview(data.review))window.parent.postMessage({type:'xmas-editor-reviewed',ref:editorRef,review:!!data.review},location.origin);
  }else if(data?.type==='xmas-editor-active'){
   editorActive=data.active===true;
   if(['en','zh','ja','es'].includes(data.lang)&&language!==data.lang){language=data.lang;localize()}
   if(['day','night'].includes(data.theme)){document.documentElement.dataset.xmasTheme=data.theme;paintTheme()}
  }
 });
 window.parent.postMessage({type:'xmas-editor-ready',ref:editorRef},location.origin);
}
if(inboxOnly){
 const heading=document.querySelector('.mail-top h2');
 heading.after($('mail-badge'));
 $('mail-compose').hidden=true;
}
refreshLobby();

// A handoff URL by itself never sends anything. The authenticated same-origin
// parent must explicitly authorize this exact locked card after its Send click.
let makerCommandConsumed=false;
window.addEventListener('message',event=>{
 const data=event.data;
 if(!embedded||makerCommandConsumed||event.source!==window.parent||event.origin!==location.origin||
    !pendingCard?.locked||data?.ref!==pendingCard.ref||!['xmas-send-random','xmas-show-mailbox'].includes(data.type))return;
 makerCommandConsumed=true;
 if(data.type==='xmas-show-mailbox'){
  show('mailbox');pendingCard=null;renderHandoff();mail.start(null,{inbox:true});
  document.querySelector('.paper').scrollIntoView({block:'start'});
 }else{
  show('setup');
  mail.start(pendingCard,{sendNow:true,reply:handoffParams.get('reply')||''});
 }
 window.parent.postMessage({type:'xmas-mailbox-ready',ref:data.ref},location.origin);
});
if(embedded){
 const brand=document.querySelector('header .brand');brand.classList.add('post-back');brand.href='#';
 brand.textContent='← '+T('backToCard');
 brand.onclick=event=>{event.preventDefault();if(phase==='room'&&partner){returnToMaker=true;if(!$('quit').open){$('quit').returnValue='';$('quit').showModal()}}else returnCard()};
 const friend=document.querySelector('#setup .friend');friend.textContent=T('backToCard');friend.onclick=event=>{event.preventDefault();returnCard()};
 window.parent.postMessage({type:'xmas-post-ready',embeddedHeader:true},location.origin)
}

