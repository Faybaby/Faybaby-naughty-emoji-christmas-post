// A private flight uses two catalog cities and a single emoji. It never joins
// the public matching queue or asks the browser to locate either person.
const emojiFlight=(()=>{
 const words={
  mail:['Air mail','航空邮简','航空便','Correo aéreo'],
  add:['Add an emoji flight','添加飞行表情','絵文字を飛ばす','Añadir un emoji viajero'],
  title:['Send a flying card to a friend','寄飞行贺卡给好友','友達に空飛ぶカードを','Envía una tarjeta voladora a un amigo'],
  stranger:['💌 Send to a stranger →','💌 寄给陌生人 →','💌 知らない人に送る →','💌 Enviar a un desconocido →'],
  friendNote:['This is a private card animation. Choose your friend, then share the card link; the city is not a person or delivery address.','这是好友贺卡的航线动画。填写收件人后分享链接；城市并不代表真实收件人或投递地址。','これは友達へのカードの演出です。受取人を入力してリンクを共有してください。都市は実際の配送先ではありません。','Esta es una animación de una tarjeta privada. Elige al destinatario y comparte el enlace; la ciudad no es una dirección de entrega.'],
  recipient:['To whom?','寄给谁？','誰に送る？','¿Para quién?'],
  share:['Save & share with your friend','保存并分享给好友','保存して友達に共有','Guardar y compartir con tu amigo'],
  shareHint:['Not sent yet. Share the link with your friend.','尚未寄出。请把链接发给你的好友。','まだ送信していません。友達にリンクを共有してください。','Aún no se ha enviado. Comparte el enlace con tu amigo.'],
  back:['Send a hug back','寄一份拥抱回去','お返しを送ろう','Devuelve el abrazo'],
  arrival:['A card for you','一张贺卡飞来啦','カードが届きました','Una tarjeta para ti'],
  from:['From','出发城市','出発地','Desde'],
  to:['To','到达城市','お届け先','Hasta'],
  swap:['Swap cities','交换城市','都市を入れ替える','Intercambiar ciudades'],
  choose:['Choose an emoji','选择飞行表情','絵文字を選ぶ','Elige un emoji'],
  search:['Search cities','搜索城市','都市を検索','Buscar ciudades'],
  empty:['Try a nearby city.','试试附近的城市。','近くの都市をお試しください。','Prueba con una ciudad cercana.'],
  privacy:['Anyone with the link or card file can see these cities. No GPS needed.','拿到链接或贺卡文件的人都能看到这两座城市。无需定位。','リンクやカードファイルを受け取った人に都市名が表示されます。位置情報は使いません。','Quien tenga el enlace o el archivo verá ambas ciudades. No se usa el GPS.'],
  apply:['Add to card','加入贺卡','カードに追加','Añadir a la tarjeta'],
  save:['Save flight','保存航线','ルートを保存','Guardar ruta'],
  remove:['Remove flight','移除航线','ルートを削除','Quitar ruta'],
  open:['Open card','打开贺卡','カードを開く','Abrir tarjeta'],
  wish:['I wish I could hand you this card in person. Here’s a Christmas hug until then.','真想亲手把这张贺卡交给你。先寄一个圣诞拥抱，见面再补一个！','本当はこのカードを手渡ししたいな。会える日まで、クリスマスのハグを贈ります。','Ojalá pudiera darte esta tarjeta en persona. Hasta entonces, te mando un abrazo navideño.'],
  reply:['Your card made my day. Here’s a hug flying all the way back to you!','收到你的贺卡，今天都变甜了。也让我的拥抱飞去找你吧！','カードをありがとう。うれしかったよ！今度は私からハグをお届けします。','Tu tarjeta me alegró el día. ¡Te mando un abrazo de vuelta!']
 };
 const locale=()=>uiLocaleIndex[activeLanguage]+1;
 const text=key=>words[key][locale()];
 const cityName=id=>flightPlaces.get(id)[3+locale()];
 const routeLabel=([a,b,i])=>flightIcons[i]+'  '+cityName(a)+' → '+cityName(b);
 const panel=document.createElement('dialog');
 panel.id='emoji-flight';
 panel.setAttribute('aria-labelledby','flight-title');
 panel.innerHTML=`
  <div class="flight-top"><span aria-hidden="true">✈</span> <span data-flight="mail"></span></div>
  <div class="flight-mode"><a href="/emoji-connect/" target="_blank" rel="noopener" data-flight="stranger"></a></div>
  <div class="flight-layout">
   <div class="flight-globe">
    <canvas aria-hidden="true"></canvas>
    <button type="button" id="flight-replay">↻</button>
    <p id="flight-path" aria-live="polite"></p>
   </div>
   <div class="flight-paper">
    <h2 id="flight-title"></h2>
    <div class="flight-fields">
     <p class="flight-explain" data-flight="friendNote"></p>
     <label for="flight-recipient" data-flight="recipient"></label><input id="flight-recipient" maxlength="40" autocomplete="off">

     <div class="flight-route">
      <button type="button" id="flight-from"><small data-flight="from"></small><strong></strong></button>
      <button type="button" id="flight-swap">⇄</button>
      <button type="button" id="flight-to"><small data-flight="to"></small><strong></strong></button>
     </div>
     <h3 id="flight-choose" data-flight="choose"></h3>
     <div id="flight-icons" role="group" aria-labelledby="flight-choose"></div>
     <p data-flight="privacy"></p>
     <div class="flight-actions"><button type="button" id="flight-cancel"></button><button type="button" id="flight-apply"></button></div>
     <button type="button" id="flight-share" data-flight="share"></button>
     <button type="button" id="flight-remove" data-flight="remove"></button>
    </div>
    <div class="flight-cities">
     <div><button type="button" id="flight-back">←</button><input id="flight-search" type="search" autocomplete="off" spellcheck="false"></div>
     <div id="flight-results"></div>
    </div>
    <button type="button" id="flight-open" data-flight="open"></button>
   </div>
  </div>`;
 document.body.append(panel);
 const el=name=>byId('flight-'+name);
 const ends=[el('from'),el('to')];
 const search=el('search'),results=el('results');
 let route,stopFlight,continueOpening,timer,editingEnd=0,replying=false;
 function refresh(){
  const route=cleanFlight(state.flight);
  flightTrigger.textContent=(route?routeLabel(route):'✈  '+text('add'))+'  ›';
  flightTrigger.classList.toggle('has-flight',!!route);
 }
 function draw(){
  stopFlight?.();
  const point=id=>flightPlaces.get(id).slice(1,3);
  stopFlight=flyEmoji(panel.querySelector('canvas'),point(route[0]),point(route[1]),flightIcons[route[2]]);
 }
 function update(){
  el('path').textContent=routeLabel(route);
  ends.forEach((button,i)=>button.querySelector('strong').textContent=cityName(route[i]));
  [...el('icons').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(route[2]===i)));
  draw();
 }
 function translate(){
  refresh();
  if(!panel.open)return;
  for(const node of panel.querySelectorAll('[data-flight]'))node.textContent=text(node.dataset.flight);
  const view=panel.dataset.view;
  el('title').textContent=text(view==='cities'?(editingEnd?'to':'from'):view==='arrival'?'arrival':replying?'back':'title');
  el('apply').textContent=text(state.flight?'save':'apply');
  el('recipient').placeholder=text('recipient');
  el('cancel').textContent=uiPhrase('Cancel');
  el('remove').hidden=!state.flight;
  el('swap').setAttribute('aria-label',text('swap'));
  el('back').setAttribute('aria-label',uiPhrase('Back'));
  el('replay').setAttribute('aria-label',uiPhrase('Replay'));
  search.placeholder=text('search');search.setAttribute('aria-label',text('search'));
  if(view==='cities')listCities();
  else update();
 }
 function open(view){
  panel.dataset.view=view;
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
  translate();
  if(view==='cities')search.focus({preventScroll:true});
  else if(view==='arrival')el('open').focus({preventScroll:true});
  else ends[editingEnd].focus({preventScroll:true});
 }
 function edit(reply=false){
  closeTools();
  route=cleanFlight(state.flight)||['newyork','paris',0];
  el('recipient').value=(snapshot?editable[0].innerText:state.recipient)||'';
  replying=reply;
  editingEnd=0;
  open('edit');
 }
 function start(returnRoute){
  state.flight=cleanFlight(returnRoute);
  state.message=text(state.flight?'reply':'wish');
  state.ref='';state.rich=null;
  state.emojis=['🎄','💌','🌍','🤗','✨'];
  renderBuilder();paintDraft();
  edit(!!state.flight);
 }
 function arrive(value,next){
  route=cleanFlight(value);
  if(!route)return next();
  continueOpening=next;
  open('arrival');
  // Any interaction pauses automatic advance so language and replay controls
  // remain available. Opening the card is always available immediately.
  // The recipient explicitly opens the card; no automatic dismissal.
 }
 function finish(){
  if(panel.open)return;
  clearTimeout(timer);
  stopFlight?.();stopFlight=null;
  const next=continueOpening;
  continueOpening=null;
  next?.();
 }
 panel.onclose=finish;
 panel.addEventListener('pointerdown',()=>clearTimeout(timer));
 panel.addEventListener('keydown',()=>clearTimeout(timer));
 panel.oncancel=event=>{
  if(panel.dataset.view==='cities'){event.preventDefault();open('edit')}
 };
 el('cancel').onclick=el('open').onclick=()=>panel.close();
 el('replay').onclick=draw;
 el('swap').onclick=()=>{route=reverseFlight(route);update()};
 for(const [i,icon] of flightIcons.entries()){
  const b=document.createElement('button');
  b.type='button';b.textContent=icon;
  b.onclick=()=>{route[2]=i;update()};
  el('icons').append(b);
 }
 for(const [i,b] of ends.entries())b.onclick=()=>{
  editingEnd=i;search.value='';open('cities');
 };
 el('back').onclick=()=>open('edit');
 const normalize=value=>value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[\s.'-]/g,'');
 function listCities(){
  const q=normalize(search.value);
  const choices=[];
  const names=typeof Intl.DisplayNames==='function'?new Intl.DisplayNames([activeLanguage],{type:'region'}):null;
  const collator=new Intl.Collator(activeLanguage);
  for(const city of flightCities){
   const id=city[0],name=cityName(id),code=city[7];
   if(id===route[1-editingEnd])continue;
   const region=names?.of(code)||code;
   const aliases=[id,...city.slice(3),region].map(normalize);
   if(q&&!aliases.some(s=>s.includes(q)))continue;
   const rank=!q?0:aliases.includes(q)?0:aliases.some(s=>s.startsWith(q))?1:2;
   choices.push({id,name,region,rank});
  }
  choices.sort((a,b)=>a.rank-b.rank||collator.compare(a.name,b.name));
  results.replaceChildren(...choices.map(({id,name,region})=>{
   const b=document.createElement('button'),small=document.createElement('small');
   b.type='button';b.dataset.city=id;
   b.setAttribute('aria-pressed',String(id===route[editingEnd]));
   b.textContent=name;small.textContent=region;b.append(small);
   b.onclick=()=>{route[editingEnd]=id;open('edit')};
   return b;
  }));
  if(!choices.length)results.textContent=text('empty');
  results.scrollTop=0;
 }
 search.oninput=listCities;
 search.onkeydown=event=>{
  if(event.isComposing)return;
  if(event.key==='ArrowDown')results.firstElementChild?.focus();
  if(event.key==='Enter'){event.preventDefault();results.firstElementChild?.click()}
 };
 function commit(value,share=false){
  const name=el('recipient').value.trim();
  if(value&&name){
   if(snapshot&&editable[0].innerText!==name)editable[0].textContent=name;
   state.recipient=name;recipient.value=name;
  }
  state.flight=cleanFlight(value);
  refresh();
  panel.close();
  if(share){btnCopyLink.click();}
  else if(value)showToast(text('shareHint'));
 }
 el('apply').onclick=()=>commit(route);
 el('remove').onclick=()=>commit(null);
 el('share').onclick=()=>commit(route,true);
 flightTrigger.onclick=()=>edit();
 document.addEventListener('xmas-language-change',translate);
 return {arrive,refresh,start};
})();
