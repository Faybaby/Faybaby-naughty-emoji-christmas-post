const fs=require('node:fs');
const vm=require('node:vm');
const {origin,e}=require('./seo-pages.cjs');
const {frame}=require('./site-frame.cjs');
const theme=require('./site-theme.cjs');
const {renderFooter}=require('./site-footer.cjs');
const icon=require('./guide-icons.cjs');
const weatherPost=require('./christmas-weather-post.cjs');
const weatherIssue=require('../public/weather/latest.json');
const read=file=>fs.readFileSync(__dirname+'/'+file,'utf8');
const path='/snowfall-christmas-cards/';
const weatherPath='/christmas-snow-forecast/';
const weatherTitle='Will It Snow on Christmas? U.S. City Forecasts';
const weatherDescription='Check the Christmas Day snow outlook for six U.S. cities, see the local countdown to December 25, and read the daily North Pole Weather Post.';
const title='Animated Christmas Cards with Falling Snow & Music | Animated Xmas Cards';
const description='Scratch the gold foil on a snowy Christmas card, play a Christmas tune and add your own wish. Send it by text or WhatsApp for free, with no sign-up.';
const heading='Animated Christmas Cards with Falling Snow';
const faq=[
 ['Can I send a snowy Christmas card by text?', 'Yes. Copy the full link and paste it into a text, or choose Text message to open your messaging app. Check the recipient and tap Send. You can also share it on WhatsApp.'],
 ['Does the Christmas music start automatically?', 'No. Our animated Christmas cards with music open quietly. If you include the tune, your friend can press Play music to hear our music box version of “We Wish You a Merry Christmas.” The wish still opens if the audio can’t load.'],
 ['Can I turn off the falling snow?', 'Yes. Pause snow keeps the scene in view while the flakes stand still. If your device prefers reduced motion, the card starts with the snow paused.'],
 ['Who can read my wish?', 'Anyone with the complete link can open the card without an account. The names and wish are encoded in the link. Share it only with people you trust.']
];
function meta(){
 const url=origin+path,cover=origin+'/snowfall-share.jpg';
 const graph=[
  {'@type':'WebPage',name:heading,url,description,image:cover,inLanguage:'en'},
  {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:origin+'/'},{'@type':'ListItem',position:2,name:heading,item:url}]},
  {'@type':'FAQPage',mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}
 ];
 return `<title>${e(title)}</title>
<meta name="description" content="${e(description)}">
<link rel="canonical" href="${url}">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#fbf7f3">

<meta property="og:type" content="website">
<meta property="og:site_name" content="Animated Xmas Cards">
<meta property="og:title" content="A snowy Christmas card for you">
<meta property="og:description" content="Scratch the gold foil to open your Christmas wish.">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${cover}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Snow falls on a glowing carousel and Christmas tree in the city.">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${cover}">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph})}</script>`;
}

