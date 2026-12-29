'use strict';
// One set of real links, including when scripts are blocked. The envelope also
// belongs to the standalone card app, so use its source of truth here.
const fs=require('node:fs');
const {join}=require('node:path');
const theme=require('./site-theme.cjs');
const brand=fs.readFileSync(join(__dirname,'index.html'),'utf8').match(/<header class="hero-header">\s*<strong>(<svg.*?<\/svg>)/)[1];
const primary=[
 ['/','Home','首页','ホーム','Inicio'],
 ['/christmas-cards/','Christmas','圣诞','クリスマス','Navidad'],
 ['/animated-new-year-cards/','New Year','元旦','新年','Año Nuevo'],
 ['/chinese-new-year-cards/','Spring Festival','春节','春節','Año Lunar'],
 ['/easter-cards/','Easter','复活节','イースター','Pascua']
];
const lunar=['/lunar-new-year-cards/','Lunar New Year','农历新年祝福','旧正月','Año Nuevo lunar'];
const emoji=['/emoji-connect/','Emoji Post','全球连线','絵文字ポスト','Correo emoji'];
const groups=[
 [['Christmas','圣诞','クリスマス','Navidad'],[
  ['/christmas-cards/#card-ideas','Card ideas','贺卡灵感','カードのヒント','Ideas'],
  ['/christmas-thank-you-cards/','Thank You','感谢卡','ありがとう','Gracias'],
  ['/christmas-card-for-myself/','For Myself','写给自己','自分へ','Para mí'],
  ['/letter-to-santa/','Dear Santa','给圣诞老人写信','サンタへ','Para Papá Noel'],
  ['/animated-christmas-cards-for-whatsapp/','WhatsApp','WhatsApp 贺卡','WhatsApp','WhatsApp'],
  ['/snowfall-christmas-cards/','Snowy cards','飘雪贺卡','雪のカード','Con nieve'],
  ['/christmas-snow-forecast/','Snow forecast','圣诞降雪预报','雪予報','Previsión de nieve']
 ]],
 [['Paper Bloom','剪纸工坊','切り紙','Papel recortado'],[
  lunar,
  ['/chinese-new-year-crafts/','Paper crafts','春节手工','紙工作','Manualidades'],
  ['/chinese-paper-cutting/','Cut online','在线剪纸','切り紙を作る','Recortar'],
  ['/chinese-paper-cutting/templates/','Templates','剪纸模板','型紙','Plantillas']
 ]],
 [['Explore','更多玩法','その他','Explorar'],[
  emoji,
  ['/guides/','Help & guides','玩法指南','遊び方','Guías y ayuda']
 ]]
];
const icon=path=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${path}"/></svg>`;
const home=icon('M3 10.5 12 3l9 7.5M5 9v11h5v-6h4v6h5V9');
const more=icon('M3 5.5h18M3 12h18M3 18.5h18');
const caret=icon('m6 9 6 6 6-6');
const moreLabel=['More','更多','もっと見る','Más'];
const labels=[moreLabel,...primary.map(item=>item.slice(1))];
for(const [heading,items] of groups)labels.push(heading,...items.map(item=>item.slice(1)));
const translations=Object.fromEntries(labels.map(([en,zh,ja,es])=>[en,{zh,ja,es}]));
const text=([en])=>'<span>'+en.replaceAll('&','&amp;')+'</span>';
function section(path){
 if(/^\/(?:chinese-|lunar-new-year-)/.test(path))return '/chinese-new-year-cards/';
 if(/^\/(?:christmas-|animated-christmas-|letter-to-santa|funny-|snowfall-|watch\/christmas-)/.test(path))return '/christmas-cards/';
 return path;
}
function frame(path,controls,shortcuts=""){
 const link=([url,...labels])=>{
  const href=path==='/christmas-cards/'&&url==='/christmas-cards/#card-ideas'?'#card-ideas':url;
  const current=url===path?' aria-current="page"':url===section(path)?' data-section':'';
  return `<a href="${href}"${current}>${url==='/'?home:''}${text(labels)}</a>`;
 };
 const links=groups.map(([heading,items])=>`<div class="frame-group"><b>${text(heading)}</b>${items.map(link).join('')}</div>`).join('');
 const active=primary.some(([url])=>url===section(path))?'':' data-section';
 return `<div id="site-frame">
 <a class="frame-brand" href="/" translate="no">${brand}<span>Animated Xmas Cards</span></a>
 <nav class="site-nav" aria-label="Card collections" translate="no">
  ${primary.map(link).join('')}
  <details class="frame-more"${active}>
   <summary>${more}${text(moreLabel)}${caret}</summary>
   <div class="frame-directory">${shortcuts}${links}</div>
  </details>
 </nav>
 ${controls}
</div>`;
}
function paperHeader(path){
 return `<header class="season-home-header">${frame(path,'<div class="prefs">'+theme.button+'<button id="lang" type="button">简体中文</button></div>')}</header>`;
}

function paperFooter(){
 const links=items=>items.map(([url,en,zh])=>`<a href="${url}"><span data-cn="${zh}">${en}</span></a>`).join('');
 return `<footer class="shell frame-footer">
  <a class="frame-brand" href="/">${brand}<span>Animated Xmas Cards</span></a>
  <div>${links([...primary.slice(1),lunar,emoji])}</div>
  <div data-site-info>${links([['/about/','About','关于我们'],['/contact/','Contact','联系'],['/privacy/','Privacy','隐私'],['/terms/','Terms','条款']])}</div>
 </footer>`;
}

module.exports={translations,brand,frame,paperHeader,paperFooter};
