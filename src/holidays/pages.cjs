'use strict';
const {groups,events,pages,indexPath,when,months,year}=require('./calendar.cjs');
const {paperHeader,paperFooter}=require('../site-frame.cjs');
const {ui:{t,boot,studio}}=require('../spring.cjs');
const theme=require('../site-theme.cjs');
const {asset,painted,proof,palettes}=require('./print.cjs');
const names=require('./names.cjs');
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
const source=e=>e.id==='christmas'?'/art/62.webp':e.id==='lunar'?'/spring-paper/print/goat.webp':asset(e,0);
const title=e=>e?e.en+' Cards':'Holiday Cards';
const holidayLink=()=>`<a class="ep-back" href="${indexPath}">${left}${t('All holidays','全部节日')}</a>`;
function tile(e,i){
 const terms=[e.en,e.zh,e.aliases,...(e.special?[]:e.motifs.flatMap(k=>names[k])),...when(e)].join(' ');
 return `<a class="ep-tile ep-${e.id}" href="${e.path}" data-month="${e.month}" data-group="${e.group}" data-keywords="${esc(terms)}">
   <div><img src="${source(e)}"${proof(source(e))} alt="" width="300" height="400" ${i<4?'':'loading="lazy" '}decoding="async"></div>
   <span class="ep-date">${t(...when(e,true))}</span><h3>${t(e.en,e.zh)}</h3></a>`;
}
function directory(){
 const opt=(id,en,zh)=>`<option value="${id}" data-cn="${zh}">${en}</option>`;
 return `<main id="calendar">
 <div class="ep-intro">${ribbon(t('United States · '+year,'美国 · '+year))}
  <h1>${t('Holiday Cards','节日贺卡')}</h1>
  <p>${t('Find a date, choose a cover and write a note. Each holiday opens a little differently.','选个日子，挑张封面，写下一句想说的话。每个节日都有自己的打开方式。')}</p>
 </div>
 <div class="ep-filters">
  <label class="ep-query">${icon('M17 17l5 5M19 11A8 8 0 1 1 3 11a8 8 0 0 1 16 0')}<span class="ep-sr">${t('Search holidays','搜索节日')}</span>
   <input type="search" id="find" placeholder="Search holidays" autocomplete="off" data-hint="搜索节日"></label>
  <label><span class="ep-sr">${t('Month','月份')}</span><select id="month">${opt('','All months','全年')+months.map((m,i)=>opt(i+1,m,(i+1)+'月')).join('')}</select></label>
  <label><span class="ep-sr">${t('Occasion','场合')}</span><select id="kind">${opt('','All occasions','所有场合')+Object.entries(groups).map(([k,v])=>opt(k,...v)).join('')}</select></label>
 </div>
 <div class="ep-count"><output id="matches" for="month kind find" aria-live="polite">${events.length} / ${events.length}</output>
  <button id="reset-list" hidden>${t('Clear filters','清除筛选')}</button></div>
 <h2 class="ep-sr">${t('Holidays and observances','节日和纪念日')}</h2>
 <section class="ep-shelf">${events.map(tile).join('')}</section>
 <p id="no-match" hidden>${t('No matches. Try another month or clear your filters.','没找到合适的贺卡，换个月份或清除筛选试试。')}</p>
 <aside class="ep-notes">
  <h2>${t('About these dates','日期说明')}</h2>
  <p>${t('The calendar includes the 11 annual U.S. federal holidays and a selection of family, cultural, religious and civic occasions. Dates mark celebrations, including those on weekends. Office closures can differ. Inauguration Day is shown for its next cycle in 2029.','收录美国每年的 11 个联邦假日，以及部分亲友、文化、信仰与社区纪念日。所列为节日本身的日期，周末补休日可能不同。就职日列出下一届 2029 年的日期。')}</p>
  <p>${t('Multi-day holidays show the opening date. Jewish observances begin at sundown. Islamic dates are estimates and can vary by community and local moon sightings. Choose your own date for Friendsgiving.','多日节日标注起始日期。犹太节期从日落开始。伊斯兰节日为预计日期，以所在地观月及社群安排为准。朋友感恩聚餐可以自行约定日期。')}</p>
  <a href="https://www.usa.gov/holidays">${t('U.S. holidays on USA.gov','美国政府假日说明')}</a>
 </aside></main>`;
}
function stage(e){
 const image=e?`src="${asset(e,0)}" fetchpriority="high" alt="${esc(names[e.motifs[0]][0])}"`:'alt=""';
 return `<div class="ep-stage"><img class="ep-still" width="480" height="640" ${image}><div class="ep-film" aria-hidden="true"></div></div>`;
}
function picker(e){
 return `<div class="ep-swatches" role="group" aria-label="Card covers" data-label="选择封面">${e.motifs.map((k,i)=>`<button type="button" data-design="${i}" aria-pressed="${i===0}">
 <img src="${asset(e,i)}"${proof(asset(e,i))} width="45" height="60" alt=""><span class="ep-sr">${t(...names[k])}</span></button>`).join('')}</div>`;
}
function notes(e){
 return `<section class="ep-stories" id="occasion-wishes">
 <h2>${t('Wishes for '+e.en,e.zh+'寄语')}</h2>
 <div>${e.motifs.map((k,i)=>`<article>
  ${painted.has(k)?`<img class="ep-story-cover" src="${asset(e,i)}"${proof(asset(e,i))} loading="lazy" alt="" width="126" height="168">`:
    `<img class="ep-story-clip" src="${asset(e,i,true)}" loading="lazy" alt="" width="156" height="156">`}
  <h3>${t(...names[k])}</h3><p>${t(...e.notes[i])}</p>
  <button class="ep-note" type="button" data-use="${i}">${pen}${t('Use this wish','用这句祝福')}</button>
  <a href="${asset(e,i,true)}" class="ep-download" download>${painted.has(k)?`<img width="32" height="32" loading="lazy" src="${asset(e,i,true)}" alt="">`:down}${t('Clip art · SVG','下载剪贴画 · SVG')}</a></article>`).join('')}</div>
 </section>`;
}
function nearby(e){
 const peers=events.filter(o=>o.id!==e.id);
 const offset=events.indexOf(e);
 const priority=peers.filter(o=>o.group===e.group).sort((a,b)=>Math.abs(events.indexOf(a)-offset)-Math.abs(events.indexOf(b)-offset));
 const next=[...new Set([...priority.slice(0,2),...peers.slice(offset),...peers])].slice(0,4);
 return `<section class="ep-near"><div><h2>${t('More occasions','更多节日')}</h2>${holidayLink()}</div>
 <div class="ep-shelf">${next.map((o,i)=>tile(o,i+4)).join('')}</div></section>`;
}
function desk(e){
 const game=e.id==='new-year';
 const gameAside=game?`<details id="midnight"><summary>${t('Play the midnight game','玩跨年问答')}${right}</summary>
 ${require('../new-year-choice.cjs').hero()}</details>`:'';
 return `<main id="collection" data-occasion="${e.id}" style="--ep-pigment:${palettes[e.palette][0]}">
 <p class="ep-message" id="ep-flash" role="alert" hidden></p>
 <div class="ep-way">${holidayLink()}<span>${t(...when(e))}</span></div>
 <div class="ep-hero">
  <div class="ep-title">${ribbon(t('Animated cards','手绘动画贺卡'))}<h1>${t(title(e),e.zh+'贺卡')}</h1></div>
  <div class="ep-showcase">
    <div class="ep-display">
     <button class="ep-arrow" data-turn="-1" aria-label="Previous card" data-label="上一张">${left}</button>
     ${stage(e)}
     <button class="ep-arrow" data-turn="1" aria-label="Next card" data-label="下一张">${right}</button>
     <button id="save" aria-label="Save this card" data-label="收藏贺卡" aria-pressed="false">${heart}</button>
    </div>
    <div class="ep-caption" aria-live="polite"><span id="slot">01 / 03</span><strong class="ep-name">${t(...names[e.motifs[0]])}</strong><button type="button" class="ep-replay" aria-label="Replay animation" data-label="重播动画">${replay}</button></div>
  </div>
  <p class="ep-lede">${t(...e.description)}</p>
  <div class="ep-choose">${picker(e)}<button id="draw">${draw}${t('Surprise me','随机抽一张')}</button></div>
  <div class="ep-cta">
   <div class="ep-actions"><button class="ep-main" id="write">${pen}${t('Write a card','写贺卡')}</button><button class="ep-alt" id="preview">${play}${t('Preview','预览')}</button></div>
   <p>${t('Free to send · No sign-up','免费分享 · 无需注册')}</p>
  </div>
  ${game?`<a class="ep-game-link" href="#midnight">${t('Or try a three-ending New Year quiz','也可以玩三种结局的跨年问答')} ${right}</a>`:''}
 </div>
 ${gameAside}${notes(e)}${nearby(e)}
 <noscript>${t('Turn on JavaScript to play the animations and write a card. The illustrations below are available to download.','启用 JavaScript 后即可播放动画和写贺卡，也可以直接下载下方插画。')}</noscript>
 </main>${writer(e)}${viewer(e)}`;
}
function close(){
 return `<button type="button" class="ep-x" aria-label="Close" data-label="关闭">${icon('M5 5l14 14M5 19 19 5')}</button>`;
}
function writer(e){
 return `<dialog class="ep-dialog" id="writer" aria-labelledby="form-title">
 <div class="ep-head"><h2 id="form-title">${t('Write your card','写下祝福')}</h2>${close()}</div>
 <form id="wish-form">
  <div class="ep-selected">${picker(e)}<strong class="ep-name"></strong></div>
  <label>${t('To','收件人')}<input id="to" maxlength="42" placeholder="Name (optional)" data-hint="名字（选填）" autocomplete="off"></label>
  <label>${t('Your message','祝福语')}<textarea id="note" rows="4" maxlength="450" required></textarea></label>
  <div class="ep-tools"><button type="button" id="suggest">${t('Try another wish','换一句祝福')}</button><output for="note" id="chars"></output></div>
  <label>${t('From','署名')}<input id="from" maxlength="42" placeholder="Your name (optional)" data-hint="你的名字（选填）" autocomplete="off"></label>
  <p class="ep-hint">${t('Anyone with your link can read your note.','获得链接的人都能看到这段话。')}</p>
  <button class="ep-main" type="submit">${t('Preview & share','预览并分享')}${right}</button>
 </form></dialog>`;
}
function viewer(e){
 return `<dialog class="ep-dialog" id="reader" aria-labelledby="reader-title">
 <div class="ep-head"><h2 id="reader-title" tabindex="-1">${t(e.en,e.zh)}</h2>${close()}</div>
 <section class="ep-inside">
 <div class="ep-package">
 <button class="ep-open" type="button" aria-label="Open your card" data-label="打开贺卡"><i class="ep-envelope"><span class="ep-lining"></span><img class="ep-stamp" alt="" width="72" height="72"></i><strong>${t('Open your card','打开贺卡')}</strong></button>
 ${stage()}
 </div>
 <div class="ep-letter">
  <div class="ep-sheet">
   <strong id="dear" dir="auto"></strong><p id="written" dir="auto"></p><em id="signed" dir="auto"></em>
  </div>
  <div class="ep-tools"><button type="button" class="ep-replay">${replay}${t('Replay','重播')}</button><button id="png" type="button">${down}${t('Save image','保存图片')}</button></div>
  <div id="ep-review" class="ep-actions">
   <button class="ep-alt" id="revise">${pen}${t('Edit','修改')}</button>
   <button class="ep-main" id="copy">${copy}${t('Copy link','复制链接')}</button>
  </div>
  <button class="ep-native" id="share" hidden>${t('More ways to share','更多分享方式')}</button>
  <button class="ep-main" id="reply" hidden>${pen}${t('Send a card back','回寄一张')}</button>
  <p class="ep-status" role="status"></p>
  <input readonly id="manual" aria-label="Card link" data-label="贺卡链接" hidden>
 </div></section></dialog>`;
}
function render(e,assets){
 const path=e?e.path:indexPath,url=origin+path;
 const heading=e?'Free Animated '+title(e):'Holiday Cards for U.S. Holidays & Observances '+year;
 const description=e?e.description[0]+' Choose an animated card, add your message and share a free link.':
 'Find free animated greeting cards by holiday and month. Browse U.S. holiday dates, choose a hand-drawn cover and send a personal wish.';
 const items=e?e.motifs.map((k,i)=>({name:names[k][0],image:origin+asset(e,i),url:url+'?design='+(i+1)})):
  events.map(o=>({name:o.en,url:origin+o.path,image:origin+source(o)}));
 const crumbs=[['Home','/'],['Holiday Cards',indexPath],...(e?[[title(e),path]]:[])];
 const graph=[{'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,href],i)=>({'@type':'ListItem',position:i+1,name,item:origin+href}))},
 {'@type':'CollectionPage',url,name:heading,description,mainEntity:{'@type':'ItemList',itemListElement:items.map((o,i)=>({'@type':'ListItem',position:i+1,...o}))}}];
 const legacy=e&&['easter','new-year'].includes(e.id);
 const special=e?.id==='new-year'?`<link rel="stylesheet" href="${assets.gameCss}"><script defer src="${assets.gameJs}"></script>`:'';
 const photo='/holiday-share/'+(e?e.id:'calendar')+'.jpg';
 return `<!doctype html><html lang="en-US" data-xmas-theme="day"><head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
 <title>${esc(heading)} | Animated Xmas Cards</title><meta name="description" content="${esc(description)}">
 <link rel="canonical" href="${url}">
 <meta property="og:title" content="${esc(heading)}"><meta property="og:type" content="website"><meta property="og:url" content="${url}">
 <meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${origin+photo}">
 <meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
 <meta property="og:image:alt" content="${esc(e?e.en+' · '+e.motifs.map(k=>names[k][0]).join(', '):'Holiday cards for the year ahead')}">
 <meta name="twitter:card" content="summary_large_image">
 <script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')}</script>
 ${legacy?boot+'<link rel="stylesheet" href="/spring-paper/occasion-bridge.css">':theme.init+'<script defer src="'+assets.language+'"></script>'}
 ${special}
 <link rel="stylesheet" href="${assets.css}">
 <script defer src="${assets.js}"></script>
 </head><body class="edition">${paperHeader(path)}
 ${e?desk(e):directory()}${paperFooter()}${legacy?studio:''}</body></html>`;
}
module.exports={render,source};
