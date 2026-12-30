(()=>{
 const id='G-5DWLN5C08H', key='xmas-analytics-choice-v1';
 if(location.protocol!=='https:'||location.hostname!=='animatedxmascards.com')return;
 if(navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
 const page=location.origin+location.pathname;
 let from='';
 try{const r=new URL(document.referrer);if(/^https?:$/.test(r.protocol)&&r.origin!==location.origin)from=r.origin+'/'}catch{}
 const fields={page_location:page,page_referrer:from,page_title:'Animated Xmas Cards',send_to:id};
 const allowed=new Set(['card_start','card_link_copied','card_reveal_complete']);
 for(const arm of ['box','single']){
  for(const goal of ['view','click'])allowed.add('carousel_'+arm+'_'+goal);
  for(const goal of ['view','click','edit'])allowed.add('hero_'+arm+'_'+goal);
 }
 allowed.add('hero_box_pick');allowed.add('hero_box_set');
 allowed.add('hero_box_load_failed');allowed.add('hero_box_2d_fallback');
 const seen=new Set();
 let choice='',enabled=false,loaded=false,view=false;
 try{choice=localStorage.getItem(key)||''}catch{}
 function send(){window.dataLayer.push(arguments)}
 function activate(){
  if(enabled)return;
  enabled=true;window['ga-disable-'+id]=false;
  window.dataLayer=window.dataLayer||[];
  send('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  send('consent','update',{analytics_storage:'granted'});
  if(!loaded){
   loaded=true;
   send('js',new Date());
   send('set',fields);
   send('config',id,{...fields,send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false});
   const s=document.createElement('script');
   s.async=true;s.referrerPolicy='no-referrer';
   s.src='https://www.googletagmanager.com/gtag/js?id='+id;
   document.head.append(s);
  }
  if(!view){view=true;send('event','page_view',fields)}
  window.dispatchEvent?.(new Event('xmas-analytics-ready'));
 }
 function off(){
  try{localStorage.removeItem("xmas-hero-v1")}catch{}
  if(!enabled)return;
  enabled=false;window['ga-disable-'+id]=true;
  send('consent','update',{analytics_storage:'denied'});
  for(const name of document.cookie.split(';').map(s=>s.trim().split('=')[0])){
   if(/^_ga(?:_|$)/.test(name)){
    document.cookie=name+'=; Max-Age=0; path=/';
    document.cookie=name+'=; Max-Age=0; path=/; domain=animatedxmascards.com';
   }
  }
 }
 window.xmasMeasure=(event)=>{
  if(!enabled||!allowed.has(event)||seen.has(event))return;
  seen.add(event);send('event',event,fields);return true;
 };
 if(choice==='yes')activate();
 const button=(label,click)=>{
  const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',click);return b;
 };
 const panel=document.createElement('aside');panel.className='ax-analytics-panel';
 panel.setAttribute('aria-label','Optional analytics');
 const p=document.createElement('p');
 p.textContent='Allow optional analytics? It helps us see which pages and card features people use. We don’t send card messages, names, photos or full card links.';
 function choose(next){
  choice=next;try{localStorage.setItem(key,next)}catch{}
  if(next==='yes')activate();else off();
  panel.hidden=true;
 }
 panel.append(p,button('Allow analytics',()=>choose('yes')),button('No thanks',()=>choose('no')));
 const settings=button('Analytics settings',()=>{
  if(panel.parentNode!==document.body){
   document.body.append(panel);
   panel.hidden=false;
  }else panel.hidden=!panel.hidden;
  if(!panel.hidden)panel.querySelector('button').focus();
 });
 settings.className='ax-analytics-settings';
 panel.hidden=Boolean(choice);
 // The seasonal homepage loads this script dynamically. Wait for its footer
 // even when the script is cached and arrives before the page has parsed.
 function mount(){
  const guide=document.querySelector('#ax-home-guide');
  if(guide&&!choice)guide.prepend(panel);
  else document.body.append(panel);
  (document.querySelector('footer nav,footer [data-site-info]')||document.body).append(settings);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});
 else mount();
})();
