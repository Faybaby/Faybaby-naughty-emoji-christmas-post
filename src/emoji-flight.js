// New cards use the global Emoji Post entry. Existing flight-bearing card links
// still play their arrival animation so previously shared cards remain usable.
const emojiFlight=(()=>{
 const words={
  entry:['🌐  Send to a Stranger →','🌐  送给陌生人 →','🌐  知らない人に送る →','🌐  Enviar a un desconocido →'],
  mail:['Air mail','航空邮简','航空便','Correo aéreo'],
  arrival:['A card for you','一张贺卡飞来啦','カードが届きました','Una tarjeta para ti'],
  open:['Open card','打开贺卡','カードを開く','Abrir tarjeta']
 };
 const locale=()=>uiLocaleIndex[activeLanguage]+1;
 const text=k=>words[k][locale()];
 const panel=document.createElement('dialog');
 panel.id='emoji-flight';panel.setAttribute('aria-labelledby','flight-title');
 panel.innerHTML='<div class="flight-top" data-flight="mail"></div><div class="flight-layout"><div class="flight-globe"><canvas aria-hidden="true"></canvas><button type="button" id="flight-replay">↻</button><p id="flight-path"></p></div><div class="flight-paper"><h2 id="flight-title" data-flight="arrival"></h2><button type="button" id="flight-open" data-flight="open"></button></div></div>';
 document.body.append(panel);
 const el=k=>byId('flight-'+k);
 let route,stopFlight,continueOpening;
 const cityName=id=>flightPlaces.get(id)[3+locale()];
 function refresh(){
  flightTrigger.textContent=text('entry');
  if(!panel.open||!route)return;
  panel.querySelectorAll('[data-flight]').forEach(node=>node.textContent=text(node.dataset.flight));
  el('replay').setAttribute('aria-label',uiPhrase('Replay'));
  el('path').textContent=flightIcons[route[2]]+'  '+cityName(route[0])+' → '+cityName(route[1]);
 }
 function draw(){
  stopFlight?.();
  const point=id=>flightPlaces.get(id).slice(1,3);
  stopFlight=flyEmoji(panel.querySelector('canvas'),point(route[0]),point(route[1]),flightIcons[route[2]]);
 }
 function arrive(value,next){
  route=cleanFlight(value);
  if(!route)return next();
  continueOpening=next;panel.dataset.view='arrival';panel.showModal();refresh();draw();el('open').focus();
 }
 panel.onclose=()=>{stopFlight?.();stopFlight=null;const next=continueOpening;continueOpening=null;next?.()};
 el('open').onclick=()=>panel.close();el('replay').onclick=draw;
 document.addEventListener('xmas-language-change',refresh);
 refresh();
 return {arrive,refresh};
})();
