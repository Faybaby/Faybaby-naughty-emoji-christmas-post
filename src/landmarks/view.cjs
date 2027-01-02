'use strict';
const {list,path,regions}=require('./catalog.cjs');
const {byKey,landmarks}=require('../holidays/paper.cjs');
const {ui:{t,studio}}=require('../spring.cjs');
const {glyph}=require('../studio-art.cjs');
const images=['/postage/landmarks-cover.jpg',...list.map(([key])=>byKey[key].preview)];
const windowPath='/chinese-new-year-window-decorations/';
const play='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20"><path fill="currentColor" d="M4 2L18 10 4 18Z"/></svg>';
const pane='<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.6"><path d="M3 3h18v18H3zM3 12h4l5-5 5 5h4M12 3v4M7 12l5 5 5-5M12 17v4"/></svg>';
function tile([key,region,cc,en,zh,cell,note,desc],i){
 const cut=byKey[key],n=String(i+1).padStart(2,'0');
 const strokes=cut.cuts.reduce((sum,p)=>sum+1+(p.lace.match(/M/g)||[]).length,1);
 return `<article class="place" data-region="${region}" data-code="${cc}" data-key="${key}" data-id="${cut.id}" data-strokes="${strokes}">
  <button type="button" class="pick-place" aria-pressed="${!i}">
   <span class="atlas-page" style="--paper-x:${1.4+48.6*(cell%3)}%;--paper-y:${1+32.66*Math.floor(cell/3)}%;--stencil:url('${cut.preview}')" aria-hidden="true">
    <span class="atlas-ink"></span>
    <span class="atlas-title" lang="en">${en} · ${cc}</span>
   </span>
   <span class="place-name">${t(cut.en,cut.zh)}</span>
   <span class="place-city">${t(en,zh)} <i>${n}</i></span>
  </button>
  <p class="screen-text">${t(note,desc)}</p>
  <a class="atlas-file" href="${cut.preview}" download="PaperBloom-${key}.svg" aria-label="Download ${cut.en} SVG" data-cn-label="下载${cut.zh} SVG">${glyph('file',15)} SVG</a>
 </article>`
}
function content(){
 const initial=byKey[list[0][0]];
 return `<section id="atlas" class="atlas">
  <div class="atlas-intro">
   <div class="eyebrow">${t('Paper Bloom · Travel series','一纸生花 · 旅行系列')}</div>
   <h1>${t('Landmarks','纸上环游')} <em>${t('in Paper','世界建筑剪纸')}</em></h1>
  </div>
  <div class="atlas-desk">
   <div class="atlas-art">
    <div class="atlas-envelope" aria-hidden="true"></div>
    <div id="landmark-proof"></div>
    <img class="atlas-shears" src="/spring-paper/studio/shears.svg" width="300" height="160" alt="">
   </div>
   <div class="atlas-turn">
    <button type="button" id="place-back" aria-label="Previous landmark" data-cn-label="上一座">${glyph('back',22)}</button>
    <div><i id="place-position">01</i> / <span id="place-count">${list.length}</span></div>
    <button type="button" id="place-next" aria-label="Next landmark" data-cn-label="下一座">${glyph('next',22)}</button>
   </div>
  </div>
  <div class="atlas-details">
   <div aria-live="polite" aria-atomic="true">
    <h2 id="place-name">${t(initial.en,initial.zh)}</h2>
    <div class="atlas-meta"><span id="place-location"></span><span id="place-cuts"></span></div>
    <p class="copy" id="place-note">${t(list[0][6],list[0][7])}</p>
   </div>
   <div class="atlas-start">
    <button id="place-cut" class="press" type="button">${glyph('cut',20)}${t('Fold & cut','动手折剪')}</button>
    <button id="place-watch" class="outline" type="button">${play}${t('Watch the cut','看剪纸动画')}</button>
   </div>
   <div class="atlas-links">
    <a id="place-save" download href="${initial.preview}">${glyph('file',17)} ${t('Download SVG','下载 SVG')}</a>
    <a id="place-hang" href="${windowPath}#place=tiantan">${pane}${t('Put on a window','贴到新春窗上')}</a>
   </div>
  </div>
 </section>
 <section class="atlas-gallery" id="places">
  <div class="atlas-heading"><h2>${t('Choose a landmark','挑一座建筑')}</h2>
   <a download href="/postage/landmark-patterns-a4.pdf">${glyph('file',16)}${t('Print all 42 · A4 PDF','打印全套 42 款 · A4 PDF')}</a>
  </div>
  <div class="atlas-filters" role="group" aria-label="Browse designs" data-cn-label="按地区选纸样">
   ${Object.entries({all:['All '+list.length,'全部 '+list.length],...regions}).map(([k,v])=>`<button type="button" data-place="${k}" aria-pressed="${k==='all'}">${t(...v)}</button>`).join('')}
  </div>
  <div class="atlas-grid">${list.map(tile).join('')}</div>
  <noscript>Download a cutting file above. Turn on JavaScript to use the workshop.</noscript>
 </section>
 <section class="instructions">
  <h2>${t('How to cut a building from one sheet','一张纸，怎么剪出一座城楼')}</h2>
  <div class="chapters">
   <section><h3>${t('01   Find the centre','01　找到中轴')}</h3><p class="copy">${t('Pick a view with a clear line of symmetry. Fold the left edge to the right. On a real sheet, align the centre of the printed design with the fold.','选择能看出中轴的角度，左边向右对折。用实体纸样时，让建筑正中的轴线和折痕重合。')}</p></section>
   <section><h3>${t('02   Cut the windows','02　先剪门窗')}</h3><p class="copy">${t('Trace the lit path or hold the scissors button. Start each window separately. The strips between the holes hold the building together.','沿亮线拖动剪刀，也可以按住按钮跟剪。每个窗洞单独起刀，窗洞之间留出连接的纸条。')}</p></section>
   <section><h3>${t('03   Open the skyline','03　沿轮廓收边')}</h3><p class="copy">${t('Trim the outside last and open the fold. Stamp the paper to send a card, or download the full, unfolded SVG to cut at home.','最后剪外轮廓，展开后盖章写祝福。也可以下载完整的展开图，打印后动手剪。')}</p></section>
  </div>
  <p class="copy atlas-note">${t('These are stylized elevations drawn for a single fold. They simplify small details and perspective. The Colosseum shows its reconstructed outer wall.','这些纸样取建筑有对称感的立面，为一次对折简化了细节和透视。斗兽场采用完整外墙的复原构图。')}</p>
  <a href="/chinese-paper-cutting/">${t('Learn Chinese paper cutting','了解中国剪纸')} ${glyph('next',16)}</a>
 </section>`
}
module.exports={path,images,content,slug:'landmarks',type:'WebApplication',
 title:'Landmark Paper Cutting Templates | 42 Free SVG Designs',
 description:'Fold and cut 42 world landmarks from one sheet of paper. Watch each window and arch take shape, download free SVG templates or send a paper-cut card.',
 dialog:studio.replace('id="studio"','id="studio" data-edition="landmarks" data-sheets="'+landmarks.ids.join(',')+'"'),
 script:read=>read('landmarks/play.js'),extra:{applicationCategory:'DesignApplication'}};
