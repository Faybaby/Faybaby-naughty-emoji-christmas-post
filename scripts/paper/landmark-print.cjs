'use strict';
// Run with --goats for the 12 window patterns, without for the 42 landmarks.
// Rebuild after changing a sheet. Only the print tool needs
// Playwright, Chromium and Noto Serif/Sans CJK. The site serves a static PDF.
const {chromium}=require('playwright');
const path=require('node:path');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {list:buildings}=require('../../src/landmarks/catalog.cjs');
const {byKey,sheep}=require('../../src/holidays/paper.cjs');
const goats=process.argv.includes('--goats');
const list=goats?sheep:buildings;
const title=goats?'2027 · Year of the Goat':'Fold &amp; cut world landmarks';
const label=goats?'YEAR OF THE GOAT &nbsp; · &nbsp; 羊年窗花':'WORLD LANDMARKS &nbsp; · &nbsp; 世界建筑折剪';
const {svg}=require('../../src/holidays/folds/tools.cjs');
const output=path.join(__dirname,'../../public/postage/'+(goats?'goat':'landmark')+'-patterns-a4.pdf');
const css=`
@page{size:A4;margin:0}
*{box-sizing:border-box}body{margin:0;color:#231d17;font:9pt/1.43 "Noto Sans CJK SC",sans-serif}
article{width:210mm;height:296mm;break-after:page;padding:12mm 15mm 0}
article:last-of-type{break-after:auto}
header,footer,.head,.key{display:flex;justify-content:space-between;align-items:center}
header{border-bottom:1pt solid;padding-bottom:2mm;letter-spacing:.14em;color:#9a2c16;font-weight:bold;font-size:8.7pt}
.head{height:36mm}
h1{font:700 21pt/1.1 Georgia,"Noto Serif CJK SC",serif;letter-spacing:-.035em;margin:0 0 2mm}
.long h1{font-size:16pt}
h2{font:600 12pt "Noto Serif CJK SC",serif;margin:0;color:#983016}
.head svg{width:30mm;height:30mm;flex:none}
.guide{display:block;width:180mm;height:180mm;outline:.45pt solid #baac97}
.key{margin:4mm 0;font-size:9pt;font-weight:bold}
.key i{width:6mm;height:3mm;display:inline-block;vertical-align:-.1mm;margin-right:2mm}
.keep{background:#eed7ca;border:.4pt solid #6b4032}.edge{border-bottom:1pt solid #221d19;transform:translateY(-1mm)}
.fold{border-bottom:1.6pt dashed #b2371a;transform:translateY(-1mm)}
p{margin:1.6mm 0;font-size:9.1pt}p[lang=zh]{font-size:9.7pt;line-height:1.52}
footer{border-top:.5pt solid #c6ad97;margin-top:4mm;padding-top:2mm;color:#5f4034;font-size:8pt}
a{color:#5f4034}footer i{width:50mm;border:1px solid;border-top:none;height:1.6mm;display:inline-block;margin-left:2mm}`;
function entry(row,i){
 const m=goats?row:byKey[row[0]],key=m.key;
 const print=m.id===10?fs.readFileSync(path.join(__dirname,'../../public',m.preview),'utf8'):svg(byKey[key]);
 const subtitle=goats?['入门 / Easy','进阶 / Medium','精细 / Intricate'][m.tier]+'　·　'+m.strokes+' 刀 / cuts':
  row[4]+'　/　'+row[3]+', '+row[2];
 const d=print.match(/fill-rule="evenodd" d="([^"]+)"/)[1];
 const number=String(i+1).padStart(2,'0');
 const address='animatedxmascards.com/'+(goats?'chinese-new-year-window-decorations/#goat=':'landmark-paper-cuts/#')+key;
 // Clip the darker ticks to the actual surviving paper at the fold.
 return `<article>
 <header><span>PAPER BLOOM &nbsp; / &nbsp; ${label}</span><span>${number} / ${list.length}</span></header>
 <section class="head${m.en.length>27?' long':''}"><div>
  <h1>${m.en}</h1><h2>${m.zh}　·　${subtitle}</h2>
 </div>${print}</section>
 <svg xmlns="http://www.w3.org/2000/svg" class="guide" viewBox="0 0 600 600">
  <defs><clipPath id="inside-${key}"><path d="${d}" clip-rule="evenodd"/></clipPath></defs>
  <path d="${d}" stroke-width=".68" stroke="#211912" stroke-linejoin="round" fill="#eed7ca" fill-rule="evenodd"/>
  <path d="M300 0V600" stroke="#a1614c" stroke-width=".75" stroke-dasharray="4 4"/>
  <path d="M300 0V600" stroke="#b2371a" stroke-width="2.2" stroke-dasharray="5 3" clip-path="url(#inside-${key})"/>
  <path d="M296 0h8l-4 6zM296 600h8l-4-6z" fill="#9a2c16"/>
 </svg>
 <div class="key">
  <span><i class="edge"></i>Cut · 沿实线剪</span><span><i class="fold"></i>Fold · 虚线对折</span><span><i class="keep"></i>Keep · 保留浅色部分</span>
 </div>
 <p>Fold the left half behind the right on the dotted line. Cut the white openings first, then the outside edge. Keep the shaded bridges intact, especially along the fold. Unfold gently. Ask an adult for help with enclosed cuts.</p>
 <p lang="zh">沿虚线把左半张折到右半张背后。先剪白色镂空，再剪外轮廓。保留浅色连接处，尤其是折线上深红虚线穿过的部分。请大人协助处理封闭小孔。慢慢展开，再贴上干燥的玻璃。</p>
 <footer><a href="https://${address}">${address}</a><span>A4 · 100%　50 mm<i></i></span></footer>
 </article>`
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
 try{
  const page=await browser.newPage();
  await page.emulateMedia({media:'print'});
  await page.setContent('<!doctype html><html lang="en"><meta charset="utf-8"><title>Paper Bloom · '+title+'</title><style>'+css+'</style>'+list.map(entry).join('')+'</html>');
  await page.evaluate(()=>document.fonts.ready);
  const clipped=await page.evaluate(()=>[...document.querySelectorAll('article')].filter(el=>{
   const r=el.getBoundingClientRect();
   return el.querySelector('footer').getBoundingClientRect().bottom>r.bottom-18||
    el.querySelector('h1').getBoundingClientRect().height>50||el.scrollWidth>el.clientWidth
  }).map(el=>el.querySelector('h1').textContent));
  assert.deepEqual(clipped,[]);
  await page.pdf({path:output,printBackground:true,preferCSSPageSize:true});
  console.log(list.length+' guides · '+output)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
