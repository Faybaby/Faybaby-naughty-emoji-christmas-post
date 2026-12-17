(()=>{
 const samples=/* @guide-practice */[];
 const get=id=>document.getElementById('practice-'+id);
 if(!samples.length||!get('start'))return;
 const start=get('start'),clue=get('clue'),status=get('status'),choices=get('choices'),skip=get('skip');
 let index=-1,finished=true,timeout;
 const clear=()=>clearTimeout(timeout);
 const conclude=(name)=>{
  if(finished)return;
  clear();finished=true;
  const example=samples[index];
  status.textContent=name+': '+example.answers[example.correct]+'. '+example.reason;
  const returnFocus=document.activeElement===skip||[...choices.children].includes(document.activeElement);
  for(const b of choices.children)b.disabled=true;
  skip.hidden=true;start.textContent='Start next round';if(returnFocus)start.focus();
 };
 const countdown=()=>{clear();timeout=setTimeout(()=>conclude('Auto-picked'),3000)};
 start.addEventListener('click',()=>{
  index=(index+1)%samples.length;finished=false;choices.replaceChildren();skip.hidden=false;
  const sample=samples[index];clue.textContent=sample.emoji;status.textContent='Three seconds to guess.';
  sample.answers.forEach((answer,i)=>{
   const b=document.createElement('button');b.type='button';b.textContent=answer;
   b.addEventListener('click',()=>{
    if(finished)return;
    if(i===sample.correct)conclude('Correct');
    else{b.disabled=true;status.textContent='Not quite. Try another meaning. You have three seconds.';[...choices.children].find(x=>!x.disabled)?.focus();countdown()}
   });
   choices.append(b);
  });
  choices.firstElementChild?.focus();if(!document.hidden)countdown();
 });
 skip.addEventListener('click',()=>conclude('Answer'));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();else if(!finished)countdown()});
 window.addEventListener('pagehide',clear,{once:true});
})();
