// Run from the repository root with Node.js 18 or later. No network or package install needed.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const homeGuide=require('./src/home-guide.cjs');
const languageMode=require('./src/language-mode.cjs');
const output='dist/';
const read=file=>fs.readFileSync('src/'+file,'utf8');
const asBase64=file=>fs.readFileSync('src/'+file).toString('base64');
fs.mkdirSync(output+'art',{recursive:true});
const template=read('index.html')
 .replace(/<script src="([\w./-]+)"><\/script>/g,(_,file)=>{
  const script=read(file)
   .replace('/* @embed readings.json */{}',()=>read('readings.json').trim())
   .replace('/* @embed pencils.js */\n',()=>read('pencils.js'));
  return '<script>'+script+'</script>';
 })
 .replace(/fonts\/[\w-]+\.ttf/g,file=>'data:font/woff2;base64,'+asBase64(file));
const assets=new Set();
const raw=template.replace(/art\/\d+\.webp/g,file=>{
 assets.add(file);
 fs.copyFileSync('src/'+file,output+file);
 return 'data:image/webp;base64,'+asBase64(file);
});
assert.equal(assets.size,62);
assert(!raw.includes('/* @embed'));
fs.writeFileSync('index.html',raw);
// The online build fetches its portable card file only when requested.
let site=template;
const groupCounts={Friends:15,Bestie:10,'Crush & Lover':8,Work:7,Family:10};
const roleKeys=new Set(['crush','bestie','lover','mom','dad','sibling','coworker','family']);
let group='';
const seasonalMessages=read('random-messages.txt').trim().split(/\r?\n/).flatMap(line=>{
 const heading=line.match(/^\[([^\]]+)\]$/);
 if(heading){group=heading[1];assert(Object.hasOwn(groupCounts,group));return []}
 const [roles,clue,message,...extra]=line.split('|');
 const keys=roles.split(',');
 const emojis=clue.trim().split(/\s+/);
 assert(keys.every(key=>roleKeys.has(key))&&group&&message&&!extra.length);
 assert(emojis.length>=2&&emojis.length<=10&&message.length<=380);
 return [{group,keys,emojis,message}];
});
assert.equal(seasonalMessages.length,50);
assert.equal(new Set(seasonalMessages.map(x=>x.message)).size,50);
for(const [name,count] of Object.entries(groupCounts))assert.equal(seasonalMessages.filter(x=>x.group===name).length,count);
const poolAnchor='      const state = {';
function withSeasonalPool(site){
assert.equal(site.split(poolAnchor).length,2);
site=site.replace(poolAnchor,()=>[
 '      const originalTemplateSizes=Object.fromEntries(Object.values(ROLES).map(role=>[role.key,role.templates.length]));',
 '      const seasonalMessages='+JSON.stringify(seasonalMessages).replaceAll('<','\\u003c')+';',
 '      for(const {keys,emojis,message} of seasonalMessages) for(const key of keys){',
 "        ROLES[key].templates.push({emojis:[...emojis],message,ref:''});",
 '      }',
 poolAnchor
].join('\n'));

const oldShuffle="btnRandomRoast.addEventListener('click', () => loadRoleTemplate(state.role, state.templateIdx + 1, false));";
assert(site.includes(oldShuffle));
site=site.replace(oldShuffle,`btnRandomRoast.addEventListener('click', () => {
 const total=ROLES[state.role].templates.length;
 if(total<2) return;
 const current=state.templateIdx % total;
 const draw=Math.floor(Math.random()*(total-1));
 loadRoleTemplate(state.role,draw>=current?draw+1:draw,false);
});`);
return site;
}
site=withSeasonalPool(site);
const homepage='https://animatedxmascards.com/';
const seoTitle='Free Animated Christmas Cards to Send by Text | Naughty Emoji';
const seoDescription='Make a free animated Christmas card. Choose a surprise envelope, write a message and copy a link to share. No sign-up needed.';
const ogTitle='Naughty Emoji Christmas Post | Open a Surprise Card';
const ogImage=homepage+'og-cover.jpg';
const schema={
  '@context':'https://schema.org',
  '@type':'WebApplication',
  name:'Naughty Emoji · Christmas Post', url:homepage,
  applicationCategory:'DesignApplication', browserRequirements:'Requires JavaScript',
  description:seoDescription, offers:{'@type':'Offer',price:'0',priceCurrency:'USD'}
};
site=site.replace('<title>Naughty Emoji · Christmas Post</title>', '<title>'+seoTitle+'</title>');
site=site.replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+seoDescription+'">');
site=site.replace('</head>',[
 '<link rel="canonical" href="'+homepage+'">',
 '<meta property="og:type" content="website">',
 '<meta property="og:site_name" content="Naughty Emoji · Christmas Post">',
 '<meta property="og:url" content="'+homepage+'">',
 '<meta property="og:title" content="'+ogTitle+'">',
 '<meta property="og:description" content="'+seoDescription+'">',
 '<meta property="og:image" content="'+ogImage+'">',
 '<meta property="og:image:width" content="1200">',
 '<meta property="og:image:height" content="630">',
 '<meta property="og:image:alt" content="An open Christmas envelope revealing a gold scratch-off card">',
 '<meta name="twitter:card" content="summary_large_image">',
 '<meta name="twitter:title" content="'+ogTitle+'">',
 '<meta name="twitter:description" content="'+seoDescription+'">',
 '<meta name="twitter:image" content="'+ogImage+'">',
 '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':[schema,{
  '@type':'FAQPage',mainEntity:homeGuide.faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))
 }].map(({ '@context': _context,...entry })=>entry)})+'</script>',
 '<script>if(/^#card=[A-Za-z0-9_-]+$/.test(location.hash))document.documentElement.setAttribute("data-ax-unwrapping","");</script>',
 '<style>'+read('home-guide.css')+'</style>',
 '<style>#screen-hero .site-note{grid-column:1/-1;justify-self:center;text-align:center;color:#fff4dc;padding:14px 4px;font:14px/1.45 system-ui}#screen-hero .site-note a,#screen-unwrap .own-card{text-decoration:underline;text-underline-offset:3px;color:#f3d99a}#screen-unwrap .own-card{display:block;text-align:center;margin:14px auto 0;font:600 15px/1.45 system-ui}#screen-unwrap.locked .own-card{display:none}</style>',
 '</head>'
].join('\n'));
site=site.replace('Pick a recipient and unwrap a surprise card.<br>Guess the emoji clue to reveal your message.',
 'Make a free animated Christmas card, then send the link by text.<br>Open a surprise envelope and solve an emoji clue to reveal the message.');
