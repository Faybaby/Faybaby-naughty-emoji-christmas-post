// The path follows the maker, never a guest who opens a shared link or file.
const makerGuide=createCardGuide(uiPhrase,[
 'Draw a card, open a set, or start with Make a card.',
 'Tap the name, wish or signature to edit. Use Text for foil and Emoji for a clue. Choose Done to review.',
 'Preview the opening, then copy the link into a chat. For a personal photo, share the PNG instead.'
]);
let reviewed=false, handoff='';
let guideDoneTimer=null,guideDoneHidden=false;
function resetGuideDone(){clearTimeout(guideDoneTimer);guideDoneTimer=null;guideDoneHidden=false}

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
 // Keep a single pair of controls and the existing selection across resizes.
 if(showPicker&&guideInHeader.matches){
  if(formatRow.parentElement!==resultTopbar)resultTopbar.insertBefore(formatRow,byId('result-preferences'));
 }else if(formatRow.parentElement!==resultStage)resultStage.prepend(formatRow);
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

function resetMaker(){
 resetStrangerMode();resetGuideDone();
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
 recipient.value='';
 selection=0;
 scratchMode=false;
 applied=null;
 refreshPhoto();
}
const guideInHeader=matchMedia('(min-width: 820px)');
guideInHeader.addEventListener('change',()=>{
 if(!screenResult.classList.contains('hidden'))showMakerStep();
});
function showMakerStep(){
 updateRecipientMode();
 if(!handoff)resetGuideDone();
 const stage=!screenResult.classList.contains('hidden')&&!handoff?(!recipientMode&&!localFile&&!boxSession?'recipient':snapshot?'done':reviewed?'share':'edit'):'';
 screenResult.dataset.guideAction=stage;
 for(const [control,key] of [[btnResultCustomize,'edit'],[imageButton,'share']]){
  if(stage===key||(key==='edit'&&stage==='done'))control.setAttribute('aria-current','step');else control.removeAttribute('aria-current');
 }
 if(!boxSession&&!localFile){makerGuide.show(null);mountRecipientPicker();return}
 if(popup.open&&popup.classList.contains('creator-share')){
  makerGuide.show(popup,shareHint,3,{complete:!!handoff});
 }else if(!screenHero.classList.contains('hidden')){
  makerGuide.show(null);
 }else if(!screenUnwrap.classList.contains('hidden')){
  if(!state.cameFromBuilder)return makerGuide.show(null);
  makerGuide.show(screenUnwrap,screenUnwrap.querySelector(':scope > .friend-preview-header ~ :not(.card-path)'),3,{
   stranger:isStrangerMode(),prompt:'Recipient preview',label:isStrangerMode()?'Send':'Share',onAction:()=>{
    btnBackToBuilder.click();
    if(!snapshot||endCard(true))imageButton.click();
   }
  });
 }else if(!screenResult.classList.contains('hidden')){
  if(handoff&&guideDoneHidden&&!snapshot&&!boxSession&&!isStrangerMode()){makerGuide.show(null);modeStack.remove();return}
  const step=!recipientMode&&!localFile&&!boxSession?1:snapshot||!reviewed?2:3;
  let options;
  if(snapshot)options={prompt:isStrangerMode()?'': 'Tap the name, wish or signature. Choose Done to review.'};
  else if(handoff)options={complete:true,prompt:'Card ready ✓',...(boxSession?continueAction():{})};
  else if(!reviewed)options={};
  else options=localFile?{prompt:'Ready to share?',label:'Share',onAction:()=>imageButton.click()}:{};
  options={...options,stranger:isStrangerMode()};
  if(guideInHeader.matches)makerGuide.show(resultTopbar,byId('result-preferences'),step,options);
  else makerGuide.show(resultViewport,screenResult.querySelector('.box-drafts')||resultStage,step,options);
  mountRecipientPicker();
  // Acknowledge completion, then return the maker to a quiet card-first view.
  if(handoff&&!snapshot&&!boxSession&&!guideDoneTimer&&!guideDoneHidden){
   guideDoneTimer=setTimeout(()=>{
    guideDoneTimer=null;guideDoneHidden=true;
    if(!popup.open&&!screenResult.classList.contains('hidden')&&!snapshot)showMakerStep();
   },2400);
  }
 }else makerGuide.show(null);
 if(screenResult.classList.contains('hidden'))modeStack.remove();
}
function continueAction(){
 if(boxSession)return {label:boxSession.nextLabel(),onAction:()=>boxSession.next()};
 return {label:'Make another',onAction:()=>btnResultHome.click()};
}
function completeHandoff(message){
 if(screenResult.classList.contains('hidden'))return;
 resetGuideDone();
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
const emailCard=document.createElement('a');
emailCard.className='share-email';
emailCard.textContent=uiPhrase('Email card');
emailCard.onclick=()=>{shareHint.textContent=uiPhrase('Send from your mail app, or copy the link into a chat.')};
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
openingRow.after(shareMethods);
function showShareChoices(){
 const url=getCurrentCardUrl(pictureData);
 const fileOnly=localFile||needsCardFile(url);
 emailCard.hidden=fileOnly||!!applied||url.length>1800;
 // Only create a mail draft when the author chooses this action.
 if(emailCard.hidden)emailCard.removeAttribute('href');
 else emailCard.href='mailto:?subject=Merry%20Christmas&body='+encodeURIComponent(url);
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
