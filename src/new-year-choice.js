'use strict';
/* One private link, three possible endings. All text stays in the fragment.
   Stable mood IDs are part of the link format; append instead of renumbering. */
(function(){
 const moods={
  smug:{en:'Main character energy',zh:'主角光环',face:'😎',extra:['👑','✨','💅'],tone:'gold',motion:'swagger'},
  blush:{en:'Oh, you!',zh:'脸红心跳',face:'🥹',extra:['💗','🌸','🫶'],tone:'rose',motion:'blush'},
  balance:{en:'Diplomat of the year',zh:'端水大师',face:'😌',extra:['⚖️','👏','🏆'],tone:'lilac',motion:'sway'},
  love:{en:'Love attack!',zh:'爱心暴击',face:'😍',extra:['💘','💞','💌'],tone:'rose',motion:'pop'},
  cry:{en:'Heartbreak of the century',zh:'当场心碎',face:'😭',extra:['💔','💸','🥲'],tone:'blue',motion:'wobble'},
  angry:{en:'The audacity!',zh:'气到冒烟',face:'😤',extra:['💢','🔥','‼️'],tone:'coral',motion:'shake'},
  hug:{en:'One enormous hug',zh:'超级抱抱',face:'🤗',extra:['🫂','💛','🌷'],tone:'peach',motion:'blush'},
  lucky:{en:'Lucky you!',zh:'好运爆棚',face:'🥳',extra:['🍀','🎊','✨'],tone:'mint',motion:'bounce'},
  rich:{en:'Future millionaire',zh:'恭喜发财',face:'🤑',extra:['💸','💰','🎉'],tone:'gold',motion:'pop'}
 };
 const presets={
  en:[
   {label:'Trick question',icon:'😏',question:'Who will be the most gorgeous in 2027?',answers:[['Me, obviously.','smug','May 2027 bring you more confidence, more joy and absolutely no bad angles.'],['You, of course.','blush','You just made my year! May yours be filled with the kind of love you give so freely.'],['Both of us!','balance','Here’s to another year of being an unbeatable duo. Happy New Year!']]},
   {label:'No-win question',icon:'😈',question:'If you could only keep one thing in 2027…',answers:[['You, obviously.','love','Correct in my heart! May our 2027 have more hugs, laughter and little adventures.'],['My money.','cry','My heart is broken, but may your wallet be very, very full this year.'],['My bed.','angry','Fine! May your pillow always be cool and your alarm always be cancelled. Happy 2027!']]},
   {label:'Easy win',icon:'🥰',question:'Pick one thing to take into 2027:',answers:[['A really big hug','hug','May you feel safe, loved and held, even on the days we’re far apart.'],['All the good luck','lucky','May every tiny lucky moment add up to a wonderful year.'],['An absurd amount of money','rich','May your bank account grow, your bills shrink and your snacks never run out.']]}
  ],
  zh:[
   {label:'陷阱题',icon:'😏',question:'2027 年谁最漂亮？',answers:[['当然是我！','smug','祝你新年自信发光，怎么拍都好看，怎么过都开心！'],['当然是你呀','blush','哎呀，被你哄到了！愿你新的一年也被温柔和偏爱包围。'],['我们都漂亮！','balance','恭喜端水成功！新的一年我们继续当彼此的快乐搭子。']]},
   {label:'送命题',icon:'😈',question:'2027 年只能留下一个，你选谁？',answers:[['当然是你','love','算你有良心！愿新的一年有更多拥抱、笑声和我们的奇妙冒险。'],['我的钱','cry','心碎了，但还是祝你的钱包鼓鼓，烦恼空空！'],['我的床','angry','气死了！祝你的枕头永远凉爽，闹钟天天罢工，新年快乐！']]},
   {label:'送分题',icon:'🥰',question:'新的一年最想收到什么？',answers:[['一个大大的拥抱','hug','愿你总有人惦记，总有人拥抱，即使我们相隔千里。'],['满满的好运','lucky','愿新的一年每一件小事，都悄悄给你带来一点好运。'],['一个超级大的红包','rich','愿你钱包越来越鼓，账单越来越少，零食永远吃不完！']]}
  ]
 };
 const langOk=l=>l==='en'||l==='zh';
 const take=(s,n)=>typeof s==='string'?s.trim().slice(0,n):'';
 const inputLimits={question:100,answer:64,wish:200,from:30};
 function makePreset(lang,index){const l=langOk(lang)?lang:'en',i=Number.isInteger(index)&&index>=0&&index<3?index:0,p=presets[l][i];return {v:1,lang:l,style:i,question:p.question,answers:p.answers.map(([answer,mood,wish])=>({answer,mood,wish})),from:''}}
 function validate(raw){
  if(!raw||raw.v!==1||!langOk(raw.lang)||!Number.isInteger(raw.style)||raw.style<0||raw.style>2||!Array.isArray(raw.answers)||raw.answers.length!==3)return null;
  const q=take(raw.question,inputLimits.question),from=take(raw.from,inputLimits.from);if(!q)return null;
  const answers=raw.answers.map(x=>x&&{answer:take(x.answer,inputLimits.answer),mood:typeof x.mood==='string'&&Object.hasOwn(moods,x.mood)?x.mood:'',wish:take(x.wish,inputLimits.wish)});
  if(answers.some(x=>!x?.answer||!x.mood||!x.wish)||new Set(answers.map(x=>x.answer.toLocaleLowerCase())).size!==3||new Set(answers.map(x=>x.mood)).size!==3)return null;
  return {v:1,lang:raw.lang,style:raw.style,question:q,answers,from};
 }
 function encode(raw){const card=validate(raw);if(!card)throw Error('Incomplete or duplicate choices');const bytes=new TextEncoder().encode(JSON.stringify(card));return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')}
 function decode(s){try{if(typeof s!=='string'||s.length>6500||!/^[A-Za-z0-9_-]+$/.test(s))return null;const bytes=Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));return validate(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)))}catch{return null}}
 function pick(card,i){const v=validate(card);return v&&Number.isInteger(i)&&i>=0&&i<3?v.answers[i]:null}
 function linkFor(card,origin){return origin+'/new-year-card/#choice='+encode(card)}
 const api={moods,presets,inputLimits,makePreset,validate,encode,decode,pick,linkFor};
 if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
 const root=document.querySelector('[data-ny-game]');if(!root)return;
 const $=(s,el=root)=>el.querySelector(s),all=(s,el=root)=>[...el.querySelectorAll(s)],stage=$('[data-ny-stage]'),editor=$('#ny-editor'),form=$('.ny-compose',editor||root),receiver=root.dataset.nyGame==='receive';
 const ui={
  en:{game:'THE MIDNIGHT GAME',round:'2027 · YOUR NEW YEAR CHALLENGE',pick:'Choose just one. No pressure…',question:'Your question',style:'Choose a question style',edit:'Make your own',replay:'Try another answer',next:'Your surprise',sender:'From',preview:'Preview as a friend',copy:'Copy card link',share:'Share card',copied:'Link copied. Send it to a friend!',ready:'Your link is ready. Anyone with it can open your card.',invalid:'Write a question, three different answers, three different reactions and three wishes.',bad:'This card link is incomplete. Ask your friend to send the full link again.',return:'Back to New Year cards',save:'Download card',answer:'Answer',reaction:'Reaction',wish:'Wish',from:'Your name (optional)',reveal:'See the ending',draft:'Make a question card',demo:'Try the three endings',info:'The surprises stay secret until your friend chooses. No right or wrong answer.',tell:'Only share the link with people you want to see your question and wishes.',happy:'Happy 2027!',edition:'NEW YEAR POST',made:'Make your own New Year card',editBack:'Back to editing',mode:'Choose a template',dupe:'Use three distinct reactions and answers.'},
  zh:{game:'午夜问答',round:'2027 · 你的新年挑战',pick:'只能选一个哦！',question:'你的问题',style:'选择题型',edit:'制作你的贺卡',replay:'试试另一个答案',next:'你的新年惊喜',sender:'来自',preview:'预览朋友会看到什么',copy:'复制贺卡链接',share:'分享贺卡',copied:'链接已复制，快发给朋友吧！',ready:'贺卡链接已生成，收到链接的人都能打开。',invalid:'请填写题目、三个不同答案、三个不同情绪和祝福。',bad:'贺卡链接不完整，请让朋友重新发送完整链接。',return:'返回新年贺卡',save:'下载贺卡',answer:'答案',reaction:'情绪表情',wish:'祝福语',from:'你的名字（选填）',reveal:'看看结局',draft:'制作一道题',demo:'试试三个结局',info:'选完才会揭晓祝福，没有标准答案。',tell:'请仅向你愿意分享题目和祝福的人发送完整链接。',happy:'2027 新年快乐！',edition:'新年邮局',made:'我也做一张',editBack:'返回编辑',mode:'选择题库',dupe:'请使用三个不同的答案和情绪。'}
 };
 const labels=(lang)=>ui[langOk(lang)?lang:'en'];
 let lang='en',style=0,active=makePreset('en',0),draft=makePreset('en',0),preview=false,selected=-1,modified=false;
 const question=$('[data-ny-question]'),answerPanel=$('[data-ny-answers]'),result=$('[data-ny-result]'),prompt=$('[data-ny-prompt]'),bad=$('[data-ny-bad]'),status=$('[data-ny-status]');
 function put(q,value,el=root){const node=$(q,el);if(node)node.textContent=value}
 function setText(n,l){all('[data-ny-label]',n).forEach(el=>{const x=labels(l)[el.dataset.nyLabel];if(x)el.textContent=x})}
 function updateLanguage(){
  root.dataset.nyLang=lang;setText(root,lang);
  all('[data-ny-language]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.nyLanguage===lang)));
  all('[data-ny-style]').forEach((b,i)=>{b.querySelector('span').textContent=presets[lang][i].label;b.setAttribute('aria-pressed',String(i===style))});put('[data-ny-round]',String(style+1).padStart(2,'0')+' / 03');
 }
 function sticker(mood,animate=false){
  const m=moods[mood],wrap=document.createElement('div');wrap.className='ny-sticker'+(animate?' ny-animate':'');wrap.dataset.motion=m.motion;wrap.dataset.tone=m.tone;wrap.setAttribute('aria-hidden','true');
  const face=document.createElement('span');face.className='ny-face';face.textContent=m.face;wrap.append(face);
  m.extra.forEach((x,i)=>{const el=document.createElement('span');el.className='ny-float float-'+(i+1);el.textContent=x;wrap.append(el)});
  return wrap
 }
 function showQuestion(card,focus=false){
  active=card;selected=-1;lang=card.lang;stage.dataset.state='question';stage.dataset.tone='';updateLanguage();
  prompt.hidden=false;result.hidden=true;bad.hidden=true;question.textContent=card.question;answerPanel.replaceChildren();
  card.answers.forEach((a,i)=>{
   const b=document.createElement('button');b.type='button';b.className='ny-option';b.dataset.choice=String(i);
   const letter=document.createElement('span');letter.className='ny-letter';letter.textContent='ABC'[i];
   const name=document.createElement('span');name.textContent=a.answer;b.append(letter,name);
   b.addEventListener('click',()=>showEnding(i));answerPanel.append(b)
  });if(focus)answerPanel.querySelector('button')?.focus({preventScroll:true})
 }
 function showEnding(index){
  if(selected>=0)return;
  const end=pick(active,index);if(!end)return;selected=index;
  const m=moods[end.mood];stage.dataset.state='ending';stage.dataset.tone=m.tone;
  prompt.hidden=true;result.hidden=false;put('[data-ny-outcome-label]',m[lang]);put('[data-ny-chosen]',end.answer);put('[data-ny-wish]',end.wish);put('[data-ny-sender]',active.from?labels(lang).sender+' '+active.from:'');
  $('[data-ny-sticker]').replaceChildren(sticker(end.mood,true));put('[data-ny-result-heading]',labels(lang).happy);
  $('[data-ny-result-heading]').focus({preventScroll:true});
 }
 function syncForm(){
  if(!form)return;
  $('#ny-question-input').value=draft.question;$('#ny-from').value=draft.from;
  all('[data-ny-branch]',form).forEach((row,i)=>{
   const a=draft.answers[i],sel=$('[data-ny-mood]',row);$('[data-ny-answer]',row).value=a.answer;$('[data-ny-wish-input]',row).value=a.wish;
   const opts=Object.entries(moods).map(([k,v])=>new Option(v.face+' '+v[lang],k));sel.replaceChildren(...opts);sel.value=a.mood;
   $('[data-ny-mini]',row).replaceChildren(sticker(a.mood));
  });
  status.textContent='';$('#ny-link-manual').hidden=true;modified=false;
 }
 function readForm(){
  if(!form)return null;
  return {v:1,lang,style,question:$('#ny-question-input').value,from:$('#ny-from').value,answers:all('[data-ny-branch]',form).map(row=>({answer:$('[data-ny-answer]',row).value,mood:$('[data-ny-mood]',row).value,wish:$('[data-ny-wish-input]',row).value}))}
 }
 function changePreset(i,l=lang){
  if(!form)return;if(modified&&!confirm(lang==='zh'?'换题会替换当前编辑内容，继续吗？':'Replace your current edited question and endings?'))return;
  lang=l;style=i;draft=makePreset(l,i);preview=false;updateLanguage();syncForm();showQuestion(draft)
 }
 function editScroll(){if(receiver){location.href='/animated-new-year-cards/#ny-editor';return}editor.scrollIntoView({block:'start',behavior:'smooth'});$('#ny-question-input').focus({preventScroll:true})}
 function fromForm(){
  const v=validate(readForm());if(!v){status.textContent=labels(lang).invalid;form.reportValidity();return null}draft=v;return v
 }
 async function share(native){
  const d=fromForm();if(!d)return;const url=linkFor(d,location.origin);
  if(native&&navigator.share){try{await navigator.share({title:lang==='zh'?'一道给你的2027新年题':'A tiny New Year challenge for you',url});status.textContent=labels(lang).ready;return}catch(e){if(e?.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(url);status.textContent=labels(lang).copied;$('#ny-link-manual').hidden=true}
  catch{const field=$('#ny-link-manual');field.hidden=false;field.value=url;field.focus();field.select();status.textContent=labels(lang).ready}
 }
 function drawDownload(){
  const a=pick(active,selected);if(!a)return;
  const m=moods[a.mood],canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1440;
  const c=canvas.getContext('2d'),colors={gold:['#fff0c2','#b77c2e'],rose:['#ffe0e1','#a45b6c'],lilac:['#efe3ff','#7664a0'],blue:['#e6f0fc','#47779e'],coral:['#ffe0cf','#bb543c'],peach:['#fff0d8','#b57959'],mint:['#e1f2df','#55846a']},[bg,ink]=colors[m.tone];
  c.fillStyle=bg;c.fillRect(0,0,1080,1440);c.strokeStyle=ink;c.lineWidth=4;c.strokeRect(48,48,984,1344);c.lineWidth=2;c.strokeRect(66,66,948,1308);c.textAlign='center';c.textBaseline='middle';
  c.fillStyle=ink;c.font='bold 40px Georgia,serif';c.fillText('2027  ·  '+labels(active.lang).edition,540,138,900);
  c.font='190px Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif';c.fillText(m.face,540,445);
  c.font='85px Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif';c.fillText(m.extra[0],232,312);c.fillText(m.extra[1],854,332);c.fillText(m.extra[2],740,570);
  c.fillStyle='#3f3029';c.font='bold 66px Georgia,serif';c.fillText(labels(active.lang).happy,540,728,880);
  c.font='bold 38px system-ui,sans-serif';c.fillStyle=ink;c.fillText(m[active.lang],540,806,900);
  function wrap(s,y,size,color){c.font=size+'px system-ui,sans-serif';c.fillStyle=color;let line='',rows=[];const ss=active.lang==='zh'?Array.from(s):s.split(/\s+/);for(const word of ss){const n=line+(active.lang==='zh'||!line?'':' ')+word;if(line&&c.measureText(n).width>860){rows.push(line);line=word}else line=n}if(line)rows.push(line);rows.slice(0,8).forEach((r,i)=>c.fillText(r,540,y+i*(size+13),860));return y+rows.length*(size+13)}
  const y=wrap(a.wish,930,40,'#3f3029');if(active.from)wrap(labels(active.lang).sender+' '+active.from,Math.min(1330,y+20),30,ink);
  canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Happy-2027-card.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),15000)},'image/png');
 }
 all('[data-ny-again]').forEach(b=>b.addEventListener('click',()=>showQuestion(active,true)));
 all('[data-ny-own]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();editScroll()}));
 all('[data-ny-save]').forEach(b=>b.addEventListener('click',drawDownload));
 if(receiver){
  const token=location.hash.startsWith('#choice=')?location.hash.slice(8):'',card=decode(token);
  if(card){document.documentElement.lang=card.lang==='zh'?'zh-CN':'en';showQuestion(card)}
  else{prompt.hidden=true;result.hidden=true;bad.hidden=false;put('[data-ny-error-text]',labels(lang).bad);stage.dataset.state='invalid'}
 }else{
  const siteLanguage=()=>document.documentElement.lang.startsWith('zh')?'zh':'en';
  lang=siteLanguage();draft=makePreset(lang,style);
  updateLanguage();syncForm();showQuestion(draft);
  document.addEventListener('xmas-language-change',()=>{
   if(!modified&&lang!==siteLanguage())changePreset(style,siteLanguage());
  });
  all('[data-ny-style]').forEach((b,i)=>b.addEventListener('click',()=>changePreset(i)));
  all('[data-ny-language]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.nyLanguage!==lang)changePreset(style,b.dataset.nyLanguage)}));
  form.addEventListener('submit',e=>{e.preventDefault();share(false)});
  form.addEventListener('input',()=>{modified=true;status.textContent='';$('#ny-link-manual').hidden=true});
  all('[data-ny-mood]',form).forEach(sel=>sel.addEventListener('change',()=>{$('[data-ny-mini]',sel.closest('[data-ny-branch]')).replaceChildren(sticker(sel.value))}));
  $('[data-ny-preview]').addEventListener('click',()=>{const v=fromForm();if(!v)return;preview=true;showQuestion(v);stage.scrollIntoView({block:'center',behavior:'smooth'});question.focus({preventScroll:true})});
  $('[data-ny-share]').addEventListener('click',()=>share(true));
  if(location.hash==='#ny-editor')requestAnimationFrame(()=>editor.scrollIntoView({block:'start'}));
 }
})();
