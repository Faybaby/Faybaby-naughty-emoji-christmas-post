(()=>{
 const root=document.documentElement,key='animated-xmas-theme';
 const buttons=[...document.querySelectorAll('[data-theme-switch]')];
 const chrome=document.querySelector('meta[data-mast-color]');
 const labels={
  en:['Day mode','Switch to day mode','Switch to night mode'],
  zh:['白天模式','切换到白天模式','切换到夜间模式'],
  ja:['デイモード','デイモードに切り替え','ナイトモードに切り替え'],
  es:['Modo diurno','Cambiar al modo diurno','Cambiar al modo nocturno']
 };
 function day(){return root.dataset.xmasTheme==='day'}
 function update(){
  if(chrome)chrome.content=getComputedStyle(root).getPropertyValue('--mast').trim();
  const lang=root.lang?.split('-')[0], [name,light,dark]=labels[lang]||labels.en;
  for(const btn of buttons){
   btn.setAttribute('aria-label',name);
   btn.setAttribute('aria-pressed',String(day()));
   btn.title=day()?dark:light;
  }
 }
 for(const btn of buttons){
  btn.addEventListener('click',()=>{
   const enable=!day();
   if(enable)root.dataset.xmasTheme='day';else delete root.dataset.xmasTheme;
   try{localStorage.setItem(key,enable?'day':'night')}catch{}
   update();
  });
  btn.hidden=false;
 }
 window.addEventListener('storage',event=>{
  if(event.key!==key&&event.key!==null)return;
  if(event.newValue==='day'||(!event.newValue&&window.matchMedia?.('(prefers-color-scheme: light)').matches))root.dataset.xmasTheme='day';else delete root.dataset.xmasTheme;
  update();
 });
 if(typeof MutationObserver==='function')new MutationObserver(update).observe(root,{attributes:true,attributeFilter:['lang']});
 update();
})();
