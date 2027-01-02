// Run from the repository root with Node.js 18 or later. No network or package install needed.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const homeGuide=require('./src/home-guide.cjs');
const playGuides=require('./src/play-guides.cjs');
const occasionPages=require('./src/occasion-pages.cjs');
const {utility}=require('./src/inner-pages.cjs');
const theme=require('./src/site-theme.cjs');
const siteFrame=require('./src/site-frame.cjs');
const {shotPath}=require('./src/guide-postcards.cjs');
const seo=require('./src/seo-pages.cjs'),{createHash}=require('node:crypto');
const languageMode=require('./src/language-mode.cjs');
const boxSeries=require('./src/box-series.json');
const output='dist/';
const read=file=>fs.readFileSync('src/'+file,'utf8');
const asBase64=file=>fs.readFileSync('src/'+file).toString('base64');
fs.mkdirSync(output+'art',{recursive:true});
const pairs=require('./src/covers.json'),scenes=require('./src/scenes.json'),pranks=require('./src/pranks.json');
const sceneIds=Object.keys(scenes).map(Number);
const hiddenDecks=new Set([26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43]);
const activePairs=pairs.filter(p=>!hiddenDecks.has(p.id));
const catalog=require('./src/print-catalog.cjs');
const jacketLookup={};
for(const item of [...catalog.hero,...catalog.selection]){
 if(item.image==null)continue;
 const cover=activePairs.find(row=>row.image===item.image);
 assert(cover,'The gallery must never expose a withdrawn print: '+item.id);
 jacketLookup[item.id]=[cover.id,pairs.indexOf(cover)];
}
const activeCoverIndices=pairs.flatMap((p,i)=>hiddenDecks.has(p.id)?[]:[i]);
const deckNames=[];
for(const id of sceneIds)deckNames[id]=scenes[id].name;
assert.deepEqual(new Set(pairs.map(x=>x.id)),new Set(sceneIds),'Each scene must have a cover and vice versa');
const soundToggle='<button type="button" class="xmas-sfx" aria-pressed="true">Sound effects</button>';
// Slots are left, right, center. The rabbit is framed in the center of the opening trio.
// Display-only art. Do not add indices to the share or blind-box catalog.
const heroOnlyCovers=[
 {src:'art/147.webp',name:'Little Cow with Christmas lights'},
 {src:'art/149.webp',name:'Little Yellow holding a Christmas tree'},
 {src:'art/148.webp',name:'Christmas Zombie with a gift'}
];
const heroCoverImageGroups=[
 [127,134,131], [51,124,125], [141,142,145],
 [45,43,62],
 [52,61,53], [44,54,56], [46,55,140],
 [47,57,50], [48,58,49], [59,60,126],
 [127,135,136], [128,129,134], [130,131,132],
 [133,137,138], [139,62,124],
 [124,148,145], [52,151,62], [152,153,154], [155,156,157], [158,159,160]
];
const heroExtraIds=[147,149,148];
const heroCoverGroups=heroCoverImageGroups.map(group=>group.map(image=>
 heroExtraIds.includes(image)?pairs.length+heroExtraIds.indexOf(image):pairs.findIndex(pair=>pair.image===image)));
