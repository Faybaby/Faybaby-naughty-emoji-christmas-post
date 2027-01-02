function el(tag,cls='',value){
 const node=document.createElement(tag);node.className=cls;
 if(value!==undefined)node.textContent=value;
 return node
}
function openRegionalDesk(W,art){
 const t=W.text,calendar=document.getElementById('calendar'),originalTitle=document.title;
 const desk=el('main','world-desk');
 desk.id='regional-topic';desk.hidden=true;
 calendar.after(desk);
 const drafts=new Map(),studio=document.getElementById('studio');
 function startFold(item){
  const {to,msg,from,personal}=drafts.get(item.code);
  const note={to:to.trim(),msg:msg.trim(),from:from.trim(),auto:!personal};
  const detail={index:art.paper(item).id,day:item.code,note};
  studio.dispatchEvent(new CustomEvent('editionOpen',{detail}));
  if(studio.open)window.xmasMeasure?.('card_start')
 }
 function foldButton(item){
  const b=button(t('Make a paper cut','折一张剪纸贺卡'),()=>startFold(item),'world-fold');
  const print=el('img');
  print.src=art.paper(item).preview;print.alt='';
  const arrow=el('span','','→');arrow.setAttribute('aria-hidden','true');
  b.prepend(print);b.append(arrow);
  return b
 }
 // Return the edited note to its own day, including when two holidays
 // happen to have the same fold or the sender changes countries.
 studio.addEventListener('editionNote',e=>{
  const {day,to,msg,from}=e.detail;
  const draft=drafts.get(day);
  if(!draft||![to,msg,from].every(s=>typeof s==='string'))return;
  if(msg!==draft.msg)draft.personal=true;
  Object.assign(draft,{to,msg,from});
  if(new URLSearchParams(location.hash.slice(1)).get('day')!==day)return;
  const form=desk.querySelector('.world-form');
  if(!form)return;
  for(const key of ['to','msg','from'])form.elements[key].value=draft[key];
  form.querySelector('.world-count').textContent=msg.length+' / 450';
  form.querySelector('.world-status').replaceChildren()
 });
 const button=(label,action,cls='rcard-secondary')=>{
  const b=el('button',cls,label);b.type='button';b.onclick=action;return b
 };
 const action=(label,url,cls='rcard-primary')=>{
  const a=el('a',cls,label);a.href=url;return a
 };
 const allHolidays=()=>action('← '+t('All holidays','全部节日'),'/holiday-cards/','world-back');
 const countryLine=item=>W.countryName(item.country)+' · '+W.stamp(item);
 const defaultNote=item=>t(...art.wish(item));
 function copy(value,output){
  output.replaceChildren();
  const copied=()=>{output.textContent=t('Link copied. Paste it into your message.','链接已复制，粘贴到聊天里就能发送。')};
  const manual=()=>{
   const field=el('input');field.type='text';field.readOnly=true;field.value=value;
   const help=t('Select and copy this link','请选中并复制链接');
   field.setAttribute('aria-label',help);
   output.replaceChildren(el('span','',help),field);field.focus();field.select()
  };
  try{navigator.clipboard.writeText(value).then(copied,manual)}catch{manual()}
 }
 function makeLink(item,draft){
  const target=new URL('/holiday-cards/',location.origin);
  target.hash='letter='+RegionalLetter.encode([2,item.code,art.scene(item),t('en','zh'),draft.to.trim(),draft.msg.trim(),draft.from.trim()]);
  return target.href
 }
 function makeControls(item,draft,form){
  const group=el('div','world-tools'),buttons=el('div','world-actions'),status=el('div','world-status');
  status.setAttribute('role','status');
  const ready=()=>{
   if(!draft.msg.trim()){
    status.textContent=t('Write a short message first.','请先写下祝福。');
    form?.querySelector('textarea').focus();
    return false
   }
   return true
  };
  const copyLink=button(t('Copy link','复制链接'),()=>{
   if(!ready())return;
   copy(makeLink(item,draft),status)
  },'rcard-primary');
  copyLink.dataset.copyLetter='';
  const preview=action(t('Preview','预览'),item.href+'&mode=open','rcard-secondary');
  preview.onclick=e=>{if(!ready())e.preventDefault()};
  buttons.append(copyLink,form?preview:action(t('Edit','继续编辑'),item.href+'&mode=write','rcard-secondary'));
  if(navigator.share){
   buttons.append(button(t('Share','分享'),async()=>{
    if(!ready())return;
    const url=makeLink(item,draft);
    try{await navigator.share({title:t(...item.name),url})}
    catch(err){if(err.name!=='AbortError')copy(url,status)}
   }))
  }
  group.append(buttons,status);
  if(form)form.addEventListener('input',()=>status.replaceChildren());
  return group
 }
 function inputField(key,heading,value,hint,limit){
  const label=el('label','world-field'),input=el(key==='msg'?'textarea':'input');
  input.id='world-'+key;input.name=key;input.value=value;input.maxLength=limit;
  input.placeholder=hint;input.dir='auto';
  if(key==='msg'){input.rows=5;input.required=true}
  label.append(el('span','',heading),input);
  return label
 }
 function write(item,draft){
  const form=el('form','world-form');
  form.autocomplete='off';
  const names=el('div','world-names');
  names.append(inputField('to',t('To','收件人'),draft.to,t('Optional','选填'),42),
   inputField('from',t('From','署名'),draft.from,t('Optional','选填'),42));
  const note=inputField('msg',t('Your message','祝福语'),draft.msg,t('Write your note','写下祝福'),450);
  const count=el('small','world-count');
  note.firstChild.append(count);
  const update=()=>{count.textContent=draft.msg.length+' / 450'};
  form.oninput=e=>{
   const {name,value}=e.target;
   if(name==='to'||name==='from'||name==='msg')draft[name]=value;
   if(name==='msg'){draft.personal=true;update()}
  };
  form.onsubmit=e=>e.preventDefault();
  update();
  form.append(names,note,makeControls(item,draft,form),foldButton(item),
   el('p','world-small',t('Anyone with the link can read your card.','收到链接的人都能打开这张贺卡。')));
  return form
 }
 function reveal(item,draft,received){
  const letter=el('div','world-message');
  letter.setAttribute('aria-live','polite');
  for(const k of ['to','msg','from'])if(draft[k].trim()){
   const line=el('p','world-'+k,draft[k].trim());
   line.dir='auto';letter.append(line)
  }
  const replay=button(t('Replay','重播'),()=>{
   desk.classList.remove('unwrapping');
   void desk.offsetWidth;
   desk.classList.add('unwrapping')
  },'world-replay');
  letter.append(replay);
  if(received)letter.append(action(t('Send one back','回赠一张'),item.href+'&mode=write'));
  else letter.append(makeControls(item,draft));
  return letter
 }
 function draw({item,mode,received}){
  const isWrite=mode==='write',isRead=mode==='open',isTopic=!isWrite&&!isRead;
  const label=received?item.name[received.language==='zh'?1:0]:t(...item.name);
  const top=el('div','world-top');
  top.append(allHolidays(),el('span','',countryLine(item)));
  if(!drafts.has(item.code))drafts.set(item.code,{to:'',msg:defaultNote(item),from:'',personal:false});
  const draft=received||drafts.get(item.code);
  if(!received&&!draft.personal)draft.msg=defaultNote(item);
  const page=el('section','world-page');
  const face=el('div','world-print');
  if(isTopic){
   art.backdrop(face,item);
   const backdrop=el('span','mail-scene');backdrop.setAttribute('aria-hidden','true');
   face.append(backdrop)
  }
  face.append(art.cover(item,label,received?.printed?received.key:undefined));
  if(received)face.lang=received.language;
  const title=el('h1','',label);title.tabIndex=-1;
  if(label.length>32)title.className='world-long';
  const intro=el('div','world-intro');
  intro.append(el('p','world-kicker',received?t('A card for you','收到一张贺卡'):isWrite?t('Write your card','制作贺卡'):isRead?t('Card preview','预览贺卡'):t('Holiday cards','节日贺卡')),title);
  const message=el('div','world-content');
  if(isTopic){
   const actions=el('div','world-actions');
   actions.append(action(t('Make this card','制作这张贺卡'),item.href+'&mode=write'),action(t('Preview','预览'),item.href+'&mode=open','rcard-secondary'));
   message.append(el('blockquote','',draft.msg),actions,foldButton(item));
   if(['laba-festival','chinese-new-years-eve','lantern-festival','spring-festival'].includes(item.id)){
    message.append(action(t('Decorate a Lunar New Year window','新春贴窗花'),'/chinese-new-year-window-decorations/','world-fold'))
   }
  }else if(isWrite)message.append(write(item,draft));
  else message.append(reveal(item,draft,received));
  page.append(intro,face,message);
  desk.className='world-desk '+(isWrite?'world-writing':isRead?'world-reading unwrapping':'world-detail');
  desk.replaceChildren(top,page);
  document.title=label+' · '+W.countryName(item.country)+' | Animated Xmas Cards';
 }
 let previous=null;
 function render(onLanguage=false){
  const hash=location.hash.slice(1);
  const delivered=hash.startsWith('letter='),request=hash.startsWith('day=');
  const params=new URLSearchParams(hash);
  const received=delivered?RegionalLetter.decode(params.get('letter'),W.dates.resolve,art.artwork):null;
  const item=received?.item||(request?W.dates.resolve(params.get('day')):null);
  const mode=received?'open':params.get('mode');
  const visible=delivered||request;
  desk.hidden=!visible;
  calendar.hidden=visible;
  if(visible){
   if(item)draw({item,mode,received});
   else{
    desk.className='world-desk';
    desk.replaceChildren(allHolidays(),el('h1','world-error',t('This card link is incomplete.','贺卡链接不完整。')));
    document.title=t('Check your card link','请检查贺卡链接')
   }
  }else{
   document.title=originalTitle;
   desk.replaceChildren()
  }
  if(!onLanguage&&hash!==previous){
   if(visible||previous!==null)window.scrollTo({top:0,behavior:'instant'});
   if(visible)desk.querySelector('h1')?.focus({preventScroll:true})
  }
  if(item&&mode==='paper'&&!onLanguage){
   // A single launch, even if a language switch redraws the topic.
   history.replaceState(history.state,'',item.href);
   startFold(item)
  }
  previous=location.hash.slice(1)
 }
 window.addEventListener('hashchange',()=>render());
 document.addEventListener('xmas-language-change',()=>render(true));
 document.addEventListener('holiday-region-picked',()=>{
  if(studio.open||!location.hash.startsWith('#day='))return;
  const params=new URLSearchParams(location.hash.slice(1));
  if(['write','open'].includes(params.get('mode')))return;
  const code=params.get('day');
  if(!code?.startsWith(W.view.country+'.')){
   history.replaceState(history.state,'',location.pathname+location.search);
   window.dispatchEvent(new Event('hashchange'))
  }
 });
 render()
}
bindDirectory(HolidayRegions,WorldCards);
openRegionalDesk(HolidayRegions,WorldCards);
