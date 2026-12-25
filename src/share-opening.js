// Ask only when sending an interactive card. Keep the final action inside
// the submit gesture so mobile share sheets and the clipboard stay available.
function chooseOpening(data,action,send,{onSelect,preview,note,creator=false}={}){
 if(document.getElementById('share-opening'))return;
 const dialog=document.createElement('dialog');
 dialog.id='share-opening';
 if(creator)dialog.classList.add('creator-opening');
 dialog.setAttribute('aria-labelledby','opening-title');
 dialog.innerHTML=`<form>
  <h2 id="opening-title"></h2>
  <label>
   <svg aria-hidden="true" viewBox="0 0 64 60" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path fill="#be812a" d="M46 3q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8ZM29 5l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>
    <g transform="rotate(-10 32 32)">
     <path stroke="#a96d26" stroke-width="2.7" d="M19 42v8m22-8v8M8 50h42c11 0 12-12 6-10"/>
     <path fill="#245a46" d="M12 18h19v18H12z"/>
     <path stroke="#e8b34a" stroke-width="3" d="M21.5 18v13M11 21h21"/>
     <path stroke="#cc842a" stroke-width="2" d="M21 18c-10 0-9-10-3-5l3 5c9 0 10-10 4-5Z"/>
     <path fill="#b33332" stroke="#8d2829" d="M4 21q8 1 12 7t17 6c16 0 10-11 21-11h5c-9 4-1 21-20 21H23C6 44 14 28 4 21Z"/>
     <path stroke="#f0bb58" stroke-width="2.5" d="M4 21q8 1 12 7t17 6c16 0 10-11 21-11h5"/>
     <path stroke="#eb9b68" d="M18 37q3 4 8 4h12"/>
    </g>
   </svg>
   <span><strong></strong><small></small></span>
   <input type="radio" name="opening" value="sleigh" aria-labelledby="opening-sleigh" aria-describedby="opening-sleigh-note">
  </label>
  <label>
   <svg aria-hidden="true" viewBox="0 0 64 60" fill="none">
    <g transform="rotate(-8 32 30)" stroke-linejoin="round">
     <rect x="6" y="13" width="52" height="36" rx="3" fill="#d54d40" stroke="#8b2828"/>
     <path d="M7 47 32 27 57 47Q57 49 54 49H10Q7 49 7 47Z" fill="#ae302c"/>
     <path d="M7 15 29 34Q32 36 35 34L57 15Q56 13 54 13H10Q8 13 7 15Z" fill="#ed6953" stroke="#ffcc8b"/>
     <circle cx="32" cy="34" r="7.7" fill="#882927" stroke="#ffd081" stroke-width="1.5"/>
     <path d="m32 28 1.4 4.6 3.8 1.4-3.8 1.4L32 40l-1.4-4.6-3.8-1.4 3.8-1.4Z" fill="#ffe2a6"/>
    </g>
   </svg>
   <span><strong></strong><small></small></span>
   <input type="radio" name="opening" value="envelope" aria-labelledby="opening-envelope" aria-describedby="opening-envelope-note">
  </label>
  <label>
   <svg aria-hidden="true" viewBox="0 0 64 60" fill="none" stroke="#f9d487" stroke-width="1.2">
    <rect x="25" y="2" width="14" height="19" rx="2" fill="#264d7a"/>
    <rect x="25" y="2" width="14" height="19" rx="2" fill="#9e2a56" transform="rotate(60 32 30)"/>
    <rect x="25" y="2" width="14" height="19" rx="2" fill="#195044" transform="rotate(120 32 30)"/>
    <rect x="25" y="2" width="14" height="19" rx="2" fill="#264d7a" transform="rotate(180 32 30)"/>
    <rect x="25" y="2" width="14" height="19" rx="2" fill="#9e2a56" transform="rotate(240 32 30)"/>
    <rect x="25" y="2" width="14" height="19" rx="2" fill="#195044" transform="rotate(300 32 30)"/>
    <path d="M32 23 34 28 39 30 34 32 32 37 30 32 25 30 30 28Z" fill="#b98033" stroke="none"/>
   </svg>
   <span><strong></strong><small></small></span>
   <input type="radio" name="opening" value="ring" aria-labelledby="opening-ring" aria-describedby="opening-ring-note">
  </label>
  <label>
   <svg aria-hidden="true" viewBox="0 0 64 60" fill="none" stroke="#fcd994" stroke-width="1.35">
    <rect x="8" y="12" width="29" height="39" rx="2" transform="rotate(-21 22 32)" fill="#264d7a"/>
    <rect x="27" y="12" width="29" height="39" rx="2" transform="rotate(21 42 32)" fill="#195044"/>
    <rect x="17" y="7" width="30" height="42" rx="2" fill="#9e2a56"/>
    <path d="M20 10H44V46H20Z" stroke-width=".7"/>
    <path d="M32 16Q33 27 40 28Q33 29 32 40Q31 29 24 28Q31 27 32 16" fill="#ffdfa0" stroke="none"/>
   </svg>
   <span><strong></strong><small></small></span>
   <input type="radio" name="opening" value="shuffle" aria-labelledby="opening-shuffle" aria-describedby="opening-shuffle-note">
  </label>
  <label>
   <svg aria-hidden="true" viewBox="0 0 64 60" fill="#ffdf9e" stroke="#fcd994">
    <rect x="13" y="4" width="38" height="52" rx="2" fill="#9e2a56" stroke-width="1.5"/>
    <rect x="16" y="7" width="32" height="46" rx="1.5" fill="none"/>
    <path d="M32 10 34 18 42 20 34 22 32 30 30 22 22 20 30 18ZM23 45 27 37 31 45ZM26 47 32 33 38 47ZM34 46 38 38 42 46Z" stroke="none"/>
    <path d="M20 48Q28 45 35 47T45 48" fill="none"/>
   </svg>
   <span><strong></strong><small></small></span>
   <input type="radio" name="opening" value="direct" aria-labelledby="opening-direct" aria-describedby="opening-direct-note">
  </label>
  <div><button type="button"></button><button type="submit"></button></div>
 </form>`;
 const form=dialog.querySelector('form');
 form.querySelector('h2').textContent=uiPhrase('Choose an opening');
 const descriptions={
  sleigh:['Santa’s sleigh','Santa and his reindeer deliver your card.'],
  envelope:['Classic envelope','Your card slips out and turns over.'],
  ring:['Ring shuffle','The cards circle, then yours flips over.'],
  shuffle:['Accordion shuffle','Cards fall like dominoes. Yours rises and flips.'],
  direct:['Show the cover','Skip the opening animation.']
 };
 const selected=Object.hasOwn(descriptions,data.opening)?data.opening:'envelope';
 for(const radio of form.elements.opening){
  const label=radio.parentElement,title=label.querySelector('strong'),note=label.querySelector('small');
  const [name,description]=descriptions[radio.value];
  title.id=radio.getAttribute('aria-labelledby');title.textContent=uiPhrase(name);
  note.id=radio.getAttribute('aria-describedby');note.textContent=uiPhrase(description);
  radio.checked=radio.autofocus=radio.value===selected;
  radio.onchange=()=>{if(radio.checked)onSelect?.(radio.value)};
 }
 const formatLabel=document.createElement('p');formatLabel.className='opening-fold-mode';
 const foldName=data.foldFormat==='portrait'?'Full portrait fold':'Original fold';
 formatLabel.textContent=uiPhrase('Card fold')+': '+uiPhrase(foldName)+' · '+uiPhrase('Automatic');
 const chosenData=opening=>({...data,opening});
 form.lastElementChild.before(formatLabel);
 if(note){
  const hint=document.createElement('p');hint.className='opening-long-note';hint.textContent=uiPhrase(note);
  form.lastElementChild.before(hint);
 }
 const cancel=form.querySelector('[type=button]');
 cancel.textContent=uiPhrase(creator?'Back':'Cancel');
 cancel.onclick=()=>dialog.close();
 const copy=form.querySelector('[type=submit]');
 copy.textContent=uiPhrase(action);
 if(preview){
  const demo=document.createElement('button');demo.type='button';demo.className='opening-preview-action';
  demo.textContent=uiPhrase(creator?'Preview opening':'Preview this opening');
  demo.onclick=event=>{
   const opening=form.elements.opening.value;
   onSelect?.(opening);
   dialog.close();
   preview(chosenData(opening),event);
  };
  copy.parentElement.before(demo);
 }
 form.onsubmit=event=>{
  event.preventDefault();
  const opening=form.elements.opening.value;
  onSelect?.(opening);
  dialog.close();
  send(chosenData(opening));
 };
 dialog.onclick=event=>{if(event.target===dialog)dialog.close()};
 dialog.onclose=()=>dialog.remove();
 document.body.append(dialog);
 dialog.showModal();
}
