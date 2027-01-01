'use strict';
const {paperHeader,paperFooter}=require('./site-frame.cjs');
const {routes,ui:{t,link,img,boot,studio}}=require('./spring.cjs');
const [cards,crafts,tool,templates]=routes;
const modified='2027-01-01';
const name='Free Animated Greeting Cards for Every Celebration';
const title='Free Animated Greeting Cards | Animated Xmas Cards';
const description='Browse free animated greeting cards for U.S. holidays, cultural festivals and family celebrations. Add your own note and send a link your friend can open without signing up.';
const paper='/spring-paper/';
const {glyph,postmark,sparkles,pocket}=require('./studio-art.cjs');
const {hero,selection,archived,occasions,recipients}=require('./print-catalog.cjs');
const {proof}=require('./holidays/covers.cjs');
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');

const celebrations=[
 {path:cards,image:'/postage/lunar.svg',title:['Spring Festival','春节'],copy:['Unfold a paper wish','剪一张生肖窗花']},
 {path:'/easter-cards/',image:'/postage/easter.svg',title:['Easter','复活节'],copy:['See the Easter parade','看复活节游行']},
 {path:'/christmas-cards/',image:'/postage/christmas.svg',title:['Christmas','圣诞节'],copy:['Scratch to reveal','刮开金箔读祝福']},
 {path:'/animated-new-year-cards/',image:'/postage/midnight.svg',title:['New Year’s Day','元旦'],copy:['Send a January 1 wish','给 1 月 1 日的祝福']}
];
const workshop=[
 [cards,'wings',['Free Chinese New Year Cards','春节剪纸贺卡'],['Pick a design and write a wish.','挑选图案，写一句新春祝福。']],
 [crafts,'fu',['Chinese New Year Crafts','春节亲子手工'],['Find a project by age and time.','按年龄和时间挑一个手工项目。']],
 [tool,'peony',['Chinese Paper Cutting Online','在线中国剪纸'],['Fold a sheet and cut your own pattern.','对折红纸，随心剪出新花样。']],
 [templates,'window',['Printable Paper Cutting Templates','可打印剪纸模板'],['Download a PDF or SVG for your craft table.','下载 PDF 或 SVG 纸样，打印后动手剪。']]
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
function artwork({src,pattern,occasion},eager){
 if(pattern==null)return img(src,'',540,720,eager).replace('>',proof(src)+'>');
 const face=occasion==='lunar'?['Happy Lunar New Year','新春快乐']:occasion==='easter'?['Happy Easter','复活节快乐']:['Happy New Year','新年快乐'];
 return `<span class="cut-print cut-${pattern}" aria-hidden="true">
  <i></i>${img(src,'',600,600,eager)}<em>${t(...face)}</em><i></i>
 </span>`;
}
function saveButton(){
 return `<button class="save-print" type="button" aria-pressed="false">${glyph('heart',21)}<span class="gallery-sr">${t('Save card','收藏贺卡')}</span></button>`;
}
function tile(card,eager=false){
 const {id,occasion,name,keywords,roles,url,pattern}=card;
 return `<article class="stationery" data-print="${id}" data-category="${occasion}" data-roles="${roles.join(' ')}" data-tags="${escape(keywords)}"${pattern==null?'':' data-fold="'+pattern+'"'}>
  <a href="${escape(url)}" class="print-link">
   <span class="print-face">${artwork(card,eager)}</span>
   <span class="print-name">${t(...name)}<small class="print-occasion">${t(...(card.event||occasions[occasion]))}</small></span>
  </a>
  ${saveButton()}
 </article>`;
}
function featured(){
 return `<section id="start" class="shop-front">
  <div class="shop-wrap">
   <div class="shop-title">
    <div class="date-ribbon" hidden>
     <button type="button" id="earlier">${glyph('back',17)}</button>
     <time id="edition-date"></time>
     <button type="button" id="later">${glyph('next',17)}</button>
     <button type="button" id="date-reset" hidden>${t('Today','今天')}</button>
    </div>
    <h1>${t('Free Animated Greeting Cards','免费动画贺卡')} <em>${t('for Every Celebration','每个节日，寄一份心意')}</em></h1>
    <p>${t('Pick a design, write a note and share a link. No sign-up needed.','选一张喜欢的卡，写下祝福，分享链接就能送出。无需注册。')}</p>
   </div>
   <div class="letter-stage">
    ${sparkles}${postmark}
    <div class="post-bundle">
     <div class="post-back"></div>${hero.map(card=>tile(card,true)).join('')}${pocket}
    </div>
   </div>
   <div class="shop-actions">
    <a class="studio-primary" id="edition-link" href="#gallery">${t('Browse cards','挑选贺卡')}${glyph('next')}</a>
    <a id="edition-make" class="studio-outline" hidden>${glyph('cut',18)}${t('Cut paper','动手剪纸')}</a>
    <button id="surprise" type="button">${glyph('shuffle')}${t('Surprise me','帮我选一张')}</button>
   </div>
   <div id="edition-also" hidden></div>
  </div>
 </section>`;
}
function gallery(){
 return `<section id="gallery" class="shop-wrap" aria-labelledby="gallery-name">
  <div class="gallery-tools">
   <div class="gallery-title">
    <h2 id="gallery-name" tabindex="-1">${t('Card gallery','贺卡馆')}</h2>
    <a class="all-dates" href="/holiday-cards/">${t('All holidays','全部节日')}${glyph('next',16)}</a>
    <button id="clear-prints" type="button" hidden>${t('Reset','重置筛选')}</button>
   </div>
   <label class="print-search">
    ${glyph('search',19)}<span class="gallery-sr">${t('Search cards','搜索贺卡')}</span>
    <input id="print-search" type="search" placeholder="Search cards" autocomplete="off" maxlength="64">
   </label>
   <label class="who-for which-day">
    ${glyph('gift',18)}<span class="gallery-sr">${t('Occasion','贺卡分类')}</span>
    <select id="card-occasion"></select>${glyph('down',16)}
   </label>
   <label class="who-for">
    ${glyph('person',18)}<span class="gallery-sr">${t('Recipient','送给谁')}</span>
    <select id="for-whom">${Object.entries(recipients).map(([key,[en,zh]])=>`<option value="${key}" data-cn="${zh}">${en}</option>`).join('')}</select>
    ${glyph('down',16)}
   </label>
  </div>
  <div class="category-rail"><div id="occasions" role="group" aria-label="Occasions">${Object.entries(occasions).map(([key,labels])=>`<button type="button" data-pick="${key}" aria-pressed="${key==='all'}">${t(...labels)}</button>`).join('')}
    <button type="button" data-pick="saved" aria-pressed="false">${glyph('heart',17)}${t('Saved','收藏')}</button>
  </div></div>
  <div id="gallery-status" class="gallery-sr" role="status"></div>
  <div class="print-grid">${selection.map(card=>tile(card)).join('')}</div>
  <template id="saved-paper">${archived.map(card=>tile(card)).join('')}</template>
  <div id="no-prints" hidden>${glyph('letter',34)}
    <h3></h3><p></p>
    <button type="button" id="reset-gallery">${t('Show all cards','查看所有贺卡')}</button>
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
    <a id="fold-print" hidden>${glyph('cut',19)}${t('Cut this illustration','剪出这张插画')}</a>
    <a id="open-print">${glyph('eye',19)}${t('Preview opening','预览收卡效果')}</a>
    <button type="button" data-sample="0">${glyph('eye',19)}${t('Open a sample','拆一张样卡')}</button>
   </div>
  </div>
 </dialog>`;
}
function collections(){
 return `<section class="season-choices">
  <h2 id="celebrations">${t('Choose a celebration','逛逛节日专题')}</h2>
  <div class="season-shelf">${celebrations.map(({path,image,title,copy})=>`<a href="${path}">
   ${img(image,'',168,126)}
   <div><h3>${t(...title)}</h3><p>${t(...copy)}</p></div>${glyph('next')}
  </a>`).join('')}</div>
 </section>`;
}
function studioLinks(){
 const icons=['letter','book','cut','file'];
 return `<section class="season-studio shop-wrap">
  <div class="workshop-table">
   <div class="workshop-illustration">
    <div class="workshop-sheet"><div></div></div>
    ${img(paper+'studio/shears.svg','',300,160)}
   </div>
   <div class="workshop-info">
    <h2>${t('Paper-cut workshop','新春剪纸工坊')}</h2>
    <div class="home-paper-tools">${workshop.map(([href,,label],i)=>`<a href="${href}">${glyph(icons[i])}${t(...label)}${glyph('next',18)}</a>`).join('')}</div>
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
 <meta name="theme-color" content="#faf8f1"><meta name="referrer" content="no-referrer">
 <link rel="stylesheet" href="/spring-paper/paper.css">${boot}${head}</head>
 <body data-page="home">
 ${paperHeader('/')}
 <main>${featured()}${gallery()}<div id="ax-home-guide">${collections()}${studioLinks()}</div>${quickView()}</main>
 ${paperFooter()}
 ${studio}</body></html>`;
}
module.exports={render,images,modified};