const footerAnchor='</section>\n<section id="screen-result"';
assert(site.includes(footerAnchor));
site=site.replace('<small>North Pole Post</small>\n <h1>Christmas<br><span>Blind Box</span></h1>','<small>Christmas Blind Box · North Pole Post</small>\n <h1>Free Animated<br><span>Christmas Cards</span></h1>');
site=site.replace('<section id="screen-hero" class="screen-enter">','<span id="card-maker"></span><section id="screen-hero" class="screen-enter">');
site=site.replace('<button id="btn-hero-create"',homeGuide.anchors+'<button id="btn-hero-create"');
const mainEnd='  </main>';
assert(site.includes(mainEnd));
site=site.replace(mainEnd,homeGuide.body+'\n'+mainEnd);
site=site.replace('function showScreen(name,opening=false) {','function showScreen(name,opening=false) {\n document.documentElement.toggleAttribute("data-ax-unwrapping",name!=="hero");');
const initCTA="byId('btn-hero-create')?.addEventListener('click', () => beginCard());";
assert(site.includes(initCTA));
site=site.replace(initCTA,()=>initCTA+`
      const guidePresets=${JSON.stringify(homeGuide.payload)};
      function openGuidePreset(key) {
        if(!Object.hasOwn(guidePresets,key)||!Object.hasOwn(ROLES,key)) return;
        const choice=guidePresets[key];
        state.recipient=''; state.unwrapData=null; state.cameFromBuilder=false;
        drawStationery();
        loadRoleTemplate(key,0,true);
        state.message=choice.message; state.emojis=[...choice.emojis]; state.ref='';
        showScreen('builder');
        roleBtns.find(button=>button.dataset.role===key)?.focus({preventScroll:true});
      }
      byId('ax-home-guide').addEventListener('click', event=>{
        const preset=event.target.closest('[data-select-recipient]');
        if(preset) openGuidePreset(preset.dataset.selectRecipient);
        if(event.target.closest('[data-ax-start]')){ event.preventDefault(); openGuidePreset(state.role||'bestie'); }
      });
`);
site=site.replace('<img id="miniCover" hidden alt="Cover preview"','<img id="miniCover" hidden alt="Your selected Christmas card cover"');
const translatedClues=Object.fromEntries(read('quiz-translations.txt').trim().split(/\r?\n/).map(line=>{
 const [answer,...translations]=line.split('|');
 assert(answer&&translations.length===3&&translations.every(Boolean));
 return [answer,translations];
}));
const originalAnswers=read('app.js').match(/const meanings=\[([\s\S]*?)\]\.join/)[1]
 .split('\n').flatMap(line=>line.match(/^'(.*)'[,]?$/)?.[1].split('|')??[]);
