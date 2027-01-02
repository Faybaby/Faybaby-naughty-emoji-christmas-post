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
 ['/holiday-cards/','All holidays','全部节日','祝日一覧','Festividades'],
 ['/chinese-new-year-cards/','Spring Festival','春节','春節','Año Lunar'],
 ['/easter-cards/','Easter','复活节','イースター','Pascua']
];
const {events,months}=require('./holidays/calendar.cjs');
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
  ['/chinese-new-year-window-decorations/','Window game','新春贴窗花','窓飾り','Decorar la ventana'],
  ['/landmark-paper-cuts/','Paper landmarks','世界建筑剪纸','建物の切り紙','Monumentos de papel'],
  ['/chinese-new-year-crafts/','Paper crafts','春节手工','紙工作','Manualidades'],
  ['/chinese-paper-cutting/','Cut online','在线剪纸','切り紙を作る','Recortar'],
  ['/chinese-paper-cutting/templates/','Templates','剪纸模板','型紙','Plantillas']
 ]],
 [['Explore','更多玩法','その他','Explorar'],[
  emoji,
  ['/guides/','Help & guides','玩法指南','遊び方','Guías y ayuda']
 ]]
];
const icon=path=>`<svg aria-hidden="true" viewBox="0 0 24 24" class="frame-glyph"><path d="${path}"/></svg>`;
const heart=icon('M12 20.5 4 12.7C-1.4 7.1 5.5.4 10.6 5.4L12 6.8l1.4-1.4c5.1-5 12 1.7 6.6 7.3Z');
const more=icon('M3 5.5h18M3 12h18M3 18.5h18');
const closeMenu=icon('M5 5l14 14M5 19L19 5');
const caret=icon('m6 9 6 6 6-6');
const {glyph}=require('./studio-art.cjs');
const panel=icon('M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2M9 4v16m7-11-3 3 3 3');
const menuLabel=['Holiday menu','节日专题菜单','祝日一覧','Menú de fiestas'];
const favorites=['Saved','收藏','お気に入り','Guardadas'];
const find=['Search cards','搜索贺卡','カード検索','Buscar tarjetas'];
const fold=['Collapse','收起侧栏','折りたたむ','Contraer'];
const reveal=['Expand','展开侧栏','展開する','Expandir'];
const box=['/christmas-cards/?hero=box','Box sets','盲盒套装','ボックス','Cajas'];
const actions=[
 ['/#gallery','Gallery','贺卡馆','カード','Galería'],
 ['/#surprise','Draw a card','抽卡','引く','Sorpresa'],
 ['/chinese-paper-cutting/','Paper cut','剪纸','切り紙','Recortar'],box
];
const moreLabel=['More','更多','その他','Más'];
const skipLabel=['Skip to content','跳到正文','本文へ移動','Ir al contenido'];
const monthLabel=['Jump to month','按月份定位','月を選択','Ir al mes'];
const labels=[monthLabel,skipLabel,moreLabel,favorites,menuLabel,find,fold,reveal,...primary.map(a=>a.slice(1)),...actions.map(a=>a.slice(1))];
for(const [heading,items] of groups)labels.push(heading,...items.map(item=>item.slice(1)));
for(const [i,month] of months.entries())labels.push([month,(i+1)+'月',(i+1)+'月',
 ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'][i]]);
for(const e of events){
 const suffix=e.date.length===10?' '+e.date.slice(0,4):'';
 labels.push([e.en+suffix,e.zh+suffix])
}
const translations=Object.fromEntries(labels.map(([en,zh,ja,es])=>[en,{zh,ja,es}]));
const text=([en])=>'<span>'+en.replaceAll('&','&amp;')+'</span>';
function frame(path,controls,shortcuts=""){
 const current=url=>url===path?' aria-current="page"':'';
 const link=([url,...labels])=>{
  const href=path==='/christmas-cards/'&&url==='/christmas-cards/#card-ideas'?'#card-ideas':url;
  const cls=url==='/#surprise'?' class="frame-random"':'';
  return `<a href="${href}"${current(url)}${cls}>${text(labels)}</a>`;
 };
 const directory=groups.map(([heading,items])=>`<div class="frame-group"><b>${text(heading)}</b>${
  items.filter(([url])=>!actions.some(a=>a[0]===url)).map(link).join('')
 }</div>`).join('');
 // Print every destination into the document, including months without an
 // illustrated edition. The user can reach them with scripts disabled.
 const calendar=months.map((month,i)=>{
  const links=events.filter(e=>e.month===i+1).map(e=>{
   const date=e.date.length===2?'·':e.date.slice(-2);
   const year=e.date.length===10?' '+e.date.slice(0,4):'';
   return `<a href="${e.path}"${current(e.path)}><b>${date}</b><span>${e.en.replaceAll('&','&amp;')}${year}</span></a>`
  }).join('');
  return `<div><h3>${month}</h3>${links}</div>`
 }).join('');
 return `<div id="site-frame" translate="no">
 <button class="frame-skip" type="button" hidden>${text(skipLabel)}</button>
 <button class="frame-menu" type="button" aria-expanded="false" aria-controls="frame-nav" hidden>${more}${closeMenu}${text(menuLabel)}</button>
 <a class="frame-brand" href="/" translate="no">${brand}<span>Animated Xmas Cards</span></a>
 <div class="frame-tabs">${actions.map(link).join('')}
  <details class="frame-more"><summary>${text(moreLabel)}${caret}</summary>
   <div class="frame-directory"><div class="frame-options"></div>${shortcuts}${directory}</div>
  </details>
 </div>
 <div class="frame-prefs">${controls}</div>
 <button type="button" class="frame-find" aria-haspopup="dialog" hidden>${glyph('search',20)}${text(find)}</button>
 <a class="frame-saved" href="/#saved" translate="no">${heart}${text(favorites)}<b class="frame-total" hidden></b></a>
 <div class="frame-veil" hidden></div>
 <nav class="site-nav" aria-label="Holidays by month" id="frame-nav">
  <button class="frame-country" type="button" aria-haspopup="dialog" aria-controls="region-chooser" hidden>
   ${icon('M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c6 4 6 16 0 20-6-4-6-16 0-20Z')}
   <span><strong></strong><small></small></span><b></b>${caret}
  </button>
  <div class="frame-heading"><a class="frame-holidays" href="/holiday-cards/"${current(primary[2][0])}>${text(primary[2].slice(1))}${glyph('next',17)}</a>
   <label class="frame-jump" hidden>${icon('M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM8 3v4m8-4v4M3 10h18M8 14h2m4 0h2m-8 3h2')}<select></select></label>
  </div>
  <div class="frame-scroll">${calendar}</div>
  <button type="button" class="frame-collapse" aria-expanded="true" hidden>${panel}${text(fold)}</button>
 </nav>
</div>`;
}
function paperHeader(path){
 return `<header class="season-home-header">${frame(path,'<div class="prefs">'+theme.button+'<button id="lang" type="button">简体中文</button></div>')}</header>`;
}

function paperFooter(){
 const links=items=>items.map(([url,en,zh])=>`<a href="${url}"><span data-cn="${zh}">${en}</span></a>`).join('');
 return `<footer class="shell frame-footer">
  <a class="frame-brand" href="/">${brand}<span>Animated Xmas Cards</span></a>
  <div>${links([...primary.slice(1),emoji])}</div>
  <div data-site-info>${links([['/about/','About','关于我们'],['/contact/','Contact','联系'],['/privacy/','Privacy','隐私'],['/terms/','Terms','条款']])}</div>
 </footer>`;
}

const finderLinks=[primary[2],...groups.flatMap(([,links])=>links),box];
module.exports={translations,brand,frame,paperHeader,paperFooter,finderLinks};
