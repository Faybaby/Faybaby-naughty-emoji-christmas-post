// The region chooser sits outside the drawer so the browser's native dialog
// takes care of focus containment and the onscreen keyboard on small screens.
function mountRegionChooser(trigger){
 const W=HolidayRegions,{text:t,countryName:name,dates}=W;
 const node=(tag,cls,value)=>{
  const el=document.createElement(tag);el.className=cls;
  if(value)el.textContent=value;
  return el
 };
 const mark=trigger.querySelector('svg').cloneNode(true);
 const dialog=node('dialog','region-chooser');
 dialog.id='region-chooser';
 dialog.setAttribute('aria-labelledby','region-title');
 dialog.translate=false;
 const head=node('header','rc-head'),title=node('h2','');
 title.id='region-title';
 const exit=node('button','rc-exit','×');
 exit.type='button';
 head.append(mark,title,exit);
 const search=node('input','rc-input');search.type='search';search.maxLength=85;
 search.enterKeyHint='search';search.autocomplete='off';search.spellcheck=false;
 search.setAttribute('aria-controls','region-list');
 const auto=node('button','rc-auto');
 const list=node('div','rc-list');list.id='region-list';
 const feedback=node('span','rc-count');
 feedback.setAttribute('role','status');
 const zoneRow=node('div','rc-zone');
 const clock=node('span','rc-current');
 const zone=node('select','rc-zone-select');
 zone.id='calendar-zone';
 zoneRow.append(clock,zone);
 dialog.append(head,search,auto,list,feedback,zoneRow);
 document.body.append(dialog);
 const aliases={
  US:'USA America United States of America 美国 美利坚 美國',GB:'UK England Britain United Kingdom Great Britain 英国 英國 英格兰 苏格兰 Wales Scotland',
  CN:'China 中国 中國 Mainland PRC 大陆 中国大陆 Zhongguo',TW:'Taiwan 臺灣 台灣 台湾',HK:'Hong Kong 香港',MO:'Macau Macao 澳門 澳门',
  IN:'India भारत Bharat 印度',JP:'日本 Nippon Japan',KR:'South Korea 대한민국 韓国 韩国 韓國',KP:'North Korea 朝鲜',
  CA:'Canada 加拿大',DE:'Deutschland Germany 德国',ES:'España Spain 西班牙',IT:'Italia Italy 意大利',NL:'Holland Nederland 荷兰',
  MX:'Mexico México 墨西哥',BR:'Brasil Brazil 巴西',RU:'Россия Russia 俄罗斯',AE:'UAE Emirates Dubai 阿联酋',FR:'France 法国',
  NZ:'New Zealand Aotearoa 新西兰',IE:'Eire Ireland 爱尔兰',TH:'Thailand ไทย 泰国',CH:'Swiss Switzerland Suisse Schweiz',SG:'新加坡 Singapore',
  VN:'Vietnam Việt Nam 越南',AU:'Australia 澳洲 澳大利亚',MY:'Malaysia 大马 马来西亚',TR:'Türkiye Turkey 土耳其',UA:'Україна Ukraine 乌克兰'
 };
 const norm=value=>value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’.()\s_-]/g,'');
 const cityNames={
  Shanghai:'上海',Urumqi:'乌鲁木齐',Taipei:'台北',Hong_Kong:'香港',Macau:'澳门',
  New_York:'纽约',Chicago:'芝加哥',Los_Angeles:'洛杉矶',Denver:'丹佛',Phoenix:'菲尼克斯',Anchorage:'安克雷奇',
  Honolulu:'檀香山',Detroit:'底特律',Indianapolis:'印第安纳波利斯',Toronto:'多伦多',Vancouver:'温哥华',
  Winnipeg:'温尼伯',Halifax:'哈利法克斯',Edmonton:'埃德蒙顿',Mexico_City:'墨西哥城',Sao_Paulo:'圣保罗',
  London:'伦敦',Paris:'巴黎',Berlin:'柏林',Madrid:'马德里',Rome:'罗马',Amsterdam:'阿姆斯特丹',Dublin:'都柏林',
  Moscow:'莫斯科',Istanbul:'伊斯坦布尔',Lisbon:'里斯本',Tokyo:'东京',Seoul:'首尔',Kolkata:'加尔各答',
  Bangkok:'曼谷',Singapore:'新加坡',Kuala_Lumpur:'吉隆坡',Jakarta:'雅加达',Ho_Chi_Minh:'胡志明市',
  Sydney:'悉尼',Adelaide:'阿德莱德',Perth:'珀斯',Brisbane:'布里斯班',Melbourne:'墨尔本',Darwin:'达尔文',
  Auckland:'奥克兰',Dubai:'迪拜',Cairo:'开罗',Johannesburg:'约翰内斯堡'
 };
 let options=[],clockTimer;
 const row=(code,caption)=>{
  const el=node('button','rc-row');
  el.type='button';el.dataset.country=code;
  el.setAttribute('aria-pressed',String(W.view.country===code&&W.view.manual));
  el.append(node('span','rc-id',code),node('span','rc-name',caption));
  return el
 };
 function filter(){
  const q=norm(search.value),preferred=W.view.country;
  const shown=options.filter(option=>option.keywords.some(keyword=>keyword.includes(q)));
  if(q)shown.sort((a,b)=>score(a)-score(b));
  function score({code,caption,keywords}){
   return q===code.toLowerCase()?0:keywords.includes(q)?1:norm(caption).startsWith(q)?2:3
  }
  const first=[...new Set([preferred,'US','CN','GB','CA','AU','IN','JP','MX','FR','DE','BR','IE'])];
  if(!q){
   const order=c=>first.includes(c)?first.indexOf(c):first.length;
   shown.sort((a,b)=>order(a.code)-order(b.code))
  }
  list.replaceChildren();
  let i=0;
  for(const {code,caption} of shown){
   if(!q&&i===first.length)list.append(node('div','rc-rest',t('More countries & regions','更多国家和地区')));
   list.append(row(code,caption));i++
  }
  if(!shown.length)list.append(node('p','rc-empty',t('No match. Try a country name or two-letter code.','未找到结果，试试国家名或两位地区代码。')));
  list.scrollTop=0;
  feedback.textContent=t(shown.length+' matches','共 '+shown.length+' 项')
 }
 function display(){
  const {country,manual,zone:tz,time}=W.view,locale=t('en','zh-CN');
  const label=t('Country or region','国家或地区');
  const localDate=new Intl.DateTimeFormat(locale,{timeZone:'UTC',day:'numeric',month:'short'}).format(time.date*86400000);
  trigger.querySelector('strong').textContent=name(country);
  trigger.querySelector('small').textContent=(manual?'':t('Auto · ','自动 · '))+localDate;
  trigger.querySelector('b').textContent=country;
  trigger.title=label+' · '+name(country);
  trigger.setAttribute('aria-label',trigger.title+' · '+localDate);
  trigger.hidden=false;
  if(!dialog.open)return;
  title.textContent=label;
  search.placeholder=t('Find a country or region','搜索国家或地区');
  search.setAttribute('aria-label',search.placeholder);
  exit.setAttribute('aria-label',t('Close','关闭'));
  auto.setAttribute('aria-pressed',String(!manual));
  auto.replaceChildren(node('span','',t('Detect automatically','自动识别所在地')),node('small','',name(W.guess())));
  const formatter=new Intl.DateTimeFormat(locale,{timeZone:tz,month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
  function showClock(){
   clearTimeout(clockTimer);
   if(!dialog.open)return;
   clock.textContent=name(country)+' · '+formatter.format(new Date());
   clockTimer=setTimeout(showClock,60020-Date.now()%60000)
  }
  showClock();
  zone.setAttribute('aria-label',t('Calendar time zone','日历时区'));
  zone.replaceChildren();
  for(const z of dates.regions[country].filter(dates.validZone)){
   const key=z.split('/').at(-1),english=key.replaceAll('_',' ');
   zone.add(new Option(t(english,cityNames[key]||english),z,false,z===dates.canonical(tz)))
  }
  zone.disabled=zone.length<2;zone.title=tz;
  const collate=new Intl.Collator(locale);
  options=W.codes.map(code=>({
   code,caption:name(code),keywords:[code,name(code,'en'),name(code,'zh'),...(aliases[code]||'').split(' ')].map(norm)
  })).sort((a,b)=>collate.compare(a.caption,b.caption));
  filter()
 }
 function select(code,pickedZone){
  dialog.close();
  W.set(code,pickedZone)
 }
 auto.onclick=()=>select(null);
 zone.onchange=()=>select(W.view.country,zone.value);
 exit.onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>clearTimeout(clockTimer));
 dialog.addEventListener('click',event=>{
  if(event.target===dialog){
   const b=dialog.getBoundingClientRect();
   if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)dialog.close()
  }
 });
 list.onclick=e=>{const choice=e.target.closest('[data-country]');if(choice)select(choice.dataset.country)};
 search.oninput=filter;
 dialog.addEventListener('keydown',event=>{
  if(event.isComposing||event.target===zone)return;
  if(event.key==='Enter'&&event.target===search){
   event.preventDefault();list.querySelector('button')?.click()
  }else if(['ArrowDown','ArrowUp'].includes(event.key)){
   event.preventDefault();
   const rows=[search,auto,...list.querySelectorAll('button')].filter(item=>item!==auto||!search.value);
   const at=rows.indexOf(document.activeElement);
   rows[(at+rows.length+(event.key==='ArrowDown'?1:-1))%rows.length].focus()
  }
 });
 function open(){
  search.value='';
  // Do not summon the virtual keyboard until a phone user asks to type.
  const small=matchMedia('(pointer:coarse)').matches;
  exit.autofocus=small;search.autofocus=!small;
  dialog.showModal();
  display()
 }
 trigger.addEventListener('click',open);
 document.addEventListener('choose-holiday-region',open);
 W.listen(display);
 new MutationObserver(display).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
}
