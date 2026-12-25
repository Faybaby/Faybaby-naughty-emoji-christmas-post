// The path follows the maker, never a guest who opens a shared link or file.
const makerGuide=createCardGuide(uiPhrase,[
 'Draw a card, open a set, or start with Make a card.',
 'Tap the name, wish or signature to edit. Use Text for foil and Emoji for a clue. Choose Done to review.',
 'Preview the opening, then copy the link into a chat. For a personal photo, share the PNG instead.'
]);
let reviewed=false, handoff='';
let guideDoneTimer=null,guideDoneHidden=false;
function resetGuideDone(){clearTimeout(guideDoneTimer);guideDoneTimer=null;guideDoneHidden=false}

let postHandoff=null;
const postChannel=typeof BroadcastChannel==='function'&&!localFile?new BroadcastChannel('xmas-post-handoff-v1'):null;
function cardFingerprint(data){return JSON.stringify([data.coverIndex,data.m,data.e,data.to,data.f,data.classic])}
function enterStranger(event){
 if(localFile)return;
 event.preventDefault();
 if(snapshot&&!endCard(true))return;
 const data=cardData(),id=Number(covers[data.coverIndex]?.match(/(\d+)\.webp$/)?.[1]);
 if(!Number.isInteger(id)||id<1){showToast(uiPhrase('Choose an illustrated card first.'));return}
 const nonce=crypto.randomUUID();
 postHandoff={nonce,fingerprint:cardFingerprint(data)};
 // Only illustration and emoji are carried over. Never retain names, raw note, photo or card URL in the handoff.
 const q=new URLSearchParams({art:String(id),em:JSON.stringify(data.e.filter(x=>typeof x==='string'&&x.length<=90&&/^[\p{Emoji}\p{Emoji_Component}\p{M}\u200d\uFE0F]+$/u.test(x)).slice(0,16)),ref:nonce,theme:document.documentElement.dataset.xmasTheme==='day'?'day':'night',lang:activeLanguage==='zh-CN'?'zh':activeLanguage});
 openPostView('/emoji-connect/#'+q.toString());

}
function receivePostReceipt(data){
 if(strangerNonce&&data?.ref===strangerNonce&&['sent','queued'].includes(data.type)){
  if(strangerDraft?.requestRef===strangerNonce&&data.type==='queued')strangerDraft.queuedFingerprint=strangerDraft.requestFingerprint;
  if(isStrangerMode()){stQ('.stranger-status').textContent=SL(data.type==='queued'?13:12);strangerLabelsRefresh()}
  strangerNonce=null;return
 }
 if(data?.type!=='sent'||!postHandoff||data.ref!==postHandoff.nonce)return;
 if(cardFingerprint(cardData())===postHandoff.fingerprint&&!snapshot)completeHandoff('Card delivered to Emoji Post.');
 postHandoff=null;
}
if(postChannel)postChannel.onmessage=event=>receivePostReceipt(event.data);
const postView=document.createElement('dialog');
postView.id='maker-post-view';
postView.setAttribute('aria-label','Emoji Post');
const postViewBar=document.createElement('div');postViewBar.className='maker-post-bar';
const postBack=document.createElement('button');postBack.type='button';postBack.className='maker-post-back';
const postViewTitle=document.createElement('strong');postViewTitle.textContent='Emoji Post';
postViewBar.append(postBack,postViewTitle);postView.append(postViewBar);document.body.append(postView);
let postFrame=null,postReady=false,postTrigger=null,postCommand=null,postAwaitingMailbox=null,postLoadTimer=null;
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
 postFrame?.remove();postFrame=null;postReady=false;postCommand=null;postAwaitingMailbox=null;clearTimeout(postLoadTimer);postViewTitle.textContent='Emoji Post';postView.classList.remove('post-view-ready');
 if(postTrigger?.isConnected)postTrigger.focus({preventScroll:true});
 postTrigger=null;
});
window.addEventListener('message',event=>{
 if(event.origin!==location.origin||!postFrame||event.source!==postFrame.contentWindow)return;
 if(event.data?.type==='xmas-post-ready'){
  postReady=true;if(!postAwaitingMailbox)postView.classList.toggle('post-view-ready',event.data.embeddedHeader===true);
  // Only a click in this trusted parent can authorize the automatic send.
  if(postCommand){postFrame.contentWindow.postMessage(postCommand,location.origin);postCommand=null}
 }
 else if(event.data?.type==='xmas-mailbox-ready'&&postAwaitingMailbox===event.data.ref){
  postAwaitingMailbox=null;clearTimeout(postLoadTimer);postFrame.style.visibility='';postViewTitle.textContent='Emoji Post';postView.classList.add('post-view-ready')
 }
 else if(event.data?.type==='xmas-post-returned')closePostView();
 else receivePostReceipt(event.data);
});
function openPostView(url,command=null){
 if(postView.open)return;
 postCommand=command;postAwaitingMailbox=command?.ref||null;
 postTrigger=document.activeElement;
 if(popup.open)popup.close();
 postFrame=document.createElement('iframe');postFrame.title='Emoji Post';postFrame.referrerPolicy='no-referrer';
 postReady=false;postView.classList.remove('post-view-ready');postFrame.src=url;
 if(command){
  postFrame.style.visibility='hidden';
  const lang=String(activeLanguage).slice(0,2);
  postViewTitle.textContent=command.type==='xmas-show-mailbox'?SL(14):({zh:'正在寄出信件…',ja:'手紙を送っています…',es:'Enviando tu carta…'}[lang]||'Sending your letter…');
  postLoadTimer=setTimeout(()=>{if(postAwaitingMailbox)postViewTitle.textContent=({zh:'连接暂时失败，返回卡片重试',ja:'接続できません。カードに戻って再試行',es:'No se pudo conectar. Vuelve a la tarjeta.'}[lang]||'Could not connect. Go back to retry.')},12000)
 }
 postView.append(postFrame);refreshPostBack();postView.showModal();postBack.focus({preventScroll:true});
}

