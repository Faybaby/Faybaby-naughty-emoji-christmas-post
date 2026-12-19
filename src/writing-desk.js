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
presetPicker.innerHTML='<label for="recipient-wish-choice" data-quiz-label="Christmas presets">Christmas presets</label><select id="recipient-wish-choice"></select><p hidden></p><button type="button" data-quiz-label="Use this wish" disabled>Use this wish</button>';
const presetChoice=presetPicker.querySelector('select'),presetSample=presetPicker.querySelector('p'),applyPreset=presetPicker.querySelector('button');
function chosenRecipientWish(){
 return templatesFor(ROLES[state.role]).find(t=>t.presetId&&t.presetId===presetChoice.value);
}
function showPresetSample(){
 const chosen=chosenRecipientWish();
 applyPreset.disabled=!chosen;
 presetSample.hidden=!chosen;
 presetSample.textContent=chosen?chosen.emojis.join(' ')+'\n'+chosen.message:'';
}
function refreshPresetChoices(){
 const previous=presetChoice.value;
 const choices=templatesFor(ROLES[state.role]).filter(t=>t.presetId);
 presetChoice.replaceChildren(new Option(uiPhrase('Choose a preset'),''),...choices.map(t=>new Option(t.presetTitle,t.presetId)));
 if(choices.some(t=>t.presetId===previous))presetChoice.value=previous;
 showPresetSample();
}
presetChoice.onchange=showPresetSample;
applyPreset.onclick=()=>{
 const list=templatesFor(ROLES[state.role]);
 const index=list.findIndex(t=>t.presetId&&t.presetId===presetChoice.value);
 if(index>=0&&snapshot)loadRoleTemplate(state.role,index,false);
};
document.addEventListener('xmas-language-change',()=>{
 if(!desk.querySelector('#desk-Text')?.hidden&&snapshot)refreshPresetChoices();
});
const foilOption=document.createElement('label');
foilOption.className='desk-foil-option';
const draftFoil=document.createElement('input');
draftFoil.type='checkbox';draftFoil.id='desk-gold-foil';
const foilLabel=document.createElement('span');
quizLabel(foilLabel,'Scratch-off gold foil');
foilOption.append(draftFoil,foilLabel);
recipient.setAttribute('aria-label','Recipient name');
recipient.placeholder='Name or relationship';
resultRoleHeading.addEventListener('input',()=>{
 if(snapshot)recipient.value=resultRoleHeading.textContent.trim();
});
const deskItems=[
 ['Recipient','M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0',[roleSelect,recipient,btnDrawBlindbox]],
 ['Artwork','M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M17 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',wrapBtn],
 ['Stamp','M4 3h16v3q-3 2 0 4v4q-3 2 0 4v3H4v-3q3-2 0-4v-4q3-2 0-4zM12 7l-3 5h1l-2 4h8l-2-4h1z',stampBtn],
 ['Text','M3 8V5h12v3M9 5v14M6 19h6M14 13v-2h8v2M18 11v8M16 19h4',[bar,styleBar,btnRandomRoast,btnMovieOnly,presetPicker,foilOption,builderRefBadge]],
 ['Emoji','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9v1m6-1v1M8 14q4 6 8 0',[byId('btn-auto-encode').parentElement,emojiSlotsEl,pickerPanel,clueEditor]],
 ['Photo','M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',[byId('coverTools')]]
];
const deskPanels=new Map();
function closeTools(){
 for(const panel of tray.children)panel.hidden=true;
 for(const b of toolRow.children)if(b.hasAttribute('aria-expanded'))b.setAttribute('aria-expanded','false');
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
 b.onclick=()=>{if(panel.hidden)openDeskPanel(label);else closeTools()};
}
function syncDeskEmoji(){
 const icons=graphemes(directEmoji.innerText.replace(/\s/g,''));
 if(icons.length>MAX_CARD_EMOJI)return false;
 state.emojis=icons;state.activeSlotIndex=null;renderBuilder({preserveCardEmoji:true});
 return true;
}
function openDeskPanel(label){
 const entry=deskPanels.get(label);
 if(!entry||!entry.panel.hidden)return;
 closeTools();
 if(label==='Text')refreshPresetChoices();
 if(label==='Emoji'&&!syncDeskEmoji()){
  showToast(uiPhrase('Use 5 to 16 emoji'));
 }
 entry.panel.hidden=false;
 entry.button.setAttribute('aria-expanded','true');
}
// Both touch/click and keyboard focus use the existing tools without moving the caret.
const cardEditingPanels=[
 [resultRoleHeading,'Recipient'],[resultMessageDisplay,'Text'],
 [resultSignoffDisplay,'Text'],[resultEmojiDisplay,'Emoji']
];
for(const [field,label] of cardEditingPanels){
 const showLinkedTools=()=>{if(snapshot)openDeskPanel(label)};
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
