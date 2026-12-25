function writeFromBox(index) {
  // Keep the exact print, even when several covers share one interior.
  scratchMode = false;
  applied = null;
  refreshPhoto();
  Object.assign(state, {
    classic: false,
    classicColor: null,
    recipient: '',
    unwrapData: null,
    cameFromBuilder: false,
    opening: drawOpening(),
    clue: null,
    emojiManual: false,
  });
  setPostmark(nextPostmark(state.postmark));
  setCoverIndex(index);
  const role = ROLES.bestie;
  applyTemplate(role, noteForScene(pairedIllustration(index), role.key, state.message), true);
  showScreen('result');
  beginCard();
  snapshot.fromHero = true;
  snapshot.fromCollection = true;
}
const slot = byId('collection-slot');
let collection = null,
  loadingBoxes = false;
function closeCollection() {
  collection?.();
  collection = null;
}
async function showCollection() {
  if (
    loadingBoxes ||
    collection ||
    screenHero.classList.contains('hidden')
  )
    return;
  loadingBoxes = true;
  try {
    const { openCollection } = await import('BOX_MODULE');
    if (!screenHero.classList.contains('hidden')) {
      collection = openCollection(
        slot,
        BOX_GROUPS,
        covers.map((src, i) => ({ src, name: coverNames[i] })),
        uiPhrase,
        openBoxResult,
        reduced,
        measureHero,
        placeHeroAction,
        (ids,i)=>!!boxDrafts.get(ids)?.[i],
      );
    }
  } catch (error) {
    console.warn(error);
    measureHero('fallback');
    screenHero.removeAttribute('data-boxes');
    closeCollection();
    stopHeroRotation();
    restartHeroAuto();
    showToast(uiPhrase('Could not load the set.'));
  } finally {
    loadingBoxes = false;
  }
}

// Keep one mounted tray so its shuffle, WebGL context and open slots survive rotations.
function installHeroRotation() {
  const mail = screenHero.querySelector('.mail');
  const single = document.createElement('div');
  single.id = 'single-slot';
  mail.before(single);
  single.append(mail);
  placeHeroAction(byId('btn-start'));
  const controls = document.createElement('div');
  controls.className = 'hero-pager';
  controls.innerHTML = '<button type="button"></button><button type="button"></button><button type="button"></button>';
  slot.before(controls);
  const [envelope, boxes, toggle] = controls.children;
  const forced = ['single','box'].includes(new URLSearchParams(location.search).get('hero'));
  let paused = reduced.matches || forced, visible = false, timer, warm;
  const showingBox = () => screenHero.hasAttribute('data-boxes');
  function sync() {
    envelope.setAttribute('aria-label', uiPhrase('Single draw'));
    boxes.setAttribute('aria-label', uiPhrase('Box sets'));
    envelope.setAttribute('aria-pressed', String(!showingBox()));
    boxes.setAttribute('aria-pressed', String(showingBox()));
    toggle.setAttribute('aria-label', uiPhrase(paused ? 'Play carousel' : 'Pause carousel'));
    toggle.dataset.paused = String(paused);
  }
  function schedule(delay = 6000) {
    clearTimeout(timer);
    clearTimeout(warm);
    sync();
    if (paused || !visible || document.hidden || screenHero.classList.contains('hidden')) return;
    if (!showingBox() && !collection) warm = setTimeout(showCollection, Math.min(1500, delay));
    timer = setTimeout(() => {
      if (document.querySelector('dialog[open]') || isUnboxing || heroPairAnimating ||
          pickedHeroCard !== null || mail.matches('.drawing') || document.hidden ||
          !visible || screenHero.classList.contains('hidden')) return schedule();
      if (!showingBox() && !screenHero.querySelector('#take-set:not([hidden])')) {
        if (!collection && !loadingBoxes) showCollection();
        // On slow networks, leave the envelope up until the tray is playable.
        return schedule(500);
      }
      display(!showingBox());
    }, delay);
  }
  function display(box) {
    screenHero.toggleAttribute('data-boxes', box);
    if (box) showCollection();
    restartHeroAuto();
    measureHero(box ? 'slide_box' : 'slide_single');
    schedule();
  }
  function pause() {
    paused = true;
    schedule();
  }
  for (const panel of [slot, single, screenHero.querySelector('.actions')]) {
    panel.addEventListener('pointerdown', pause, true);
    panel.addEventListener('focusin', pause);
    panel.addEventListener('click', pause, true);
  }
  envelope.onclick = () => { paused = true; display(false); };
  boxes.onclick = () => { paused = true; display(true); };
  toggle.onclick = () => { paused = !paused; schedule(); };
  reduced.addEventListener?.('change', () => { if (reduced.matches) pause(); });
  document.addEventListener('visibilitychange', () => schedule());
  document.addEventListener('xmas-language-change', sync);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  observer.observe(screenHero);
  sync();
  return pause;
}
// Move the original control, keeping its listeners, translation and accessible name.
function placeHeroAction(button) {
  screenHero.querySelector('.actions').prepend(button);
  return () => button.remove();
}
const stopHeroRotation = installHeroRotation();

