(()=>{
 const root=document.documentElement;
 const frame=document.getElementById('site-frame');
 if(!frame)return;
 const nav=frame.querySelector('.site-nav');
 const details=nav.querySelector('.frame-more');
 const summary=details.querySelector('summary');
 const occasions=nav.querySelector('.frame-holidays button');
 const menu=frame.querySelector('.frame-menu');
 const saved=frame.querySelector('.frame-saved');
 const prefs=frame.querySelector('.frame-prefs');
 const options=nav.querySelector('.frame-options');
 const translations=/* FRAME_LABELS */{};
 const strings=[...frame.querySelectorAll('.site-nav span,.frame-saved span,.frame-menu span')].map(node=>[node,node.textContent]);
 function localize(){
  const lang=root.lang.split('-')[0];
  nav.setAttribute('aria-label',({zh:'贺卡分类',ja:'カードの種類',es:'Colecciones de tarjetas'})[lang]||'Card collections');
  for(const [node,en] of strings)node.textContent=translations[en]?.[lang]||en;
  saved.title=saved.querySelector('span').textContent;
 }
 localize();
 new MutationObserver(localize).observe(root,{attributes:true,attributeFilter:['lang']});
 document.addEventListener('xmas-language-change',()=>{
  const lang=root.lang.split('-')[0];
  if(!['en','zh','ja','es'].includes(lang))return;
  try{
   localStorage.setItem('xmas-ui-language',lang==='zh'?'zh-CN':lang);
   localStorage.setItem('emoji-post-language',lang);
   if(lang==='en'||lang==='zh')localStorage.setItem('spring-lang',lang);
  }catch{}
 });

 // Only design identifiers are stored here. Messages, recipients and addresses
 // never form part of the public gallery or the list of favorites.
 const key='ax-saved-prints-v1';
 const prints=new Set(/* FRAME_PRINTS */[]);
 const refresh=()=>{
  let filled=false;
  try{const ids=JSON.parse(localStorage.getItem(key));filled=Array.isArray(ids)&&ids.some(id=>prints.has(id))}catch{}
  saved.toggleAttribute('data-filled',filled);
  saved.toggleAttribute('data-current',location.pathname==='/'&&location.hash==='#saved');
 };
 window.addEventListener('storage',refresh);
 window.addEventListener('hashchange',refresh);
 document.addEventListener('cards-saved',refresh);
 const small=matchMedia('(max-width: 1040px)');
 const controls=prefs.firstElementChild;
 const theme=prefs.querySelector('[data-theme-switch]');
 const oldParent=theme?.parentElement;
 const oldPlace=theme?.nextSibling;
 const isExpanded=b=>b.getAttribute('aria-expanded')==='true';
 const expand=(button,on)=>button.setAttribute('aria-expanded',String(on));
 function close(){
  expand(menu,false);expand(occasions,false);
  details.open=false;
 }
 function resize(){
  close();
  menu.hidden=!small.matches;
  // Preserve the original controls and handlers, including the language
  // chooser that travels between the editor and the Christmas masthead.
  if(!controls||controls.querySelector('#lang')||controls.classList.contains('settings'))return;
  if(small.matches){
   if(theme)prefs.append(theme);
   options.append(controls);
  }else{
   prefs.append(controls);
   if(theme)oldParent.insertBefore(theme,oldPlace?.parentElement===oldParent?oldPlace:null);
  }
 }
 small.addEventListener('change',resize);
 occasions.hidden=false;
 frame.classList.add('frame-ready');
 resize();
 refresh();
 // Focus follows the button opening the menu in the DOM. Escape closes
 // only the innermost level so keyboard users keep their place.
 menu.onclick=()=>{
  const open=!isExpanded(menu);
  close();
  expand(menu,open);
  if(open)expand(occasions,true);
 };
 occasions.onclick=()=>{
  if(!small.matches)details.open=false;
  expand(occasions,!isExpanded(occasions));
 };
 details.addEventListener('toggle',()=>{
  if(details.open&&!small.matches)expand(occasions,false);
 });
 const outside=e=>{
  if(!frame.contains(e.target)){close();return}
  if(!small.matches){
   if(!details.contains(e.target))details.open=false;
   if(!occasions.parentElement.contains(e.target))expand(occasions,false);
  }
 };
 document.addEventListener('pointerdown',outside,{capture:true,passive:true});
 document.addEventListener('focusin',outside);
 frame.addEventListener('click',e=>{if(e.target.closest('a'))close()});
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.defaultPrevented)return;
  if(details.open){details.open=false;summary.focus({preventScroll:true})}
  else if(isExpanded(menu)){close();menu.focus({preventScroll:true})}
  else if(isExpanded(occasions)){close();occasions.focus({preventScroll:true})}
  else return;
  e.preventDefault();
 });
 window.addEventListener('pageshow',()=>{close();refresh()});
})();