// Use the original editor controls; the separate snow-wish tool keeps its own URL budget.
// Supply separate labels and defaults for this scene, without loading the game.
function editorFields(){
 const template=read('index.html');
 return [['recipient','to','To','Their name'],['wish-input','wish','Your wish','Write a Christmas wish…'],['sender-input','from','From','Your name']].map(([old,id,label,prompt])=>{
  const field=template.match(new RegExp('<(?:input|textarea) id="'+old+'"[^>]*>(?:</textarea>)?'))?.[0];
  if(!field||(id!=='wish'&&!field.includes('maxlength=')))throw Error('Missing card editor field: '+old);
  const control=(id==='wish'?field.replace(' rows="3"',' rows="3" maxlength="350"'):field).replace(/\s+(?:placeholder|value|class)="[^"]*"/g,'')
   .replace('id="'+old+'"','id="'+id+'" dir="auto" placeholder="'+prompt+'"'+(id==='wish'?' required':''));
  return `<label for="${id}">${label}${control}</label>`;
 }).join('');
}
const svg=d=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const arrow=svg('<path d="M3 12h17m-7-7 7 7-7 7"/>');
const flake=svg('<path d="M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10.6l3.6-1-1-3.6M17.4 18l-1-3.6 3.6-1M4 13.4l3.6 1-1 3.6M17.4 6l-1 3.6 3.6 1"/>');
const download=svg('<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>');
const prints=[
  ['blue-hour','Blue Hour','A luminous ribbon tree in a blue, snow-covered birch grove.'],
  ['rose-ribbon','Rose Ribbon','A watercolor fir with a pink bow and a gold star on peach paper.'],
  ['golden-wish','Golden Wish','A Christmas tree glowing under pastel fireworks in an oil-painted winter sky.']
].map(([slug,name,alt])=>({path:'/wallpapers/christmas-'+slug,name,alt}));
function wallpapers(){
 return `<section id="wallpapers" aria-labelledby="wall-heading">
 <h2 id="wall-heading">Christmas wallpapers for your phone</h2>
 <p>Tap a tree to open the full image, then press and hold to save it.</p>
 <input type="checkbox" id="clock" class="sr" checked><label for="clock">Lock screen preview</label>
 <div class="prints" tabindex="0" role="group" aria-label="Three phone wallpapers">
 ${prints.map(({path,name,alt})=>`<figure>
    <a class="print" href="${path}.jpg" target="_blank" rel="noopener" aria-label="Open ${name} at full size in a new tab">
     <img src="${path}.webp" width="380" height="824" alt="${alt}" loading="lazy" decoding="async">
     <span aria-hidden="true">December 25<b>9:41</b></span>
    </a>
    <figcaption>${name}<a href="${path}.jpg" download aria-label="Download ${name} wallpaper as a JPG">${download} JPG</a></figcaption>
   </figure>`).join('')}
 </div>
 <p class="save-note">Downloads are still images without the clock or a watermark.</p>
 <a class="card-return" href="#studio">Send a snowy card to a friend ${arrow}</a>
 </section>`;
}
const controls=`<div class="effects">
 <button id="play">${svg('<path class="off" fill="currentColor" d="M6 4v16l13-8z"/><path class="on" stroke-width="4" d="M8 5v14M16 5v14"/>')}<span data-label>Play music</span></button>
 <button id="mute" aria-label="Mute music">${svg('<path d="M3 9h4l5-4v14l-5-4H3z"/><path class="off" d="M16 8q4 4 0 8M19 5q7 7 0 14"/><path class="on" d="m16 9 6 6m0-6-6 6"/>')}<span data-label class="sr">Mute</span></button>
 <button id="snow">${flake}<span>Pause snow</span></button>
 </div><p id="track">${svg('<path d="M8 17V6l12-3v11M8 10l12-3"/><ellipse cx="5" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="15" rx="3" ry="2.5"/>')} We Wish You a Merry Christmas</p>
 <p role="status" id="sound-status"></p>`;

// A static star field. Snow moves only on the postcard and respects the pause control.
function stars(){
 let seed=28;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 return Array.from({length:58},(_,i)=>`<i style="left:${(random()*100).toFixed(1)}%;top:${(random()*100).toFixed(1)}%;width:${i%5?2+i%4:9+i%12}px"></i>`).join('');
}
function renderWeather(css,js,art){
 const url=origin+weatherPath;
 const graph={'@context':'https://schema.org','@graph':[
  {'@type':'WebPage',name:weatherTitle,url,description:weatherDescription,inLanguage:'en',image:origin+art.large},
  {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:origin+'/'},{'@type':'ListItem',position:2,name:'Christmas Snow Forecast',item:url}]}
 ]};
 return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">${theme.init}<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(weatherTitle)} | Animated Xmas Cards</title><meta name="description" content="${e(weatherDescription)}">
