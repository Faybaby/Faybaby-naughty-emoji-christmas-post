// The path follows the maker, never a guest who opens a shared link or file.
const makerGuide=createCardGuide(uiPhrase,[
 'Draw a card, open a set, or start with Make a card.',
 'Tap the name, wish or signature to edit. Use Text for foil and Emoji for a clue. Choose Done to review.',
 'Preview the opening, then copy the link into a chat. For a personal photo, share the PNG instead.'
]);
let reviewed=false, handoff='';

const postView=document.createElement('dialog');
postView.id='maker-post-view';
postView.setAttribute('aria-label','Emoji Post');
const postViewBar=document.createElement('div');postViewBar.className='maker-post-bar';
const postBack=document.createElement('button');postBack.type='button';postBack.className='maker-post-back';
const postViewTitle=document.createElement('strong');postViewTitle.textContent='Emoji Post';
postViewBar.append(postBack,postViewTitle);postView.append(postViewBar);document.body.append(postView);
let postFrame=null,postReady=false,postCommand=null;
function refreshPostBack(){postBack.textContent='← '+uiPhrase('Back to my card')}
refreshPostBack();document.addEventListener('xmas-language-change',refreshPostBack);
function closePostView(){
 if(!postView.open)return;
 postView.close();
}
function requestPostBack(){
 if(!postReady||!postFrame?.contentWindow){closePostView();return}
 postFrame.contentWindow.postMessage({type:'xmas-maker-return'},location.origin);
}
postBack.onclick=requestPostBack;
postView.addEventListener('cancel',event=>{event.preventDefault();requestPostBack()});
postView.addEventListener('close',()=>{
 postFrame?.remove();postFrame=null;postReady=false;postCommand=null;postView.classList.remove('post-view-ready');
 if(!screenResult.classList.contains('hidden'))imageButton.focus({preventScroll:true});
});
window.addEventListener('message',event=>{
 if(event.origin!==location.origin||!postFrame||event.source!==postFrame.contentWindow)return;
 if(event.data?.type==='xmas-post-ready'){
  postReady=true;postFrame.style.visibility='';postView.classList.toggle('post-view-ready',event.data.embeddedHeader===true);
  if(postCommand)postFrame.contentWindow.postMessage(postCommand,location.origin);
 }else if(event.data?.type==='queued'&&postCommand?.ref===event.data.ref){
  strangerSent=true;completeHandoff('Letter sent');updateRecipientMode();
 }
 else if(event.data?.type==='xmas-post-returned')closePostView();
 else if(event.data?.type==='xmas-reply-result'&&/^[a-f0-9-]{36}$/.test(event.data.id||'')){
  closePostView();startStrangerReply(event.data.id);
 }
});
function openPostView(url,command=null){
 if(postView.open)return;
 if(popup.open)popup.close();
 postFrame=document.createElement('iframe');postFrame.title='Emoji Post';postFrame.referrerPolicy='no-referrer';
 postReady=false;postCommand=command;postView.classList.remove('post-view-ready');postFrame.src=url;
 if(url.includes('mode=inbox')||command)postFrame.style.visibility='hidden';
 postView.append(postFrame);refreshPostBack();postView.showModal();postBack.focus({preventScroll:true});
}

const formatRow=document.createElement('div');formatRow.className='result-format-row';
switcher.before(formatRow);formatRow.append(switcher);