assert(heroCoverGroups.every(group=>group.length===3&&new Set(group).size===3&&group.every(i=>i>=0)));
assert.deepEqual(new Set(heroCoverGroups.flat()),new Set([...activeCoverIndices,pairs.length+2]),'Only active covers appear in the homepage rotation');
const hiddenHeroImages=new Set([...pairs.filter(p=>hiddenDecks.has(p.id)).map(p=>p.image),147,149]);
assert(heroCoverImageGroups.flat().every(id=>!hiddenHeroImages.has(id)),'Retired artwork stays off the homepage');
// Deck IDs can repeat. Keep each paper colour alongside its own illustration.
for(const p of pairs)assert(/^#[0-9a-f]{6}$/i.test(p.backColor),'Missing or invalid backColor on cover '+p.image);
for(const p of pairs)assert(p.foldFocus==null||Number.isFinite(p.foldFocus)&&p.foldFocus>=0&&p.foldFocus<=100,'Invalid foldFocus on cover '+p.image);
const roleKeys=new Set(['crush','bestie','lover','mom','dad','sibling','coworker','family']);
// Backs are independent of the numbered cover catalog. Embed only configured
// artwork so the hosted and downloaded shuffles use the same local images.
const shuffleBacks=JSON.parse(read('shuffle-backs.json'));
const imageTypes={webp:'webp',png:'png',jpg:'jpeg',jpeg:'jpeg',svg:'svg+xml'};
assert(shuffleBacks.default?.color,'Missing default color in shuffle-backs.json');
for(const [role,back] of Object.entries(shuffleBacks)){
 assert(role==='default'||roleKeys.has(role),'Unknown shuffle back role: '+role);
 if(back.color!==undefined)assert(/^#[a-f0-9]{6}$/i.test(back.color),'Expected #RRGGBB for shuffle back: '+role);
 if(back.colors!=null)assert(Array.isArray(back.colors)&&back.colors.length<=12&&back.colors.every(color=>/^#[a-f0-9]{6}$/i.test(color)),'Expected an array of #RRGGBB shuffle colors: '+role);
 if(back.image!=null){
  const type=imageTypes[path.extname(back.image).slice(1).toLowerCase()];
  assert(typeof type==='string'&&fs.realpathSync('src/'+back.image).startsWith(fs.realpathSync('src')+path.sep),
   'Expected a local image under src/ for shuffle back: '+role);
  back.image='data:image/'+type+';base64,'+asBase64(back.image);
 }
}
const embed={activeCoverIndices,hiddenDecks:[...hiddenDecks],flightCities:require('./src/flight-cities.json'),shuffleBacks,foldFocus:pairs.map(p=>p.foldFocus??50),coverInks:pairs.map(p=>p.backColor),sharePresets:require('./src/share-presets-v1.json'),heroCoverGroups,heroOnlyCovers,soundButton:soundToggle,coverDecks:pairs.map(x=>x.id),deckNames,coverNames:pairs.map(x=>x.name),covers:pairs.map(x=>'art/'+x.image+'.webp')};
const json=value=>JSON.stringify(value).replaceAll('<','\\u003c');
const sheets=sceneIds.filter(id=>id>=28).map(id=>'body[data-deck="'+id+'"]:not(.customPhoto) .village{background-image:url(art/'+(scenes[id].image??id+44)+'.webp)}').join('\n');
const template=read('index.html')
 .replace('/* @embed album.css */',()=>read('album.css'))
 .replace('/* @embed scenes.css */',()=>sheets)
 .replace(/body\[data-deck="(\d+)"\]:not\(.customPhoto\) \.village\{background-image:url\(art\//g,
  (s,id)=>'#album [data-scene="'+id+'"],'+s)
 .replace(/<script src="([\w./-]+)"><\/script>/g,(_,file)=>{
  const script=read(file)
   .replace(/\/\* @embed ([\w-]+\.js) \*\/\n/g,(_,name)=>(name==='card-color.js'?fs.readFileSync('public/emoji-connect/card-color.mjs','utf8').replace(/^export /gm,''):read(name))+'\n')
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
assert.equal(assets.size,sceneIds.length+19+pairs.length+heroOnlyCovers.length);
assert(!raw.includes('/* @embed'));

// The online build fetches its portable card file only when requested.
let site=template;
// Keep the chat a separate online experience. No socket, chat scripts or
// matching controls are added to the portable greeting card.
site=site.replace(/<button id="btn-hero-create".*?<\/button>/,button=>
 '<div class="hero-secondary">'+button+'<a class="hero-post" href="/emoji-connect/"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.5" ry="9.5"/><path d="M3 9h18M3 15h18"/></svg><span>Emoji Post</span></a></div>');
const groupCounts={Friends:15,Bestie:10,'Crush & Lover':8,Work:7,Family:10};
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
 if(state.editionNote&&state.occasion&&shuffleEdition())return;
 const total=namedRecipients.has(state.role)?templatesFor(ROLES[state.role]).length:ROLES[state.role].templates.length;
 if(total<2) return;
 const current=state.templateIdx % total;
 const draw=Math.floor(Math.random()*(total-1));
 loadRoleTemplate(state.role,draw>=current?draw+1:draw,false);
});`);
return site;
}
site=withSeasonalPool(site);
const homepage='https://animatedxmascards.com/';
const seoTitle='Free Animated Christmas Cards (No Sign-Up) — Send by Text';
const seoDescription='Make a free animated Christmas card. Choose a surprise envelope, write a message and copy a link to share. No sign-up needed.';
const searchDescription='Send free animated Christmas cards with no sign-up or app. Pick a hand-illustrated blind box, write a personal wish, and share a link by text or WhatsApp.';
const ogTitle='Animated Xmas Cards | Open a Surprise Card';
const ogImage=homepage+'animated-xmas-share.jpg';
const schema={
  '@context':'https://schema.org',
  '@type':'WebApplication',
  name:'Animated Xmas Cards', url:homepage, image:[ogImage,...heroCoverImageGroups[0].map(id=>homepage+'art/'+id+'.webp')], operatingSystem:'Any',
  applicationCategory:'DesignApplication', browserRequirements:'Requires JavaScript',
  description:searchDescription, offers:{'@type':'Offer',price:'0',priceCurrency:'USD'}
};
site=site.replace('<title>Animated Xmas Cards · Christmas Post</title>', '<title>'+seoTitle+'</title>');
site=site.replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+searchDescription+'">');
const iconHead=[
 '<link rel="icon" href="/favicon.svg" type="image/svg+xml" sizes="any">',
 '<link rel="icon" href="/favicon.ico" sizes="48x48">',
 '<link rel="icon" href="/favicon-96x96.png" type="image/png" sizes="96x96">',
 '<link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180">',
 '<link rel="manifest" href="/site.webmanifest">'
].join('\n');
site=site.replace(/<link rel="icon" href="data:[^"]*">/,'');
site=site.replace('</head>',[
 '<link rel="canonical" href="'+homepage+'">',
 '<meta property="og:type" content="website">',
 '<meta property="og:site_name" content="Animated Xmas Cards">',
 '<meta property="og:url" content="'+homepage+'">',
 '<meta property="og:title" content="'+ogTitle+'">',
 '<meta property="og:description" content="'+seoDescription+'">',
 '<meta property="og:image" content="'+ogImage+'">',
 '<meta property="og:image:width" content="1200">',
 '<meta property="og:image:height" content="630">',
 '<meta property="og:image:alt" content="Three illustrated Christmas cards in a red envelope, with a rabbit between a puppy and a sheep">',
 '<meta name="twitter:card" content="summary_large_image">',
 '<meta name="twitter:title" content="'+ogTitle+'">',
 '<meta name="twitter:description" content="'+seoDescription+'">',
 '<meta name="twitter:image" content="'+ogImage+'">',
 '<meta name="twitter:image:alt" content="Three illustrated Christmas cards in a red envelope, with a rabbit between a puppy and a sheep">',
 '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':[{'@type':'WebSite',name:'Animated Xmas Cards',alternateName:'AnimatedXmasCards.com',url:homepage,inLanguage:'en'},{'@type':'Organization',name:'Animated Xmas Cards',url:homepage,logo:homepage+'icon-512.png',contactPoint:{'@type':'ContactPoint',contactType:'support',url:homepage+'contact/'}},schema,seo.itemList,{
  '@type':'FAQPage',mainEntity:homeGuide.faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))
 }].map(({ '@context': _context,...entry })=>entry)})+'</script>',
 '<script>if(/^#card=[A-Za-z0-9_-]+$/.test(location.hash))document.documentElement.setAttribute("data-ax-unwrapping","");</script>',
 '<style>'+read('home-guide.css')+read('card-films.css')+read('guide-postcards.css')+read('post-office-motion.css')+read('recipient-rack.css')+read('delivery-polish.css')+read('site-footer.css')+'</style>',
 '<style>#screen-hero .site-note{grid-column:1/-1;justify-self:center;text-align:center;color:#fff4dc;padding:14px 4px;font:14px/1.45 system-ui}#screen-hero .site-note a,#screen-unwrap .own-card{text-decoration:underline;text-underline-offset:3px;color:#f3d99a}#screen-unwrap .own-card{display:block;text-align:center;margin:14px auto 0;font:600 15px/1.45 system-ui}#screen-unwrap.locked .own-card{display:none}</style>',
 '</head>'
].join('\n'));
const footerAnchor='</section>\n<section id="screen-result"';
assert(site.includes(footerAnchor));
site=site.replace('<small>North Pole Post</small>\n <h1>Christmas<br><span>Blind Box</span></h1>','<small>North Pole Post</small>\n <h1>Free Animated<br><span>Christmas Cards</span></h1>');
site=site.replace('<section id="screen-hero" class="screen-enter">','<span id="card-maker"></span><section id="screen-hero" class="screen-enter">');
const mainEnd='  </main>';
assert(site.includes(mainEnd));
site=site.replace(mainEnd,homeGuide.body+'\n'+mainEnd);
site=site.replace('function showScreen(name,opening=false) {','function showScreen(name,opening=false) {\n document.documentElement.toggleAttribute("data-ax-unwrapping",name!=="hero");');
// Keep legacy edition=pearl links, but route new editing to a visible cover.
const pearlSample=pairs.findIndex(cover=>cover.image===131);
const samplePairs=(entries)=>Object.fromEntries(Object.entries(entries).map(([key,image])=>{
 const index=pairs.findIndex(cover=>cover.image===image);
 assert(index>=0,'Missing homepage sample cover: '+key);
 return [key,[pairs[index].id,index]];
}));
const rackSamples=samplePairs(homeGuide.rackCovers);
assert.equal(new Set(Object.values(rackSamples).map(([scene])=>scene)).size,Object.keys(rackSamples).length,
 'Each recipient needs a different card illustration');
const showcaseSamples=samplePairs(homeGuide.sampleCovers);
assert(pearlSample>=0);
const initCTA="byId('btn-hero-create')?.addEventListener('click', () => beginCard());";
assert(site.includes(initCTA));
site=site.replace(initCTA,()=>initCTA+`
      const editionSamples=${json(occasionPages.openingPresets)};
      ${read('gallery-entry.js')}
      const guidePresets=${JSON.stringify(homeGuide.payload)};
      const rackSamples=${JSON.stringify(rackSamples)};
      const showcaseSamples=${JSON.stringify(showcaseSamples)};
      const galleryPrints=${json(jacketLookup)};
      function openGuidePreset(key,edition=null) {
        if(!Object.hasOwn(guidePresets,key)||!Object.hasOwn(ROLES,key)) return;
        let choice=guidePresets[key];
        resetMaker();
        drawStationery();
        loadRoleTemplate(key,0,true);
        if(Object.hasOwn(galleryPrints,edition)){
          state.classic=false;pairArtwork(...galleryPrints[edition]);
        }
        else if(edition==='pearl'&&key==='crush')pairArtwork(${pairs[pearlSample].id},${pearlSample});
        else if(edition==='sample'&&Object.hasOwn(showcaseSamples,key)){
          const [scene,index]=showcaseSamples[key];
          state.classic=false;pairArtwork(scene,index);
          choice=localNote(sceneNotes.get(scene)[0]);
        }
        else if((edition==='rack'||edition==='rack-alternate')&&Object.hasOwn(rackSamples,key)){state.classic=false;pairArtwork(...rackSamples[key]);}
        else pairArtwork(presetArt[key]);
        if(edition==='rack-alternate'&&(key==='santa'||key==='self')){
          const alternate=recipientWishPresets[key][1];
          choice={message:alternate.message[activeLanguage]||alternate.message.en,emojis:alternate.emojis};
        }
        // Localize only a known homepage preset, not user text or arbitrary incoming links.
        const previewPhrase='“'+choice.message+'”';
        const localizedPreview=uiPhrase(previewPhrase);
        if(localizedPreview!==previewPhrase)choice={...choice,message:localizedPreview.slice(1,-1)};
        matchedMessages.set(choice.message,design);
        state.message=choice.message; state.emojis=fillCardEmojis(choice.emojis,choice.message); state.ref='';
        if(Object.hasOwn(galleryPrints,edition))startSelectedPrint();
        else {showScreen('result');beginCard()}
      }
      byId('ax-home-guide').addEventListener('click', event=>{
        const alternate=event.target.closest('[data-rack-alternate]');
        if(alternate){openGuidePreset(alternate.dataset.rackAlternate,'rack-alternate');return;}
        const preset=event.target.closest('[data-select-recipient]');
        if(preset) openGuidePreset(preset.dataset.selectRecipient,preset.closest('[data-rack-card]')?'rack':null);
        if(event.target.closest('[data-ax-start]')){ event.preventDefault(); openGuidePreset(Object.hasOwn(guidePresets,state.role)?state.role:'bestie'); }
      });
`);
const ideaPaths=Object.fromEntries(Object.entries(seo.p).map(([key,page])=>[key,page.path]));
const ideaRecipients={
 crush:'your crush',bestie:'your best friend',lover:'your partner',coworker:'coworkers',
 mom:'Mom',dad:'Dad',sibling:'your sibling',family:'the whole family'
};
site=site.replace(/(<button class="ax-tpl-btn" type="button" data-select-recipient="([^"]+)"[^>]*>.*?<\/button>)/g,(_,button,key)=>Object.hasOwn(ideaPaths,key)?button+'<a class="ax-idea-link" href="'+ideaPaths[key]+'">Christmas card ideas for '+ideaRecipients[key]+'</a>':button+'<button type="button" class="ax-idea-link" data-rack-alternate="'+key+'">Another wish</button>');
site=site.replace(/(<section id="faq"[^>]*><div class="ax-head">)<p class="ax-eyebrow">FAQ<\/p>/,'$1');
const presetNotes=Object.fromEntries(Object.values(seo.p).map(({key,examples})=>[key,examples]));
const fromUrl=`{
 const q=new URLSearchParams(location.search),key=q.get('preset'),note=q.get('note')||'';
 const collection=q.get('collection'),group=editionSamples,example=q.get('example')||'0';
 const prints=${json(catalog.printChoices)},paper=q.get('print')||'0';
 const pick=Object.hasOwn(group,collection)&&/^(0|[1-9][0-9]?)$/.test(example)?group[collection][Number(example)]:null;
 if(pick&&!location.hash.startsWith('#card=')){
  resetMaker();drawStationery();
  loadRoleTemplate(pick.role,0,true);
  const choices=prints[collection];
  const choice=/^[0-9]$/.test(paper)&&choices[Number(paper)]||choices[0];
  state.classic=false;pairArtwork(...choice);
  const sample=localEdition(pick);
  state.editionNote=sample;
  state.message=sample.message;state.emojis=[...sample.emojis];state.emojiManual=false;state.ref='';
  state.occasion=pick.occasion;scratchMode=pick.scratch;
  state.recipient=sample.to;
  state.sender=sample.from;
  startSelectedPrint();
 }else if(!location.hash.startsWith('#card=')&&Object.hasOwn(guidePresets,key)){
   const table=${json(presetNotes)};
   const seasonal=note.startsWith('s')?seasonalMessages[Number(note.slice(1))]:null;
   const text=seasonal?.keys.includes(key)?seasonal.message:/^[0-7]$/.test(note)?table[key]?.[Number(note)]:'';
   if(text)guidePresets[key]={...guidePresets[key],message:text,emojis:seasonal?.emojis||guidePresets[key].emojis};
   openGuidePreset(key,q.get('edition'));
 }
}`;
const initialScreen="showScreen('hero');";
const finalHero=site.lastIndexOf(initialScreen);
assert(finalHero>=0);
site=site.slice(0,finalHero+initialScreen.length)+'\n'+fromUrl+site.slice(finalHero+initialScreen.length);
const firstCoverAlt={
 127:'Sleeping puppy curled up in a red Christmas stocking',
 134:'Fluffy sheep wrapped in colorful Christmas lights',
 131:'White rabbit with a red bow in a snowy Christmas forest'
};
let coverSlot=0;
site=site.replace(/<img class="mini" alt="" draggable="false">/g,()=>{
 const i=heroCoverGroups[0][coverSlot++],p=pairs[i];
 return '<img class="mini" alt="'+seo.e(firstCoverAlt[p.image]||p.name+' Christmas card cover')+'" draggable="false" src="/art/'+p.image+'.webp" width="537" height="716" fetchpriority="high" decoding="async">';
});
// Keep the shareable offline template free of website navigation.
const heroPrefs='<div id="hero-preferences"></div>';
assert(site.includes(heroPrefs));
site=site.replace(/<header class="hero-header">[\s\S]*?<\/header>/,
 '<header class="hero-header">'+siteFrame.frame('/christmas-cards/',heroPrefs)+'</header>');
site=site.replace(/<meta name="gift" content="">/,'').replace("const includedCard=gift.content;gift.content='';","const includedCard=gift?.content||'';if(gift)gift.content='';");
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
const guideDictionary=Object.fromEntries(read("guide-translations.txt").trim().split(/\r?\n/).map(line=>{const [key,...labels]=line.split("|");return [key,labels]}));
const recipientWishPresets=require('./src/recipient-wish-presets.json');
const wishLocales=['en','zh-CN','ja','es'];
const secretWishCards=require('./src/secret-wish-cards.json');
assert.deepEqual(Object.keys(secretWishCards).sort(),['crush','lover']);
const secretRefs=new Set();
for(const [role,pool] of Object.entries(secretWishCards)){
 assert.equal(pool.length,role==='crush'?3:2);
 for(const card of pool){
  assert(wishLocales.every(lang=>card.message[lang]?.length<=350&&card.message[lang].trim()));
  assert(card.emojis.length>=5&&card.emojis.length<=10&&sceneIds.includes(card.deck));
  assert(/^SECRET CARD · 0(?:09|10|11|12|13)$/.test(card.ref)&&!secretRefs.has(card.ref));
  secretRefs.add(card.ref);
 }
}
const presetIds=new Set();
for(const [role,choices] of Object.entries(recipientWishPresets)){
 assert.equal(choices.length,['santa','self','galpal','child'].includes(role)?2:role==='family'?7:role==='bestie'?9:8);
 for(const {id,title,message,emojis} of choices){
  assert(!presetIds.has(id)&&id.endsWith('-'+role));
  presetIds.add(id);
  assert(wishLocales.every(lang=>title[lang]&&message[lang]?.length<=350&&message[lang].trim()));
  assert(emojis.length>=5&&emojis.length<=10);
 }
}
const localeData=[
 'const recipientWishPresets='+json(recipientWishPresets)+';',
 'const secretWishCards='+json(secretWishCards)+';',
 'const uiLocaleIndex='+JSON.stringify({en:-1,'zh-CN':0,ja:1,es:2})+';',
 'const uiDictionary='+JSON.stringify({...languageMode.dict,...guideDictionary,...translatedClues}).replaceAll('<','\\u003c')+';',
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
for(const name of ['hero','result','builder']){
 const start='<div id="'+name+'-preferences">';
 soundPatch(start+'</div>',start+headerSound+'</div>');
}
const unwrapRegion=/(<section id="screen-unwrap"[^>]*>)/;
assert(unwrapRegion.test(site));
site=site.replace(unwrapRegion,(_,start)=>start+'<div class="xmas-settings">'+soundToggle+'</div>');
const folioSound=headerSound.replace('class="xmas-sfx hero-sound"','id="folio-sound" class="xmas-sfx" aria-label="Sound effects"').replace('<span>Sound effects</span>','');
soundPatch('<div class="folio-aura" aria-hidden="true"></div>','<div class="folio-aura" aria-hidden="true"></div>'+folioSound);
soundPatch('turn.onclick=finish;', "turn.onclick=e=>{xmasSfx.play('envelope',e);if(musical&&e.isTrusted)christmasMusic.open(e);finish()};");
soundPatch('pointer=e.pointerId;drawing=true;lastPt=null;', 'xmasSfx.prepare(e);pointer=e.pointerId;drawing=true;lastPt=null;');
soundPatch('if(drawing && e.pointerId===pointer)scratchAt(getPoint(e));',
 "if(drawing && e.pointerId===pointer){const point=getPoint(e);if(lastPt&&Math.hypot(point.x-lastPt.x,point.y-lastPt.y)>2)xmasSfx.play('scratch',e);scratchAt(point);}");
soundPatch('activeId=e.pointerId;last=null;', 'if(!useFlame)xmasSfx.prepare(e);activeId=e.pointerId;last=null;');
soundPatch("if(activeId===e.pointerId||(useFlame&&e.pointerType==='mouse'&&activeId===null))move(e);",
 "if(activeId===e.pointerId||(useFlame&&e.pointerType==='mouse'&&activeId===null)){const point=pt(e);if(!useFlame&&last&&Math.hypot(point.x-last.x,point.y-last.y)>2)xmasSfx.play('scratch',e);move(e);}");
site=site.replace('</head>','<style>.xmas-settings{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:7px}#screen-hero .xmas-settings{margin-bottom:11px}.xmas-sfx{appearance:none;border:1px solid #c9a667;border-radius:9px;padding:5px 9px;min-height:32px;background:#102f28;color:#fff5dc;font:600 13px/1.2 system-ui;cursor:pointer}.xmas-sfx:before{content:"🔊";margin-right:5px}.xmas-sfx[data-enabled=false]:before{content:"🔇"}.xmas-sfx:focus-visible{outline:2px solid #e9ce96;outline-offset:2px}.folio-btns{flex-wrap:wrap}</style></head>');
return site;
}
// Keep the envelope ink stable when tuning the separate carton palette.
const heroEnvelopeInk='#a43a2c';
const withToolbar=page=>page.replace('</head>','<style>'+read('hero-toolbar.css').replace('HERO_ENVELOPE_INK',heroEnvelopeInk)+read('result-controls.css')+read('card-editor.css')+read('emoji-flight.css')+read('voice-card.css')+read('unbox-flow.css')+read('share-opening.css')+read('card-guide.css')+read('control-feedback.css')+read('desk-tokens.css').replace(/@font-face\{[^}]+\}/g,'')+read('creator-workspace.css')+read('set-delivery.css')+'</style></head>');
site=withToolbar(withSound(site));
const forestScript=read('winter-forest.js'),forestCss=read('winter-forest.css');
new vm.Script(forestScript);
const offline=withToolbar(withSound(withMeaningQuiz(withLanguages(withSeasonalPool(raw)))))
 .replace('</head>','<style>'+forestCss+'</style></head>')
 .replace('</body>','<script>'+forestScript+'</script></body>');
for(const m of offline.matchAll(/<script(\s.*?)?>([\s\S]*?)<\/script>/g))new vm.Script(m[2]);
fs.writeFileSync(output+'card-source.txt',offline);
// Keep the repository-root HTML as the historical standalone snapshot.
const unwrapAnchor='<div id="unwrap-back-edit-wrap"';
assert(site.includes(unwrapAnchor));
site=site.replace(unwrapAnchor,'<a class="own-card" href="/">Create your own free card →</a>\n      '+unwrapAnchor);
fs.cpSync('public',output,{recursive:true});
// Use the existing animal preview, without changing any public share URL.
fs.copyFileSync(output+'animated-xmas-rabbit-share.jpg',output+'animated-xmas-share.jpg');
fs.copyFileSync(output+'animated-xmas-rabbit-share.jpg',output+'gameplay/box.jpg');
// Keep the existing watch URL, but use a recording without the retired character.
fs.copyFileSync(output+'gameplay/envelope-illustrated.mp4',output+'gameplay/box-demo-clear.mp4');
const postDir=output+'emoji-connect/';
// Only mapped covers can use the interactive recipient engine. Keep older art
// IDs valid for the simple printed-card fallback rather than dropping letters.
const postCatalog=postDir+'catalog.mjs';
const postCatalogSource=fs.readFileSync(postCatalog,'utf8');
const postAllowed=JSON.parse(postCatalogSource.match(/export const allCards=(\[[^;]+\]);/)[1]);
const postDefaults=JSON.parse(postCatalogSource.match(/export const cards=(\[[^;]+\]);/)[1]);
const postViewerIds=pairs.map(p=>p.image);
const postSelectableIds=activePairs.map(p=>p.image);
assert(postViewerIds.every(id=>postAllowed.includes(id)),'Every recipient cover must be allowed in Emoji Post');
assert(postDefaults.every(id=>postViewerIds.includes(id)),'Every default Emoji Post cover must render interactively');
assert(/export const viewerCards=\[[^;]+\];/.test(postCatalogSource),'Missing Emoji Post viewer list marker');
fs.writeFileSync(postCatalog,postCatalogSource.replace(/export const viewerCards=\[[^;]+\];/,'export const viewerCards='+JSON.stringify(postViewerIds)+';').replace(/export const selectableCards=\[[^;]+\];/,'export const selectableCards='+JSON.stringify(postSelectableIds)+';'));

fs.writeFileSync(postDir+'globe.js',read('emoji-globe.js')+'\nexport {flyEmoji};\n');
// Ship the postal UI as a consistent release graph. Keep historical plain
// paths for existing tabs, while new pages refer to one content-addressed set.
const postFiles=[...fs.readdirSync('public/emoji-connect').filter(name=>/\.mjs$/.test(name)),'globe.js','post.css'].sort();
const postHash=createHash('sha256');
for(const name of postFiles){postHash.update(name+'\0');postHash.update(fs.readFileSync(postDir+name));}
const postRelease=postHash.digest('hex').slice(0,14);
const postNames=Object.fromEntries(postFiles.map(name=>[name,name.replace(/(\.(?:m?js|css))$/,'.'+postRelease+'$1')]));
for(const name of postFiles){
 const source=fs.readFileSync(postDir+name,'utf8');
 const versioned=source.replace(/(from\s+['"]\.\/)([\w.-]+)(['"])/g,(match,lead,file,quote)=>postNames[file]?lead+postNames[file]+quote:match);
 fs.writeFileSync(postDir+postNames[name],versioned);
}
function readFileForPost(){
 return fs.readFileSync(postDir+'index.html','utf8')
  .replace(/<header>.*?(<div class="settings">[\s\S]*?)<\/header>/,(_,controls)=>
   '<header class="frame-post">'+siteFrame.frame('/emoji-connect/',controls).replace('class="frame-brand"','class="frame-brand brand"')+'</header>')
  .replace('</head>',theme.init+frameAssets+'</head>')
  .replace('href="./post.css"','href="./'+postNames['post.css']+'"')
  .replace('src="./post.mjs"','src="./'+postNames['post.mjs']+'"');
}

site=site.replace("const originalDocument='<!DOCTYPE html>\\n'+document.documentElement.outerHTML;",'let originalDocument=null;');
assert(site.includes('let originalDocument=null;'));
site=site.replace('function downloadInteractiveCard(data,filename){','async function downloadInteractiveCard(data,filename){');
site=site.replace(' const html=originalDocument.replace(',` const payload=encodePayload(data);
 if(!originalDocument){
   try{
    const control=document.querySelector('.offlineGift');
    if(control){control.disabled=true;control.textContent='Preparing…'}
    const response=await fetch('/card-source.txt',{credentials:'same-origin'});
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
const writeHash=(name,ext,data)=>{
 const hash=createHash('sha256').update(data).digest('hex').slice(0,14);
 const file='assets/'+name+'.'+hash+'.'+ext;fs.mkdirSync(output+'assets',{recursive:true});
 fs.writeFileSync(output+file,data);return '/'+file;
};
// Editions may share prints within one series, but never across series.
const boxGroups=boxSeries.filter(s=>!['Little Yellow','Little Cow'].includes(s.name)).map(({hero,prints,...design})=>{
 const ids=prints.map(image=>pairs.findIndex(pair=>pair.image===image));
 assert(ids.length>=6 && new Set(ids).size===ids.length && ids.every(i=>i>=0));
 assert(prints.includes(hero));
 return {...design,hero:ids[prints.indexOf(hero)],ids};
});
const printsBySeries=new Map();
for(const {name,ids} of boxGroups){
 if(!printsBySeries.has(name)) printsBySeries.set(name,new Set());
 for(const id of ids) printsBySeries.get(name).add(id);
}
assert.deepEqual([...printsBySeries.values()].flatMap(ids=>[...ids]).sort((a,b)=>a-b),activeCoverIndices);
const boxModule=writeHash('holiday-box','js',read('box-scene.js')+'\n'+read('holiday-box.js'));
site=site.replace('<div class="mail">','<div id="collection-slot"></div><div class="mail">')
 .replace('<section id="screen-hero" class="screen-enter">',tag=>tag+'<script>'+read('hero-split.js')+'</script>')
 .replace("function openBlindBox(avoidCurrentRole,event,preferredRole){","function openBlindBox(avoidCurrentRole,event,preferredRole){\n if(!isUnboxing&&!screenHero.classList.contains('hidden'))measureHero('single');")
 .replace("function beginCard(recipientRole=null){","function beginCard(recipientRole=null){\n if(!recipientRole)measureHero('edit');")
 .replace('function showScreen(name,opening=false) {','function showScreen(name,opening=false) {\n if(name!=="hero")closeCollection();else if(screenHero.hasAttribute("data-boxes"))setTimeout(showCollection,0);')
 .replace('</head>',()=>'<style>'+read('holiday-box.css')+'</style></head>')
 .replace(initCTA,()=>initCTA+'\n'+read('hero-metrics.js')+'\n'+read('set-delivery.js')+'\n'+read('box-entry.js').replace('BOX_MODULE',boxModule).replace('BOX_GROUPS',json(boxGroups)));
assert(site.includes('id="collection-slot"')&&site.includes(boxModule));
fs.writeFileSync(output+'site.webmanifest',JSON.stringify({
 name:'Animated Xmas Cards',short_name:'Animated Xmas Cards',start_url:'/',display:'standalone',
 theme_color:'#102d27',background_color:'#102d27',
 icons:[...[192,512].map(size=>({src:'/icon-'+size+'.png',sizes:size+'x'+size,type:'image/png'})),{src:'/favicon.svg',sizes:'any',type:'image/svg+xml'}]
}));
const legal={
 privacy:'Learn how Animated Xmas Cards card links work, why photos stay out of links, and how to share a PNG instead when you want to include a photo.',
 terms:'Read the terms for making and sharing Animated Xmas Cards Christmas Post cards, including personal use, respectful sharing, and external services.',
 contact:'Get in touch with Animated Xmas Cards about Christmas Post. Send feedback, report a browser issue, or ask how to create and share a holiday card.'
};
for(const [route,description] of Object.entries(legal)){
 const path=output+route+'/index.html';
 let html=fs.readFileSync(path,'utf8');
 html=html.replace(/<meta name="description"[^>]*>/g,'').replace('<title>','<meta name="description" content="'+seo.e(description)+'"><title>').replace(' | Animated Xmas Cards Christmas Post</title>',' | Animated Xmas Cards</title>');
 fs.writeFileSync(path,html.replace('</main>',' <a href="/about/">About Animated Xmas Cards</a></main>'));
}
const tourScript=read('post-office-motion.js')+'\n'+read('recipient-rack.js')+'\n'+read('card-films.js');
new vm.Script(tourScript);
site=site.replace('</head>','<script defer src="'+writeHash('post-office-motion','js',tourScript)+'"></script></head>');
const themeScript=writeHash('site-theme','js',read('site-theme.js'));
const themeTag='<script defer src="'+themeScript+'"></script>';
const deskCSS=read('desk-tokens.css') .replace('STUDIO_ROMAN',writeHash('cormorant-garamond-latin-600-normal','woff2',fs.readFileSync('src/fonts/cormorant/cormorant-garamond-latin-600-normal.woff2')))
 .replace('STUDIO_ITALIC',writeHash('cormorant-garamond-latin-500-italic','woff2',fs.readFileSync('src/fonts/cormorant/cormorant-garamond-latin-500-italic.woff2')));
// A shared, static region table. No runtime dependency on a calendar service.
const worldData=require('./src/world/us.cjs');
const editionRoutes=Object.fromEntries(require('./src/holidays/calendar.cjs').events.map(e=>[e.id,e.path]));
const worldSource='const HolidayRegions=(()=>{\n'+read('world/calendar.js')+'\n'+read('world/region.js')
 .replace('/* COUNTRY_DATES */{}',()=>json(worldData))
 .replace('/* COUNTRY_ZONES */{}',()=>json(require('./src/world/regions.json')))
 .replace('/* EDITION_ROUTES */{}',()=>json(editionRoutes))+'\n})();';
const worldCardsSource='const WorldCards=(()=>{\n'+read('world/postage.js')+'\n'+read('world/scenery.js')+'\n'+read('world/wishes.js')+
 '\nconst cutSheets='+json(require('./src/holidays/paper.cjs').sceneSheets)+';\n'+
 'const calendarSheets='+json(require('./src/holidays/paper.cjs').calendarSheets)+';\n'+
 'registerSheets();\n'+
 'const oldSheets='+json(require('./src/holidays/paper.cjs').changedScenes)+';\n'+
 'return {artwork,cover,designs,printCover,scene,category,wish,postmark,backdrop,landscapes,scenery,originalScene,originalPaper:item=>oldSheets[originalScene(item)]||cutSheets[originalScene(item)],paper:item=>cutSheets[scene(item)]};\n})();';
new vm.Script(worldSource);
new vm.Script(worldCardsSource);
const worldScript=writeHash('calendar-regions','js',worldSource);
const worldCardsScript=writeHash('world-cards','js',worldCardsSource);
const worldCardsTag='<script defer src="'+worldCardsScript+'"></script>';
const frameCss=writeHash('site-frame','css',deskCSS+read('site-colors.css')+read('site-frame.css')+read('collection-surfaces.css')+read('card-finder.css')+read('world/picker.css'));
const finderIndex=require('./src/card-finder.cjs').index(siteFrame.finderLinks);
const frameSource=read('world/picker.js')+'\n'+read('site-frame.js').replace('/* FRAME_LABELS */{}',JSON.stringify(siteFrame.translations))
 .replace('/* FRAME_DATES */{}',json(Object.fromEntries(Object.entries(editionRoutes).map(([k,v])=>[v,k]))))
 .replace('/* FRAME_PRINTS */[]',JSON.stringify([...catalog.hero,...catalog.selection,...catalog.archived].map(c=>c.id)))
 +'\n'+read('card-finder.js').replace('/* CARD_INDEX */{}',()=>json(finderIndex));
new vm.Script(frameSource);
const frameJs=writeHash('site-frame','js',frameSource);
const frameAssets='<link rel="stylesheet" href="'+frameCss+'"><script defer src="'+worldScript+'"></script>'+worldCardsTag+'<script defer src="'+frameJs+'"></script>';
const deskScript=['(()=>{',read('world/letter.js'),read('world/directory.js'),read('world/desk.js'),'})();'].join('\n');
new vm.Script(deskScript);
const landscapeCss=read('world/landscape.css').replace('/* DECKLE */',require('./src/world/scenery.cjs').deckle());
const worldDesk='<link rel="stylesheet" href="'+writeHash('world-desk','css',read('world/cover.css')+landscapeCss+read('world/desk.css'))+
 '"><script defer src="'+writeHash('world-desk','js',deskScript)+'"></script>';
const themedPage=html=>html.replace('</head>',themeTag+(html.includes('id="site-frame"')?frameAssets:'')+
 (html.includes('<main id="calendar">')?worldDesk:'')+'</head>');
fs.writeFileSync(postDir+'index.html',readFileForPost());
const rewriteHomeTheme=html=>themedPage(html.replace('</head>','<style>'+read('site-theme.css')+'</style></head>')
 .replace(/(<meta charset="[^"]+"[^>]*>)/i,'$1'+theme.init)
 .replace(/(<div id="hero-preferences"><button\b[\s\S]*?<\/button>)/,'$1'+theme.button));
const penFont=writeHash('type','woff2',fs.readFileSync('src/fonts/great-vibes.ttf'));
const guideFont='@font-face{font-family:Pen;font-display:swap;src:url('+penFont+')}';
const contentCss=writeHash('guides','css',read('seo-pages.css')+guideFont+read('guide-postcards.css')+read('delivery-polish.css')+read('site-footer.css')+read('crush-folio.css')+read('inner-pages.css')+read('site-theme.css'));
for(const page of seo.pages){
 const dir=output+page.path.slice(1);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+'index.html',themedPage(seo.render(page,seasonalMessages,contentCss)));
}
const whatsApp=require('./src/whatsapp-page.cjs');
const whatsAppDir=output+whatsApp.path.slice(1);
fs.mkdirSync(whatsAppDir,{recursive:true});
fs.writeFileSync(whatsAppDir+'index.html',themedPage(whatsApp.render(contentCss)));
// Load the stationery styles and interactions only on the four collection pages.
const occasionJs=read('occasion-pages.js');
new vm.Script(occasionJs);
const occasionAssets={
 css:writeHash('occasion','css',read('occasion-pages.css')
  .replace('KALAM_FONT',writeHash('type','woff2',fs.readFileSync('src/fonts/kalam.ttf')))
  .replace('DISPLAY_FONT',writeHash('cormorant-garamond-latin-600-normal','woff2',fs.readFileSync('src/fonts/cormorant/cormorant-garamond-latin-600-normal.woff2')))),
 js:writeHash('occasion','js',occasionJs)
};
const newYearGame=require('./src/new-year-choice.cjs');
const newYearGameJs=read('new-year-choice.js');new vm.Script(newYearGameJs);
const newYearAssets={...occasionAssets,gameJs:writeHash('new-year-choice','js',newYearGameJs),gameCss:writeHash('new-year-choice','css',read('new-year-choice.css'))};
const otherOccasions=occasionPages.pages.filter(p=>p.key!=='new-year');
for(const page of otherOccasions){
 const dir=output+page.path.slice(1);fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(dir+'index.html',themedPage(occasionPages.render(page,contentCss,occasionAssets)));
}
const quizReceive=output+'new-year-card/';fs.mkdirSync(quizReceive,{recursive:true});fs.writeFileSync(quizReceive+'index.html',newYearGame.receivePage(newYearAssets));
const lunar=require('./src/lunar-post.cjs');
const lunarJS=read('lunar-art.js')+'\n'+read('lunar-post.js');
new vm.Script(lunarJS);
const lunarAssets={...occasionAssets,paper:writeHash('lunar-post','css',read('lunar-post.css')),ink:writeHash('lunar-post','js',lunarJS)};
const lunarDir=output+lunar.path.slice(1);
fs.mkdirSync(lunarDir,{recursive:true});
fs.writeFileSync(lunarDir+'index.html',lunar.redirect());
const watchPilot=require('./src/watch-pilot.cjs');
for(const page of watchPilot.videos){
 const watchOutput=output+page.path.slice(1);
 fs.mkdirSync(watchOutput,{recursive:true});
 fs.writeFileSync(watchOutput+'index.html',themedPage(watchPilot.render(page,contentCss)));
}
const motionCode=read('guide-motion.js');
new vm.Script(motionCode);
const motionJs=writeHash('guide-motion','js',motionCode);
site=site.replace('</head>','<script defer src="'+motionJs+'"></script></head>');
const practiceJs=writeHash('emoji-practice','js',read('guide-practice.js').replace('/* @guide-practice */[]',()=>json(playGuides.practice)));
new vm.Script(fs.readFileSync(output+practiceJs.slice(1),'utf8'));
for(const page of playGuides.pages){
 const dir=output+page.path.slice(1);fs.mkdirSync(dir,{recursive:true});
 let guideHtml=playGuides.render(page,contentCss,practiceJs,motionJs);
 const watch=watchPilot.videos.find(entry=>entry.guide===page.path);
 if(watch){
  const marker=/<h2 id="steps">[^<]+<\/h2>/;
  assert(marker.test(guideHtml));
  guideHtml=guideHtml.replace(marker,heading=>heading+'<p><a href="'+watch.path+'">Watch the '+seo.e(watch.label)+'</a></p>');
 }
 fs.writeFileSync(dir+'index.html',themedPage(guideHtml));
}
fs.mkdirSync(output+'about',{recursive:true});
const aboutBread={'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:homepage},{'@type':'ListItem',position:2,name:'About Animated Xmas Cards',item:homepage+'about/'}]};
const aboutBody=`<h1>About Animated Xmas Cards</h1>
<p>Christmas Post is our animated Christmas card maker. It is free and runs in your browser. We wanted a holiday message to feel like finding a little illustrated letter in the mail, rather than another notification. The envelope and the card are part of the experience: you draw a surprise, choose a wish, then give someone a moment to open.</p>
<h2>What you can make here</h2><p>Start with Draw a Card for a surprise, or Make a card to choose your own message. The postcard rack has greetings for friends, family, partners and more. Each sample is a starting point, not a fixed message. Edit the wish, signature and emojis to make it sound like you. Optional scratch-off foil and an emoji clue create a reveal; a Talking Letter can read the wish aloud where supported.</p>
<p>These are real interactive webpages, not just videos. Send the complete link by text, WhatsApp or another messaging app. Your recipient can open it in their browser without creating an account. For an offline copy, use the card file option; for a still image or a cover with your own photo, choose Save PNG.</p>
<h2>How we handle your message</h2><p>The interactive card is encoded into the share link, not held in a user profile. An uploaded photo stays on your device and is not part of that link. Anyone with a copy of the link can open it; it is not private or password-protected. Save a copy if you want to keep the card. See our <a href="/privacy/">privacy and card link explanation</a> before sharing sensitive information.</p>
<h2>Find the right guide</h2><p>New here? Start with the <a href="/guides/christmas-blind-box/">blind box guide</a>. For individual features, see the <a href="/guides/emoji-clues/">emoji clue guide</a> and <a href="/guides/talking-letter/">Talking Letter guide</a>. The <a href="/guides/sharing-help/">sharing guide</a> explains why photos do not travel in interactive links and how to fix an incomplete link.</p>
<h2>Feedback and credits</h2><p>Christmas Post is maintained as a free interactive greeting-card project. If you find a broken animation, outdated step or a card that does not open, use our <a href="/contact/">contact page</a>. Include your browser and the steps that led to the problem, but please leave private messages and full card links out of your report.</p>`;
fs.writeFileSync(output+'about/index.html',themedPage(seo.layout('/about/','About Animated Xmas Cards','Animated Xmas Cards is a free browser-based card maker. See how Christmas Post works, how card links handle photos, and where to get help.',utility('about',aboutBody),[aboutBread],contentCss,{crumb:'About'})));
const utilityPages={
 privacy:['Privacy and card links','Read what card links contain, how local exports work, and what the hosting service receives.'],
 terms:['Terms of use','Read the terms for making and sharing personal holiday cards.'],
 contact:['Contact Animated Xmas Cards','Contact Animated Xmas Cards for questions, bug reports, or feedback.']
};
for(const [key,[title,desc]] of Object.entries(utilityPages)){
 const file=output+key+'/index.html',path='/'+key+'/';
 const source=fs.readFileSync(file,'utf8'),copy=source.match(/<main>([\s\S]+?)<\/main>/)[1];
 const titleTag=source.match(/<title>([^<]+)<\/title>/)[1];
 const graph=[{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:homepage},{'@type':'ListItem',position:2,name:title,item:seo.origin+path}]}];
 fs.writeFileSync(file,themedPage(seo.layout(path,title,desc,utility(key,copy),graph,contentCss,{crumb:key[0].toUpperCase()+key.slice(1),titleTag})));
}
const snowfall=require('./src/snowfall.cjs');
const spring=require('./src/spring.cjs');
// Keep the shared folds, gift reader and locale handler in the same release.
// Use the editor's script order for both the source page and the hosted bundle.
{
 const dir=output+'spring-paper/studio/';
 const html=fs.readFileSync(dir+'index.html','utf8');
 const tag=/<script defer src="\.\/([\w-]+\.js)"><\/script>/g;
 const files=[...html.matchAll(tag)].map(match=>match[1]);
 assert(files.includes('fold-geometry.js')&&files.at(-1)==='studio.js');
 assert.equal(files.length,(html.match(/<script\b[^>]*\bsrc=/g)||[]).length);
 const bundle=files.map(file=>fs.readFileSync(dir+file,'utf8')+(file==='seasonal-patterns.js'?'\n;\n'+require('./src/holidays/paper.cjs').studioMetadata():'' )).join('\n;\n');
 new vm.Script(bundle);
 const url=writeHash('paper-studio','js',bundle);
 // The reader resolves the sender's dated holiday, even in another country
 // or when the card is reopened from the album in a different workshop.
 const studioDeps='<script defer data-calendar-only src="'+worldScript+'"></script>'+worldCardsTag+
  '<link rel="stylesheet" href="'+writeHash('world-cover','css',read('world/cover.css'))+'">';
 const deskTheme=writeHash('paper-theme','css',read('site-colors.css')+read('paper-theme.css'));
 const studio=html.replace(tag,'').replace('<!-- @editions -->','')
  .replace('<meta charset="utf-8">','$&'+theme.init)
  .replace('</head>','<link rel="stylesheet" href="'+deskTheme+'">'+studioDeps+'<script defer src="'+url+'"></script>\n</head>');
 fs.writeFileSync(dir+'index.html',studio);
}
const paperPages=spring.build(output,themedPage);
const chinesePage=output+lunar.destination.slice(1)+'index.html';
fs.writeFileSync(chinesePage,lunar.withReceiver(fs.readFileSync(chinesePage,'utf8'),lunarAssets));
const holidayPages=require('./src/holidays/index.cjs').build(output,{themedPage,read,writeHash,...newYearAssets});
const activities=require('./src/atelier.cjs').build(output,{themedPage,read,writeHash});
const indexed=[
 ...activities,
 {path:'/',lastmod:'2026-12-30',images:[...heroCoverGroups[0].map(i=>pairs[i].image),62,53]},
 {path:'/emoji-connect/',images:[131,127]},
 {path:snowfall.path,images:snowfall.images},
 {path:snowfall.weatherPath},
 {path:whatsApp.path,images:[whatsApp.art],lastmod:whatsApp.updated},
 ...paperPages,
 ...holidayPages,
 ...otherOccasions.map(p=>({path:p.path,images:p.prints.map(print=>print.art),lastmod:occasionPages.lastmod})),
 ...watchPilot.videos.map(watch=>({path:watch.path,watch})),
 ...[...seo.pages,...playGuides.pages].map(p=>({path:p.path,images:[shotPath(p.key)||p.art]})),
 ...['about','privacy','terms','contact'].map(s=>({path:'/'+s+'/'}))
];
fs.writeFileSync(output+'sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n'+indexed.map(({path,images,watch,lastmod})=>'<url><loc>'+seo.origin+path+'</loc>'+(lastmod?'<lastmod>'+lastmod+'</lastmod>':'')+(images||[]).map(n=>'<image:image><image:loc>'+homepage+(typeof n==='number'?'art/'+n+'.webp':n.slice(1))+'</image:loc></image:image>').join('')+(path==='/'?'<image:image><image:loc>'+ogImage+'</image:loc></image:image>':'')+(watch?watchPilot.sitemapXml(watch):'')+'</url>').join('\n')+'\n</urlset>');
fs.writeFileSync(output+'llms.txt','# Animated Xmas Cards\n\n> Free animated greeting cards for local holidays, cultural celebrations and family occasions. Choose a design, add your own wish and send a link. Christmas card links do not include local photos. Use PNG for photos.\n\n## Pages\n- [Free animated greeting cards for every celebration]('+homepage+')\n'+[{path:snowfall.weatherPath,title:snowfall.weatherTitle},whatsApp,...activities,...holidayPages,...otherOccasions,...seo.pages,...playGuides.pages].map(p=>'- ['+p.title+']('+seo.origin+p.path+')').join('\n')+'\n');
fs.appendFileSync(output+'llms.txt','\n## Paper Bloom\n'+spring.routes.map((route,i)=>'- ['+spring.heads[i]+']('+seo.origin+route+')').join('\n')+'\n');
const errorFile=output+'404.html';fs.writeFileSync(errorFile,themedPage(seo.layout('/404.html','Page not found','Find your way back to Animated Xmas Cards.',utility('missing','<h1>That page isn’t here.</h1><p>If you received a card, check that you opened the complete link.</p>'),[],contentCss,{noindex:true})));
site=site.replace('</head>','<style>.ax-idea-link{color:#edd08d;font-size:.88rem;text-underline-offset:.2em}</style></head>');
site=rewriteHomeTheme(site);
site=site.replace('</head>','<meta name="msvalidate.01" content="C8DBF8966258EA3E1F0A7A9C98870FCA"></head>');
const hostedMusic=writeHash('christmas-box','mp3',fs.readFileSync('src/christmas-box.mp3'));
const offlineMusicStart='const christmasMusic=createChristmasMusic([musicButton]);';
assert(site.includes(offlineMusicStart));
site=site.replace(offlineMusicStart,'const christmasMusic=createHostedChristmasMusic([musicButton],'+JSON.stringify(hostedMusic)+');');

const cssFont=new Map();
site=site.replace(/<style>([\s\S]*?)<\/style>/g,(_,css)=>{
 const hosted=css.replace(/url\((["']?)(data:font\/woff2;base64,([A-Za-z0-9+/=]+))\1\)/g,(_,q,url,b64)=>{
  if(!cssFont.has(url))cssFont.set(url,writeHash('type','woff2',Buffer.from(b64,'base64')));
  return 'url('+cssFont.get(url)+')';
 }).replace(/(@font-face\s*\{)/g,'$1font-display:swap;').replace(/(url\(["']?)art\//g,'$1/art/');
 return '<link rel="stylesheet" href="'+writeHash('card','css',hosted)+'">';
});
const onlineReadings=Object.fromEntries(Object.entries(require('./src/readings.json')).map(([text,[b64,levels]])=>[text,[writeHash('reading','mp3',Buffer.from(b64,'base64')),levels]]));
site=site.replace('const readings='+read('readings.json').trim()+';',()=> 'const readings='+json(onlineReadings)+';');
site=site.replace('new Audio(getAudioUrl(voiceText,clip))','new Audio(clip)');
site=site.replace('<h3>✦ SPELLBOUND POST ✦</h3>','');
// Root-relative hosted art works on the homepage and both recipient paths.
site=site.replace(/(["'])(art\/\d+\.webp)\1/g,(_tag,quote,file)=>quote+'/'+file+quote);
let nScript=0;
site=site.replace(/<script>([\s\S]*?)<\/script>/g,(tag,js)=>js.length<900?tag:'<script defer src="'+writeHash('card-'+ ++nScript,'js',js)+'"></script>');
site=site.replace(/<!--[\s\S]*?-->/g,'').replace(/^[ \t]+/gm,'').replace(/\n{2,}/g,'\n');
assert(Buffer.byteLength(site)<100*1024,'Hosted HTML size: '+Buffer.byteLength(site));
// The public homepage advertises a single stable PNG favicon to search crawlers.
const homeIconHead=iconHead.replace(/<link rel="icon" href="\/favicon\.(?:svg|ico)"[^>]*>/g,'');
assert.equal((homeIconHead.match(/<link rel="icon"[^>]*>/g)||[]).length,1,'Expected a single homepage favicon');
assert(homeIconHead.includes('<link rel="icon" href="/favicon-96x96.png"'),'Expected the homepage PNG favicon');
fs.writeFileSync(output+'index.html',site);
snowfall.build(output,{writeHash,hostedMusic,guideFont,themedPage});
// Only indexable landing pages get preview permission. Preserve the real 404's noindex.
const indexPreview='<meta name="robots" content="index, follow, max-image-preview:large">';
const addPageHead=(html,icons,preview=indexPreview)=>html.replace(/(<meta charset=[^>]+>)/i,'$1'+icons+preview);
for(const file of [...indexed.map(({path:route})=>output+route.slice(1)+'index.html'),errorFile]){
 const html=fs.readFileSync(file,'utf8');
 const preview=file===errorFile?'':indexPreview;
 assert(!/<link rel="(?:icon|manifest|apple-touch-icon)"/.test(html),file);
 assert.equal(/<meta name="robots"/.test(html),!preview,file);
 const icons=file===output+'index.html'?homeIconHead:iconHead;
 const withIcons=addPageHead(html,icons,preview);
 assert.notEqual(withIcons,html,file);
 fs.writeFileSync(file,withIcons);
}

const analyticsSrc=writeHash('site-analytics','js',read('site-analytics.js'));
const analyticsCss=writeHash('site-analytics','css',read('site-analytics.css'));
new vm.Script(read('site-analytics.js'));
for(const item of fs.readdirSync(output,{withFileTypes:true})){
 const file=item.isDirectory()?output+item.name+'/index.html':item.name==='index.html'?output+item.name:null;
 if(!file||file===lunarDir+'index.html'||!fs.existsSync(file)||item.name==='emoji-connect'||item.name==='new-year-card'||paperPages.some(p=>p.path==='/'+item.name+'/'))continue;
 const html=fs.readFileSync(file,'utf8');
 if(!html.includes('</head>'))continue;
 const tags='<meta name="referrer" content="no-referrer"><link rel="stylesheet" href="'+analyticsCss+'"><script defer src="'+analyticsSrc+'"></script>';
 fs.writeFileSync(file,html.replace('</head>',tags+'</head>'));
}

// Social preview variants are not indexable and are omitted from the sitemap.
const sharePreview = require('./share/rabbit.cjs');
const publicHome = fs.readFileSync(output + 'index.html', 'utf8');
const balletImage = 'animated-xmas-ballet-preview.jpg';
// Use a previously unseen image URL as well as a fresh card path: old
// messaging caches can key the preview HTML and the image independently.
fs.copyFileSync(output + 'animated-xmas-share.jpg', output + balletImage);
for (const [route, image, alt] of [
 ['c/', balletImage, 'Three illustrated Christmas cards in a red envelope, with a rabbit between a puppy and a sheep'],
 ['share/rabbit/', 'animated-xmas-rabbit-share.jpg', 'Three illustrated Christmas cards in a red envelope, with a rabbit between a puppy and a sheep']
]) {
 fs.mkdirSync(output + route, { recursive: true });
 fs.writeFileSync(output + route + 'index.html', sharePreview(publicHome, {
  url: homepage + route, image: homepage + image, alt
 }));
}

// AdSense ownership metadata is homepage-only and does not load advertisements.
fs.writeFileSync(output + 'index.html', publicHome.replace('</head>', '<meta name="google-adsense-account" content="ca-pub-2002349468679690"></head>'));
const forestTags='<link rel="stylesheet" href="'+writeHash('winter-forest','css',forestCss)+'"><script defer src="'+writeHash('winter-forest','js',forestScript)+'"></script>';
function addForest(dir){
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  const file=path.join(dir,entry.name);
  if(entry.isDirectory()&&[...holidayPages,...activities].some(p=>p.path==='/'+entry.name+'/'))continue;
  if(entry.isDirectory()&&['animated-new-year-cards','new-year-card','lunar-new-year-cards','spring-paper','chinese-new-year-cards','chinese-new-year-crafts','chinese-paper-cutting','easter-cards'].includes(entry.name))continue;
  if(entry.isDirectory())addForest(file);
  else if(entry.name.endsWith('.html')){
   const html=fs.readFileSync(file,'utf8');
   if(html.includes('</head>'))fs.writeFileSync(file,html.replace('</head>',forestTags+'</head>'));
  }
 }
}
addForest(output);

// January homepage takeover. The original maker is a full Christmas collection,
// while older /?preset, /?collection and /#card links remain compatible.
const oldHome=fs.readFileSync(output+'index.html','utf8');
const christmasPath='/christmas-cards/';
const christmasUrl=seo.origin+christmasPath;
const christmasPaper=require('./src/holidays/pages.cjs').editionStudio('christmas');
const paperBridge=writeHash('paper-language','js',fs.readFileSync('public/spring-paper/paper.js'));
let christmasHome=oldHome
 .replace('</head>', '<link rel="stylesheet" href="/spring-paper/occasion-bridge.css"><script defer src="'+paperBridge+'"></script></head>')
 .replace('</body>',christmasPaper+'</body>')
 .replace('<div class="hero-secondary">','<div class="hero-secondary"><button type="button" class="christmas-cut" data-fold-card>'+require('./src/studio-art.cjs').glyph('cut',17)+'<span lang="en">Fold &amp; cut</span><span lang="zh-CN">折剪贺卡</span></button>')
 .replace(/\n[ \t]+(?=<)/g,'\n')
 .replace('<link rel="canonical" href="'+homepage+'">','<link rel="canonical" href="'+christmasUrl+'">')
 .replace('<meta property="og:url" content="'+homepage+'">','<meta property="og:url" content="'+christmasUrl+'">')
 .replace(/<script type="application\/ld\+json">([^<]+)<\/script>/,(tag,jsonText)=>{
  const graph=JSON.parse(jsonText);
  for(const n of graph['@graph'])if(n['@type']==='WebApplication')n.url=christmasUrl;
  return '<script type="application/ld+json">'+JSON.stringify(graph).replaceAll('<','\\u003c')+'</script>';
 });
fs.mkdirSync(output+christmasPath.slice(1),{recursive:true});
fs.writeFileSync(output+christmasPath.slice(1)+'index.html',christmasHome);

// Render the brand landing page directly instead of modifying an article's HTML.
const homePage=require('./src/season-home.cjs');
const routeCompat=read('season-home-route.js');
new vm.Script(routeCompat);
const seasonCss=writeHash('season-home','css',read('season-home.css')+read('world/cover.css')+landscapeCss);
// Pick the first real message for each recipient. Inserting a new occasion
// example should not silently turn a family greeting into a coworker note.
const roleExamples=Object.fromEntries(Object.entries(occasionPages.openingPresets).map(([key,notes])=>{
 const examples={};
 notes.forEach(({role},i)=>{examples[role]??=i});
 return [key,examples];
}));
const gallerySource='(()=>{\n'+read('holidays/layer.js')+'\n'+read('holiday-clock.js')+'\n'+read('season-feature.js')+'\n'+read('season-gallery.js')
 .replace('/* @holidays */{}',json(require('./src/holidays/feature.cjs').schedule()))
 .replace('/* @roles */{}',json(catalog.recipients))
 .replace('/* @examples */{}',json(roleExamples))+'\n})();';
new vm.Script(gallerySource);
const galleryScript=writeHash('season-gallery','js',gallerySource);
const seasonHead='<link rel="stylesheet" href="'+seasonCss+'">'+themeTag+frameAssets+'<script defer src="'+galleryScript+'"></script><link rel="stylesheet" href="'+analyticsCss+'"><script>if(!/^#(?:gift=|demo-)/.test(location.hash)){const s=document.createElement("script");s.src='+JSON.stringify(analyticsSrc)+';s.defer=true;document.head.append(s)}</script><meta name="google-adsense-account" content="ca-pub-2002349468679690"><meta name="msvalidate.01" content="C8DBF8966258EA3E1F0A7A9C98870FCA">';
const freshHome=addPageHead(homePage.render({
 url:homepage,compat:routeCompat,head:seasonHead
}),homeIconHead);
assert(freshHome.includes('href="/christmas-cards/"')&&freshHome.includes('href="/chinese-new-year-cards/"')&&freshHome.includes('id="studio"')&&freshHome.includes('class="season-home-header"'));
assert.equal((freshHome.match(/<link rel="icon"[^>]*>/g)||[]).length,1);
fs.writeFileSync(output+'index.html',freshHome);
let seasonalMap=fs.readFileSync(output+'sitemap.xml','utf8');
const rootEntry=seasonalMap.match(/<url><loc>https:\/\/animatedxmascards\.com\/<\/loc>[\s\S]*?<\/url>/)?.[0];
assert(rootEntry);
const christmasEntry=rootEntry.replace('<loc>'+homepage+'</loc>','<loc>'+christmasUrl+'</loc>');
const seasonEntry='<url><loc>'+homepage+'</loc><lastmod>'+homePage.modified+'</lastmod>'+homePage.images.map(image=>'<image:image><image:loc>'+seo.origin+image+'</image:loc></image:image>').join('')+'</url>';
fs.writeFileSync(output+'sitemap.xml',seasonalMap.replace(rootEntry,seasonEntry+'\n'+christmasEntry));
fs.appendFileSync(output+'llms.txt','\n## Christmas collection\n- [Free animated Christmas card maker]('+christmasUrl+')\n');


console.log('Site with',assets.size,'lazy-loaded local illustrations, full downloadable template and',site.length,'character entry file.');

