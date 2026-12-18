// User-authored answers go in the link only when the sender explicitly adds a clue.
function cleanCardClue(values){
 if(!Array.isArray(values)||values.length!==3||values.some(v=>typeof v!=='string'))return null;
 const options=values.map(v=>v.trim());
 if(options.some(v=>!v||v.length>64)||new Set(options.map(v=>v.normalize('NFKC').toLowerCase())).size!==3)return null;
 return options;
}
function cardClueOrder(data){
 const clue=cleanCardClue(data?.clue);
 if(!clue||!data.e?.length)return null;
 const start=Array.from(data.e.join('')).reduce((sum,c)=>sum+c.codePointAt(0),0)%3;
 return {answer:clue[0],choices:clue.slice(start).concat(clue.slice(0,start))};
}
function makeClueButton(text,action,cls=''){
 const button=document.createElement('button');
 button.type='button';button.className=cls;quizLabel(button,text);button.onclick=action;
 return button;
}
function showOptionalChoices(panel,data,onReveal){
 const clue=cardClueOrder(data);
 if(!clue){onReveal();return}
 const box=document.createElement('div');box.className='riddle';
 showClue(box,data.e);
 const title=document.createElement('strong');quizLabel(title,'What do these emojis mean?');box.append(title);
 const status=document.createElement('p');status.className='response';status.setAttribute('role','status');
 for(const [i,value] of clue.choices.entries()){
  const button=makeClueButton('',event=>{
   if(value===clue.answer){xmasSfx.play('correct',event);onReveal(value);return}
   button.disabled=true;quizLabel(status,'Not quite. Try again!');
   box.querySelector('.pick:not(:disabled)')?.focus({preventScroll:true});
  },'pick');
  button.textContent=value;button.removeAttribute('data-quiz-label');button.dataset.letter='ABC'[i];box.append(button);
 }
 box.append(status,makeClueButton('Read the card',()=>onReveal(),'skipQ'));
 panel.replaceChildren(box);panel.hidden=false;
 box.querySelector('button')?.focus({preventScroll:true});
}
