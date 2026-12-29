(()=>{
 const root=document.documentElement;
 const nav=document.querySelector('#site-frame .site-nav');
 if(!nav)return;
 const details=nav.querySelector('.frame-more');
 const summary=details.querySelector('summary');
 const translations=/* FRAME_LABELS */{};
 const strings=[...nav.querySelectorAll('span')].map(node=>[node,node.textContent]);
 function localize(){
  const lang=root.lang.split('-')[0];
  nav.setAttribute('aria-label',({zh:'贺卡分类',ja:'カードの種類',es:'Colecciones de tarjetas'})[lang]||'Card collections');
  for(const [node,en] of strings)node.textContent=translations[en]?.[lang]||en;
 }
 localize();
 new MutationObserver(localize).observe(root,{attributes:true,attributeFilter:['lang']});
 // Carry explicit language choices across collections. Opening a translated
 // sample or a friend's card must not change the visitor's preference.
 document.addEventListener('xmas-language-change',()=>{
  const lang=root.lang.split('-')[0];
  if(!['en','zh','ja','es'].includes(lang))return;
  try{
   localStorage.setItem('xmas-ui-language',lang==='zh'?'zh-CN':lang);
   localStorage.setItem('emoji-post-language',lang);
   if(lang==='en'||lang==='zh')localStorage.setItem('spring-lang',lang);
  }catch{}
 });
 const closeOutside=e=>{
  if(details.open&&!details.contains(e.target))details.open=false;
 };
 // Mobile Safari can skip the click event on plain, non-interactive paper.
 document.addEventListener('pointerdown',closeOutside,{capture:true,passive:true});
 document.addEventListener('focusin',closeOutside);
 details.addEventListener('click',e=>{if(e.target.closest('a'))details.open=false});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&details.open){
   e.preventDefault();
   details.open=false;
   summary.focus({preventScroll:true});
  }
 });
 window.addEventListener('pageshow',()=>{details.open=false});
})();
