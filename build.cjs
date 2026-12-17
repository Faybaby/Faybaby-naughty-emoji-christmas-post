// Run from the repository root with Node.js 18 or later. No network or package install needed.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const homeGuide=require('./src/home-guide.cjs');
const languageMode=require('./src/language-mode.cjs');
const output='dist/';
const read=file=>fs.readFileSync('src/'+file,'utf8');
const asBase64=file=>fs.readFileSync('src/'+file).toString('base64');
fs.mkdirSync(output+'art',{recursive:true});
const pairs=require('./src/covers.json'),scenes=require('./src/scenes.json'),pranks=require('./src/pranks.json');
const sceneIds=Object.keys(scenes).map(Number);
const deckNames=[];
for(const id of sceneIds)deckNames[id]=scenes[id].name;
assert.deepEqual(new Set(pairs.map(x=>x.id)),new Set(sceneIds),'Each scene must have a cover and vice versa');
const soundToggle='<button type="button" class="xmas-sfx" aria-pressed="true">Sound effects</button>';
// Slots are left, right, center. The opening trios retain their exact positions.
const heroCoverGroups=[
 [115,108,114], [112,110,116],
 [120,113,122], [111,123,121], [117,109,119], [66,67,118], [68,69,108], // Niu Lai and Nailong.
 [51,124,125], [45,43,62], // Trees; then a tree, decorations, and the Christmas train.
 [52,53,61], [44,54,56], [46,55,140],
 [47,57,50], [48,58,49], [59,60,126],
 [127,135,136], [128,129,134], [130,131,132],
 [133,137,138], [139,62,124] // Two matching repeats complete the last trio.
].map(group=>group.map(image=>pairs.findIndex(pair=>pair.image===image)));
assert(heroCoverGroups.every(group=>group.length===3&&new Set(group).size===3&&group.every(i=>i>=0)));
assert.equal(new Set(heroCoverGroups.flat()).size,pairs.length,'Every cover must appear in the homepage rotation');
heroCoverGroups.slice(1).forEach(group=>{
 const names=group.map(i=>pairs[i].name);
 const niu=names.filter(n=>n.startsWith('Niu Lai')).length;
 const nai=names.filter(n=>n.startsWith('Nailong')).length;
 assert(niu+nai===0||(niu>0&&nai>0&&niu+nai===3),'Do not mix other illustrations into character trios');
});
const embed={sharePresets:require('./src/share-presets-v1.json'),heroCoverGroups,soundButton:soundToggle,coverDecks:pairs.map(x=>x.id),deckNames,coverNames:pairs.map(x=>x.name),covers:pairs.map(x=>'art/'+x.image+'.webp')};
const json=value=>JSON.stringify(value).replaceAll('<','\\u003c');
const sheets=sceneIds.filter(id=>id>=28).map(id=>'body[data-deck="'+id+'"]:not(.customPhoto) .village{background-image:url(art/'+(id+44)+'.webp)}').join('\n');
const template=read('index.html')
 .replace('/* @embed album.css */',()=>read('album.css'))
 .replace('/* @embed scenes.css */',()=>sheets)
 .replace(/body\[data-deck="(\d+)"\]:not\(.customPhoto\) \.village\{background-image:url\(art\//g,
  (s,id)=>'#album [data-scene="'+id+'"],'+s)
 .replace(/<script src="([\w./-]+)"><\/script>/g,(_,file)=>{
  const script=read(file)
   .replace(/\/\* @embed ([\w-]+\.js) \*\/\n/g,(_,name)=>read(name)+'\n')
   .replace('/* @embed readings.json */{}',()=>read('readings.json').trim())
   .replace('/* @embed pranks.json */{}',()=>json(pranks))
   .replace('/* @embed wish-translations.json */{}',()=>json(require('./src/wish-translations.json')))
   .replace(/\/\* @embed (\w+) \*\/\[\]/g,(_,key)=>json(embed[key]));
  return '<script>'+script+'</script>';
 })
 .replace(/fonts\/[\w-]+\.ttf/g,file=>'data:font/woff2;base64,'+asBase64(file));
const assets=new Set();
const raw=template.replace(/art\/\d+\.webp/g,file=>{
 assets.add(file);
 fs.copyFileSync('src/'+file,output+file);
 return 'data:image/webp;base64,'+asBase64(file);
});
assert.equal(assets.size,sceneIds.length+19+pairs.length);
assert(!raw.includes('/* @embed'));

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
        pairArtwork(presetArt[key]);
        matchedMessages.set(choice.message,design);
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
const sceneAnswers=[...Object.values(pranks).flat(),...Object.values(scenes).flatMap(s=>s.notes)].map(t=>t[2]);
const allAnswers=[...new Set([...originalAnswers,...seasonalClueMeanings,...sceneAnswers])];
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
site=site.replace('<body>',()=>'<body>'+languageMode.menu);
site=site.replace('</head>','<style>'+languageMode.css+'</style>\n</head>');
const addLocaleHook='const hashMatch = window.location.hash.match';
assert(site.includes(addLocaleHook));
site=site.replace(addLocaleHook,'installLanguageControls();\n'+addLocaleHook);
site=site.replace('document.documentElement.toggleAttribute("data-ax-unwrapping",name!=="hero");','document.documentElement.toggleAttribute("data-ax-unwrapping",name!=="hero");\n queueMicrotask(paintLocalizedInterface);');
site=site.replace('const total=ROLES[state.role].templates.length;','const total=templatesFor(ROLES[state.role]).length;');



return site;
}
site=withLanguages(site);
function withMeaningQuiz(site){
site=site.replace('// Key by the message and emoji run.',()=> 'const scenes='+json(scenes)+';\nconst seasonalClueMeanings='+JSON.stringify(seasonalClueMeanings)+';\n// Key by the message and emoji run.');
site=site.replace('</head>','<style>.meaning-entry{display:grid;gap:10px;margin:12px 0}.meaning-entry input{width:100%;min-width:0;background:#fff9eb;color:#242521;border:1px solid #967b5c;border-radius:10px;padding:11px;font-size:16px}.meaning-entry button{width:100%;padding:10px}.riddle .pick{overflow-wrap:anywhere}.riddle .skipQ{min-height:39px}</style>\n</head>');
return site;
}
site=withMeaningQuiz(site);
function withSound(site){
// Add the same accessible sound switch to the editor, the reveal views and both quiz layouts.

const soundPatch=(before,after)=>{
 assert.equal(site.split(before).length,2,'Missing or ambiguous sound hook: '+before.slice(0,80));
 site=site.replace(before,()=>after);
};
soundPatch(poolAnchor,read('sound-effects.js')+'\n'+poolAnchor);
soundPatch('installLanguageControls();','installLanguageControls();\nxmasSfx.refresh();');

const headerSound='<button type="button" class="xmas-sfx hero-sound" aria-pressed="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path class="sound-on" d="M15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/><path class="sound-off" d="m16 10 4 4m0-4-4 4"/></svg><span>Sound effects</span></button>';
soundPatch('<div id="hero-preferences"></div>','<div id="hero-preferences">'+headerSound+'</div>');
soundPatch('<div id="result-preferences"></div>','<div id="result-preferences">'+headerSound+'</div>');
for(const name of ['builder','unwrap']){
 const region=new RegExp('(<section id="screen-'+name+'"[^>]*>)');
 assert(region.test(site));
 site=site.replace(region,(_,start)=>start+'<div class="xmas-settings">'+soundToggle+'</div>');
}
const folioSound=headerSound.replace('class="xmas-sfx hero-sound"','id="folio-sound" class="xmas-sfx" aria-label="Sound effects"').replace('<span>Sound effects</span>','');
soundPatch('<div class="folio-aura" aria-hidden="true"></div>','<div class="folio-aura" aria-hidden="true"></div>'+folioSound);
soundPatch('turn.onclick=finish;', "turn.onclick=e=>{xmasSfx.play('envelope',e);finish()};");
soundPatch('pointer=e.pointerId;drawing=true;lastPt=null;', 'xmasSfx.prepare(e);pointer=e.pointerId;drawing=true;lastPt=null;');
soundPatch('if(drawing && e.pointerId===pointer)scratchAt(getPoint(e));',
 "if(drawing && e.pointerId===pointer){const point=getPoint(e);if(lastPt&&Math.hypot(point.x-lastPt.x,point.y-lastPt.y)>2)xmasSfx.play('scratch',e);scratchAt(point);}");
soundPatch('activeId=e.pointerId;last=null;', 'if(!useFlame)xmasSfx.prepare(e);activeId=e.pointerId;last=null;');
soundPatch("if(activeId===e.pointerId||(useFlame&&e.pointerType==='mouse'&&activeId===null))move(e);",
 "if(activeId===e.pointerId||(useFlame&&e.pointerType==='mouse'&&activeId===null)){const point=pt(e);if(!useFlame&&last&&Math.hypot(point.x-last.x,point.y-last.y)>2)xmasSfx.play('scratch',e);move(e);}");
site=site.replace('</head>','<style>.xmas-settings{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:7px}#screen-hero .xmas-settings{margin-bottom:11px}.xmas-sfx{appearance:none;border:1px solid #c9a667;border-radius:9px;padding:5px 9px;min-height:32px;background:#102f28;color:#fff5dc;font:600 13px/1.2 system-ui;cursor:pointer}.xmas-sfx:before{content:"🔊";margin-right:5px}.xmas-sfx[data-enabled=false]:before{content:"🔇"}.xmas-sfx:focus-visible{outline:2px solid #e9ce96;outline-offset:2px}.folio-btns{flex-wrap:wrap}</style></head>');
return site;
}
const withToolbar=page=>page.replace('</head>','<style>'+read('hero-toolbar.css')+read('result-controls.css')+read('voice-card.css')+read('unbox-flow.css')+'</style></head>');
site=withToolbar(withSound(site));
const offline=withToolbar(withSound(withMeaningQuiz(withLanguages(withSeasonalPool(raw)))));
for(const m of offline.matchAll(/<script(\s.*?)?>([\s\S]*?)<\/script>/g))new vm.Script(m[2]);
fs.writeFileSync(output+'card-source.txt',offline);
// Keep the repository-root HTML as the historical standalone snapshot.
const unwrapAnchor='<div id="unwrap-back-edit-wrap"';
assert(site.includes(unwrapAnchor));
site=site.replace(unwrapAnchor,'<a class="own-card" href="/">Create your own free card →</a>\n      '+unwrapAnchor);
fs.cpSync('public',output,{recursive:true});

site=site.replace("const originalDocument='<!DOCTYPE html>\\n'+document.documentElement.outerHTML;",'let originalDocument=null;');
assert(site.includes('let originalDocument=null;'));
site=site.replace('function downloadInteractiveCard(data,filename){','async function downloadInteractiveCard(data,filename){');
site=site.replace(' const html=originalDocument.replace(',` const payload=encodePayload(data);
 if(!originalDocument){
   try{
    const control=document.querySelector('.offlineGift');
    if(control){control.disabled=true;control.textContent='Preparing…'}
    const response=await fetch('card-source.txt',{credentials:'same-origin'});
    if(!response.ok)throw new Error('Unavailable');
    const source=await response.text();
    if(!source.startsWith('<!DOCTYPE html>')||!source.includes('<meta name="gift" content="">'))throw new Error('Invalid template');
    originalDocument=source;
   }catch(e){showToast('Could not load the card file. Check your connection and try again.');return false}
   finally{const control=document.querySelector('.offlineGift');if(control){control.disabled=false;control.textContent='Save card file'}}
 }
 const html=originalDocument.replace(`).replace(`content="'+encodePayload(data)+'">`,`content="'+payload+'">`);
assert(site.includes('const payload=encodePayload(data);'));
assert(site.includes(`content="'+payload+'">`));
const originalCovers=JSON.parse(raw.match(/const covers=(\[.*?\]);/)[1]);
const hostedCovers=JSON.parse(site.match(/const covers=(\[.*?\]);/)[1]);
assert.equal(hostedCovers.length,pairs.length);
assert.equal(new Set(originalCovers).size,pairs.length);
for(const [i,src] of hostedCovers.entries()){
 assert.equal('data:image/webp;base64,'+fs.readFileSync(output+src).toString('base64'),originalCovers[i]);
}
for(const match of site.matchAll(/<script(\s.*?)?>([\s\S]*?)<\/script>/g)){
 if(match[1]?.includes('application/ld+json')) JSON.parse(match[2]);
 else new vm.Script(match[2]);
}
fs.writeFileSync(output+'index.html',site);
console.log('Site with',assets.size,'lazy-loaded local illustrations, full downloadable template and',site.length,'character entry file.');