const seasonalClueMeanings=read('emoji-meanings.txt').trim().split(/\r?\n/);
assert.equal(seasonalClueMeanings.length,seasonalMessages.length);
const allAnswers=[...new Set([...originalAnswers,...seasonalClueMeanings])];
assert.equal(Object.keys(translatedClues).length,allAnswers.length);
for(const answer of allAnswers)assert(translatedClues[answer], 'Missing translation for '+answer);
for(let i=0;i<3;i++)assert.equal(new Set(allAnswers.map(a=>translatedClues[a][i])).size,allAnswers.length);
const localeData=[
 'const uiLocaleIndex='+JSON.stringify({en:-1,'zh-CN':0,ja:1,es:2})+';',
 'const uiDictionary='+JSON.stringify({...languageMode.dict,...translatedClues}).replaceAll('<','\\u003c')+';',
 'const localizedWishes='+JSON.stringify(languageMode.localized).replaceAll('<','\\u003c')+';'
].join('\n');
function withLanguages(site){
assert(site.includes(poolAnchor));
site=site.replace(poolAnchor,()=>localeData+'\n'+read('language-runtime.js')+'\n'+poolAnchor);
assert(site.includes('<div class="intro">'));
site=site.replace('<div class="intro">','<div class="intro">'+languageMode.menu);
for(const name of ['result','builder','unwrap']){
 const region=new RegExp('(<section id="screen-'+name+'"[^>]*>[\\s\\S]*?)(</section>)');
 assert(region.test(site));
 site=site.replace(region,(_,start,end)=>start+'<div class="xmas-lang-row">'+languageMode.menu+'</div>'+end);
}
site=site.replace('</head>','<style>'+languageMode.css+'</style>\n</head>');
const addLocaleHook='const hashMatch = window.location.hash.match';
assert(site.includes(addLocaleHook));
site=site.replace(addLocaleHook,'installLanguageControls();\n'+addLocaleHook);
site=site.replace('document.documentElement.toggleAttribute("data-ax-unwrapping",name!=="hero");','document.documentElement.toggleAttribute("data-ax-unwrapping",name!=="hero");\n queueMicrotask(paintLocalizedInterface);');
site=site.replace('idx=Math.floor(Math.random()*role.templates.length)','idx=Math.floor(Math.random()*templatesFor(role).length)');
site=site.replace('const safeIdx = idx % role.templates.length;\n        const tpl = role.templates[safeIdx];','const choices=templatesFor(role);\n        const safeIdx = idx % choices.length;\n        const tpl = choices[safeIdx];');
site=site.replace('const total=ROLES[state.role].templates.length;','const total=templatesFor(ROLES[state.role]).length;');
site=site.replace('const list = ROLES[state.role].templates;','const list = templatesFor(ROLES[state.role]);');
site=site.replace('state.templateIdx % role.templates.length) + 1}/${role.templates.length}','state.templateIdx % templatesFor(role).length) + 1}/${templatesFor(role).length}');

return site;
}
site=withLanguages(site);
function withMeaningQuiz(site){
const oldQuestion=site.indexOf('const puzzles='),questionEnd=site.indexOf('const scratchQuiz=',oldQuestion);
assert(oldQuestion>=0&&questionEnd>oldQuestion&&site.includes('const originalTemplateSizes='));
site=site.slice(0,oldQuestion)+'const seasonalClueMeanings='+JSON.stringify(seasonalClueMeanings)+';\n'+read('meaning-quiz.js')+site.slice(questionEnd);
const removeAutoStart=site.indexOf('function animateQuestion('),removeAutoEnd=site.indexOf('function quiz(friend){',removeAutoStart);
assert(removeAutoStart>=0&&removeAutoEnd>removeAutoStart);
site=site.slice(0,removeAutoStart)+read('quiz-countdown.js')+'\n'+site.slice(removeAutoEnd);
site=site.replace(" if(!icons.length)return;\n const box=document.createElement('div');box.className='riddle';box.tabIndex=-1;"," if(!icons.length){card.classList.add('solved');foil.paintFoil((ROLES[friend?state.unwrapData.k:state.role]||ROLES.bestie).foilColors);return}\n const box=document.createElement('div');box.className='riddle';box.tabIndex=-1;");
site=site.replace(" let right;\n let tries=0;"," let tries=0;");
site=site.replace("reveal((b.dataset.autoPicked?'Auto-picked':tries?'You got it!':'First try!')+'  ✦  '+a,a);","reveal(uiPhrase(b.dataset.autoPicked?'Auto-selected':tries?'You got it!':'First try!')+'  ✦  '+a,a);");
site=site.replace(" if(a===answer)right=b;\n });\n box.append(status);button(scratchMode?'Skip to scratch':'Reveal message'"," });\n box.append(status);button(uiPhrase(scratchMode?'Skip to scratch':'Reveal message')");
site=site.replace(" animateQuestion(box,right);\n}", "}");

site=site.replace("title.textContent=b.dataset.autoPicked?'✦ Auto-picked! Unlocking your card…':'✦ Spot on! Unlocking your card…';","title.textContent=uiPhrase('Spot on! Opening your card…');");
site=site.replace("   animateQuestion(box,btns.find(x=>x.a===answer)?.b,true);","   const skip=document.createElement('button');skip.type='button';skip.className='skipQ';skip.textContent=uiPhrase('Skip to the card');skip.onclick=()=>proceed();box.append(skip);");
site=site.replace("folioHint.textContent='Choose an answer to unlock the message';","folioHint.textContent=uiPhrase('Guess what the emojis mean, or skip to the card');");
site=site.replace("'Not quite. Try again!':'One left. Give it a tap!'","uiPhrase('Not quite. Try again!'):uiPhrase('One left. Give it a tap!')");
site=site.replace("title.textContent='✦ Close! Let’s reveal the real message…';","title.textContent=uiPhrase('Close! Opening the card…');");
site=site.replace('</head>','<style>.meaning-entry{display:grid;gap:10px;margin:12px 0}.meaning-entry input{width:100%;min-width:0;background:#fff9eb;color:#242521;border:1px solid #967b5c;border-radius:10px;padding:11px;font-size:16px}.meaning-entry button{width:100%;padding:10px}.riddle .pick{overflow-wrap:anywhere}.riddle .skipQ{min-height:39px}.quiz-language{margin-block:8px 2px;text-align:center}.quiz-language select{font-size:16px}</style>\n</head>');
assert(!site.includes('Which emoji comes first?')&&!site.includes('animateQuestion('));
site=site.replaceAll('title.textContent=question;box.append(title);','quizLabel(title,question);box.append(title);');
site=site.replace("const b=button(a,()=>{","const b=button(uiPhrase(a),()=>{");
site=site.replace("});b.dataset.letter='ABC'[j];","});quizLabel(b,a);b.dataset.letter='ABC'[j];");
site=site.replace("b.textContent=a;b.dataset.letter='ABC'[j];","quizLabel(b,a);b.dataset.letter='ABC'[j];");
site=site.replace("+'  ✦  '+a,a);","+'  ✦  '+uiPhrase(a),uiPhrase(a));");
site=site.replace("button(uiPhrase(scratchMode?'Skip to scratch':'Reveal message'),()=>reveal(''),'skipQ');","quizLabel(button('',()=>reveal(''),'skipQ'),scratchMode?'Skip to scratch':'Reveal message');");
site=site.replace("skip.textContent=uiPhrase('Skip to the card');","quizLabel(skip,'Skip to the card');");
site=site.replace(" scratchQuiz.showModal();"," attachQuizLanguage(box);\n scratchQuiz.showModal();\n startQuizCountdown(box,scratchQuiz,box.querySelectorAll('button.pick')[answers.indexOf(answer)]);");
site=site.replace("   folioQuiz.append(box);","   folioQuiz.append(box);\n   attachQuizLanguage(box);");
site=site.replace("    const btns=[];\n","").replace("     btns.push({b,a});\n","").replace("      const rightBtn=btns.find(x=>x.a===answer)?.b;\n","");
site=site.replace("       ctx.timer=setTimeout(()=>proceed(a),620);","       ctx.timer=setTimeout(()=>proceed(uiPhrase(a)),620);");
site=site.replace("   folioQuiz.focus({preventScroll:true});","   folioQuiz.focus({preventScroll:true});\n   startQuizCountdown(box,folio,box.querySelectorAll('button.pick')[answers.indexOf(answer)]);");
site=site.replace("    submitted=true;","    stopChoice?.();submitted=true;");
site=site.replace("       quizLabel(title,'Spot on! Opening your card…');","       stopChoice?.();quizLabel(title,b.dataset.autoPicked?'Auto-selected. Opening your card…':'Spot on! Opening your card…');");

site=site.replace("       if(rightBtn)rightBtn.classList.add('correct');\n       title.textContent=uiPhrase('Close! Opening the card…');","       quizLabel(title,'Not quite. Try again!');");
site=site.replace("       ctx.timer=setTimeout(()=>proceed(a),860);","       picked=false;");
site=site.replace("       title.textContent=uiPhrase('Spot on! Opening your card…');","       quizLabel(title,'Spot on! Opening your card…');");
assert(!site.includes('ctx.timer=setTimeout(()=>proceed(a),860)'));
return site;
}
site=withMeaningQuiz(site);
// The repository-root HTML remains the older standalone snapshot. Newly saved cards
// use the same quiz and language implementation as the hosted page.
const offline=withMeaningQuiz(withLanguages(withSeasonalPool(raw)));
for(const m of offline.matchAll(/<script(\s.*?)?>([\s\S]*?)<\/script>/g))new vm.Script(m[2]);
fs.writeFileSync(output+'card-source.txt',offline);
// Add the same accessible sound switch to the editor, the reveal views and both quiz layouts.
const soundToggle='<button type="button" class="xmas-sfx" aria-pressed="true">Sound effects</button>';
const soundPatch=(before,after)=>{
 assert.equal(site.split(before).length,2,'Missing or ambiguous sound hook: '+before.slice(0,80));
 site=site.replace(before,()=>after);
};
soundPatch(poolAnchor,read('sound-effects.js')+'\n'+poolAnchor);
soundPatch('installLanguageControls();','installLanguageControls();\nxmasSfx.refresh();');
soundPatch('<div class="intro">'+languageMode.menu,'<div class="intro"><div class="xmas-settings">'+languageMode.menu+soundToggle+'</div>');
for(const name of ['result','builder','unwrap']){
 const region=new RegExp('(<section id="screen-'+name+'"[^>]*>[\\s\\S]*?)(</section>)');
 const tabs='<div class="xmas-lang-row">'+languageMode.menu+'</div>';
 assert(region.test(site));
 site=site.replace(region,(_,start,end)=>start.replace(tabs,'<div class="xmas-lang-row xmas-settings">'+languageMode.menu+soundToggle+'</div>')+end);
}
soundPatch('<div class="folio-btns">','<div class="folio-btns">'+soundToggle);
soundPatch('box.append(status);quizLabel(button(', 'box.append(status);box.insertAdjacentHTML("beforeend",'+JSON.stringify(soundToggle)+');xmasSfx.refresh();paintLocalizedInterface();quizLabel(button(');
soundPatch('turn.onclick=finish;', "turn.onclick=e=>{xmasSfx.play('envelope',e);finish()};");
soundPatch("const b=button(uiPhrase(a),()=>{", "const b=button(uiPhrase(a),e=>{");
soundPatch(" reveal(uiPhrase(b.dataset.autoPicked?", " xmasSfx.play('correct',e);\n reveal(uiPhrase(b.dataset.autoPicked?");
soundPatch("     b.onclick=()=>{", "     b.onclick=e=>{");
soundPatch("       b.classList.add('correct');", "       xmasSfx.play('correct',e);\n       b.classList.add('correct');");
soundPatch('pointer=e.pointerId;drawing=true;lastPt=null;', 'xmasSfx.prepare(e);pointer=e.pointerId;drawing=true;lastPt=null;');
soundPatch('if(drawing && e.pointerId===pointer)scratchAt(getPoint(e));',
 "if(drawing && e.pointerId===pointer){const point=getPoint(e);if(lastPt&&Math.hypot(point.x-lastPt.x,point.y-lastPt.y)>2)xmasSfx.play('scratch',e);scratchAt(point);}");
