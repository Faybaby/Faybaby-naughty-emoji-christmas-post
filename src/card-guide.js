// Only UI preferences live here. Never send a name, draft or progress to a recipient.
function createCardGuide(t, tips) {
 const bar=document.createElement('div');
 bar.className='card-path';
 bar.innerHTML=`<div class="path-line">
   <div class="path-steps" role="progressbar" aria-valuemin="1" aria-valuemax="3">
    <span><b></b><span></span></span><i></i>
    <span><b></b><span></span></span><i></i>
    <span><b></b><span></span></span>
   </div>
   <button type="button" class="path-help" aria-haspopup="dialog"><span aria-hidden="true">?</span></button>
  </div><div class="path-prompt"><span></span><button type="button" hidden></button><a class="path-stranger" target="_blank" rel="noopener" hidden></a></div>`;
 const meter=bar.querySelector('.path-steps');
 const markers=[...meter.querySelectorAll(':scope > span')];
 const help=bar.querySelector('.path-help');
 const hint=bar.querySelector('.path-prompt span');
 const action=bar.querySelector('.path-prompt button');
 const secondary=bar.querySelector('.path-stranger');
 const labels=['Choose','Write','Share'];
 const preferences='xmas-card-feedback-v1';
 const settings={effects:true,buttons:true,art:true,fields:true,subtle:false};
 try {
  const saved=JSON.parse(localStorage.getItem(preferences));
  for(const key of Object.keys(settings))if(typeof saved?.[key]==='boolean')settings[key]=saved[key];
 }catch{}
 function syncEffects(){
  const root=document.documentElement;
  for(const key of ['buttons','art','fields'])root.toggleAttribute('data-still-'+key,!settings.effects||!settings[key]);
  root.toggleAttribute('data-soft-effects',settings.subtle);
 }
 syncEffects();
 let step=1,complete=false,prompt='',label='',secondaryLabel='',secondaryHref='';
 function render(){
  const stage=t(labels[step-1]);
  meter.setAttribute('aria-label',t('Card progress'));
  meter.setAttribute('aria-valuenow',String(step));
  meter.setAttribute('aria-valuetext',step+' / 3 · '+stage+(complete?' ✓':''));
  bar.dataset.step=String(step);
  bar.classList.toggle('path-complete',complete);
  markers.forEach((marker,i)=>{
   const done=i+1<step||complete;
   marker.dataset.phase=done?'done':i+1===step?'active':'later';
   marker.firstElementChild.textContent=done?'✓':String(i+1);
   marker.lastElementChild.textContent=t(labels[i]);
  });
  help.setAttribute('aria-label',t('Card guide'));
  help.title=t('Card guide');
  hint.textContent=t(prompt);
  hint.hidden=!prompt;
  action.hidden=!label;
  action.textContent=label?t(label)+' →':'';
  secondary.hidden=!secondaryLabel||!secondaryHref;
  secondary.textContent=secondaryLabel?t(secondaryLabel)+' →':'';
  if(secondaryHref)secondary.href=secondaryHref;else secondary.removeAttribute('href');
  bar.classList.toggle('path-destinations',!secondary.hidden);
 }
 help.onclick=()=>{
  const inline=step===2&&document.querySelector('#screen-result.writing')!==null;
  const dialog=document.createElement(inline?'section':'dialog');
  dialog.className=inline?'desk-guide-panel':'path-guide';
  dialog.setAttribute('aria-labelledby','card-guide-title');
  dialog.innerHTML=`<form method="dialog"><h2 id="card-guide-title"></h2>
   <ol></ol><details><summary></summary></details><button type="submit" autofocus></button></form>`;
  dialog.querySelector('h2').textContent=t('Card guide');
  dialog.querySelector('button').textContent=t('Got it');
  labels.forEach((name,i)=>{
   const item=document.createElement('li');
   item.innerHTML='<strong></strong><div></div>';
   if(i+1===step)item.setAttribute('aria-current','step');
   item.firstElementChild.textContent=t(name);
   item.lastElementChild.textContent=t(tips[i]);
   dialog.querySelector('ol').append(item);
  });
  dialog.querySelector('summary').textContent=t('Interaction effects');
  const switches={};
  for(const [key,name] of Object.entries({effects:'Enable feedback',buttons:'Buttons and links',art:'Cards and pictures',fields:'Editing tools',subtle:'Gentle effects'})){
   const option=document.createElement('label');
   const input=switches[key]=document.createElement('input');
   input.type='checkbox';
   input.checked=settings[key];
   input.disabled=key!=='effects'&&!settings.effects;
   input.onchange=()=>{
    settings[key]=input.checked;
    for(const [k,control] of Object.entries(switches))control.disabled=k!=='effects'&&!settings.effects;
    syncEffects();
    try{localStorage.setItem(preferences,JSON.stringify(settings))}catch{}
   };
   option.append(input,t(name));
   dialog.querySelector('details').append(option);
  }
  if(inline){
   closeTools();tray.querySelector('.desk-guide-panel')?.remove();tray.append(dialog);
   dialog.querySelector('form').onsubmit=event=>{event.preventDefault();dialog.remove();if(help.isConnected)help.focus({preventScroll:true})};
   requestAnimationFrame(()=>desk.scrollIntoView({block:'nearest'}));return;
  }
  document.body.append(dialog);
  dialog.onclose=()=>{dialog.remove();if(help.isConnected)help.focus({preventScroll:true})};
  dialog.showModal();
 };
 document.addEventListener('xmas-language-change',render);
 return {
  element:bar,
  show(parent,before,n,options={}){
   if(!parent){bar.remove();return}
   step=n;complete=!!options.complete;labels[2]=options.stranger?'Send':'Share';
   prompt=options.prompt||'';label=options.label||'';
   secondaryLabel=options.secondaryLabel||'';secondaryHref=options.secondaryHref||'';
   action.onclick=options.onAction||null;
   secondary.onclick=options.onSecondary||null;
   render();
   if(bar.parentNode!==parent||bar.nextSibling!==before)parent.insertBefore(bar,before);
  }
 };
}
