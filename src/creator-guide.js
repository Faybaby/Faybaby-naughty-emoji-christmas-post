// The path follows the maker, never a guest who opens a shared link or file.
const makerGuide=createCardGuide(uiPhrase,[
 'Draw a card, open a set, or start with Make a card.',
 'Tap the name, wish or signature to edit. Use Text for foil and Emoji for a clue. Choose Done to review.',
 'Preview the opening, then copy the link into a chat. For a personal photo, share the PNG instead.'
]);
let reviewed=false, handoff='';
function resetMaker(){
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
 state.opening='ring';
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
  const step=snapshot||!reviewed?2:3;
  let options;
  if(snapshot)options={prompt:'Tap the name, wish or signature. Choose Done to review.'};
  else if(handoff)options={complete:true,prompt:handoff,...continueAction()};
  else if(!reviewed)options={label:'Personalize this card',onAction:()=>btnResultCustomize.click()};
  else options=localFile?{prompt:'Ready to share?',label:'Share',onAction:()=>imageButton.click()}:{prompt:'Send to:',label:'A friend',onAction:()=>imageButton.click(),secondaryLabel:'A stranger',secondaryHref:'/emoji-connect/'};
  if(guideInHeader.matches)makerGuide.show(resultTopbar,byId('result-preferences'),step,options);
  else makerGuide.show(resultViewport,screenResult.querySelector('.box-drafts')||resultStage,step,options);
 }else makerGuide.show(null);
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
 shareNext.hidden=true;
 handoff='';
 pictureCopyLink.hidden=fileOnly;
 if(fileOnly)shareSettings.prepend(saveCardFile);
 else pictureActions.append(saveCardFile);
 shareHint.textContent=uiPhrase(applied?'Your photo travels with the PNG only.':
  fileOnly?'Save the interactive card file and attach it to a message.':
  'Copy the link and paste it into your chat.');
 showMakerStep();
}
