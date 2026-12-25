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
let postFrame=null,postReady=false;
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
 postFrame?.remove();postFrame=null;postReady=false;postView.classList.remove('post-view-ready');
 if(!screenResult.classList.contains('hidden'))imageButton.focus({preventScroll:true});
});
window.addEventListener('message',event=>{
 if(event.origin!==location.origin||!postFrame||event.source!==postFrame.contentWindow)return;
 if(event.data?.type==='xmas-post-ready'){postReady=true;postView.classList.toggle('post-view-ready',event.data.embeddedHeader===true)}
 else if(event.data?.type==='xmas-post-returned')closePostView();
});
function openPostView(url){
 if(postView.open)return;
 if(popup.open)popup.close();
 postFrame=document.createElement('iframe');postFrame.title='Emoji Post';postFrame.referrerPolicy='no-referrer';
 postReady=false;postView.classList.remove('post-view-ready');postFrame.src=url;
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

function resetMaker(){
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
// Only the public illustration and its tint carry over. Start with neutral emoji.
if(!localFile){
 const strangerLink=document.createElement('button');
 strangerLink.id='global-connect-entry';strangerLink.type='button';
 strangerLink.setAttribute('aria-haspopup','dialog');
 strangerLink.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.4" ry="9.5"/><path d="M2.5 12h19"/></svg><span></span>';
 quizLabel(strangerLink.lastElementChild,'Send to a Stranger');
 strangerLink.onclick=()=>{
  if(videoJob||!pictureData)return;
  const art=Number(covers[pictureData.coverIndex]?.match(/^\/?art\/(\d+)\.webp$/)?.[1]);
  if(!Number.isInteger(art)||art<1){shareHint.textContent=uiPhrase('Choose an illustrated card first.');return}
  const params=new URLSearchParams({
   mode:'compose',art:String(art),em:JSON.stringify(['🎄','✨','💌']),ref:crypto.randomUUID(),
   theme:document.documentElement.dataset.xmasTheme==='day'?'day':'night',lang:activeLanguage.slice(0,2)
  });
  const color=cleanArtColor(pictureData.artColor);
  if(color)params.set('color',JSON.stringify(color));
  openPostView('/emoji-connect/#'+params.toString());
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
