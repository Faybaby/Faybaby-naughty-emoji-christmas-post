// One writing surface for direct creation, presets and edits to an opened card.
const editorHeader=screenResult.querySelector('.result-toolbar');
const cancel=document.createElement('button');
cancel.id='undoCard';cancel.textContent='Cancel';
const editTitle=document.createElement('h2');editTitle.id='result-edit-title';quizLabel(editTitle,'Edit card');
editorHeader.prepend(cancel,editTitle);
const desk=document.createElement('div');
desk.id='editorDock';
resultCard.after(desk);
desk.innerHTML='<div class="desk-hint">Tap the card to edit</div><div class="desk-tray"></div><div class="desk-tools"></div>';
const tray=desk.querySelector('.desk-tray'),toolRow=desk.querySelector('.desk-tools');
const clueEditor=byId('clue-editor'),clueEnabled=byId('clue-enabled'),clueInputs=byId('clue-fields');
const clueFields=[...clueInputs.querySelectorAll('input')];
function resetClueEditor(){
 clueEnabled.checked=!!state.clue;
 clueInputs.hidden=!clueEnabled.checked;
 clueFields.forEach((input,i)=>input.value=state.clue?.[i]||'');
}
clueEnabled.onchange=()=>{clueInputs.hidden=!clueEnabled.checked;if(clueEnabled.checked)clueFields[0].focus()};
const presetPicker=document.createElement('div');
presetPicker.className='recipient-wish-picker';
presetPicker.innerHTML='<label for="recipient-wish-choice" data-quiz-label="Christmas presets">Christmas presets</label><select id="recipient-wish-choice" aria-controls="wish-sample"></select><button type="button" data-quiz-label="Apply" hidden disabled>Apply</button>';
const presetChoice=presetPicker.querySelector('select'),applyPreset=presetPicker.querySelector('button');
const presetSample=document.createElement('p');
presetSample.id='wish-sample';presetSample.hidden=true;presetSample.setAttribute('aria-live','polite');
function chosenRecipientWish(){
 return templatesFor(ROLES[state.role]).find(t=>t.presetId&&t.presetId===presetChoice.value);
}
function showPresetSample(){
 const chosen=chosenRecipientWish();
 applyPreset.hidden=applyPreset.disabled=!chosen;
 presetSample.hidden=!chosen;
 presetSample.textContent=chosen?chosen.emojis.join(' ')+'\n'+chosen.message:'';
}
function refreshPresetChoices(){
 const previous=presetChoice.value;
 const choices=templatesFor(ROLES[state.role]).filter(t=>t.presetId);
 presetChoice.replaceChildren(new Option(uiPhrase('Wish presets'),''),...choices.map(t=>new Option(t.presetTitle,t.presetId)));
 if(choices.some(t=>t.presetId===previous))presetChoice.value=previous;
 showPresetSample();
}
presetChoice.onchange=showPresetSample;
applyPreset.onclick=()=>{
 const list=templatesFor(ROLES[state.role]);
 const index=list.findIndex(t=>t.presetId&&t.presetId===presetChoice.value);
 if(index<0||!snapshot)return;
 loadRoleTemplate(state.role,index,false);
 if(state.message===list[index].message){
  clearPresetPreview();
  presetChoice.focus({preventScroll:true});
 }
};
function clearPresetPreview(){
 presetChoice.value='';
 showPresetSample();
}
document.addEventListener('xmas-language-change',()=>{
 if(!desk.querySelector('#desk-Text')?.hidden&&snapshot)refreshPresetChoices();
});
const foilOption=document.createElement('label');
foilOption.className='desk-foil-option';
const draftFoil=document.createElement('input');
draftFoil.type='checkbox';draftFoil.id='desk-gold-foil';
const foilLabel=document.createElement('span');
quizLabel(foilLabel,'Gold foil');
const foilNotice=document.createElement('small');foilNotice.className='foil-editor-notice';foilNotice.setAttribute('aria-live','polite');
foilNotice.id='foil-notice';draftFoil.setAttribute('aria-describedby',foilNotice.id);
foilOption.append(draftFoil,foilLabel);