<link rel="canonical" href="${url}"><meta name="referrer" content="no-referrer">
<meta property="og:type" content="website"><meta property="og:site_name" content="Animated Xmas Cards"><meta property="og:url" content="${url}">
<meta property="og:title" content="${e(weatherTitle)}"><meta property="og:description" content="${e(weatherDescription)}"><meta property="og:image" content="${origin+art.large}">
<link rel="stylesheet" href="${css}">
<script type="application/ld+json">${JSON.stringify(graph)}</script><script defer src="${js}"></script></head>
<body class="wx-tool-page">
<a class="wx-skip" href="#weather-post">Skip to city weather</a>
<header class="frame-snow">${frame(weatherPath,'<div class="prefs">'+theme.button+'<a href="#daily-edition">Daily paper</a></div>')}</header>
<main class="paper">${weatherPost(art,weatherIssue,path+'#studio')}</main>
${renderFooter()}
</body></html>`;
}
function render(css,js,image,track,weatherArt){
 return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">${theme.init}<meta name="viewport" content="width=device-width, initial-scale=1">
${meta()}
<link rel="stylesheet" href="${css}">
<script defer src="${js}"></script></head>
<body>
<div class="winter">
<div class="stars" aria-hidden="true">${stars()}</div>
<header class="frame-snow">${frame(path,
 '<div class="prefs">'+theme.button+'<a href="#wallpapers">Wallpapers</a></div>',
 '<div class="frame-shortcuts"><a href="#steps">How to send</a><a href="#questions">FAQ</a></div>')}</header>
<main>
<section id="studio" data-view="sample" data-track="${track}" aria-label="Snowy Christmas card">
 <div class="intro">
  <div id="sample">
   <h1>Animated Christmas Cards <em>with Falling Snow</em></h1>
   <p class="lead">Send a snowy Christmas card with falling snow and music. Add your own message, then share it by text or WhatsApp.</p>
  </div>
  <div id="received" hidden><h2 tabindex="-1">A Christmas card <em>for you</em></h2>
   <p class="lead">Scratch the gold foil to read your wish.</p></div>
  <p id="invalid" role="alert" hidden>This card link is incomplete. Ask for the full link, including everything after #. Here’s a sample instead.</p>
 </div>
 <div class="snow-stage" id="snow-stage">
 <article class="postcard" id="snow-card" aria-label="Snowy Christmas greeting">
  <div class="scene">
   <img id="snow-art" width="1122" height="1402" fetchpriority="high" draggable="false" src="${image}" alt="Snow falls over a pink carousel, twinkling Christmas tree and lamplit city street.">
   <canvas id="flakes" aria-hidden="true"></canvas>
  </div>
  <div class="inscription">
  <div class="greeting">Merry Christmas</div>
  <div class="secret">
   <div id="message" tabindex="-1" aria-hidden="true"><strong id="dear" dir="auto"></strong><p id="words" dir="auto">A little white Christmas, from my window to yours. Wish you were here!</p><strong id="signed" dir="auto"></strong></div>
   <button id="foil" aria-label="Scratch or tap to reveal your Christmas wish"><canvas aria-hidden="true"></canvas></button>
  </div>
  </div>
 </article>
 <div class="snow-rack" id="snow-rack" aria-label="Browse snowy wish cards" role="group" hidden>
  <button id="snow-prev" type="button" aria-label="Previous snowy wish card">${svg('<path d="m14.5 5-7 7 7 7"/>')}</button>
  <div class="snow-rack-label"><span class="snow-swipe-note">Swipe for another wish</span><span id="snow-choice" role="status" aria-live="polite">01 / 04 · Carousel Post</span></div>
  <button id="snow-next" type="button" aria-label="Next snowy wish card">${svg('<path d="m9.5 5 7 7-7 7"/>')}</button>
 </div>
 </div>
 <div class="actions" id="snow-actions">
  <div class="card-options">
   <button type="button" id="snow-preview" aria-haspopup="dialog" aria-controls="snow-try">Preview a Snowy Card</button>
   <button type="button" id="make" class="primary"><span>Use This Card</span> ${arrow}</button>
  </div>
  ${controls}
 </div>
 <dialog id="snow-try" aria-labelledby="try-title">
  <div class="try-head"><h2 id="try-title">Card preview</h2><button id="try-close" type="button" aria-label="Close preview">${svg('<path d="m6 6 12 12M18 6 6 18"/>')}</button></div>
  <div id="try-content"></div>
 </dialog>
 <form id="editor" autocomplete="off" hidden>
  <h2 tabindex="-1">Make it yours</h2>
  <div id="snow-prints" role="group" aria-label="Choose a winter scene"></div>
  <div class="print-meta"><span id="print-name"></span><span id="wish-count"></span></div>
  ${editorFields()}
  <label class="check"><input id="include-music" type="checkbox" checked>Include music in the card</label>
  <button id="preview" class="primary" type="submit">Preview card ${arrow}</button>
  <button type="button" id="back">Cancel</button>
 </form>
 <section id="sharing" hidden aria-label="Card preview">
  <h2 tabindex="-1">Your preview</h2>
  <p id="preview-note"></p>
  <button id="edit">${icon('edit')} Edit card</button>
  <a id="snow-test" target="_blank" rel="noopener noreferrer">Open as recipient ↗</a>
  <label for="link">Your card link</label>
  <div class="link-row"><input id="link" readonly><button class="primary" id="copy">${icon('link')} Copy link</button></div>
  <p id="copy-status" role="status"></p>
  <div class="channels">
   <a id="snow-mail">Email</a>
   <a id="sms">${svg('<path d="M3 4h18v13H9l-5 4v-4H3zM7 9h10M7 12h6"/>')}Text message</a>
   <a id="whatsapp" target="_blank" rel="noopener noreferrer">${icon('send')} WhatsApp</a>
  </div>
  <button type="button" id="snow-again">Write another card</button>
  <p class="privacy">Anyone with the full link can read your wish.</p>
 </section>
 <noscript>Enable JavaScript to scratch the foil, play music and make your own card.</noscript>
</section>
</main>
</div>
<div class="paper">
 <section id="weather-post" class="wx-invite" aria-labelledby="weather-invite-heading">
  <a href="${weatherPath}" class="wx-invite-link">
   <img src="${weatherArt.small}" width="640" height="427" loading="lazy" decoding="async" alt="">
   <span><span class="wx-invite-kicker">North Pole Weather Post</span><span class="wx-invite-heading" id="weather-invite-heading">Check Your City’s Christmas Snow Forecast</span><span class="wx-invite-copy">See the forecast and local countdown for six U.S. cities.</span></span>
  </a>
 </section>
 ${wallpapers()}
 <section id="steps">
  <h2>Send a snowy Christmas card with music</h2>
  <ol>
   <li>${icon('foil')}<h3>Try the sample</h3><p>Choose Preview a Snowy Card and scratch or tap the foil. Press Play music to hear a short music box tune.</p></li>
   <li>${icon('edit')}<h3>Write your wish</h3><p>Choose Use This Card. Add a name, a wish and your signature. Leave music on to give your friend the option to play it.</p></li>
   <li>${icon('send')}<h3>Share your card</h3><p>Preview your card, copy the link and send it by text or WhatsApp. Your friend gets the same snowy scene with your wish hidden under fresh foil.</p></li>
  </ol>
 </section>
 <section id="questions"><h2>Common questions</h2><div>
 ${faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
 </div></section>
</div>
${renderFooter()}
</body></html>`;
}
function build(output,{writeHash,hostedMusic,guideFont,themedPage}){
 const dir=output+path.slice(1);
 fs.mkdirSync(dir,{recursive:true});
 const image=writeHash('snow-city','webp',fs.readFileSync(__dirname+'/art/snowfall-city.webp'));
 const snowDesigns=[
  {name:'Carousel Post',file:image,alt:'Snow falls over a pink carousel, twinkling Christmas tree and lamplit city street.',wish:'A little white Christmas, from my window to yours. Wish you were here!',width:1122,height:1402},
  ...prints.map((p,i)=>{
   const slug=p.path.split('christmas-')[1];
   return {name:p.name,file:writeHash('snow-card-'+slug,'webp',fs.readFileSync(__dirname+'/art/snow-card-'+slug+'.webp')),alt:p.alt,
    wish:['I wish we could take the long way home, with snow in our hair and hot cocoa waiting.','If I could wrap up a snow day for you, I would. No alarm, just warm socks and a little magic.','I’m sending you the kind of snowfall that makes you stop in the middle of a sentence and look up.'][i],
    width:852,height:i===1?1846:1847};
  })
 ];
 const source='const snowDesigns='+JSON.stringify(snowDesigns)+';\n'+['card-foil','card-packing','snowfall-audio','card-guide','snowfall'].map(name=>read(name+'.js')).join('\n');
 const script="(()=>{\n'use strict';\n"+source+'\n})();';
 new vm.Script(script);
 const type=[[600,'normal'],[500,'italic']].map(([weight,style])=>{
  const name='cormorant-garamond-latin-'+weight+'-'+style;
  const url=writeHash(name,'woff2',fs.readFileSync(__dirname+'/fonts/cormorant/'+name+'.woff2'));
  return '@font-face{font-family:Cormorant;font-display:swap;font-weight:'+weight+';font-style:'+style+';src:url('+url+')}';
 }).join('');
 fs.copyFileSync(__dirname+'/fonts/cormorant/OFL.txt',dir+'cormorant-license.txt');
 const css=writeHash('snowfall','css',type+guideFont+read('site-footer.css')+read('snowfall.css')+read('christmas-weather.css')+read('card-guide.css')+read('control-feedback.css'));
 const js=writeHash('snowfall','js',script);
 const weatherScript="(()=>{'use strict';\n"+read('christmas-weather-core.cjs')+'\n'+read('christmas-hourly.js')+'\n'+read('christmas-weather.js')+'\n})();';
 new vm.Script(weatherScript);
 const weatherJs=writeHash('christmas-weather','js',weatherScript);
 const printsForPaper=require('./weather-prints.cjs').map(([name,alt,caption])=>({
  grumpy:name.startsWith('grumpy-'),src:writeHash('weather-post-'+name,'webp',fs.readFileSync(__dirname+'/art/'+(name==='grumpy-goose'?'weather-post-goose-small':'weather/'+name)+'.webp')),alt,caption
 }));
 const weatherArt={large:printsForPaper[0].src,small:printsForPaper[0].src,prints:printsForPaper};
 const weatherDir=output+weatherPath.slice(1);
 fs.mkdirSync(weatherDir,{recursive:true});
 fs.writeFileSync(weatherDir+'index.html',themedPage(renderWeather(css,weatherJs,weatherArt)));
 fs.writeFileSync(dir+'index.html',themedPage(render(css,js,image,hostedMusic,weatherArt)));
}
module.exports={build,path,weatherPath,weatherTitle,images:['/snowfall-share.jpg',...prints.map(print=>print.path+'.jpg')]};
