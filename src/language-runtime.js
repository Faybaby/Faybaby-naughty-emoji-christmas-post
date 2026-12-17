// Runs only in the hosted build. Do not translate wishes or user input.
let activeLanguage='en';
try {
 const remembered=localStorage.getItem('xmas-ui-language');
 if(Object.hasOwn(uiLocaleIndex,remembered)) activeLanguage=remembered;
} catch {}
const templatesFor=role=>{
 const wishes=localizedWishes[activeLanguage]?.[role.key];
 if(!wishes) return role.templates;
 return wishes.map((message,i)=>({message,emojis:[...(role.templates[i]?.emojis||['🎄','✨','💌'])],ref:''}));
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
function attachQuizLanguage(box){
 const settings=document.createElement('div');
 settings.className='quiz-language';
 settings.innerHTML=document.querySelector('.xmas-lang').outerHTML;
 settings.querySelector('select').value=activeLanguage;
 settings.querySelector('span').textContent=uiPhrase('Language');
 settings.querySelector('select').setAttribute('aria-label',uiPhrase('Language'));
 box.append(settings);
}
function paintLocalizedInterface(){
 document.documentElement.lang=activeLanguage;
 document.querySelectorAll('[data-quiz-label]').forEach(node=>{node.textContent=uiPhrase(node.dataset.quizLabel)});
 const roots=[
   '#screen-hero','#ax-home-guide h2','#ax-home-guide .ax-eyebrow','#ax-home-guide .ax-tpl-btn','#ax-home-guide nav','#ax-home-guide .ax-cta',
   '#screen-builder button:not(.emoji-chip)','#screen-builder label','#screen-result button:not(.emoji-chip)',
   '#screen-unwrap button','#screen-unwrap .own-card','#unwrap-scratch-helper',
   '#jacket .prompt','#skipOpen','#skipFold','#folioHint','#folioRevealBtn',
   '#spell button','#toast','.xmas-lang','.xmas-sfx'
 ];
 document.querySelectorAll(roots.join(',')).forEach(element=>{
  const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT,{acceptNode:n=>{
    const p=n.parentElement;
    return p&&!p.closest('svg, script, style, [contenteditable], select.xmas-language, textarea, .post-message')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;
  }});
  for(let node=walker.nextNode();node;node=walker.nextNode()){
   const previous=uiOriginals.get(node);
   const english=previous?.rendered===node.data?previous.english:node.data;
   const rendered=uiPhrase(english);
   if(node.data!==rendered)node.data=rendered;
   uiOriginals.set(node,{english,rendered});
  }
 });
 document.querySelectorAll('#chooseRole, #screen-builder [placeholder], #friend-guess-input').forEach(element=>{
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
 document.querySelectorAll('.xmas-language').forEach(select=>{
   if(select.value!==activeLanguage)select.value=activeLanguage;
   select.setAttribute('aria-label',uiPhrase('Language'));
   select.previousElementSibling.textContent=uiPhrase('Language');
 });
}
function installLanguageControls(){
 document.addEventListener('change',event=>{
   const picker=event.target;
   if(!picker.matches?.('.xmas-language')||!Object.hasOwn(uiLocaleIndex,picker.value))return;
   activeLanguage=picker.value;
   try{localStorage.setItem('xmas-ui-language',activeLanguage)}catch{}
   paintLocalizedInterface();
 });
 paintLocalizedInterface();
 // Only watch controls whose labels the existing tool changes after user actions.
 let pending=false;
 const observer=new MutationObserver(()=>{
   if(pending)return;
   pending=true;
   requestAnimationFrame(()=>{pending=false;paintLocalizedInterface()});
 });
 for(const root of document.querySelectorAll('#toast, #folioHint, #folioRevealBtn, #skipFold, #btn-result-customize, #replay, #screen-result .exportRow, #spell button')){
   observer.observe(root,{childList:true,characterData:true,subtree:true});
 }
}
