'use strict';
const {paperHeader,paperFooter}=require('./site-frame.cjs');
const {routes,ui:{t,link,img,boot,studio}}=require('./spring.cjs');
const [cards,crafts,tool,templates]=routes;
const modified='2026-12-30';
const name='Free Animated Greeting Cards for Every Celebration';
const title='Free Animated Greeting Cards | Animated Xmas Cards';
const description='Choose a free animated card for Chinese New Year, Easter, Christmas or New Year. Add your own note and send a link your friend can open without signing up.';
const paper='/spring-paper/';
const butterfly=paper+'print/butterfly.webp';
const celebrations=[
 {path:'/lunar-new-year-cards/',image:'/postage/lunar.svg',title:['Lunar New Year','农历新年'],copy:['Send a zodiac wish','寄一张生肖贺卡']},
 {path:'/easter-cards/',image:'/postage/easter.svg',title:['Easter','复活节'],copy:['Fold a paper bunny','折一只春日纸兔']},
 {path:'/christmas-cards/',image:'/postage/christmas.svg',title:['Christmas','圣诞节'],copy:['Scratch to reveal','刮开金箔读祝福']},
 {path:'/animated-new-year-cards/',image:'/postage/midnight.svg',title:['New Year','元旦'],copy:['One quiz, three wishes','一道题，三份新年祝福']}
];
const workshop=[
 [cards,'wings',['Free Chinese New Year Cards','春节剪纸贺卡'],['Pick a design and write a wish.','挑选图案，写一句新春祝福。']],
 [crafts,'fu',['Chinese New Year Crafts','春节亲子手工'],['Find a project by age and time.','按年龄和时间挑一个手工项目。']],
 [tool,'peony',['Chinese Paper Cutting Online','在线中国剪纸'],['Fold a sheet and cut your own pattern.','对折红纸，随心剪出新花样。']],
 [templates,'window',['Printable Paper Cutting Templates','可打印剪纸模板'],['Download a PDF or SVG for your craft table.','下载 PDF 或 SVG 纸样，打印后动手剪。']]
];
const images=[butterfly,...celebrations.map(item=>item.image)];
function metadata(url){
 const pic=new URL(butterfly,url).href;
 const list=[[cards,workshop[0][2][0]],...celebrations.map(item=>[item.path,item.title[0]+' Cards'])];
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
 <meta property="og:image" content="${pic}"><meta property="og:image:alt" content="Red paper butterfly with heart-shaped wings">
 <meta name="twitter:card" content="summary">
 <script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph})}</script>`;
}
function featured(){
 return `<section id="start" class="hero shell">
  <div class="intro">
   <div class="eyebrow"><i></i>${t('Spring Festival · 2027','新春特辑 · 2027')}</div>
   <h1>${t('Free Animated Greeting Cards','免费动画贺卡')} <em>${t('for Every Celebration','每个节日，都有心意')}</em></h1>
   <p>${t('Send a paper butterfly for Chinese New Year. Your friend opens the link and unfolds its wings to read your wish.','新春寄一只纸蝴蝶。朋友点开链接，亲手展开蝶翼，读到你藏在里面的祝福。')}</p>
   <div class="actions">
    <a href="${cards}"><span>${t('Create a ','制作')}<span class="festival-name">${t('Chinese New Year ','春节')}</span>${t('Paper-Cut Card','剪纸贺卡')}</span></a>
    <button type="button" data-sample="0">${t('Open a sample','拆一张样卡')}</button>
   </div>
  </div>
  <div class="stage">
   ${img(paper+'studio/plum.svg','',400,360,true)}
   <button type="button" class="desk" data-play="0" data-first>
    <span class="paper">
     ${img(butterfly,'',600,600,true)}
     <span class="tip">${t('Fold your own butterfly','轻点纸面，折剪春蝶')}</span>
    </span>
    ${img(paper+'studio/shears.svg','',300,160,true)}
   </button>
  </div>
 </section>`;
}
function collections(){
 return `<section class="season-choices">
  <h2 id="celebrations">${t('Choose a celebration','按节日选贺卡')}</h2>
  <div class="season-shelf">${celebrations.map(({path,image,title,copy})=>`<a href="${path}">
   ${img(image,'',168,126)}
   <div><h3>${t(...title)}</h3><p>${t(...copy)}</p></div>
   <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>
  </a>`).join('')}</div>
 </section>`;
}
function studioLinks(){
 return `<section class="season-studio">
  <div class="season-heading"><h2>${t('Spring Festival workshop','新春剪纸工坊')}</h2>
   ${link(cards+'#zodiac','Year of the Goat wishes for 2027','2027 羊年祝福语')}</div>
  <div class="home-paper-tools">${workshop.map(([href,slug,label,copy])=>`<a href="${href}">
   ${img(paper+'print/'+slug+'.webp','')}<div><h3>${t(...label)}</h3><p>${t(...copy)}</p></div>
  </a>`).join('')}</div>
 </section>`;
}
function render({url,compat,head}){
 return `<!doctype html><html lang="en-US" data-xmas-theme="day"><head><meta charset="utf-8"><script>${compat}</script>
 <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
 ${metadata(url)}
 <meta name="theme-color" content="#faf2df"><meta name="referrer" content="no-referrer">
 <link rel="stylesheet" href="/spring-paper/paper.css">${boot}${head}</head>
 <body data-page="home">
 ${paperHeader('/')}
 <main>${featured()}<div class="below"><div id="ax-home-guide" class="shell">${collections()}${studioLinks()}</div></div></main>
 ${paperFooter()}
 ${studio}</body></html>`;
}
module.exports={render,images,modified};