// Recipient is the parent choice of the same writing desk and result card.
// Nothing private is included in the anonymous handoff.
let recipientMode='friend',strangerRef='',strangerReply='',strangerSent=false,strangerPayloadKey='',recipientDrafts=new Map();
let catalogPromise=null,strangerCatalog=null,strangerWish=null;
const modeStack=document.createElement('div');modeStack.className='maker-mode-stack';
const chosenMode=document.createElement('span');chosenMode.className='maker-chosen-mode';
const recipientPicker=document.createElement('div');recipientPicker.className='maker-recipient-mode';recipientPicker.setAttribute('role','group');
const modeButtons=['friend','stranger'].map(mode=>{
 const b=document.createElement('button');b.type='button';b.dataset.mode=mode;
 const svg=mode==='friend'?'<path d="M20 9c0 5-8 9-8 9S4 14 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1Z"/>':'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M4 9h16M4 15h16"/>';
 b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65">'+svg+'</svg><span></span>';
 b.onclick=()=>selectRecipient(mode);recipientPicker.append(b);return b;
});
const modeWords={en:['For Friend','For Stranger','Edit card','Stranger card','Send','Sent','Who is it for?','Emoji only · preset wish'],zh:['送给朋友','送给陌生人','编辑贺卡','陌生人贺卡','寄出','已寄出','送给谁？','只用 Emoji · 预设祝福'],ja:['友達へ','知らない人へ','カードを編集','知らない人へのカード','送る','送信済み','誰に贈る？','絵文字のみ · 定型メッセージ'],es:['Para un amigo','Para un desconocido','Editar tarjeta','Tarjeta para un desconocido','Enviar','Enviada','¿Para quién?','Solo emoji · saludo predefinido']};
const modeWord=i=>(modeWords[String(activeLanguage).slice(0,2)]||modeWords.en)[i];
function isStrangerMode(){return recipientMode==='stranger'}
function updateRecipientMode(){
 screenResult.toggleAttribute('data-stranger-mode',isStrangerMode());
 screenResult.toggleAttribute('data-recipient-unselected',!recipientMode&&!localFile&&!boxSession);
 recipientPicker.setAttribute('aria-label',modeWord(6));
 modeButtons.forEach((button,i)=>{button.lastElementChild.textContent=modeWord(i);button.setAttribute('aria-pressed',String(recipientMode===button.dataset.mode))});
 // Exactly the same result dock and icons; only the final action changes.
 quizLabel(imageButton,isStrangerMode()?'Send':'Share');
 if(isStrangerMode()){imageButton.removeAttribute('data-quiz-label');imageButton.textContent=modeWord(strangerSent?5:4)}
 editTitle.textContent=modeWord(isStrangerMode()?3:2);chosenMode.textContent=modeWord(isStrangerMode()?1:0);
 shareVoice.hidden=isStrangerMode();
}
function mountRecipientPicker(){
 modeStack.remove();
 const showPicker=!snapshot&&!localFile&&!boxSession&&!screenResult.classList.contains('hidden');
 if(showPicker){
  if(recipientPicker.parentElement!==formatRow)formatRow.append(recipientPicker);
 }else recipientPicker.remove();
 mountWorkspace();
}
function strangerArt(data=cardData()){return Number(covers[data.coverIndex]?.match(/\/?art\/(\d+)\.webp$/)?.[1])||127}
function applyStrangerPresentation(){
 const id=strangerArt(),g=strangerGreeting(id,activeLanguage);
 Object.assign(state,{role:'bestie',recipient:g.to,message:state.strangerWishIcons?.length?state.strangerWishIcons.join(' '):g.message,sender:'Emoji Post 💌',rich:null,ref:'',clue:null,flight:null,classic:false,classicColor:null,occasion:'',opening:'direct'});
 applied=null;scratchMode=false;
 setDesign(pairedIllustration(state.coverIndex));refreshPhoto();
}
function stashRecipientDraft(){
 if(!recipientMode)return;
 recipientDrafts.set(recipientMode,{state:JSON.parse(JSON.stringify({...state,unwrapData:null,cameFromBuilder:false})),design,applied,scratchMode,selection,manualLayout,reviewed,handoff,strangerRef,strangerReply,strangerSent,strangerPayloadKey});
}
function restoreRecipientDraft(saved){
 state.strangerWishIcons=null;Object.assign(state,saved.state);({applied,scratchMode,selection,manualLayout,reviewed,handoff,strangerRef,strangerReply,strangerSent,strangerPayloadKey}=saved);
 setPostmark(state.postmark);setCoverIndex(state.coverIndex);setDesign(saved.design);refreshPhoto();fitDevice();
}
function resetStrangerMode(){
 state.strangerWishIcons=null;recipientMode='friend';strangerRef='';strangerReply='';strangerSent=false;strangerPayloadKey='';recipientDrafts.clear();recipientPicker.remove();modeStack.remove();updateRecipientMode();
}
function selectRecipient(mode){
 if(snapshot||isUnboxing||!['friend','stranger'].includes(mode))return;
 if(recipientMode===mode){if(!reviewed)beginCard();return}
 clearDrawBackup();
 const before=recipientMode;
 if(before)stashRecipientDraft();
 else recipientDrafts.set('friend',{state:JSON.parse(JSON.stringify({...state,unwrapData:null,cameFromBuilder:false})),design,applied,scratchMode,selection,manualLayout,reviewed:false,handoff:'',strangerRef:'',strangerReply:'',strangerSent:false,strangerPayloadKey:''});
 recipientMode=mode;
 const saved=recipientDrafts.get(mode);
 if(saved)restoreRecipientDraft(saved);
 else if(isStrangerMode()){
  strangerRef=crypto.randomUUID();strangerSent=false;strangerPayloadKey='';strangerReply='';reviewed=false;handoff='';
  state.strangerWishIcons=null;state.emojis=['🎄','✨','💌'];applyStrangerPresentation();
 }
 updateRecipientMode();renderResult();showMakerStep();if(!reviewed)beginCard();
}
function startStrangerReply(id){
 if(snapshot)endCard(false);
 resetMaker();drawStationery();newDelivery('bestie');showScreen('result');
 recipientMode='stranger';strangerReply=id||'';strangerRef=crypto.randomUUID();
 state.strangerWishIcons=null;state.emojis=['🎄','✨','💌'];applyStrangerPresentation();updateRecipientMode();renderResult();beginCard();
}
function openStrangerRoute(){
 if(localFile||!['/','/christmas-cards/'].includes(location.pathname))return false;
 const params=new URLSearchParams(location.hash.slice(1)),reply=params.get('stranger-reply');
 if(params.get('stranger-write')!=='1'&&!/^[a-f0-9-]{36}$/.test(reply||''))return false;
 history.replaceState(null,'',location.pathname+location.search);startStrangerReply(reply||'');return true;
}
function openStrangerInbox(shelf='received'){
 openPostView('/emoji-connect/#'+new URLSearchParams({mode:'inbox',shelf:shelf==='sent'?'sent':'received',lang:String(activeLanguage).slice(0,2),theme:document.documentElement.dataset.xmasTheme||'night'}).toString());
}
function strangerFrameURL(data,ref,replyId=''){
 const art=strangerArt(data),params=new URLSearchParams({mode:'stranger',art:String(art),stamp:String(data.postmark),em:JSON.stringify(data.e),ref,
  theme:document.documentElement.dataset.xmasTheme==='day'?'day':'night',lang:String(activeLanguage).slice(0,2)});
 if(data.wish?.length)params.set('wish',JSON.stringify(data.wish));
 const color=cleanArtColor(data.artColor);if(color)params.set('color',JSON.stringify(color));
 if(replyId)params.set('reply',replyId);
 return '/emoji-connect/#'+params.toString();
}
function loadStrangerCatalog(){
 if(!catalogPromise)catalogPromise=Promise.all([import('/emoji-connect/catalog.mjs'),import('/emoji-connect/wish.mjs')]).then(([catalog,wish])=>{strangerCatalog=catalog;strangerWish=wish;return catalog}).catch(e=>{catalogPromise=null;throw e});
 return catalogPromise;
}
async function sendStrangerCard(){
 if(postView.open||snapshot)return;
 try{await loadStrangerCatalog()}catch{showToast('Unable to load emoji. Try again.');return}
 const data=cardData();
 const key=JSON.stringify([strangerArt(data),data.postmark,data.e,data.wish||[],cleanArtColor(data.artColor),strangerReply]);
 if(strangerSent&&strangerPayloadKey===key){openStrangerInbox(strangerReply?'received':'sent');return}
 if(strangerPayloadKey&&strangerPayloadKey!==key){strangerRef=crypto.randomUUID();strangerSent=false;}
 strangerPayloadKey=key;
 if(!data.e.length||data.e.length>MAX_CARD_EMOJI||!data.e.every(strangerCatalog.isAcceptedEmoji)||!strangerWish.validBrandRuns(data.e)||(data.wish&&(data.wish.length>MAX_CARD_EMOJI||!data.wish.every(strangerCatalog.isAcceptedEmoji)||!strangerWish.validBrandRuns(data.wish)))){showToast(uiPhrase('Use 1 to 16 emoji'));return}
 if(!strangerRef)strangerRef=crypto.randomUUID();
 const ref=strangerRef;
 openPostView(strangerFrameURL(data,ref,strangerReply),{type:'xmas-send-random',ref});
}
function refreshStrangerAfterEdit(){
 if(!isStrangerMode())return;
 const data=cardData(),key=JSON.stringify([strangerArt(data),data.postmark,data.e,data.wish||[],cleanArtColor(data.artColor),strangerReply]);
 if(strangerPayloadKey&&strangerPayloadKey!==key){strangerRef=crypto.randomUUID();strangerSent=false;strangerPayloadKey=''}updateRecipientMode();
}
document.addEventListener('xmas-language-change',()=>{updateRecipientMode();if(isStrangerMode()&&!snapshot){applyStrangerPresentation();renderResult()}});
function strangerGreeting(id,lang){
 const greetings={
  en:['A little surprise from somewhere in the world. May your day be full of unexpected joy!','May your Christmas be warmer than your favorite blanket and sweeter than a cookie.','A tiny hello, a big wish: may something wonderful find you today.','This little letter traveled the world to wish you a very merry Christmas.'],
  zh:['来自世界某个角落的小小惊喜，愿你今天收获意想不到的快乐！','愿你的圣诞比最喜欢的毯子还温暖，比饼干还甜。','一个小小的问候，一份大大的祝福：愿今天有好事找到你。','这封小信跨过世界，只为祝你圣诞快乐！'],
  ja:['世界のどこかから小さなサプライズ。今日も思いがけない幸せが訪れますように！','お気に入りの毛布より暖かく、クッキーより甘いクリスマスを。','小さな挨拶に大きな願いを込めて。今日、素敵なことがありますように。','世界を旅した小さな手紙から、メリークリスマス！'],
  es:['Una pequeña sorpresa desde algún rincón del mundo. ¡Que hoy te encuentre una alegría inesperada!','Que tu Navidad sea más cálida que tu manta favorita y más dulce que una galleta.','Un saludo pequeño, un gran deseo: que hoy te encuentre algo maravilloso.','Esta pequeña carta viajó por el mundo para desearte una feliz Navidad.']
 };
 const key=String(lang||'en').slice(0,2);
 const to={en:'To Someone, Somewhere',zh:'致世界某处的你',ja:'世界のどこかのあなたへ',es:'Para alguien, en algún lugar'};
 return {message:(greetings[key]||greetings.en)[Number(id)%4],to:to[key]||to.en};
}