// Only the selected draft is encoded in a shared link. The deal and the other
// five drafts live in this tab, including when the maker returns to the tray.
const boxDrafts = new WeakMap();
function openBoxResult(index, tray) {
  if(index!==tray.ids[tray.index])return;
  const drafts = boxDrafts.get(tray.ids) || new Array(tray.ids.length);
  boxDrafts.set(tray.ids, drafts);
  let pos = tray.index;
  const panel = document.createElement('section');
  panel.className = 'box-drafts';
  panel.innerHTML = '<section class="tray-title"><strong></strong><span role="status"></span></section><div></div><section class="tray-actions"><small></small><button type="button"></button></section>';
  resultStage.before(panel);
  panel.querySelector('strong').textContent = tray.title;
  const proceed = panel.querySelector('.tray-actions button');
  const savedCount = () => drafts.filter(Boolean).length;
  const nextLabel = () => savedCount() === drafts.length ? 'Review set' : 'Next card';
  const blindLabel = document.createElement('span');
  btnDrawBlindbox.lastChild.replaceWith(blindLabel);
  const nameOf = d => d.state.recipient || coverNames[d.state.coverIndex];
  function paint() {
    panel.querySelector('small').textContent = uiPhrase('Drafts stay in this tab until reload.');
    panel.querySelector('.tray-title span').textContent = savedCount() + '/' + drafts.length + ' ' + uiPhrase('Saved');
    quizLabel(proceed, nextLabel());
    quizLabel(blindLabel, nextLabel());
    quizLabel(btnResultRedraw.lastElementChild, nextLabel());
    panel.querySelector('div').replaceChildren(...tray.ids.map((id,i)=>{
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-pressed', String(i===pos));
      if (tray.opened.has(i)) {
        const img = new Image();
        img.src = covers[drafts[i]?.state.coverIndex ?? id];
        img.alt = coverNames[drafts[i]?.state.coverIndex ?? id];
        b.append(img);
      } else b.append('✦');
      const label = document.createElement('span');
      label.translate = false;
      label.textContent = drafts[i]?.state.recipient || uiPhrase(drafts[i]?'Saved':tray.opened.has(i)?'Write':'Reveal');
      b.append(label);
      if (drafts[i]) b.dataset.saved = 'true';
      b.onclick = ()=>{
        if (i===pos || !finish()) return;
        loadCard(i);
      };
      return b;
    }));
  }
  function store(){
    const url=getCurrentCardUrl(cardData());
    drafts[pos] = {url,state:JSON.parse(JSON.stringify({...state,unwrapData:null,cameFromBuilder:false})),design,applied,selection,scratchMode,manualLayout};
    paint();
  }
  function finish(){
    if(snapshot)return endCard(true);
    if(drafts[pos])store();
    return true;
  }
  function loadCard(i,edit=true){
    pos=i;
    tray.opened.add(i);
    reviewed=!edit;
    handoff='';
    const d=drafts[pos];
    selection=d?.selection??0;
    manualLayout=d?.manualLayout??null;
    if(d){
      Object.assign(state,JSON.parse(JSON.stringify(d.state)));
      scratchMode=d.scratchMode;
      applied=d.applied;
      setPostmark(state.postmark);
      setCoverIndex(state.coverIndex);
      setDesign(d.design);
      refreshPhoto();
      showScreen('result');
      if(edit)beginCard();
    }else{
      state.rich=null;
      writeFromBox(tray.ids[pos]);
    }
    if(snapshot)snapshot.fromHero=false;
    paint();
    showMakerStep();
  }
  function downloadLinks(){
    if(drafts.some(d=>needsCardFile(d.url)))return showToast(uiPhrase('Save long cards individually as files.'));
    if(!confirm(uiPhrase('This file contains all six wishes. Keep it private. Photos are excluded.')))return;
    const lines=drafts.map(d=>nameOf(d)+'\n'+d.url);
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([lines.join('\n\n')],{type:'text/plain;charset=utf-8'}));
    link.download='christmas-card-links.txt';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }
  function review(){
    const dialog=document.createElement('dialog');
    dialog.className='review-set';
    dialog.setAttribute('aria-labelledby','review-set-title');
    dialog.innerHTML='<form method="dialog"><button type="submit" autofocus>×</button><h2 id="review-set-title"></h2></form><p></p><ol></ol><button type="button" class="download-set"></button>';
    dialog.querySelector('h2').textContent=uiPhrase('Review set');
    dialog.querySelector('form button').setAttribute('aria-label',uiPhrase('Close'));
    dialog.querySelector('p').textContent=uiPhrase('Choose one card to share. Keep the full list private.');
    const download=dialog.querySelector('.download-set');
    download.textContent=uiPhrase('Download six private links');
    download.onclick=downloadLinks;
    for(const [i,d] of drafts.entries()){
      const item=document.createElement('li');
      item.innerHTML='<img alt=""><div><strong dir="auto"></strong><small dir="auto"></small></div><button type="button"></button>';
      item.querySelector('img').src=covers[d.state.coverIndex];
      item.querySelector('strong').textContent=nameOf(d);
      item.querySelector('small').textContent=d.state.message;
      const share=item.querySelector('button');
      share.textContent=uiPhrase('Share');
      share.setAttribute('aria-label',uiPhrase('Share')+' · '+nameOf(d));
      share.onclick=()=>{
        dialog.close();
        loadCard(i,false);
        imageButton.click();
      };
      dialog.querySelector('ol').append(item);
    }
    document.body.append(dialog);
    dialog.onclose=()=>dialog.remove();
    dialog.showModal();
  }
  function next(){
    if(!finish())return;
    for(let offset=1;offset<=drafts.length;offset++){
      const i=(pos+offset)%drafts.length;
      if(!drafts[i])return loadCard(i);
    }
    review();
  }
  proceed.onclick=next;
  document.addEventListener('xmas-language-change',paint);
  boxSession={store,next,nextLabel,leave(){
    document.removeEventListener('xmas-language-change',paint);
    quizLabel(btnResultRedraw.lastElementChild,'Redraw');
    quizLabel(blindLabel,'Draw Blind Box');
    panel.remove();
    boxSession=null;
  }};
  loadCard(pos);
}
