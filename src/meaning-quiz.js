// Key by the message and emoji run. Reordering or adding templates cannot move an answer.
const meaningKey=(message,icons)=>JSON.stringify([message,icons.join('')]);
const originalRiddles=[
 ...Object.values(ROLES).flatMap(r=>r.templates.slice(0,originalTemplateSizes[r.key]).map(t=>[t.message,t.emojis])),
 ...specials.map(([message,icons])=>[message,icons.trim().split(/\s+/)])
];
const authoredMeanings=new Map(originalRiddles.map(([message,icons],i)=>[meaningKey(message,icons),meanings[i]]));
seasonalMessages.forEach((item,i)=>authoredMeanings.set(meaningKey(item.message,item.emojis),seasonalClueMeanings[i]));
function questionFor(msg,icons){
 const answer=authoredMeanings.get(meaningKey(msg,icons));
 const key=meaningKey(answer||msg,icons);
 // Keep the same options and ordering whenever the same card is opened.
 let seed=2166136261;
 for(let i=0;i<key.length;i++)seed=Math.imul(seed^key.charCodeAt(i),16777619);
 const next=n=>{seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)%n};
 const question='What do these emojis mean?';
 if(!answer){
   const cues=[
    [/💌|💘|💕|💍|❤️|😘|🥰/gu,'A sweet note for someone special'],
    [/🎁|🎀|🎅|🤫/gu,'A Christmas surprise'],
    [/😂|🤪|😈|💀|🤣|🤡/gu,'A playful holiday joke'],
    [/🐾|🐶|🐱|🐭|🦌/gu,'A festive wish for an animal lover'],
    [/🍲|🍪|🥧|🥂|🍷|🍕/gu,'Getting together for holiday food'],
    [/💻|📊|🗓️|☕|⌨️/gu,'Taking a break from work'],
    [/❄️|🧣|☃️|🧤|🕯️/gu,'A cozy winter wish'],
    [/🎮|🎲|⚡|🏆|👾/gu,'A wish for good luck in a game']
   ];
   const text=icons.join(' ');
   const scored=cues.map(([pattern,label])=>({label,score:[...text.matchAll(pattern)].length}));
   const strongest=scored.reduce((best,next)=>next.score>best.score?next:best);
   const matchedMeaning=strongest.score?strongest.label:'A festive greeting';
   const pool=scored.filter(item=>!item.score&&item.label!==matchedMeaning).map(item=>item.label);
   // If someone uses many unrelated emoji, keep distractors outside the recognized themes.
   pool.push('A weather report from the airport','Instructions for changing a tire');
   const choices=[matchedMeaning];
   while(choices.length<3) choices.push(pool.splice(next(pool.length),1)[0]);
   for(let i=choices.length-1;i>0;i--){
     const j=next(i+1);[choices[i],choices[j]]=[choices[j],choices[i]];
   }
   return {question:'Which theme best fits these emojis?',answer:matchedMeaning,answers:choices};
 }
 const distractors=[...new Set(authoredMeanings.values())].filter(value=>value&&value!==answer);
 const answers=[answer];
 while(answers.length<3&&distractors.length)answers.push(distractors.splice(next(distractors.length),1)[0]);
 for(let i=answers.length-1;i>0;i--){
   const j=next(i+1);[answers[i],answers[j]]=[answers[j],answers[i]];
 }
 return {question,answer,answers};
}
