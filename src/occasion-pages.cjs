const {origin,e,layout}=require('./seo-pages.cjs');
const covers=require('./covers.json');
const content=require('./occasion-content.cjs');
const nyChoice=require('./new-year-choice.cjs');
const lastmod='2026-12-23';

const pages=content.map(page=>{
 const prints=page.prints.map(([art,alt])=>{
  const coverIndex=covers.findIndex(c=>c.image===art);
  if(coverIndex<0)throw Error('Missing cover '+art+' for '+page.key);
  return {art,alt,coverIndex,deck:covers[coverIndex].id,name:covers[coverIndex].name};
 });
 return {...page,prints,art:prints[0].art,alt:prints[0].alt};
});

// Both the starter library and the worked examples enter the existing editor.
// Resolve public numbers against these per-page lists, never the whole deck.
const openingPresets=Object.fromEntries(pages.map(page=>[
 page.key,[...page.notes,...page.lessons.map(l=>l.draft)].map(({role,message,icons,to,from})=>({
  role,message,to,from,emojis:[...new Set([...icons.split(' '),'✨','💌','⭐','🕯️','💛'])].slice(0,5),
  occasion:['thanks','new-year'].includes(page.key)?page.key:'',scratch:page.key==='new-year'
 }))
]));
const printChoices=Object.fromEntries(pages.map(page=>[page.key,page.prints.map(({deck,coverIndex})=>[deck,coverIndex])]));
function draftLink(page,index=0,print=0){
 return '/?collection='+page.key+(index?'&amp;example='+index:'')+(print?'&amp;print='+print:'')+'#card-maker';
}
const paths={
 pen:'M15 5l4 4M4 20l4.3-.9L20 7.4a1.9 1.9 0 0 0 0-2.8l-.7-.7a1.9 1.9 0 0 0-2.8 0L4.9 15.7 4 20zM13 20h7',
 next:'M4 12h16m-6-6 6 6-6 6',prev:'M15 6l-6 6 6 6',forward:'M9 6l6 6-6 6',down:'M12 4v16m-6-6 6 6 6-6',
 copy:'M9 9h11v12H9z M5 15H3V3h11v2',tick:'M4 13l5 5L20 6',more:'M6 9l6 6 6-6',
 star:'M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z'
};
const icon=name=>`<svg class="season-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const glints=`<svg class="season-glints" viewBox="0 0 520 380" aria-hidden="true" fill="currentColor">
 <path d="M23 168C-38 40 372 13 493 124C576 201 298 365 30 256" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="2 7" stroke-linecap="round" opacity=".68"/>
 <path d="M39 176q13 32 60 63m323-121q53 18 69 68" fill="none" stroke="currentColor" opacity=".48"/>
 ${[[59,108,12],[96,57,4],[152,42,9],[182,15,4],[371,39,6],[437,68,15],[457,54,5],[504,246,9],[492,267,4],[25,268,7],[66,306,4],[428,320,5]].map(([x,y,s])=>`<path transform="translate(${x} ${y}) scale(${s/10})" d="M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12"/>`).join('')}
</svg>`;
const cancellation=`<svg viewBox="0 0 115 70" class="season-postmark" aria-hidden="true" fill="none" stroke="currentColor">
 <circle cx="33" cy="35" r="30" stroke-width="1.6"/><circle cx="33" cy="35" r="25" stroke-dasharray="2 2"/>
 <path d="M33 18v34m-15-25 30 16m-30 0 30-16M28 21l5 5 5-5M28 49l5-5 5 5M18 33l7-2-1-7m18 22-1-7 7-2M18 37l7 2-1 7m18-22-1 7 7 2" stroke-width="1.6"/>
 <path d="M56 20c18 8 34-9 55-2M56 28c18 8 34-9 55-2M56 36c18 8 34-9 55-2M56 44c18 8 34-9 55-2" stroke-width="1.4"/>