const formatRow=document.createElement('div');formatRow.className='result-format-row';
switcher.before(formatRow);formatRow.append(switcher);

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
const strangerLabels={
 en:['Friend','Stranger','Emoji only','Tap a symbol to add it; tap your emoji to remove it.','Preview','Send to a Stranger','Choose an illustrated card first.','Add at least one emoji.','Merry Christmas','Loading emoji…','Retry','Change order','Sent to Emoji Post','Letter queued · waiting for a reply','Check replies'],
 zh:['朋友','陌生人','仅 Emoji','点击表情添加，点击已选表情删除。','预览','送给陌生人','请先选一张插画贺卡。','至少添加一个表情。','圣诞快乐','正在加载表情…','重试','调整顺序','已送至全球连线','已寄出 · 等待回信','查看回信'],
 ja:['友達','知らない人','絵文字のみ','絵文字を選んで追加、選択済みをタップして削除。','プレビュー','知らない人に送る','イラストカードを選んでください。','絵文字を1つ以上追加してください。','メリークリスマス','絵文字を読み込み中…','再試行','並べ替え','送信しました','手紙を預けました · 返信待ち','返信を確認'],
 es:['Amigo','Desconocido','Solo emojis','Toca un emoji para añadirlo y otro elegido para quitarlo.','Vista previa','Enviar a un desconocido','Elige una tarjeta ilustrada.','Añade al menos un emoji.','Feliz Navidad','Cargando emojis…','Reintentar','Cambiar orden','Enviado a Emoji Post','Carta en cola · esperando respuesta','Ver respuestas']
};
const SL=i=>(strangerLabels[String(activeLanguage).slice(0,2)]||strangerLabels.en)[i];
const strangerPanel=document.createElement('section');strangerPanel.id='stranger-editor';strangerPanel.hidden=true;
strangerPanel.innerHTML='<article class="stranger-paper"><div class="stranger-paper-inner"><div class="stranger-card-top"><div><small class="stranger-greeting"></small><h2></h2><small class="stranger-postmark">NORTH POLE · AIR MAIL</small></div><img alt=""></div><div class="stranger-emoji-line"></div><p class="stranger-message"></p><small class="stranger-sign">— Emoji Post 💌</small></div></article><div class="stranger-editor-tools"><div class="stranger-tool-head"><strong></strong><span class="stranger-count"></span></div><div class="stranger-selected"></div><p class="stranger-help"></p><div class="stranger-categories"></div><div class="stranger-picker"></div><div class="stranger-actions"><button type="button" class="stranger-preview"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M2 12Q12 -4 22 12Q12 28 2 12ZM15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0"/></svg><span></span></button><button type="button" class="stranger-send"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 11 21 3l-7 18-3-7-8-3Zm8 3L21 3"/></svg><span></span></button></div><p class="stranger-status" role="status"></p></div>';
const stQ=s=>strangerPanel.querySelector(s);
const strangerModeBtns=document.createElement('div');strangerModeBtns.className='stranger-mode-switch';strangerModeBtns.setAttribute('role','group');
const friendModeBtn=document.createElement('button');friendModeBtn.type='button';
const strangerModeBtn=document.createElement('button');strangerModeBtn.type='button';
strangerModeBtn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.4" ry="9.5"/><path d="M2.5 12h19"/></svg><span></span>';
strangerModeBtns.append(friendModeBtn,strangerModeBtn);
let strangerDraft=null,friendLayout=null,strangerCatalog=null,strangerLoading=false,strangerGroup=0,strangerNonce=null;
const strangerDrafts=new Map();
const isStrangerMode=()=>screenResult.hasAttribute('data-stranger-mode');
function strangerArt(){return Number(covers[state.coverIndex]?.match(/(\d+)\.webp$/)?.[1])}
function strangerLabelsRefresh(){
 friendModeBtn.textContent=SL(0);strangerModeBtn.lastElementChild.textContent=SL(1);
 friendModeBtn.setAttribute('aria-pressed',String(!isStrangerMode()));strangerModeBtn.setAttribute('aria-pressed',String(isStrangerMode()));
 strangerModeBtns.setAttribute('aria-label',SL(0)+' / '+SL(1));
 stQ('.stranger-tool-head strong').textContent=SL(2);stQ('.stranger-help').textContent=SL(3);
 stQ('.stranger-preview span').textContent=SL(4);stQ('.stranger-send span').textContent=SL(strangerAlreadyQueued()?14:5);
 if(strangerDraft){const g=strangerGreeting(strangerDraft.id,activeLanguage);stQ('h2').textContent=g.to;stQ('.stranger-message').textContent=g.message;stQ('.stranger-greeting').textContent=SL(8)}
}
function strangerButton(text,fn,label){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;if(label)b.setAttribute('aria-label',label);return b}
function renderStrangerDraft(){
 if(!strangerDraft)return;strangerLabelsRefresh();if(!strangerAlreadyQueued())stQ('.stranger-status').textContent='';
 stQ('img').src='/art/'+String(strangerDraft.id).padStart(2,'0')+'.webp';
 paintArtworkColor(stQ('img'),'stranger-cover-color',strangerDraft.color);
 stQ('.stranger-emoji-line').textContent=strangerDraft.em.join(' ');
 stQ('.stranger-count').textContent=strangerDraft.em.length+'/16';
 stQ('.stranger-selected').replaceChildren(...strangerDraft.em.map((e,i)=>strangerButton(e,()=>{strangerDraft.em.splice(i,1);renderStrangerDraft()},e+' ×')));
 for(const key of ['.stranger-send','.stranger-preview'])stQ(key).disabled=!strangerDraft.em.length||!strangerCatalog||!strangerCatalog.allCards.includes(strangerDraft.id);
}
function renderStrangerPicker(){
 if(!strangerCatalog)return;
 const cat=stQ('.stranger-categories'),grid=stQ('.stranger-picker');
 cat.replaceChildren(...strangerCatalog.groupIcons.map((icon,i)=>{const b=strangerButton(icon,()=>{strangerGroup=i;renderStrangerPicker()});b.setAttribute('aria-pressed',String(i===strangerGroup));return b}));
 grid.replaceChildren(...strangerCatalog.groups[strangerGroup].map(icon=>strangerButton(icon,()=>{if(strangerDraft&&strangerDraft.em.length<16&&strangerCatalog.isAcceptedEmoji(icon)){strangerDraft.em.push(icon);renderStrangerDraft()}})));
 grid.scrollTop=0;
}
async function loadStrangerPicker(){
 if(strangerCatalog||strangerLoading)return;
 strangerLoading=true;stQ('.stranger-picker').textContent=SL(9);
 try{strangerCatalog=await import('/emoji-connect/catalog.mjs');renderStrangerPicker();renderStrangerDraft()}
 catch{stQ('.stranger-picker').replaceChildren(strangerButton(SL(10),loadStrangerPicker))}
 finally{strangerLoading=false}
}
function switchStrangerMode(on){
 if(localFile||on===isStrangerMode())return;
 if(on){
  if(snapshot&&!endCard(true))return;
  const derived=strangerArt(),id=Number.isInteger(derived)&&derived>0?derived:127;
  friendLayout=manualLayout;strangerDraft=strangerDrafts.get(id)||{id,em:['🎄','✨','💌'],layout:manualLayout};strangerDrafts.set(id,strangerDraft);
  manualLayout=strangerDraft.layout;screenResult.setAttribute('data-stranger-mode','');strangerPanel.hidden=false;fitDevice();
  stQ('.stranger-status').textContent='';renderStrangerDraft();loadStrangerPicker();
 }else{
  if(strangerDraft)strangerDraft.layout=manualLayout;
  screenResult.removeAttribute('data-stranger-mode');strangerPanel.hidden=true;manualLayout=friendLayout;fitDevice();
 }
 strangerLabelsRefresh();showMakerStep();resultViewport.scrollTop=0;
}
friendModeBtn.onclick=()=>switchStrangerMode(false);strangerModeBtn.onclick=()=>switchStrangerMode(true);
function strangerFingerprint(d){return JSON.stringify([d.id,d.em,safeColor(d.color)])}
function strangerAlreadyQueued(){
 return !!strangerDraft?.queuedFingerprint&&strangerDraft.queuedFingerprint===strangerFingerprint(strangerDraft);
}
function strangerPayload(){
 if(!strangerDraft||!strangerCatalog||!strangerDraft.em.length||!strangerCatalog.allCards.includes(strangerDraft.id))return null;
 const em=strangerDraft.em.filter(strangerCatalog.isAcceptedEmoji).slice(0,16);
 return em.length?{id:strangerDraft.id,em,color:safeColor(strangerDraft.color)}:null;
}
stQ('.stranger-preview').onclick=()=>{const d=strangerPayload();if(!d)return;openPostView('/c/#'+new URLSearchParams({post:String(d.id),em:JSON.stringify(d.em),color:JSON.stringify(d.color),lang:String(activeLanguage).slice(0,2),preview:'1',wide:wide?'1':'0'}).toString())};
stQ('.stranger-send').onclick=()=>{
 const d=strangerPayload();if(!d||postView.open)return;
 const fingerprint=strangerFingerprint(d);
 if(strangerDraft.requestFingerprint!==fingerprint||!strangerDraft.requestRef){
  strangerDraft.requestFingerprint=fingerprint;strangerDraft.requestRef=crypto.randomUUID();
 }
 strangerNonce=strangerDraft.requestRef;postHandoff=null;
 const check=strangerDraft.queuedFingerprint===fingerprint;
 openPostView('/emoji-connect/#'+new URLSearchParams({art:String(d.id),em:JSON.stringify(d.em),color:JSON.stringify(d.color),ref:strangerNonce,mode:'stranger',theme:document.documentElement.dataset.xmasTheme==='day'?'day':'night',lang:String(activeLanguage).slice(0,2)}).toString(),
  {type:check?'xmas-show-mailbox':'xmas-send-random',ref:strangerNonce});
};
bindArtColor(stQ('img'),()=>strangerDraft?.color,value=>{if(strangerDraft){strangerDraft.color=safeColor(value);paintArtworkColor(stQ('img'),'stranger-cover-color',strangerDraft.color);strangerLabelsRefresh();if(!strangerAlreadyQueued())stQ('.stranger-status').textContent=''}});
document.addEventListener('xmas-language-change',strangerLabelsRefresh);
strangerLabelsRefresh();
if(!localFile){formatRow.append(strangerModeBtns);formatRow.after(strangerPanel)}
else formatRow.classList.add('local-format');
function resetMaker(){
 if(isStrangerMode())switchStrangerMode(false);strangerDrafts.clear();strangerDraft=null;
 resetGuideDone();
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
 if(isStrangerMode()){makerGuide.show(null);return}
 if(!handoff)resetGuideDone();
 const stage=!screenResult.classList.contains('hidden')&&!snapshot&&!handoff?(reviewed?'share':'edit'):'';
 screenResult.dataset.guideAction=stage;
 for(const [control,key] of [[btnResultCustomize,'edit'],[imageButton,'share']]){
  if(stage===key)control.setAttribute('aria-current','step');else control.removeAttribute('aria-current');
 }
 if(popup.open&&popup.classList.contains('creator-share')){
  makerGuide.show(popup,shareHint,3,{complete:!!handoff});
 }else if(!screenHero.classList.contains('hidden')){
  makerGuide.show(null);
 }else if(!screenUnwrap.classList.contains('hidden')){
  if(!state.cameFromBuilder)return makerGuide.show(null);
  makerGuide.show(screenUnwrap,screenUnwrap.querySelector(':scope > .friend-preview-header ~ :not(.card-path)'),3,{
   prompt:'Recipient preview',label:'Share',onAction:()=>{
    btnBackToBuilder.click();
    if(!snapshot||endCard(true))imageButton.click();
   }
  });
 }else if(!screenResult.classList.contains('hidden')){
  if(handoff&&guideDoneHidden&&!snapshot&&!boxSession){makerGuide.show(null);return}
  const step=snapshot||!reviewed?2:3;
  let options;
  if(snapshot)options={prompt:'Tap the name, wish or signature. Choose Done to review.'};
  else if(handoff)options={complete:true,prompt:'Card ready ✓',...(boxSession?continueAction():{})};
  else if(!reviewed)options={};
  else options=localFile?{prompt:'Ready to share?',label:'Share',onAction:()=>imageButton.click()}:{};
  if(guideInHeader.matches)makerGuide.show(resultTopbar,byId('result-preferences'),step,options);
  else makerGuide.show(resultViewport,screenResult.querySelector('.box-drafts')||resultStage,step,options);
  // Acknowledge completion, then return the maker to a quiet card-first view.
  if(handoff&&!snapshot&&!boxSession&&!guideDoneTimer){
   guideDoneTimer=setTimeout(()=>{
    guideDoneTimer=null;guideDoneHidden=true;
    if(!popup.open&&!screenResult.classList.contains('hidden')&&!snapshot)showMakerStep();
   },2400);
  }
 }else makerGuide.show(null);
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
// The share sheet offers a separate emoji draft. It never hands over the personal card.
if(!localFile){
 const strangerLink=document.createElement('button');
 strangerLink.id='global-connect-entry';strangerLink.type='button';
 const label=document.createElement('span');
 quizLabel(label,'Send to a Stranger');
 strangerLink.append(strangerModeBtn.querySelector('svg').cloneNode(true),label);
 strangerLink.onclick=()=>{
  if(videoJob||!pictureData)return;
  popup.close();
  switchStrangerMode(true);
  strangerModeBtn.focus({preventScroll:true});
 };
 openingRow.before(strangerLink);
}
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
