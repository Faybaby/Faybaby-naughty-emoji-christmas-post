'use strict';
const {paperHeader,paperFooter}=require('./site-frame.cjs');
const {routes,ui:{t,link,img,boot,studio}}=require('./spring.cjs');
const [cards,crafts,tool,templates]=routes;
const modified='2027-01-02';
const name='Free Animated Greeting Cards for Every Celebration';
const title='Free Animated Greeting Cards | Animated Xmas Cards';
const description='Find free animated greeting cards for local holidays, cultural festivals and family celebrations. Add your own note and send a link your friend can open without signing up.';
const {glyph}=require('./studio-art.cjs');
const {hero,galleries,archived,occasions,recipients,collections:groupPrints}=require('./print-catalog.cjs');
const {proof}=require('./holidays/covers.cjs');
const {levels,levelsZh}=require('./spring-patterns.cjs');
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');

const celebrations=[
 {path:cards,image:'/postage/lunar.webp',title:['Spring Festival','春节'],copy:['Unfold a paper wish','剪一张生肖窗花']},
 {path:'/easter-cards/',image:'/postage/easter.webp',title:['Easter','复活节'],copy:['See the Easter parade','看复活节游行']},
 {path:'/christmas-cards/',image:'/postage/christmas.webp',title:['Christmas','圣诞节'],copy:['Scratch to reveal','刮开金箔读祝福']},
 {path:'/animated-new-year-cards/',image:'/postage/midnight.webp',title:['New Year’s Day','元旦'],copy:['Send a January 1 wish','给 1 月 1 日的祝福']}
];
const workshop=[
 ['/landmark-paper-cuts/','/spring-paper/folds/tiantan.svg',['World Landmarks in Paper','纸上环游 · 世界建筑剪纸'],['Cut a skyline, one fold at a time.','从天坛开始，对折剪出一座城。']],
 ['/chinese-new-year-window-decorations/','/spring-paper/print/window.svg',['Decorate a window for 2027','新春贴窗花小游戏'],['Clear the frost and hang your designs.','轻轻擦开霜，贴上你剪的窗花。']]
];
const workshopLinks=[
 [cards,'letter',['Free Chinese New Year Cards','春节剪纸贺卡']],
 [tool,'cut',['Chinese Paper Cutting Online','在线中国剪纸']],
 [crafts,'book',['Chinese New Year Crafts','春节亲子手工']],
 [templates,'file',['Printable Paper Cutting Templates','可打印剪纸模板']]
];
const images=[...hero.map(item=>item.src),...celebrations.map(item=>item.image)];
function metadata(url){
 const pic=new URL('/holiday-share/home.jpg?v=2',url).href;
 const list=[["/holiday-cards/","Holiday Cards"],...celebrations.map(item=>[item.path,item.title[0]+' Cards'])];
 const graph=[
  {'@type':'WebSite','@id':url+'#website',url,name:'Animated Xmas Cards'},
  {'@type':'CollectionPage','@id':url+'#page',url,name,description,image:pic,dateModified:modified,
   isPartOf:{'@id':url+'#website'},inLanguage:'en-US',mainEntity:{
    '@type':'ItemList',numberOfItems:list.length,
    itemListElement:list.map(([path,name],i)=>({'@type':'ListItem',position:i+1,name,url:new URL(path,url).href}))
   }}
 ];
 return `<title>${title}</title>
 <meta name="description" content="${description}"><link rel="canonical" href="${url}">
 <meta property="og:type" content="website"><meta property="og:url" content="${url}">
 <meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
 <meta property="og:image" content="${pic}"><meta property="og:image:alt" content="A midnight dance, a Valentine train and an Easter rabbit in a top hat">
 <meta name="twitter:card" content="summary_large_image">
 <script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph})}</script>`;
}
function artwork({src,pattern},eager){
 if(pattern==null)return img(src,'',540,720,eager).replace('>',proof(src)+'>');
 return `<span class="cut-print" aria-hidden="true">${img(src,'',600,600,eager)}</span>`;
}
function saveButton(){
 return `<button class="save-print" type="button" aria-pressed="false">${glyph('heart',21)}<span class="gallery-sr">${t('Save card','收藏贺卡')}</span></button>`;
}
function tile(card,eager=false){
 const {id,occasion,name,roles,url,pattern,tier,folds}=card;
 const caption=tier==null?card.event||occasions[occasion]:
  [levels[tier]+' · '+(folds===4?'Quarter fold':'Half fold'),levelsZh[tier]+' · '+(folds===4?'四折':'对折')];
 return `<article class="stationery" data-print="${id}" data-category="${tier==null?occasion:'level-'+tier}" data-roles="${roles.join(' ')}"${pattern==null?'':' data-fold="'+pattern+'"'}>
  <a href="${escape(url)}" class="print-link">
   <span class="print-face">${artwork(card,eager)}</span>
   <span class="print-name">${t(...name)}<small class="print-occasion">${t(...caption)}</small></span>
  </a>
  ${saveButton()}
 </article>`;
}
const arrow=`<svg viewBox="0 0 40 16" width="36" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M1 8h37m-8-7 8 7-8 7"/></svg>`;
const play=`<svg viewBox="0 0 18 18" width="17" height="17" aria-hidden="true"><path fill="currentColor" d="M3 2q0-1.6 1.6-.8L16 8q1.5 1 0 2L4.6 16.8Q3 17.6 3 16Z"/></svg>`;
function featured(){
 return `<section id="start" class="shop-front shop-wrap" data-world-cover>
  <div class="shop-title">
   <h1>${t('Free Animated Greeting Cards','免费动画贺卡')} <em>${t('for Every Celebration','每个节日，寄一份心意')}</em></h1>
   <h2 hidden></h2>
   <p>${t('Pick a design, write a note and share a link. No sign-up needed.','选一张喜欢的卡，写下祝福，分享链接就能送出。无需注册。')}</p>
   <div class="shop-actions">
    <a id="edition-make" href="/animated-new-year-cards/?design=1#paper">${glyph('letter',18)}${t('Make this card','制作这张贺卡')}</a>
    <a id="edition-preview" href="/animated-new-year-cards/?design=1#paper-preview">${play}${t('Preview','预览')}</a>
   </div>
  </div>
  <div class="letter-stage">
   <span class="mail-scene" aria-hidden="true"></span>
   <div class="post-bundle">
    <a class="world-sample" href="/animated-new-year-cards/?design=1#paper">
     <span class="world-cover cut-cover"><span class="paper-finish" aria-hidden="true" style="--stencil:url('/spring-paper/folds/clock.svg')"></span>
      <span class="world-type"><small>01　✦　01</small><strong>${t('New Year’s Day','元旦')}</strong></span>
     </span>
    </a>
   </div>
  </div>
  <div class="stamp-desk">
   <div class="edition-line" hidden>
    <span id="edition-name"></span><time id="edition-date"></time>
   </div>
   <div class="edition-links">
    <a id="edition-link" href="/holiday-cards/">${glyph('book',18)}${t('See all holidays','全部节日')}</a>
    <a id="edition-window" href="/chinese-new-year-window-decorations/" hidden><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><path d="M3 3h18v18H3zM3 12h4l5-5 5 5h4M12 3v4M7 12l5 5 5-5M12 17v4"/></svg>${t('Decorate a window','贴窗花')}</a>
   </div>
   <div class="date-ribbon" hidden>
    <button type="button" id="earlier">${arrow}</button>
    <span id="cover-position"></span>
    <button type="button" id="later">${arrow}</button>
    <button type="button" id="date-reset" hidden>${t('Today','今天')}</button>
   </div>
   <div id="edition-also" hidden></div>
  </div>
 </section>`;
}
function printSets(medium,items){
 const headings={singles:['More holidays','更多节日'],notes:['Personal notes','特别心意']};
 let previous;
 return groupPrints(items).map(({cards,key,band})=>{
  const name=medium+'-'+key;
  const divider=previous!==band&&headings[band]
   ?`<p class="set-divider" data-divider="${band}">${t(...headings[band])}</p>`:'';
  previous=band;
  return `${divider}<section class="holiday-set" data-occasion="${key}" data-band="${band}" aria-labelledby="label-${name}">
   <div class="set-top">
    <span class="set-stack" aria-hidden="true" hidden></span>
    <h3 id="label-${name}">${t(...occasions[key])}</h3>
    <span class="set-count" hidden></span>
    <button class="set-toggle" type="button" hidden><span></span>${glyph('next',17)}</button>
   </div>
   <div class="set-cards" id="cards-${name}">${cards.map(card=>tile(card)).join('')}</div>
  </section>`;
 }).join('');
}
function gallery(){
 const filters={all:['All levels','全部难度'],...Object.fromEntries(levels.map((en,i)=>['level-'+i,[en,levelsZh[i]]])),saved:['Saved','收藏']};
 const drawnOccasions=Object.fromEntries(Object.entries(occasions).filter(([key])=>key==='all'||galleries.drawn.some(item=>item.occasion===key)));
 const choices=options=>Object.entries(options).map(([key,[en,zh]])=>`<option value="${key}" data-cn="${zh}">${en}</option>`).join('');
 const labels={drawn:['Hand-drawn','手绘'],paper:['Paper cuts','剪纸']};
 const tabs=Object.entries(galleries).map(([key,items])=>`<button type="button" role="tab" id="tab-${key}" data-medium="${key}" aria-selected="${key==='drawn'}" aria-controls="prints-${key}" tabindex="${key==='drawn'?0:-1}">
  ${glyph(key==='drawn'?'pencil':'cut',18)}${t(...labels[key])}<small>${items.length}</small>
 </button>`).join('');
 const panels=Object.entries(galleries).map(([key,items])=>`<noscript><h3>${labels[key][0]}</h3></noscript>
  <div class="print-grid" id="prints-${key}" data-medium="${key}" role="tabpanel" aria-labelledby="tab-${key}">${printSets(key,items)}</div>`).join('');
 return `<section id="gallery" class="shop-wrap" aria-labelledby="gallery-name" data-medium="drawn">
  <div class="gallery-title">
   <h2 id="gallery-name" tabindex="-1">${t('Cards by holiday','按节日选卡')}</h2>
   <div class="view-switch" hidden>
    <button type="button" data-view="grid" aria-pressed="true">
     <svg width="18" height="18" viewBox="0 0 22 22" fill="currentColor" aria-hidden="true"><path d="M2 2h7v7H2zm11 0h7v7h-7zM2 13h7v7H2zm11 0h7v7h-7z"/></svg>
     <span class="gallery-sr">${t('Grid view','网格视图')}</span>
    </button>
    <button type="button" data-view="list" aria-pressed="false">
     <svg width="18" height="18" viewBox="0 0 22 22" stroke="currentColor" fill="none" stroke-width="1.7" aria-hidden="true"><path d="M1 4h3m3 0h14M1 11h3m3 0h14M1 18h3m3 0h14"/></svg>
     <span class="gallery-sr">${t('List view','列表视图')}</span>
    </button>
   </div>
  </div>
  <div class="gallery-tools" hidden>
   <div id="gallery-tabs" role="tablist" aria-label="Card style" data-cn-label="贺卡风格">${tabs}</div>
   <form class="front-search" role="search">
    <label for="print-search">${glyph('search',18)}<span class="gallery-sr">${t('Search cards and holidays','搜索贺卡和节日')}</span></label>
    <input id="print-search" type="search" enterkeyhint="search" placeholder="Search holidays or cards" autocomplete="off" maxlength="64">
    <button type="submit">${glyph('next',19)}<span class="gallery-sr">${t('Search','搜索')}</span></button>
   </form>
   <button id="gallery-filter" type="button" aria-expanded="false" aria-controls="gallery-filters">
    ${glyph('sliders',18)}${t('Filters','筛选')}<b hidden></b>
   </button>
   <div id="gallery-filters" hidden>
    <div class="who-for which-day">
     ${glyph('gift',18)}<span class="gallery-sr" id="category-label">${t('Occasion','贺卡分类')}</span>
     <select id="card-occasion" aria-labelledby="category-label">${choices({...drawnOccasions,saved:['Saved','收藏']})}</select>
     <select id="cut-level" aria-label="Difficulty" data-cn-label="剪纸难度" hidden>${choices(filters)}</select>${glyph('down',16)}
    </div>
    <label class="who-for">
     ${glyph('person',18)}<span class="gallery-sr">${t('Recipient','送给谁')}</span>
     <select id="for-whom">${choices(recipients)}</select>
     ${glyph('down',16)}
    </label>
    <a class="all-dates" href="/holiday-cards/">${t('All holidays','全部节日')}${glyph('next',16)}</a>
   </div>
   <div class="gallery-actions" hidden>
    <button id="query-chip" type="button" hidden><span></span>${glyph('close',16)}</button>
    <span id="filter-summary"></span>
    <button id="clear-prints" type="button">${glyph('close',15)}${t('Reset','重置')}</button>
   </div>
  </div>
  <span id="surprise" hidden></span>
  <div id="gallery-status" class="gallery-sr" role="status"></div>
  ${panels}
  <template id="saved-paper">${printSets('paper',archived)}</template>
  <div id="no-prints" hidden>${glyph('letter',34)}
    <h3></h3><p></p>
    <button type="button" id="reset-gallery">${t('Browse cards','浏览贺卡')}</button>
  </div>
  <button id="more-prints" type="button" class="studio-outline">${t('Show more cards','加载更多贺卡')}${glyph('down',18)}</button>
 </section>`;
}
function quickView(){
 return `<dialog id="quick-print" aria-labelledby="quick-name">
  <div class="quick-layout">
   <button class="quick-close" type="button" autofocus>${glyph('close',23)}<span class="gallery-sr">${t('Close preview','关闭预览')}</span></button>
   <div class="quick-picture">
    <button type="button" data-step="-1">${glyph('back',23)}<span class="gallery-sr">${t('Previous card','上一张')}</span></button>
    <div id="quick-art"></div>
    <button type="button" data-step="1">${glyph('next',23)}<span class="gallery-sr">${t('Next card','下一张')}</span></button>
   </div>
   <div class="quick-info">
    <div class="quick-kicker"></div><span id="quick-status" class="gallery-sr" role="status"></span>
    <h2 id="quick-name" aria-live="polite"></h2>
    <p id="about-cut">${t('Fold and cut your own paper design. Your friend unfolds it to read your wish.','折一张纸，剪出花样，写下祝福。对方点开链接，亲手展开剪纸就能读到。')}</p>
    <p id="about-holiday" hidden>${t('Write a note and share a link. Your friend opens the envelope to see this illustration come to life.','写下祝福并分享链接。朋友拆开信封，就能看见这张插画动起来。')}</p>
    <p id="about-ink">${t('Write a personal note inside. Share the link and let them open the envelope.','在贺卡里写下祝福，分享链接，让对方亲手拆开信封。')}</p>
    <div class="quick-action">
     <a class="studio-primary" id="write-on-print">${t('Use this card','用这张贺卡')}${glyph('next')}</a>
     <button type="button" class="studio-primary" data-play="0" data-first>${t('Make this card','制作这张剪纸')}${glyph('next')}</button>
     ${saveButton()}
    </div>
    <a id="open-print">${glyph('eye',19)}${t('Preview opening','预览收卡效果')}</a>
    <button type="button" data-sample="0">${glyph('eye',19)}${t('Open a sample','拆一张样卡')}</button>
    <a id="fold-print" hidden>${t('Switch to paper cutting','切换到剪纸模式')}${glyph('next',16)}</a>
   </div>
  </div>
 </dialog>`;
}
function collections(){
 return `<section class="season-choices">
  <h2 id="celebrations">${t('Holiday collections','逛逛节日专题')}</h2>
  <div class="season-shelf">${celebrations.map(({path,image,title,copy})=>`<a href="${path}">
   ${img(image,'',580,435)}
   <div><h3>${t(...title)}</h3><p>${t(...copy)}</p></div>${glyph('next')}
  </a>`).join('')}</div>
 </section>`;
}
function studioLinks(){
 return `<section class="season-studio shop-wrap">
  <div class="workshop-table">
   <h2>${t('Paper-cut workshop','剪纸工坊')}</h2>
   <div class="workshop-projects">${workshop.map(([href,stencil,label,copy])=>`<a href="${href}">
    <i aria-hidden="true" style="--die:url('${stencil}')"></i>
    <div><h3>${t(...label)}</h3><p>${t(...copy)}</p></div>${glyph('next',19)}
   </a>`).join('')}</div>
   <div class="workshop-info">
    <div class="home-paper-tools">${workshopLinks.map(([href,icon,label])=>`<a href="${href}">${glyph(icon,18)}${t(...label)}${glyph('next',17)}</a>`).join('')}</div>
    ${link(cards+'#zodiac','Year of the Goat wishes for 2027','2027 羊年祝福语')}
   </div>
  </div>
  <div class="set-promo">
   ${glyph('gift',34)}
   <div><h2>${t('Sending more than one?','一次寄给好几个人？')}</h2>
   <p>${t('Open a set of six Christmas cards, write each note and review them together.','拆开一套六张圣诞贺卡，分别写好祝福，再一起检查。')}</p></div>
   <a class="studio-primary" href="/christmas-cards/?hero=box">${t('Explore box sets','去拆套盒')}${glyph('next')}</a>
  </div>
 </section>`;
}
function render({url,compat,head}){
 return `<!doctype html><html lang="en-US" data-xmas-theme="day"><head><meta charset="utf-8"><script>${compat}</script>
 <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
 ${metadata(url)}
 <meta name="theme-color" data-mast-color content="#222123"><meta name="referrer" content="no-referrer">
 <link rel="stylesheet" href="/spring-paper/paper.css">${boot}${head}</head>
 <body data-page="home">
 ${paperHeader('/')}
 <main>${featured()}${collections()}${gallery()}<div id="ax-home-guide">${studioLinks()}</div>${quickView()}</main>
 ${paperFooter()}
 ${studio}</body></html>`;
}
module.exports={render,images,modified};
