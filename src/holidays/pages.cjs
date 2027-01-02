'use strict';
const {groups,events,pages,indexPath,when,months,year}=require('./calendar.cjs');
const {paperHeader,paperFooter}=require('../site-frame.cjs');
const {ui:{t,boot,studio}}=require('../spring.cjs');
const {palettes}=require('./print.cjs');
const {asset,available,proof,names}=require('./covers.cjs');
const paper=e=>e&&['easter','new-year'].includes(e.id);
const {byKey,themes,occasionSheet}=require('./paper.cjs');
const origin='https://animatedxmascards.com';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const ribbon=(s)=>'<div class="ep-kicker">'+s+'</div>';
const icon=d=>`<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const pen=icon('m14 5 5 5M4 20l5-1L21 7Q23 5 18 2L5 15Z');
const play=icon('M7 4v16l13-8Z'),left=icon('m15 5-7 7 7 7'),right=icon('m9 5 7 7-7 7');
const down=icon('M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4');
const draw=icon('M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q3 0 5-4M14 9q2-3 4-3h3m-3-3 3 3-3 3');
const replay=icon('M3 11a9 9 0 1 1 2 7M3 5v6h6');
const copy=icon('M9 9h11v12H9ZM5 15H3V3h11v2');
const heart=icon('M12 20.5 4 12.7C-1.4 7.1 5.5.4 10.6 5.4L12 6.8l1.4-1.4c5.1-5 12 1.7 6.6 7.3Z');
const illustrated=e=>e.special||available(e).length>0;
const collections=events.filter(illustrated),messages=events.filter(e=>!illustrated(e));
const source=e=>e.id==='christmas'?'/art/62.webp':e.id==='lunar'?'/spring-paper/print/goat.webp':asset(e,available(e)[0]);
const title=e=>e.en+(illustrated(e)?' Cards':' Messages');
const holidayLink=()=>`<a class="ep-back" href="${indexPath}">${left}${t('All holidays','全部节日')}</a>`;
function tile(e,i){
 const terms=[e.en,e.zh,e.id.replaceAll('-',' '),e.aliases,...available(e).flatMap(i=>names[e.motifs[i]]),...when(e)].join(' ');
 const cover=illustrated(e)?source(e):null;
 return `<a class="ep-tile ep-${e.id}" href="${e.path}" data-month="${e.month}" data-group="${e.group}" data-keywords="${esc(terms)}">
   ${cover?`<div><img src="${cover}"${proof(cover)} alt="" width="300" height="400" ${i<4?'':'loading="lazy" '}decoding="async"></div>`:''}
   <span class="ep-date">${t(...when(e,true))}</span><h3>${t(e.en,e.zh)}</h3></a>`;
}
function directory(){
 const opt=(id,en,zh)=>`<option value="${id}" data-cn="${zh}">${en}</option>`;
 return `<main id="calendar">
 <div class="ep-intro">${ribbon(t('United States · '+year,'美国 · '+year))}
  <h1>${t('Holiday Cards','节日贺卡')}</h1>
  <p>${t('Find a date, choose a cover and write a note. You can also browse messages for more occasions.','选个日子，挑张封面，写下想说的话。也可以浏览更多节日寄语。')}</p>
 </div>
 <div class="ep-filters">
  <label class="ep-query">${icon('M17 17l5 5M19 11A8 8 0 1 1 3 11a8 8 0 0 1 16 0')}<span class="ep-sr">${t('Search holidays','搜索节日')}</span>
   <input type="search" id="find" placeholder="Search holidays" autocomplete="off" data-hint="搜索节日"></label>
  <label><span class="ep-sr">${t('Month','月份')}</span><select id="month">${opt('','All months','全年')+months.map((m,i)=>opt(i+1,m,(i+1)+'月')).join('')}</select></label>
  <label><span class="ep-sr">${t('Occasion','场合')}</span><select id="kind">${opt('','All occasions','所有场合')+Object.entries(groups).map(([k,v])=>opt(k,...v)).join('')}</select></label>
 </div>
 <div class="ep-count"><output id="matches" for="month kind find" aria-live="polite">${events.length} / ${events.length}</output>
  <button id="reset-list" hidden>${t('Clear filters','清除筛选')}</button></div>
 <section class="ep-results"><h2 class="ep-sr">${t('Illustrated cards','插画贺卡')}</h2>
  <div class="ep-shelf">${collections.map(tile).join('')}</div></section>
 <section class="ep-results ep-dates"><h2>${t('Messages for more occasions','更多节日寄语')}</h2>
  <div>${messages.map(tile).join('')}</div></section>
 <p id="no-match" hidden>${t('No matches. Try another month or clear your filters.','没找到合适的贺卡，换个月份或清除筛选试试。')}</p>
 <aside class="ep-notes">
  <h2>${t('About these dates','日期说明')}</h2>
  <p>${t('The calendar includes the 11 annual U.S. federal holidays and a selection of family, cultural, religious and civic occasions. Dates mark celebrations, including those on weekends. Office closures can differ. Inauguration Day is shown for its next cycle in 2029.','收录美国每年的 11 个联邦假日，以及部分亲友、文化、信仰与社区纪念日。所列为节日本身的日期，周末补休日可能不同。就职日列出下一届 2029 年的日期。')}</p>
  <p>${t('Multi-day holidays show the opening date. Jewish observances begin at sundown. Islamic dates are estimates and can vary by community and local moon sightings. Choose your own date for Friendsgiving.','多日节日标注起始日期。犹太节期从日落开始。伊斯兰节日为预计日期，以所在地观月及社群安排为准。朋友感恩聚餐可以自行约定日期。')}</p>
  <a href="https://www.usa.gov/holidays">${t('U.S. holidays on USA.gov','美国政府假日说明')}</a>
 </aside></main>`;
}
const scissors=icon('M8 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm0 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM7 10l14 10M7 15 21 4');
function formats(){
 return `<div class="ep-formats" role="group" aria-label="Inside your card" data-label="选择贺卡内页">
  <button type="button" data-format="paint" aria-pressed="true">${pen}${t('Hand-drawn','手绘')}</button>
  <button type="button" data-format="paper" aria-pressed="false">${scissors}${t('Paper cut','剪纸')}</button>
 </div>`
}
function stage(e,i){
 const image=e?`src="${asset(e,i)}" fetchpriority="high" alt="${esc(names[e.motifs[i]][0])}"`:'alt=""';
 return `<div class="ep-stage"><img class="ep-still" width="480" height="640" ${image}><div class="ep-film" aria-hidden="true"></div>${e?`<div class="ep-proof" hidden><i></i><img alt=""><em>${t(e.lettering.replace('/',' '),e.zh)}</em></div>`:''}</div>`;
}
function picker(e){
 const slots=available(e);
 return `<div class="ep-swatches" role="group" aria-label="Card covers" data-label="选择封面">${slots.map(i=>{
  const m=byKey[e.motifs[i]],attrs=`data-design="${i}" data-sheet="${m.id}" data-cut="${m.preview}" data-fold-en="${esc(m.en)}" data-fold-zh="${esc(m.zh)}"`;
  const face=`<img src="${asset(e,i)}"${proof(asset(e,i))} width="45" height="60" alt=""><span class="ep-sr">${t(...names[e.motifs[i]])}</span>`;
  return slots.length===1?`<span ${attrs}>${face}</span>`:
   `<button type="button" ${attrs} aria-pressed="${i===slots[0]}">${face}</button>`;
 }).join('')}</div>`;
}
const download=(e,i)=>`<a href="${asset(e,i)}" class="ep-download" download>${down}${t('Save cover','保存封面')}</a>`;
function notes(e){
 const slots=available(e),pair=slots.length===e.notes.length;
 return `<section class="ep-stories${pair?'':' ep-quotes'}" id="occasion-wishes">
 <h2>${slots.length?t('Wishes for '+e.en,e.zh+'寄语'):t('What to write','挑一句寄语')}</h2>
 <div>${e.notes.map((note,i)=>`<article>
  ${pair?`<img class="ep-story-cover" src="${asset(e,i)}"${proof(asset(e,i))} loading="lazy" alt="" width="126" height="168">
  <h3>${t(...names[e.motifs[i]])}</h3>`:''}
  <p>${t(...note)}</p>
  ${slots.length?`<button class="ep-note" type="button" data-use="${i}">${pen}${t('Use this wish','用这句祝福')}</button>`:
   `<button class="ep-note" type="button" data-copy-wish="${i}">${copy}${t('Copy message','复制寄语')}</button><small role="status"></small>
    <button class="ep-use-paper" type="button" data-fold-wish="${i}">${scissors}${t('Fold with this wish','用这句折剪贺卡')}</button>`}
  ${pair?download(e,i):''}</article>`).join('')}</div>
 </section>`;
}
function nearby(e){
 const peers=collections.filter(o=>o.id!==e.id);
 const offset=events.indexOf(e);
 const priority=peers.filter(o=>o.group===e.group).sort((a,b)=>Math.abs(events.indexOf(a)-offset)-Math.abs(events.indexOf(b)-offset));
 const next=[...new Set([...priority.slice(0,2),...peers.filter(o=>events.indexOf(o)>offset),...peers])].slice(0,4);
 return `<section class="ep-near"><div><h2>${t('More occasions','更多节日')}</h2>${holidayLink()}</div>
 <div class="ep-shelf">${next.map((o,i)=>tile(o,i+4)).join('')}</div></section>`;
}
function showcase(e,slots){
 if(!slots.length){
  const sheet=occasionSheet(e.id);
  return `<div class="ep-intro ep-fold-intro">
  <div class="ep-fold-title">
  ${ribbon(t('Messages to share','节日寄语'))}<h1>${t(title(e),e.zh+'寄语')}</h1></div>
  <button type="button" class="ep-fold-print" data-fold-card data-example>
   <img src="${sheet.preview}" width="600" height="600" fetchpriority="high" alt="">
   <span class="ep-sr">${t('Preview the '+sheet.en+' paper cut','预览'+sheet.zh+'剪纸')}</span>
  </button>
  <p class="ep-lede">${t(...e.description)}</p>
  <div class="ep-actions">
   <button class="ep-main" type="button" data-fold-card>${scissors}${t('Fold a card','折剪贺卡')}</button>
   <button class="ep-alt" type="button" data-fold-card data-example>${play}${t('Preview','预览')}</button>
  </div></div>`;
 }
 const first=slots[0],multiple=slots.length>1;
 const game=e.id==='new-year';
 const gameAside=game?`<details id="midnight"><summary>${t('Play the midnight game','玩跨年问答')}${right}</summary>
 ${require('../new-year-choice.cjs').hero()}</details>`:'';
 return `<div class="ep-hero${multiple?'':' ep-single'}">
  <div class="ep-title">${ribbon(t('Animated cards','动画贺卡'))}<h1>${t(title(e),e.zh+'贺卡')}</h1></div>
  <div class="ep-showcase">
    <div class="ep-display">
     ${multiple?`<button class="ep-arrow" data-turn="-1" aria-label="Previous card" data-label="上一张">${left}</button>`:''}
     ${stage(e,first)}
     ${multiple?`<button class="ep-arrow" data-turn="1" aria-label="Next card" data-label="下一张">${right}</button>`:''}
     <button id="save" aria-label="Save this card" data-label="收藏贺卡" aria-pressed="false">${heart}</button>
    </div>
    <div class="ep-caption" aria-live="polite">${multiple?`<span id="slot">01 / 0${slots.length}</span>`:''}<strong class="ep-name">${t(...names[e.motifs[first]])}</strong><button type="button" class="ep-replay" aria-label="Replay animation" data-label="重播动画">${replay}</button></div>
  </div>
  <p class="ep-lede">${t(...e.description)}</p>
  ${multiple?`<div class="ep-choose">${picker(e)}<button id="draw">${draw}${t('Surprise me','随机抽一张')}</button></div>`:''}
  <div class="ep-cta">
   ${formats()}
   <div class="ep-actions"><button class="ep-main" id="write"><span class="ep-ink-cta">${pen}${t('Write a card','写贺卡')}</span><span class="ep-cut-cta" hidden>${scissors}${t('Fold & cut','动手折剪')}</span></button><button class="ep-alt" id="preview">${play}${t('Preview','预览')}</button></div>
   <p>${t('Free to send · No sign-up','免费分享 · 无需注册')}</p>
   ${slots.length<e.notes.length?slots.map(i=>download(e,i)).join(' '):''}
  </div>
  ${game?`<a class="ep-game-link" href="#midnight">${t('Or try a three-ending New Year quiz','也可以玩三种结局的跨年问答')} ${right}</a>`:''}
 </div>
 ${gameAside}<noscript>${t('Turn on JavaScript to play the animations and write a card.','启用 JavaScript 后即可播放动画和写贺卡。')}</noscript>`;
}
function desk(e){
 const slots=available(e);
 return `<main id="collection" data-occasion="${e.id}" style="--ep-pigment:${palettes[e.palette][0]}">
 <p class="ep-message" id="ep-flash" role="alert" hidden></p>
 <div class="ep-way">${holidayLink()}<span>${t(...when(e))}</span></div>
 ${showcase(e,slots)}${notes(e)}${nearby(e)}
 </main>${slots.length?writer(e):''}${viewer(e)}`;
}
function close(){
 return `<button type="button" class="ep-x" aria-label="Close" data-label="关闭">${icon('M5 5l14 14M5 19 19 5')}</button>`;
}
function writer(e){
 return `<dialog class="ep-dialog" id="writer" aria-labelledby="form-title">
 <div class="ep-head"><h2 id="form-title">${t('Write your card','写下祝福')}</h2>${close()}</div>
 <form id="wish-form">
  ${formats()}
  <div class="ep-selected">${picker(e)}<strong class="ep-name"></strong></div>
  <label>${t('To','收件人')}<input id="to" maxlength="42" placeholder="Name (optional)" data-hint="名字（选填）" autocomplete="off"></label>
  <label>${t('Your message','祝福语')}<textarea id="note" rows="4" maxlength="450" required></textarea></label>
  <div class="ep-tools"><button type="button" id="suggest">${t('Try another wish','换一句祝福')}</button><output for="note" id="chars"></output></div>
  <label>${t('From','署名')}<input id="from" maxlength="42" placeholder="Your name (optional)" data-hint="你的名字（选填）" autocomplete="off"></label>
  <p class="ep-hint">${t('Anyone with your link can read your note.','获得链接的人都能看到这段话。')}</p>
  <button class="ep-main" type="submit"><span class="ep-ink-cta">${t('Preview & share','预览并分享')}${right}</span><span class="ep-cut-cta" hidden>${t('Fold with this wish','带着祝福去折剪')}${right}</span></button>
 </form></dialog>`;
}
function viewer(e){
 return `<dialog class="ep-dialog" id="reader" aria-labelledby="reader-title">
 <div class="ep-head"><h2 id="reader-title" tabindex="-1">${t(e.en,e.zh)}</h2>${close()}</div>
 <section class="ep-inside">
 <div class="ep-package">
 <button class="ep-open" type="button" aria-label="Open your card" data-label="打开贺卡"><i class="ep-envelope"><span class="ep-lining"></span><img class="ep-stamp" alt="" width="72" height="72"></i><strong>${t('Open your card','打开贺卡')}</strong></button>
 ${paper(e)?`<div class="ep-paper">
  <div class="ep-paper-mat"><div class="ep-paper-art" aria-hidden="true"><div class="ep-leaves">
   <canvas width="1200" height="1200"></canvas><canvas width="1200" height="1200" hidden></canvas>
  </div></div></div>
  <button type="button" class="ep-unfold" aria-live="polite"></button>
  <button type="button" class="ep-skip">${t('Read the card','直接读贺卡')}</button>
 </div>`:''}
 ${stage()}
 </div>
 <div class="ep-letter">
  <div class="ep-sheet">
   <strong id="dear" dir="auto"></strong><p id="written" dir="auto"></p><em id="signed" dir="auto"></em>
  </div>
  <div class="ep-tools"><button type="button" class="ep-replay">${replay}${t('Replay','重播')}</button><button id="png" type="button">${down}${t('Save image','保存图片')}</button></div>
  ${illustrated(e)?`<div id="ep-review" class="ep-actions">
   <button class="ep-alt" id="revise">${pen}${t('Edit','修改')}</button>
   <button class="ep-main" id="copy">${copy}${t('Copy link','复制链接')}</button>
  </div>
  <button class="ep-native" id="share" hidden>${t('More ways to share','更多分享方式')}</button>
  <input readonly id="manual" aria-label="Card link" data-label="贺卡链接" hidden>
  <button class="ep-main" id="reply" hidden>${pen}${t('Send a card back','回寄一张')}</button>`:
   `<a class="ep-main" href="/#gallery">${t('Browse cards','挑选贺卡')}${right}</a>`}
  <p class="ep-status" role="status"></p>
 </div></section></dialog>`;
}
function render(e,assets){
 const path=e?e.path:indexPath,url=origin+path;
 const slots=e?available(e):[];
 const heading=e?(slots.length?'Free Animated ':'')+title(e):'Holiday Cards by Country & Occasion';
 const description=e?e.description[0]+(slots.length?' Choose an animated card, add your message and share a free link.':' Find a message to copy and share.'):
 'Explore holiday cards by country, region and month. Choose a local celebration, write a personal message and share a free greeting card.';
 const items=!e?events.map(o=>({name:title(o),url:origin+o.path,...(illustrated(o)?{image:origin+source(o)}:{})})):
  slots.length?slots.map(i=>({name:names[e.motifs[i]][0],image:origin+asset(e,i),url:url+'?design='+(i+1)})):
  e.notes.map(([name])=>({name}));
 const crumbs=[['Home','/'],['Holiday Cards',indexPath],...(e?[[title(e),path]]:[])];
 const graph=[{'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,href],i)=>({'@type':'ListItem',position:i+1,name,item:origin+href}))},
 {'@type':'CollectionPage',url,name:heading,description,mainEntity:{'@type':'ItemList',itemListElement:items.map((o,i)=>({'@type':'ListItem',position:i+1,...o}))}}];
 const hasOpener=paper(e);
 const workshop=e?editionStudio(e.id):studio.replace('id="studio"','id="studio" data-edition="regional"');
 const special=e?.id==='new-year'?`<link rel="stylesheet" href="${assets.gameCss}"><script defer src="${assets.gameJs}"></script>`:'';
 const photo='/holiday-share/'+(e?e.id:'calendar')+'.jpg?v=2';
 const photoAlt=!e?'Holiday cards for the year ahead':slots.length?e.en+' · '+items.map(o=>o.name).join(', '):title(e);
 return `<!doctype html><html lang="en-US" data-xmas-theme="day"><head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
 <title>${esc(heading)} | Animated Xmas Cards</title><meta name="description" content="${esc(description)}">
 <link rel="canonical" href="${url}">
 <meta property="og:title" content="${esc(heading)}"><meta property="og:type" content="website"><meta property="og:url" content="${url}">
 <meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${origin+photo}">
 <meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
 <meta property="og:image:alt" content="${esc(photoAlt)}">
 <meta name="twitter:card" content="summary_large_image">
 <script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')}</script>
 ${boot.replace('/spring-paper/paper.js',assets.language)+'<link rel="stylesheet" href="'+assets.bridge+'">'+(hasOpener?'<script defer src="'+assets.paper+'"></script>':'')}
 ${special}
 <link rel="stylesheet" href="${assets.css}">
 <script defer src="${assets.js}"></script>
 </head><body class="edition">${paperHeader(path)}
 ${e?desk(e):directory()}${paperFooter()}${workshop}</body></html>`;
}
function editionStudio(id){
 const key='holiday-'+id;
 return studio.replace('id="studio"','id="studio" data-edition="'+key+'" data-sheets="'+themes[key].ids.join(',')+'"');
}
module.exports={render,source,editionStudio};
