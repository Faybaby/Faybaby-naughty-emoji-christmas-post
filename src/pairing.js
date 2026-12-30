// The printed scene is the source of truth for the jacket, message and emoji.
// The two minimalist covers are alternatives to the fully illustrated editions.
const prankScene=id=>id>=26&&id<=43;
const sceneNotes=new Map();
const matchedMessages=new Map();
const namedRecipients=new Set(['santa','self','galpal','child']);
const prankRoles=/* @embed pranks.json */{};

const translations=/* @embed wish-translations.json */{};
function registerNote(message,icons,answer,deck){
 const emojis=icons.split(' ');
 for(const line of [message,...translations[answer]]){
  authoredMeanings.set(meaningKey(line,emojis),answer);
  matchedMessages.set(line,deck);
 }
 return {message,emojis,deck,answer,ref:'',...(/^\s*(?:dear santa\b|santa\s*[,!:])/i.test(message)?{recipient:'santa'}:{})};
}
function localNote(t){
 const line=translations[t.answer]?.[uiLocaleIndex[activeLanguage]];
 return line?{...t,message:line}:t;
}
const originals={
 crush:[41,31,32,39,36,43], bestie:[29,26,30,35,42,41,43,31],
 lover:[26,37,36,27,33,38], mom:[27,40,31,42,36,39],
 dad:[40,33,28,30,26,29], sibling:[39,29,26,37,31,41],
 coworker:[43,40,32,35,36,32], family:[29,33,39,26,42]
};
// Corresponds to the 50 existing seasonal messages, in file order.
const seasonalArt=[
 41,40,39,35,29,38,26,33,30,32,28,38,34,43,33,
 29,26,40,41,43,38,28,33,39,26,
 40,31,36,26,33,36,35,37,
 32,40,34,37,29,36,32,
 39,42,33,35,26,42,54,42,4,1
];
const presetArt={crush:40,bestie:29,lover:36,coworker:32,mom:39,dad:33,sibling:26,family:54};
Object.assign(presetArt,{santa:23,self:53,galpal:41,child:7});
for(const role of Object.values(ROLES)){
 const art=originals[role.key]||[];
 role.templates.slice(0,originalTemplateSizes[role.key]).forEach((t,i)=>t.deck=art[i]);
 for(const [message,icons,answer,deck] of (prankRoles[role.key]||[])){
  role.templates.push(registerNote(message,icons,answer,deck));
 }
}
const seasonalByText=new Map(seasonalMessages.map((t,i)=>[t.message,seasonalArt[i]]));
for(const role of Object.values(ROLES)){
 for(const t of role.templates){
  t.deck??=seasonalByText.get(t.message);
  matchedMessages.set(t.message,t.deck);
 }
}
for(const [key,scene] of Object.entries(scenes)){
 const deck=Number(key);
 const items=scene.notes.map(([message,icons,answer])=>registerNote(message,icons,answer,deck));
 sceneNotes.set(deck,items);
 for(const t of items)if(t.recipient)ROLES[t.recipient]?.templates.push(t);
}
for(const pack of Object.values(localizedWishes))for(const [key,lines] of Object.entries(pack)){
 lines.forEach((m,i)=>matchedMessages.set(m,localePairs[key][i]));
}
for(const [key,choices] of Object.entries(recipientWishPresets)){
 for(const {message} of choices)for(const line of Object.values(message))matchedMessages.set(line,presetArt[key]);
}
// These authored messages keep their matching illustration when a drawn card
// is shared, but are deliberately excluded from the normal template list.
for(const {message,deck} of Object.values(secretWishCards).flat()){
 for(const line of Object.values(message))matchedMessages.set(line,deck);
}
for(const [key,items] of Object.entries(roleMovieWishes))for(const [film,icons,...lines] of items)for(const line of lines)matchedMessages.set(line,presetArt[key]);
const printIds=[...sceneNotes.keys()].filter(isSelectableDeck);
const nextPlainScene=stationeryBag(printIds.length);
function chooseAnother(items,previous){
 const others=items.filter(t=>t.message!==previous);
 const pool=others.length?others:items;
 return pool[Math.floor(Math.random()*pool.length)];
}
function noteForScene(id,key,previous){
 const notes=sceneNotes.get(id).filter(t=>activeSceneWish(t)&&(!t.recipient||t.recipient===key)).map(localNote);
 const roleNotes=templatesFor(ROLES[key]).filter(t=>t.deck===id);
 return chooseAnother([...notes,...roleNotes],previous);
}
function pairArtwork(id,preferred=state.coverIndex,preserveLegacy=false){
 if(!preserveLegacy&&!isSelectableDeck(id)){
  const prior=pairedIllustration(preferred);
  id=Number.isInteger(prior)&&isSelectableDeck(prior)?prior:8;
 }
 setCoverIndex(matchingCover(id,preferred));
 setDesign(id);
}
const secretDrawChance=.02;
function secretWishFor(key,fromBlindBox,random=Math.random){
 if(!fromBlindBox||!Object.hasOwn(secretWishCards,key)||random()>=secretDrawChance)return null;
 const pool=secretWishCards[key];
 const card=pool[Math.floor(random()*pool.length)];
 return {message:card.message[activeLanguage]||card.message.en,emojis:[...card.emojis],deck:card.deck,ref:card.ref};
}
function newDelivery(key,fromBlindBox=false){
 state.clue=null;state.flight=null;state.emojiManual=false;
 const role=ROLES[key], list=templatesFor(role);
 if(namedRecipients.has(key)){applyTemplate(role,chooseAnother(list,state.message),true);return}
 // A classic jacket has no printed subject. Give it its own independent rotation.
 // Half of classic cards use a recipient-specific pick, including localized presets.
 let t=secretWishFor(key,fromBlindBox);
 if(t){applyTemplate(role,t,true);return}
 if(state.classic&&Math.random()<.5)t=chooseAnother(list,state.message);
 else {
  const deck=state.classic?printIds[nextPlainScene(printIds.indexOf(design))]:pairedIllustration(state.coverIndex);
  t=noteForScene(deck,key,state.message);
 }
 applyTemplate(role,t,true);
}
// Localize a newly written card, leaving the defaults used to decode old links intact.
function starterTo(role){
 const english=role.toLabel.replace('To:', 'To');
 const localized=uiPhrase(english);
 return localized===english?'':localized;
}
function applyTemplate(role,t,updateSign,keepPrint=false){
 state.rich=null;
 state.role=role.key;
 state.templateIdx=Math.max(0,templatesFor(role).findIndex(item=>item.message===t.message));
 state.emojis=fillCardEmojis(t.emojis,t.message);state.message=t.message;state.ref=t.ref||'';
 if(!state.recipient)state.recipient=starterTo(role);
 if(updateSign)state.sender=uiPhrase(role.defaultSign);
 state.activeSlotIndex=null;
 if(!keepPrint)pairArtwork(t.deck);
 renderBuilder();
}
function writeNote(t){
 resultMessageDisplay.textContent=t.message;
 directEmoji.textContent=t.emojis.join(' ');
 fitText(resultCard);
}
function choosePair(i){
 if(snapshot&&isStrangerMode()){
  if(i===coverCount)return;
  const draftEmoji=directEmoji.innerText;
  state.classic=false;pairArtwork(pairedIllustration(i),i);
  applyStrangerPresentation();paintDraft();directEmoji.textContent=draftEmoji;fitText(resultCard);return;
 }
 if(i===coverCount){state.classic=true;return}
 state.classic=false;
 const id=pairedIllustration(i),old=resultMessageDisplay.textContent.trim();
 // A custom message or uploaded photograph always belongs to the sender.
 if(!namedRecipients.has(state.role)&&!applied&&id!==design&&matchedMessages.has(old)){
  writeNote(noteForScene(id,state.role,old));
 }
 pairArtwork(id,i);
}
function restorePair(data){
 // Older links may predate the pairing table. Preserve personal writing and the
 // supplied inside ID. For an authored prank, restore its own scene first.
 const inside=printableDesign(data.deck,data.cardStyle);
 const known=matchedMessages.get(data.m);
 // Newly created cards may use the same wish with a replacement active cover.
 const explicit=Number.isInteger(data.deck)&&pairedIllustration(data.coverIndex)===inside;
 const id=explicit&&isSelectableDeck(inside)&&hiddenDecks.has(known)?inside:known??(Number.isInteger(data.deck)?inside:pairedIllustration(data.coverIndex));
 pairArtwork(id,data.coverIndex,true);
 data.deck=id;data.coverIndex=state.coverIndex;
}
