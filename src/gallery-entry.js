// A selected print enters the existing editor / real recipient preview.
// Consume a same-tab marker once so a pasted link cannot send Back off site.
const galleryQuery=new URLSearchParams(location.search);
const viaGallery=galleryQuery.get('from')==='gallery'&&!location.hash.startsWith('#card=');
let galleryHistory=false;
if(viaGallery){
 try{
  const previous=JSON.parse(sessionStorage.getItem('ax-return-gallery'));
  galleryHistory=previous?.path===location.search&&Date.now()-previous.at<30000&&history.length>1;
  sessionStorage.removeItem('ax-return-gallery');
 }catch{}
 btnResultHome.addEventListener('click',event=>{
  if(boxSession)return;
  event.stopImmediatePropagation();
  if(galleryHistory)history.back();
  else location.assign('/#gallery');
 },true);
}
function startSelectedPrint(){
 if(viaGallery)screenResult.setAttribute('data-gallery-print','');
 showScreen('result');
 if(viaGallery&&galleryQuery.get('view')==='open'){
  requestAnimationFrame(()=>previewCard('result',null));
 }else beginCard();
}

// Only edition defaults are translated. Incoming card payloads don't use this path.
function localEdition(sample){
 const role=ROLES[sample.role];
 return {...sample,message:uiPhrase(sample.message),
  to:uiPhrase(sample.to||role.toLabel.replace('To:', 'To')),
  from:uiPhrase(sample.from||role.defaultSign)};
}
function editionFor(key){
 const samples=editionSamples[state.occasion];
 if(!samples)return null;
 const first=samples.find(note=>note.role===key);
 return first?localEdition(first):simpleEdition(key,0);
}
function simpleEdition(key,index){
 const thanks=state.occasion==='thanks';
 const words=thanks?[
  'Thank you for making an ordinary day feel special. I’m still smiling.',
  'I keep thinking about how kind you were. Thank you for being there.',
  'You made my week a little lighter. I’m so grateful.'
 ]:[
  'Happy New Year! I hope you find a little more time for what you love.',
  'Here’s to new beginnings and old friends. Happy New Year!',
  'Wishing you a year full of good news and unhurried mornings.'
 ];
 const icons=thanks?['💌','🌷','💛','✨','🎁']:['🎉','⭐','🕛','🎆','💌'];
 return localEdition({role:key,message:words[index],emojis:icons,to:state.editionNote?.role===key?state.editionNote.to:null,from:state.editionNote?.role===key?state.editionNote.from:null});
}
function shuffleEdition(){
 if(!snapshot||!editionSamples[state.occasion])return false;
 if(!syncDraft())return true;
 const choices=[0,1,2].map(i=>simpleEdition(state.role,i));
 for(const sample of editionSamples[state.occasion]){
  if(sample.role!==state.role)continue;
  const note=localEdition(sample);
  if(activeLanguage==='en'||note.message!==sample.message)choices.push(note);
 }
 const choice=chooseAnother(choices,state.message);
 state.editionNote={...state.editionNote,message:choice.message};
 state.rich[1]=null;
 state.message=choice.message;state.ref='';
 if(!state.emojiManual&&!state.clue)state.emojis=[...choice.emojis];
 renderResult();paintDraft();renderBuilder();updateBookTools();
 return true;
}
