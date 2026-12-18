(()=>{
 const samples=/* @guide-practice */[];
 const get=id=>document.getElementById('practice-'+id);
 if(!samples.length||!get('start'))return;
 const start=get('start'),clue=get('clue'),status=get('status'),choices=get('choices'),skip=get('skip');
 let index=-1,finished=true;
 const conclude=(name)=>{
  if(finished)return;
  finished=true;
  const example=samples[index];
  status.textContent=name+': '+example.answers[example.correct]+'. '+example.reason;
  const returnFocus=document.activeElement===skip||[...choices.children].includes(document.activeElement);
  for(const b of choices.children)b.disabled=true;
  skip.hidden=true;start.textContent='Start next round';if(returnFocus)start.focus();
 };
 start.addEventListener('click',()=>{
  index=(index+1)%samples.length;finished=false;choices.replaceChildren();skip.hidden=false;
  const sample=samples[index];clue.textContent=sample.emoji;status.textContent='Take your time.';
  sample.answers.forEach((answer,i)=>{
   const b=document.createElement('button');b.type='button';b.textContent=answer;
   b.addEventListener('click',()=>{
    if(finished)return;
    if(i===sample.correct)conclude('Correct');
    else{b.disabled=true;status.textContent='Not quite. Try another meaning.';[...choices.children].find(x=>!x.disabled)?.focus()}
   });
   choices.append(b);
  });
  choices.firstElementChild?.focus();
 });
 skip.addEventListener('click',()=>conclude('Answer'));
})();
