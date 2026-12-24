// Shared by the website and standalone cards. Preserve wishes and user input.
let activeLanguage='en';
try {
 const remembered=localStorage.getItem('xmas-ui-language');
 if(Object.hasOwn(uiLocaleIndex,remembered)) activeLanguage=remembered;
} catch {}
const localePairs={mom:[26,42],dad:[29,40],bestie:[28,39],crush:[40,31],lover:[26,36],coworker:[32,40],sibling:[37,26],family:[54,53]};
// Exclude retired suggestions without rewriting existing shared cards.
const retiredSceneWishes=new Set(['Gift custody battle','A comeback dance','A song to take home']);
const retiredRecipientWishes=new Set(['1-child']);
const activeSceneWish=note=>!retiredSceneWishes.has(note.answer);
const templatesFor=role=>{
 const wishes=localizedWishes[activeLanguage]?.[role.key];
 const base=wishes?wishes.map((message,i)=>({message,deck:localePairs[role.key][i],emojis:[...(role.templates[i]?.emojis||['🎄','✨','💌'])],ref:''})).concat(role.templates.filter(t=>t.answer).map(localNote)):role.templates.map(t=>t.recipient?localNote(t):t);
 const added=recipientWishPresets[role.key]||[];
 return base.filter(activeSceneWish).concat(added.filter(t=>!retiredRecipientWishes.has(t.id)).map(t=>({presetId:t.id,presetTitle:t.title[activeLanguage],message:t.message[activeLanguage],deck:presetArt[role.key],emojis:[...t.emojis],ref:''})));
};
const uiOriginals=new WeakMap();
const uiAttrOriginals=new WeakMap();
function uiPhrase(text){
 const translated=uiDictionary[text.trim()]?.[uiLocaleIndex[activeLanguage]];
 return translated?text.replace(text.trim(),()=>translated):text;
}
function quizLabel(node,label){
 node.dataset.quizLabel=label;
 node.textContent=uiPhrase(label);
}
function paintLocalizedInterface(){
 document.documentElement.lang=activeLanguage;
 document.querySelectorAll('[data-quiz-label]').forEach(node=>{
   const label=uiPhrase(node.dataset.quizLabel);
   if(node.textContent!==label)node.textContent=label;
 });
 const roots=[
   '#screen-hero','#ax-home-guide','.ax-analytics-settings','.ax-analytics-panel',
   '#screen-builder','#editorDock','#screen-result button:not(.emoji-chip)',
   '#btn-result-home','#screen-unwrap button','#screen-unwrap .own-card','#unwrap-scratch-helper',
   '#jacket .prompt','#skipOpen','#skipFold','#folioHint','#folioRevealBtn','#folio-read-letter',
   '#spell button','#toast','#album','.xmas-sfx','#picture .picture-actions','#picture .creator-share-settings'
 ];
 document.querySelectorAll(roots.join(',')).forEach(element=>{
  const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT,{acceptNode:n=>{
    const p=n.parentElement;
    return p&&!p.closest('svg, script, style, [translate=no], [contenteditable], #globalLanguage, textarea, .post-message')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;
  }});
  for(let node=walker.nextNode();node;node=walker.nextNode()){
   const previous=uiOriginals.get(node);
   const english=previous?.rendered===node.data?previous.english:node.data;
   const rendered=uiPhrase(english);
   if(node.data!==rendered)node.data=rendered;
   uiOriginals.set(node,{english,rendered});
  }
 });
 document.querySelectorAll('#btn-hero-create, #chooseRole, #role-bar, #screen-builder [placeholder], #editorDock #recipient, #layoutSwitch, #friend-guess-input, #folio-sound, #ax-home-guide [aria-label], .ax-analytics-panel').forEach(element=>{
   let attrs=uiAttrOriginals.get(element);
   if(!attrs){attrs={};uiAttrOriginals.set(element,attrs)}
   for(const name of ['aria-label','placeholder']){
     const actual=element.getAttribute(name);
     if(actual===null)continue;
     const original=attrs[name]?.rendered===actual?attrs[name].english:actual;
     const rendered=uiPhrase(original);
     if(actual!==rendered)element.setAttribute(name,rendered);
     attrs[name]={english:original,rendered};
   }
 });
 const toggle=document.querySelector('#globalLanguage .xmas-language');
 const indicator=toggle.querySelector('span');
 document.querySelectorAll('#languageOptions button').forEach(item=>{
   const selected=item.lang===activeLanguage;
   item.setAttribute('aria-current',String(selected));
   if(!selected)return;
   if(indicator.textContent!==item.dataset.code)indicator.textContent=item.dataset.code;
   toggle.setAttribute('aria-label',uiPhrase('Language')+' · '+item.textContent);
 });
}
let languageScreen='hero';
function sharedControlsHome(){
 if(languageScreen==='unwrap')return document.querySelector('.friend-preview-controls');
 return (languageScreen==='hero'||languageScreen==='result'||languageScreen==='builder')?document.getElementById(languageScreen+'-preferences')||document.body:document.body;
}
function syncLanguagePlacement(screen){
 languageScreen=screen;
 const control=document.getElementById('globalLanguage');
 const target=control?.parentElement?.matches('dialog[open]:not(#maker-post-view)')?control.parentElement:sharedControlsHome();
 if(control&&target&&control.parentElement!==target)target.append(control);
}
function installLanguageControls(){
 syncLanguagePlacement(document.getElementById('screen-hero').classList.contains('hidden')?'other':'hero');
 const control=document.getElementById('globalLanguage');
 const toggle=control.querySelector('.xmas-language');
 const menu=control.querySelector('#languageOptions');
 const options=[...menu.querySelectorAll('button')];
 function showLanguages(open,restoreFocus=false){
   if(open===!menu.hidden)return;
   menu.hidden=!open;
   toggle.setAttribute('aria-expanded',String(open));
   document.documentElement.toggleAttribute('data-language-open',open);
   if(open)options.find(item=>item.lang===activeLanguage).focus({preventScroll:true});
   else if(restoreFocus)toggle.focus({preventScroll:true});
 }
 toggle.onclick=()=>showLanguages(menu.hidden);
 for(const option of options)option.onclick=()=>{
   showLanguages(false,true);
   if(activeLanguage===option.lang)return;
   activeLanguage=option.lang;
   try{localStorage.setItem('xmas-ui-language',activeLanguage)}catch{}
   paintLocalizedInterface();
   document.dispatchEvent(new Event('xmas-language-change'));
 };
 control.addEventListener('keydown',event=>{
   if(event.key==='ArrowDown'||event.key==='ArrowUp'){
     event.preventDefault();
     if(menu.hidden){showLanguages(true);return}
     const delta=event.key==='ArrowDown'?1:-1;
     options[(options.indexOf(document.activeElement)+delta+options.length)%options.length].focus();
   }
 });
 document.addEventListener('keydown',event=>{
   if(event.key==='Escape'&&!menu.hidden){
     event.preventDefault();event.stopPropagation();showLanguages(false,true);
   }
 },true);
 function outside(event){if(!menu.hidden&&!control.contains(event.target))showLanguages(false)}
 document.addEventListener('pointerdown',outside,true);
 document.addEventListener('focusin',outside,true);

 // Native modal dialogs make everything behind them inert. Reuse the same
 // viewport control in the top layer as a sibling of the dialog content.
 const foldSound=document.getElementById('folio-sound'),foldSoundHome=foldSound?.parentElement;
 const foldSoundNext=foldSound?.nextSibling;
 function placeFoldSound(layer){
   if(!foldSound)return;
   if(layer?.id==='folio'&&layer.classList.contains('full-fold-audio')){
     if(foldSound.parentElement!==control)control.prepend(foldSound);
   }else if(foldSound.parentElement===control){
     foldSoundHome.insertBefore(foldSound,foldSoundNext?.parentElement===foldSoundHome?foldSoundNext:null);
   }
 }
 const dialogs=[...document.querySelectorAll('dialog')];
 const stack=dialogs.filter(dialog=>dialog.open&&dialog.id!=='maker-post-view');
 const modalObserver=new MutationObserver(changes=>{
   for(const {target,type} of changes){
     if(type!=='attributes')continue;
     const i=stack.indexOf(target);
     if(i>=0)stack.splice(i,1);
     if(target.open&&!target.matches('#picture.creator-share,#maker-post-view'))stack.push(target);
   }
   const layer=stack.at(-1)||sharedControlsHome();
   placeFoldSound(layer);
   if(control.parentElement!==layer){
     showLanguages(false);
     layer.append(control);
   }
 });
 for(const dialog of dialogs)modalObserver.observe(dialog,{attributeFilter:['open'],childList:true});
 paintLocalizedInterface();
 if(document.readyState!=='complete')window.addEventListener('load',paintLocalizedInterface,{once:true});
 // Only watch controls whose labels the existing tool changes after user actions.
 let pending=false;
 const observer=new MutationObserver(()=>{
   if(pending)return;
   pending=true;
   requestAnimationFrame(()=>{pending=false;paintLocalizedInterface()});
 });
 for(const root of document.querySelectorAll('#toast, #folioHint, #folioRevealBtn, #skipFold, #btn-result-customize, #replay, #screen-result .exportRow, #spell button, #album, #bookTools, #useNote, #features [data-demo-toggle]')){
   observer.observe(root,{childList:true,characterData:true,subtree:true});
 }
}