soundPatch('activeId=e.pointerId;last=null;', 'if(!useFlame)xmasSfx.prepare(e);activeId=e.pointerId;last=null;');
soundPatch("if(activeId===e.pointerId||(useFlame&&e.pointerType==='mouse'&&activeId===null))move(e);",
 "if(activeId===e.pointerId||(useFlame&&e.pointerType==='mouse'&&activeId===null)){const point=pt(e);if(!useFlame&&last&&Math.hypot(point.x-last.x,point.y-last.y)>2)xmasSfx.play('scratch',e);move(e);}");
site=site.replace('</head>','<style>.xmas-settings{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:7px}#screen-hero .xmas-settings{margin-bottom:11px}.xmas-sfx{appearance:none;border:1px solid #c9a667;border-radius:9px;padding:5px 9px;min-height:32px;background:#102f28;color:#fff5dc;font:600 13px/1.2 system-ui;cursor:pointer}.xmas-sfx:before{content:"🔊";margin-right:5px}.xmas-sfx[data-enabled=false]:before{content:"🔇"}.xmas-sfx:focus-visible{outline:2px solid #e9ce96;outline-offset:2px}.folio-btns{flex-wrap:wrap}</style></head>');
const unwrapAnchor='<div id="unwrap-back-edit-wrap"';
assert(site.includes(unwrapAnchor));
site=site.replace(unwrapAnchor,'<a class="own-card" href="/">Create your own free card →</a>\n      '+unwrapAnchor);
fs.cpSync('public',output,{recursive:true});