// Short labels keep all four wish actions within reach, including on a phone.
const wishActions=document.createElement('div');
wishActions.className='desk-wishes';
wishActions.append(styleBar,btnRandomRoast,btnMovieOnly);
wishActions.addEventListener('click',event=>{
 if(event.target.closest('button')&&presetChoice.value)clearPresetPreview();
});
for(const [button,label,path] of [
 [useNote,'Match art','M4 5h9M4 5v14h16v-8M5 16l5-5 4 4 2-2 4 4M18 2l1.3 3.7L23 7l-3.7 1.3L18 12l-1.3-3.7L13 7l3.7-1.3z'],
 [prankButton,'Prank','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M7 10l3-1M16 9v1M8 14q5 4 8-1'],
 [btnMovieOnly,'Movie','M3 5h18v14H3zM7 5v14M17 5v14M3 10h4m10 0h4M3 14h4m10 0h4']
]){
 button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg><span></span>';
 quizLabel(button.lastElementChild,label);
}
quizLabel(btnRandomRoast.querySelector('span'),'Next');
function labelDeskActions(){
 for(const [button,label] of [[useNote,'Another wish'],[prankButton,'Shuffle prank'],[btnRandomRoast,'New wish'],[btnMovieOnly,'Movie quote'],[applyPreset,'Use this wish'],[foilOption,'Scratch-off gold foil']]){
  button.title=uiPhrase(label);
 }
 draftFoil.setAttribute('aria-label',foilOption.title);
}
labelDeskActions();
document.addEventListener('xmas-language-change',labelDeskActions);
function syncFoilEditor(){
 const enabled=draftFoil.checked;
 resultCard.classList.toggle('draft-foil-enabled',enabled);
 foilNotice.textContent=enabled?({'en':'Gold foil on — the recipient scratches to reveal your wish.','zh-CN':'金箔已开启 · 收卡人刮开后才能看到祝福','ja':'金箔オン・受け取った人が削ってメッセージを読みます','es':'Lámina activada · el destinatario raspa para descubrir tu deseo'})[activeLanguage]||'Gold foil on':'';
}
draftFoil.onchange=()=>{scratchMode=draftFoil.checked;syncFoilEditor()};
document.addEventListener('xmas-language-change',syncFoilEditor);
recipient.setAttribute('aria-label','Recipient name');
recipient.placeholder='Name or relationship';
resultRoleHeading.addEventListener('input',()=>{
 if(snapshot)recipient.value=resultRoleHeading.textContent.trim();
});
const deskItems=[
 ['Recipient','M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0',[roleSelect,recipient,btnDrawBlindbox]],
 ['Artwork','M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M17 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',[]],
 ['Stamp','M4 3h16v3q-3 2 0 4v4q-3 2 0 4v3H4v-3q3-2 0-4v-4q3-2 0-4zM12 7l-3 5h1l-2 4h8l-2-4h1z',[]],
 ['Text','M3 8V5h12v3M9 5v14M6 19h6M14 13v-2h8v2M18 11v8M16 19h4',[bar,wishActions,presetPicker,foilOption,presetSample,foilNotice,builderRefBadge]],
 ['Emoji','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9v1m6-1v1M8 14q4 6 8 0',[byId('btn-auto-encode').parentElement,emojiSlotsEl,pickerPanel,clueEditor]],
 ['Photo','M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',[byId('coverTools'),cropBox]]
];
const deskPanels=new Map();
function closeTools(){
 if(!cropBox.hidden)closeEditorCrop();
 for(const panel of tray.children)panel.hidden=true;
 for(const b of toolRow.children)if(b.hasAttribute('aria-expanded'))b.setAttribute('aria-expanded','false');
 if(snapshot&&isStrangerMode()){strangerTools.hidden=false;deskPanels.get('Emoji')?.button.setAttribute('aria-expanded','true')}
}
for(const [label,path,items] of deskItems){
 const b=document.createElement('button');
 b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg><span>'+label+'</span>';
 toolRow.append(b);
 if(!Array.isArray(items)){
  b.setAttribute('aria-haspopup','dialog');b.onclick=()=>{closeTools();items.click()};continue;
 }
 const panel=document.createElement('div');
 panel.hidden=true;panel.id='desk-'+label;panel.append(...items);tray.append(panel);
 b.setAttribute('aria-controls',panel.id);b.setAttribute('aria-expanded','false');
 deskPanels.set(label,{panel,button:b});
 b.onclick=()=>{
  if(isStrangerMode()&&label==='Emoji'){openDeskPanel('Emoji');return}
  if(panel.hidden){openDeskPanel(label);if(['Artwork','Stamp','Text'].includes(label))requestAnimationFrame(()=>desk.scrollIntoView({block:'nearest'}))}else closeTools()
 };
}
function syncDeskEmoji(){
 const icons=graphemes(directEmoji.innerText.replace(/\s/g,''));
 if(icons.length>MAX_CARD_EMOJI)return false;
 state.emojis=icons;state.activeSlotIndex=null;renderBuilder({preserveCardEmoji:true});
 return true;
}
function openDeskPanel(label){
 if(isStrangerMode()){
  if(label==='Text')label='Emoji';
  if(!['Artwork','Stamp','Emoji'].includes(label))return;
  closeTools();
  if(label==='Emoji'){strangerTools.hidden=false;return}
  const entry=deskPanels.get(label);strangerTools.hidden=true;
  deskPanels.get('Emoji').button.setAttribute('aria-expanded','false');
  entry.panel.hidden=false;entry.button.setAttribute('aria-expanded','true');entry.panel.append(album);pickDesign(label==='Stamp');return;
 }
 const entry=deskPanels.get(label);
 if(!entry||!entry.panel.hidden)return;
 closeTools();
 if(label==='Text')refreshPresetChoices();
 if(label==='Emoji'&&!syncDeskEmoji()){
  showToast(uiPhrase('Use 5 to 16 emoji'));
 }
 entry.panel.hidden=false;
 entry.button.setAttribute('aria-expanded','true');
 if(['Artwork','Stamp'].includes(label)){entry.panel.append(album);pickDesign(label==='Stamp')}
}
// Both touch/click and keyboard focus use the existing tools without moving the caret.
const cardEditingPanels=[
 [resultRoleHeading,'Recipient'],[resultMessageDisplay,'Text'],
 [resultSignoffDisplay,'Text'],[resultEmojiDisplay,'Emoji']
];
for(const [field,label] of cardEditingPanels){
 const showLinkedTools=()=>{if(snapshot)openDeskPanel(label)};
 if(field===resultRoleHeading)field.addEventListener('input',()=>{
  if(snapshot&&!isStrangerMode())recipient.value=field.textContent;
 });
 field.addEventListener('focus',showLinkedTools);
 field.addEventListener('click',showLinkedTools);
}
resultEmojiDisplay.addEventListener('input',e=>{
 if(snapshot&&!e.isComposing&&!deskPanels.get('Emoji').panel.hidden)syncDeskEmoji();
});
resultEmojiDisplay.addEventListener('compositionend',()=>{
 if(snapshot&&!deskPanels.get('Emoji').panel.hidden)syncDeskEmoji();
});
cover.onclick=()=>{if(snapshot)toolRow.children[applied?5:1].click()};
resultCard.querySelector('.postage-stamp').onclick=e=>{if(snapshot){e.stopPropagation();toolRow.children[2].click()}};
screenResult.addEventListener('keydown',e=>{if(snapshot&&e.key==='Escape')closeTools()});