// A single in-memory undo slot is separate from the tray of six and the
// anonymous post flow. Nothing here becomes part of a card payload.
let priorDraw=null;
const undoDraw=document.createElement('button');
undoDraw.type='button';
undoDraw.className='undo-redraw';
undoDraw.innerHTML='<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h10a6 6 0 1 1 0 12h-2M10 4l-6 6 6 6"/></svg><span></span>';
quizLabel(undoDraw.lastElementChild,'Undo redraw');
function rememberDraw(){
 if(boxSession||recipientMode!=='friend')return null;
 stashRecipientDraft();
 return recipientDrafts.get('friend');
}
function clearDrawBackup(){
 priorDraw=null;
 undoDraw.remove();
}
undoDraw.onclick=()=>{
 if(!priorDraw||snapshot||isUnboxing||boxSession||recipientMode!=='friend')return;
 const backup=priorDraw;
 clearDrawBackup();
 restoreRecipientDraft(backup);
 showScreen('result');
 btnResultRedraw.focus({preventScroll:true});
};
function resetMaker(){
 clearDrawBackup();
 screenResult.removeAttribute('data-gallery-print');
 resetStrangerMode();
 reviewed=false;
 handoff='';
 state.recipient='';
 state.unwrapData=null;
 state.cameFromBuilder=false;
 state.emojiManual=false;
 state.rich=null;
 manualLayout=null;
 state.clue=null;
 state.flight=null;
 state.artColor=null;paintArtworkColor(cover,'friend-scene-color',null);
 state.opening=drawOpening();
 state.occasion='';
 state.editionNote=null;
 recipient.value='';
 selection=0;
 scratchMode=false;
 applied=null;
 refreshPhoto();
}
// One set of controls. The desktop inspector and the mobile dock must never
// hold competing copies of inputs, media buttons or contenteditable fields.
const inspector=document.createElement('aside');
inspector.className='card-inspector';
const workTitle=document.createElement('h2'),workHelp=document.createElement('p');
workTitle.id='work-title';workHelp.className='work-help';
inspector.setAttribute('aria-labelledby',workTitle.id);
inspector.append(workTitle,workHelp);
const splitDesk=matchMedia('(min-width: 1000px)');
const workCopy={
 en:['Edit card','Your card','Ready to share','Tap the name, wish or signature to edit.','Make it yours or preview how it opens.','Preview the opening, then share your link.','Edit this card or go to the next one.','Add details','Back to cards','Switch to an emoji wish for a stranger.'],
 zh:['编辑贺卡','我的贺卡','准备分享','点卡片上的称呼、祝福或署名，直接改写。','可以编辑内容，或预览对方收到时的效果。','先预览开卡效果，再分享链接。','可以修改这张，或继续下一张。','添加内容','返回选卡','用表情符号给陌生人送去祝福。'],
 ja:['カードを編集','あなたのカード','シェアの準備','宛名、メッセージ、署名を直接編集できます。','編集するか、開封をプレビューできます。','開封を確認してリンクをシェア。','編集するか、次のカードへ。','詳細','カードに戻る','絵文字でメッセージを贈ろう。'],
 es:['Editar tarjeta','Tu tarjeta','Lista para compartir','Toca el nombre, la nota o la firma para editar.','Personaliza la tarjeta o mira cómo se abre.','Comprueba cómo se abre antes de compartir el enlace.','Edita la tarjeta o pasa a la siguiente.','Añadir detalles','Volver a tarjetas','Dedica un mensaje con emojis.']
};
function mountWorkspace(){
 const wideDesk=splitDesk.matches,copy=workCopy[String(activeLanguage).slice(0,2)]||workCopy.en;
 const parent=wideDesk?inspector:resultStage;
 if(priorDraw&&!snapshot&&!boxSession&&recipientMode==='friend'){
  if(undoDraw.parentElement!==formatRow)formatRow.prepend(undoDraw);
 }else undoDraw.remove();
 const tray=screenResult.querySelector('.box-drafts');
 if(tray){
  if(wideDesk&&tray.parentElement!==inspector)inspector.prepend(tray);
  else if(!wideDesk&&tray.parentElement===inspector)resultStage.before(tray);
 }
 if(wideDesk&&!inspector.isConnected)resultStage.append(inspector);
 if(formatRow.parentElement!==parent){
  if(wideDesk)inspector.append(formatRow,desk,row);
  else{
   resultStage.prepend(formatRow);
   resultCard.after(desk);
   screenResult.append(row);
   inspector.remove();
  }
  requestAnimationFrame(fitVisibleText);
 }
 workTitle.textContent=copy[snapshot?0:reviewed&&!isStrangerMode()?2:1];
 workHelp.textContent=copy[isStrangerMode()?9:snapshot?3:boxSession?6:reviewed?5:4];
 desk.querySelector('.desk-hint').textContent=copy[3];
 if(screenResult.hasAttribute('data-gallery-print')){
  btnResultHome.lastChild.textContent=' '+copy[8];
  btnResultHome.setAttribute('aria-label',copy[8]);
 }else if(btnResultHome.hasAttribute('aria-label')){
  btnResultHome.removeAttribute('aria-label');btnResultHome.lastChild.textContent=uiPhrase('Home');
 }
 if(wideDesk&&snapshot&&!snapshot.inspectorOpened&&!isStrangerMode()){
  snapshot.inspectorOpened=true;
  if(!toolRow.querySelector('[aria-expanded="true"]'))openDeskPanel('Recipient');
 }
}
splitDesk.addEventListener('change',()=>{if(!screenResult.classList.contains('hidden'))mountWorkspace()});
document.addEventListener('xmas-language-change',()=>{updateMakerTitle();if(!screenResult.classList.contains('hidden'))mountWorkspace()});