</svg>`;
const {seasonalPatterns}=require('../public/spring-paper/studio/seasonal-patterns.js');
const paperPrints=seasonalPatterns.filter(p=>p.theme==='new-year').map(({id,slug,en,meaning,mark})=>({id,slug,name:en,meaning,mark}));
const paperLink=id=>'/animated-new-year-cards/#start='+id;
function navigation(page){
 if(page.key==='new-year')return '<nav class="season-nav" aria-label="Card collections"><a href="/animated-new-year-cards/" aria-current="page">New Year</a><a href="/christmas-cards/">Christmas</a><a href="/">Spring Festival</a><a href="/easter-cards/">Easter</a><a href="/emoji-connect/">Emoji Post</a></nav>';
 return `<nav class="season-nav" aria-label="Card collections">${pages.map(other=>
  `<a href="${other.path}"${other===page?' aria-current="page"':''}>${e(other.nav)}</a>`).join('')}</nav>`;
}
function hero(page){
 if(page.key==='new-year')return nyChoice.hero(page);
 const prefix=page.title.slice(0,-page.accent.length),paper=page.key==='new-year';
 return `<header class="season-hero">
  <div class="season-heading">${page.key==='new-year'?'\n   <p class="midnight-edition"><span>01 JAN</span><span>New Year · 2027</span></p>':''}
   <h1>${e(prefix)}<em>${e(page.accent)}</em></h1>
   <p id="occasion-intro">${paper?'Welcome 2027 with a wishing star, midnight clock or fireworks. Fold, cut and send a little wish that unfolds in your friend’s hands.':e(page.intro)}</p>
  </div>
  <div class="season-showcase${paper?' paper-showcase':''}" role="group" aria-label="${paper?'Choose a paper-cut card':'Choose a cover'}">
   <div class="season-fan">
    ${glints}
    ${paper?paperPrints.map(({id,slug,name,meaning,mark},i)=>`<a class="season-print paper-card" data-paper-print="${i}" data-print="${i}" data-place="${['front','right','left'][i]}" data-name="${name}" href="${paperLink(id)}" aria-label="Fold and cut ${name}"><span class="paper-card-heading"><small>NEW YEAR</small><b>${mark}</b></span><img src="/spring-paper/seasonal/${slug}.webp" alt="${name} New Year paper-cut design" width="600" height="600" draggable="false" ${i?'decoding="async"':'fetchpriority="high"'}><span class="paper-card-caption"><strong>${name}</strong><small>${meaning}</small></span></a>`).join(''):page.prints.map(({art,alt,name},i)=>`<a class="season-print" data-print="${i}" data-place="${['front','right','left'][i]}" data-name="${e(name)}" href="${draftLink(page,0,i)}" aria-label="Use ${e(name)} in the editor"><img src="/art/${art}.webp" alt="${e(alt)}" width="537" height="716" draggable="false" ${i?'decoding="async"':'fetchpriority="high"'}></a>`).join('')}
   </div>
   <div class="season-switch" hidden>
    <button type="button" data-move="-1" aria-label="Previous cover">${icon('prev')}</button>
    <span aria-live="polite" aria-atomic="true"><strong data-print-name>${e(paper?paperPrints[0].name:page.prints[0].name)}</strong><small data-position>1 / ${paper?paperPrints.length:page.prints.length}</small></span>
    <button type="button" data-move="1" aria-label="Next cover">${icon('forward')}</button>
   </div>
  </div>
  <div class="season-actions">
   ${paper?'<a class="inner-primary" data-paper-start href="'+paperLink(paperPrints[0].id)+'"><svg class="season-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="m8 8 12 12M8 16 20 4"/></svg>Fold a New Year card</a>':'<a class="inner-primary" data-start href="'+draftLink(page)+'">'+icon('pen')+e(page.cta)+'</a>'}
   <a class="season-jump" href="#occasion-wishes">${e(page.jump)}${icon('down')}</a>${page.key==='new-year'?'\n   <p class="midnight-assurance">Tap a card to fold &amp; cut <span aria-hidden="true">·</span> Free, no sign-up</p>':''}
  </div>
 </header>`;
}
function workedExamples(page){
 return `<section class="season-feature" id="writing-guide" aria-labelledby="lesson-title">
  <div class="season-brief"><p class="season-kicker">${icon('star')}Writing ideas</p>
   <h2 id="lesson-title">${e(page.feature)}</h2><p>${e(page.context)}</p>
   <div class="season-topics" role="group" aria-label="Choose a writing example" hidden>
    ${page.lessons.map(({name},i)=>`<button type="button" data-lesson="${i}" aria-pressed="${i===(page.key==='new-year'?1:0)}" aria-controls="lesson-${i}">${e(name)}${icon('next')}</button>`).join('')}
   </div>
  </div>
  <div class="season-desk" aria-live="polite">
   ${page.lessons.map(({name,hint,draft},i)=>`<div id="lesson-${i}" class="season-example">
    <h3 class="season-fallback">${e(name)}</h3>
    <div class="season-sheet">
     <div class="season-stationery">
      <span>${e(page.salutation)}</span>
      <span class="season-stamp" aria-hidden="true"><img data-stamp src="/art/${page.art}.webp" width="48" height="64" alt="" loading="lazy">${cancellation}</span>
     </div>
     ${page.key==='new-year'&&i===1?`<div class="midnight-reveal" data-foil-preview>
      <blockquote>${e(draft.message)}</blockquote>
      <button class="midnight-foil" type="button" aria-label="Reveal the sample New Year wish" hidden><canvas aria-hidden="true"></canvas><span class="midnight-foil-label"><span class="midnight-seal" aria-hidden="true">✧</span>Scratch or tap to reveal</span></button>
      <span class="season-announce" data-foil-status role="status"></span>
     </div>`:`<blockquote>${e(draft.message.replace(/^Dear Santa, /,'').replace(/^Dear me, /,''))}</blockquote>`}
     <div class="season-printline">North Pole Post <span>${e(page.postmark)}</span></div>
    </div>
    <div class="season-tip"><p>${e(hint)}</p><a data-start href="${draftLink(page,page.notes.length+i)}">${e(page.featureAction)}${icon('next')}</a></div>
   </div>`).join('')}
  </div>
 </section>`;
}
function library(page){
 const ordered=page.groups.map((_,group)=>page.notes.map((item,index)=>({...item,index})).filter(n=>n.group===group));
 // Feature one sample per theme first without renumbering any of the URLs.
 const notes=[...ordered.map(group=>group[0]),...ordered.flatMap(group=>group.slice(1))];
 return `<section class="season-library" id="occasion-wishes" aria-labelledby="library-title">
  <div class="season-library-top">
   <div><p class="season-kicker">${icon('pen')} ${notes.length} sample ${page.noun==='wish'?'wishes':page.noun+'s'}</p>
    <h2 id="library-title">${e(page.library)}</h2></div>
   <p>${e(page.filterHelp)}</p>
  </div>
  <div class="season-filters" role="group" aria-label="Filter sample messages" hidden>
   ${['All',...page.groups].map((label,i)=>`<button type="button" data-filter="${i-1}" aria-pressed="${i===0}" aria-controls="season-notes">${e(label)}</button>`).join('')}
  </div>
  <ul class="season-notes" id="season-notes">
   ${notes.map(({label,message,group,index})=>`<li data-group="${group}">
    <h3>${e(label)}</h3><p class="season-message">${e(message)}</p>
    <div><a data-start href="${draftLink(page,index)}">Use this ${e(page.noun)}${icon('next')}</a>
    <button type="button" class="season-copy" data-copy hidden aria-label="Copy message for ${e(label)}">${icon('copy')}${icon('tick')}<span>Copy</span></button></div>
   </li>`).join('')}
  </ul>
  <button class="season-more" type="button" aria-controls="season-notes" aria-expanded="false" hidden><span>Show all ${notes.length}</span>${icon('more')}</button>
  <span class="season-announce" role="status"></span>
 </section>`;
}
function practical(page){
 return `<div class="season-practical">
  <section id="occasion-steps" aria-labelledby="steps-title">
   <h2 id="steps-title">${page.key==='self'?'Keep your card':page.key==='santa'?'Make a keepsake':'From note to card'}</h2>
   <ol>${page.steps.map(([title,body])=>`<li><h3>${e(title)}</h3><p>${e(body)}</p></li>`).join('')}</ol>
   <a class="season-text" href="/guides/sharing-help/">Sharing and saving help${icon('next')}</a>
  </section>
  <section id="occasion-faq" aria-labelledby="faq-title"><h2 id="faq-title">Frequently asked questions</h2>
   ${page.faq.map(([q,a])=>`<details><summary>${e(q)}${icon('more')}</summary><p>${e(a)}</p></details>`).join('')}
  </section>
 </div>`;
}
function related(page){
 return `<section class="season-related" id="more-cards" aria-labelledby="more-cards-title">
  <h2 id="more-cards-title">More from the post office</h2>
  ${page.key==='new-year'?'<p class="classic-ny">Prefer a classic illustrated greeting? <a href="'+draftLink(page)+'">Make a gold-foil New Year card</a>.</p>':''}
  <nav aria-label="Related cards">${pages.filter(other=>other!==page).map(other=>
   `<a href="${other.path}"><img src="/art/${other.art}.webp" loading="lazy" width="54" height="72" alt=""><span>${e(other.crumb)}</span>${icon('next')}</a>`).join('')}</nav>
  ${page.key==='new-year'?'<p class="legacy-paper">Previously saved paper cards still work. <a href="/animated-new-year-cards/#start=14">Open the paper studio</a>.</p><p>For February 6, 2027, try <a href="/lunar-new-year-cards/">Lunar New Year cards and wishes</a> or <a href="/chinese-new-year-cards/">cut a paper greeting card</a>. For a family activity, try <a href="/chinese-new-year-crafts/">Spring Festival crafts for kids</a>.</p>':''}
  <p>${e(page.related)} <a href="${page.extra[1]}">${e(page.extra[0])}</a></p>
 </section>`;
}
function render(page,css,assets){
 const url=origin+page.path;
 const image=origin+(page.key==='new-year'?'/new-year-game-share.jpg':'/art/'+page.art+'.webp');
 const imageAlt=page.key==='new-year'?'Three-answer New Year greeting with surprise animated reactions':page.alt;
 const body=`<article class="season-page" data-topic="${page.key}">
  ${hero(page)}${workedExamples(page)}${library(page)}${practical(page)}${related(page)}
  ${page.key==='new-year'?'<dialog id="studio" aria-label="New Year paper studio"><div class="framebar"><button id="return">Back</button><span>New Year paper studio</span><button id="close" aria-label="Close">×</button></div><div id="workspace"></div></dialog>':''}
 </article>`;
 const graph=[{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:origin+'/'},{'@type':'ListItem',position:2,name:page.crumb,item:url}]},
  {'@type':'WebPage',name:page.title,url,description:page.desc,primaryImageOfPage:{'@type':'ImageObject',url:image,caption:imageAlt}},
  {'@type':'FAQPage',mainEntity:page.faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}];
 const fullTitle=page.title+page.titleTail;
 const head=`<meta property="og:description" content="${e(page.desc)}"><meta property="og:image:alt" content="${e(imageAlt)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(fullTitle)}"><meta name="twitter:description" content="${e(page.desc)}"><meta name="twitter:image" content="${image}"><meta name="twitter:image:alt" content="${e(imageAlt)}"><link rel="stylesheet" href="${assets.css}"><script defer src="${assets.js}"></script>${assets.extraCss?`<link rel="stylesheet" href="${assets.extraCss}">`:''}${assets.extraJs?`<script defer src="${assets.extraJs}"></script>`:''}${page.key==='new-year'?'<link rel="stylesheet" href="'+assets.gameCss+'"><script defer src="'+assets.gameJs+'"></script><link rel="stylesheet" href="/spring-paper/occasion-bridge.css"><script defer src="/spring-paper/paper.js"></script><script>if(/^#(?:gift=|start)/.test(location.hash))document.documentElement.classList.add("opening")</script>':''}`;
 return layout(page.path,page.title,page.desc,body,graph,css,{
  crumb:page.crumb,titleTag:fullTitle,singleAction:true,brand:assets.brand,nav:navigation(page),image
 }).replace('</head>',head+'</head>');
}
module.exports={pages,openingPresets,printChoices,lastmod,render};