site=site.replace("const originalDocument='<!DOCTYPE html>\\n'+document.documentElement.outerHTML;",'let originalDocument=null;');
assert(site.includes('let originalDocument=null;'));
site=site.replace('function shareCard(offline){','async function shareCard(offline){');
site=site.replace(' const html=originalDocument.replace(',` const payload=encodePayload(cardData());
 if(!originalDocument){
   try{
    const control=document.querySelector('.offlineGift');
    if(control){control.disabled=true;control.textContent='Preparing…'}
    const response=await fetch('card-source.txt',{credentials:'same-origin'});
    if(!response.ok)throw new Error('Unavailable');
    const source=await response.text();
    if(!source.startsWith('<!DOCTYPE html>')||!source.includes('<meta name="gift" content="">'))throw new Error('Invalid template');
    originalDocument=source;
   }catch(e){showToast('Could not load the card file. Check your connection and try again.');return}
   finally{const control=document.querySelector('.offlineGift');if(control){control.disabled=false;control.textContent='Save card file'}}
 }
 const html=originalDocument.replace(`).replace(`content="'+encodePayload(cardData())+'">`,`content="'+payload+'">`);
assert(site.includes('const payload=encodePayload(cardData());'));
assert(site.includes(`content="'+payload+'">`));
const originalCovers=JSON.parse(raw.match(/const covers=(\[.*?\]);/)[1]);
const hostedCovers=JSON.parse(site.match(/const covers=(\[.*?\]);/)[1]);
assert.equal(hostedCovers.length,24);
assert.equal(new Set(originalCovers).size,24);
for(const [i,src] of hostedCovers.entries()){
 assert.equal('data:image/webp;base64,'+fs.readFileSync(output+src).toString('base64'),originalCovers[i]);
}
for(const match of site.matchAll(/<script(\s.*?)?>([\s\S]*?)<\/script>/g)){
 if(match[1]?.includes('application/ld+json')) JSON.parse(match[2]);
 else new vm.Script(match[2]);
}
fs.writeFileSync(output+'index.html',site);
console.log('Site with',assets.size,'lazy-loaded local illustrations, full downloadable template and',site.length,'character entry file.');