const screenHeading=document.createElement('h1');
screenHeading.className='work-screen-title';
function updateMakerTitle(){
 const copy=workCopy[String(activeLanguage).slice(0,2)]||workCopy.en;
 if(!screenResult.classList.contains('hidden')){
  screenHeading.textContent=copy[snapshot?0:reviewed?2:1];
  if(screenHeading.parentElement!==screenResult)screenResult.prepend(screenHeading);
 }else if(!screenUnwrap.classList.contains('hidden')){
  screenHeading.textContent=state.cameFromBuilder?uiPhrase('Recipient preview'):copy[1];
  if(screenHeading.parentElement!==screenUnwrap)screenUnwrap.prepend(screenHeading);
 }else screenHeading.remove();
}
const guideInHeader=matchMedia('(min-width: 820px)');
guideInHeader.addEventListener('change',()=>{
 if(!screenResult.classList.contains('hidden'))showMakerStep();
});
function showMakerStep(){
 updateMakerTitle();
 updateRecipientMode();
 const stage=!screenResult.classList.contains('hidden')&&!handoff?(!recipientMode&&!localFile&&!boxSession?'recipient':snapshot?'done':reviewed?'share':'edit'):'';
 screenResult.dataset.guideAction=stage;
 for(const [control,key] of [[btnResultCustomize,'edit'],[imageButton,'share']]){
  if(stage===key||(key==='edit'&&stage==='done'))control.setAttribute('aria-current','step');else control.removeAttribute('aria-current');
 }
 if(popup.open&&popup.classList.contains('creator-share')){
  makerGuide.show(popup,shareHint,3,{complete:!!handoff});
 }else if(!screenHero.classList.contains('hidden')){
  makerGuide.show(null);
 }else if(!screenUnwrap.classList.contains('hidden')){
  if(!state.cameFromBuilder||!boxSession&&!localFile)return makerGuide.show(null);
  makerGuide.show(screenUnwrap,screenUnwrap.querySelector(':scope > .friend-preview-header ~ :not(.card-path)'),3,{
   stranger:isStrangerMode(),prompt:'Recipient preview',label:isStrangerMode()?'Send':'Share',onAction:()=>{
    btnBackToBuilder.click();
    if(!snapshot||endCard(true))imageButton.click();
   }
  });
 }else if(!screenResult.classList.contains('hidden')){
  const step=!recipientMode&&!localFile&&!boxSession?1:snapshot||!reviewed?2:3;
  let options;
  if(snapshot)options={};
  else if(handoff)options={complete:true};
  else if(!reviewed)options={};
  else options=localFile?{prompt:'Ready to share?',label:'Share',onAction:()=>imageButton.click()}:{};
  options={...options,stranger:isStrangerMode()};
  if(guideInHeader.matches)makerGuide.show(resultTopbar,byId('result-preferences'),step,options);
  else makerGuide.show(resultViewport,screenResult.querySelector('.box-drafts')||resultStage,step,options);
  mountRecipientPicker();
 }else makerGuide.show(null);
 if(screenResult.classList.contains('hidden'))modeStack.remove();
}
function continueAction(){
 if(boxSession)return {label:boxSession.nextLabel(),onAction:()=>boxSession.next()};
 return {label:'Make another',onAction:()=>btnResultHome.click()};
}
function completeHandoff(message){
 if(screenResult.classList.contains('hidden'))return;
 handoff=message;
 reviewed=true;
 if(popup.open){
  shareHint.textContent=uiPhrase(message);
  shareNext.hidden=false;
  quizLabel(shareNext,continueAction().label);
 }
 showMakerStep();
}
const shareHint=document.createElement('p');
shareHint.className='share-hint';
shareHint.setAttribute('role','status');
shareSettings.before(shareHint);
const shareNext=document.createElement('button');
shareNext.className='share-next';
shareNext.type='button';
shareNext.hidden=true;
pictureStatus.after(shareNext);
shareNext.onclick=()=>{
 const {onAction}=continueAction();
 popup.close();
 onAction();
};
const emailCard=document.createElement('button');
emailCard.type='button';
emailCard.className='share-email';
emailCard.setAttribute('aria-controls','card-email-draft');
emailCard.setAttribute('aria-expanded','false');
emailCard.textContent=uiPhrase('Email card');
const emailDraft=document.createElement('form');
emailDraft.id='card-email-draft';
emailDraft.hidden=true;
emailDraft.innerHTML='<input type="email"><button type="submit"></button><p role="status"></p>';
const draftTo=addressField(emailDraft.querySelector('input'),uiPhrase('Email card'));
const draftSubmit=emailDraft.querySelector('button'),draftNote=emailDraft.querySelector('p');
emailCard.onclick=()=>{
 emailDraft.hidden=!emailDraft.hidden;
 emailCard.setAttribute('aria-expanded',String(!emailDraft.hidden));
 if(!emailDraft.hidden)draftTo.focus();
};
emailDraft.onsubmit=event=>{
 event.preventDefault();
 if(emailDraft.hidden||!pictureData||videoJob)return;
 const url=getCurrentCardUrl(pictureData);
 if(requestDraft(draftTo,url,pictureData.occasion,draftNote)&&boxSession){
  const contact=boxSession.contact();
  contact.email=draftTo.value;
  contact.draft=url+'|'+draftTo.value;
 }
};
popup.addEventListener('close',()=>{draftTo.value='';draftTo.setCustomValidity('')});
const previewLink=document.createElement('button');
previewLink.type='button';
quizLabel(previewLink,'Preview');
previewLink.onclick=event=>{
 if(!pictureData||videoJob)return;
 const data=pictureData;
 popup.close();
 previewCard('result',event,data);
};
const shareMethods=document.createElement('div');
shareMethods.className='share-methods';
shareMethods.append(previewLink,emailCard);
openingRow.after(shareMethods,emailDraft);
function showShareChoices(){
 const url=getCurrentCardUrl(pictureData);
 const fileOnly=localFile||needsCardFile(url);
 emailCard.hidden=fileOnly||!!applied||!draftURL('',url,pictureData.occasion);
 emailDraft.hidden=true;
 emailCard.setAttribute('aria-expanded','false');
 draftTo.value=boxSession?.contact().email||'';
 draftTo.setCustomValidity('');
 draftTo.placeholder=deliveryText('Email (optional)','邮箱（可选）','メール（任意）','Email (opcional)');
 draftTo.setAttribute('aria-label',uiPhrase('Email card'));
 draftSubmit.textContent=mailAppLabel();
 draftNote.textContent=uiPhrase('Send from your mail app, or copy the link into a chat.');
 emailCard.textContent=uiPhrase('Email card');
 shareNext.hidden=!handoff;
 pictureCopyLink.hidden=fileOnly;
 if(fileOnly)shareSettings.prepend(saveCardFile);
 else pictureActions.append(saveCardFile);
 shareHint.textContent=uiPhrase(applied?'Your photo travels with the PNG only.':
  fileOnly?'Save the interactive card file and attach it to a message.':
  'Copy the link and paste it into your chat.');
 showMakerStep();
}