// An anonymous wish uses the same card canvas, but has a bounded emoji-only
// writing tray. Conversion happens locally; never serialize source text.
const strangerTools=document.createElement('section');strangerTools.className='stranger-emoji-tools';strangerTools.hidden=true;
strangerTools.innerHTML='<p class="stranger-emoji-hint"></p><div class="stranger-compose-input"><input type="text" maxlength="400" autocomplete="off"><button type="button" aria-label="Convert to emoji">✨</button></div><p class="stranger-emoji-status" role="status"></p><div class="stranger-emoji-categories" role="group"></div><div class="stranger-emoji-options"><div id="stranger-grid" class="stranger-emoji-grid"></div><button type="button" class="stranger-grid-toggle" aria-controls="stranger-grid" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button></div>';
desk.insertBefore(strangerTools,toolRow);
const strangerInput=strangerTools.querySelector('input'), strangerConvert=strangerTools.querySelector('button'),strangerStatus=strangerTools.querySelector('.stranger-emoji-status'),strangerCategories=strangerTools.querySelector('.stranger-emoji-categories'),strangerGrid=strangerTools.querySelector('.stranger-emoji-grid');
const strangerExpand=strangerTools.querySelector('.stranger-grid-toggle');
function expandStrangerGrid(expanded){
 strangerGrid.classList.toggle('expanded',expanded);
 strangerGrid.scrollLeft=strangerGrid.scrollTop=0;
 strangerExpand.setAttribute('aria-expanded',String(expanded));
 strangerExpand.title=uiPhrase(expanded?'Collapse emoji':'Expand emoji');
 strangerExpand.setAttribute('aria-label',strangerExpand.title);
}
strangerExpand.onclick=()=>expandStrangerGrid(!strangerGrid.classList.contains('expanded'));
function strangerEditorWords(){
 const lang=String(activeLanguage).slice(0,2);
 return ({zh:['写在卡片上的祝福会在点「完成」时转为 Emoji','输入文字或 Emoji…','最多 16 个 Emoji','已转换，发送前可直接编辑','部分内容无法准确转换，请核对 Emoji','更多','加载失败，重新打开编辑重试'],ja:['カードに願いを書いて、完了時に絵文字に変換','文字や絵文字を入力…','最大16個の絵文字','変換済み。送信前に編集できます','一部を正確に変換できません。ご確認ください','もっと見る','読み込み失敗。編集を開き直してください'],es:['Al terminar, tu deseo se convierte en emojis.','Texto o emojis…','Hasta 16 emoji','Convertido. Puedes editar antes de enviar','Revisa los emoji de la conversión parcial','Más','No se pudo cargar. Vuelve a editar.']})[lang]||['Tap Done to turn your card’s wish into emoji.','Words or emoji…','Up to 16 emoji','Converted. Edit the emoji before sending.','Some words could not be matched. Review the emoji.','More','Could not load. Reopen editing to retry.'];
}
function paintStrangerTools(){
 const w=strangerEditorWords();strangerTools.querySelector('.stranger-emoji-hint').textContent=w[0];strangerInput.placeholder=w[1];
 strangerInput.setAttribute('aria-label',w[1]);
 strangerConvert.title=uiPhrase('Convert to emoji');strangerConvert.setAttribute('aria-label',strangerConvert.title);
 strangerCategories.setAttribute('aria-label',uiPhrase('Emoji categories'));
 expandStrangerGrid(strangerGrid.classList.contains('expanded'));
}
function chooseStrangerEmojiGroup(index){
 const catalog=strangerCatalog;if(!catalog)return;
 for(const [i,b] of [...strangerCategories.children].entries())b.setAttribute('aria-pressed',String(i===index));
 const options=catalog.groups[index];strangerGrid.replaceChildren();strangerGrid.scrollLeft=strangerGrid.scrollTop=0;
 let offset=0;
 function more(){
  strangerGrid.querySelector('.stranger-more')?.remove();
  for(const icon of options.slice(offset,offset+72)){
   const button=document.createElement('button');button.type='button';button.textContent=icon;
   button.onclick=()=>{
    if(!convertStrangerInput())return;
    const current=graphemes(directEmoji.innerText.replace(/\s/g,''));
    if(current.length>=MAX_CARD_EMOJI){strangerStatus.textContent=strangerEditorWords()[2];return}
    state.emojis=[...current,icon];directEmoji.textContent=state.emojis.join(' ');fitText(resultCard);
   };strangerGrid.append(button);
  }
  offset+=72;
  if(offset<options.length){const b=document.createElement('button');b.className='stranger-more';b.type='button';b.textContent=strangerEditorWords()[5];b.onclick=more;strangerGrid.append(b)}
 }
 more();
}
async function prepareStrangerEmojiTools(){
 closeTools();strangerTools.hidden=false;deskPanels.get('Emoji').button.setAttribute('aria-expanded','true');strangerInput.value='';strangerStatus.textContent='';strangerGrid.classList.remove('expanded');paintStrangerTools();
 try{await loadStrangerCatalog()}catch{strangerStatus.textContent=strangerEditorWords()[6];return}
 if(!snapshot||!isStrangerMode())return;
 strangerCategories.replaceChildren(...strangerCatalog.groupIcons.map((icon,i)=>{const b=document.createElement('button');b.type='button';b.textContent=icon;b.onclick=()=>chooseStrangerEmojiGroup(i);return b}));
 chooseStrangerEmojiGroup(0);
}
function translateStrangerField(raw){
 const native=strangerCatalog.nativeEmoji(raw);
 const translated=native?{icons:native,matched:true}:strangerWish.translateMessage(raw);
 const icons=strangerWish.safeEmojiDraft(translated.icons.filter(strangerCatalog.isAcceptedEmoji));
 return {...translated,icons,valid:!translated.clipped&&icons.length>0&&icons.length<=MAX_CARD_EMOJI&&strangerWish.validBrandRuns(icons)};
}
function convertStrangerInput(){
 if(!snapshot||!isStrangerMode()||!strangerCatalog||!strangerWish)return false;
 const cardText=directEmoji.innerText.trim();
 const raw=strangerInput.value.trim()||(!strangerCatalog.nativeEmoji(cardText)?cardText:'');
 if(!raw)return true;
 const translated=translateStrangerField(raw);
 if(!translated.valid){openDeskPanel('Emoji');strangerStatus.textContent=strangerEditorWords()[2];if(!strangerInput.value)strangerInput.value=raw;strangerInput.focus({preventScroll:true});return false}
 state.emojis=translated.icons;directEmoji.textContent=translated.icons.join(' ');strangerInput.value='';fitText(resultCard);
 strangerStatus.textContent=strangerEditorWords()[translated.matched?3:4];return true;
}
function convertStrangerWish(){
 if(snapshot.strangerWishDraft===undefined)return true;
 const raw=resultMessageDisplay.innerText.trim();
 if(raw===state.message.trim())return true;
 if(!raw){state.strangerWishIcons=null;return true}
 const translated=translateStrangerField(raw);
 if(!translated.valid){openDeskPanel('Emoji');strangerStatus.textContent=strangerEditorWords()[2];resultMessageDisplay.focus({preventScroll:true});return false}
 state.strangerWishIcons=translated.icons;
 resultMessageDisplay.textContent=translated.icons.join(' ');
 return true;
}
strangerConvert.onclick=convertStrangerInput;
strangerInput.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();convertStrangerInput()}});
document.addEventListener('xmas-language-change',paintStrangerTools);
