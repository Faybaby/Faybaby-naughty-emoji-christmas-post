'use strict';
const fs=require('node:fs');
const {patterns,ui:{t,studio}}=require('../spring.cjs');
const {glyph}=require('../studio-art.cjs');
const path='/chinese-new-year-window-decorations/';
const {landmarks,byKey,sheep,flock}=require('../holidays/paper.cjs');
const cityCuts=Object.values(byKey).filter(m=>landmarks.ids.includes(m.id));
const images=['morning','evening'].map(key=>'/postage/window/'+key+'.webp');
const [ram]=sheep;
const front=[ram.id,11,1,5,3,13],more=[0,2,4,6,7,8,9,12];
const short=['Butterfly','Plum','Rabbit','Lantern','Joy','Koi','Hearts','Snow','Lotus','Wings','Goat','Fu','Peony','Rosette'];
const icons={
 undo:'M3 11h12a5 5 0 0 1 0 10h-5M9 5l-6 6 6 6',
 redo:'M21 11H9a5 5 0 0 0 0 10h5M15 5l6 6-6 6',
 rotate:'M4 10a8 8 0 1 1 1 8M4 4v6h6',remove:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
 bigger:'M4 12h16M12 4v16',smaller:'M4 12h16',reset:'M2 7v6h6M3 13a9 9 0 1 1 2 5',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',link:'M10 7l2-2a5 5 0 0 1 7 7l-2 2M14 17l-2 2a5 5 0 0 1-7-7l2-2M8 16l8-8',
 sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 moon:'M20.7 14.8A9.2 9.2 0 0 1 9 3.3a9.1 9.1 0 1 0 11.7 11.5Z',
 ice:'M12 2v20m-3-18 3 3 3-3M9 20l3-3 3 3M3.4 7l17.2 10M4 10l4-1-1-4m10 14-1-4 4-1M3.4 17 20.6 7M4 14l4 1-1 4m10-14-1 4 4 1',
 replay:'M4 4v6h6M4 10a8.5 8.5 0 1 1 .9 6M11 9l5 3-5 3Z',
 up:'M4 8l8-5 8 5-8 5ZM4 12l8 5 8-5M4 16l8 5 8-5'
};
const icon=k=>`<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${icons[k]}"/></svg>`;
const tool=(key,en,zh,opts='')=>`<button type="button" id="win-${key}" title="${en}" aria-label="${en}" data-cn-label="${zh}" ${opts}>${icon(key)}</button>`;
const block=(name,copy,link,url)=>`<section><h3>${t(...name)}</h3><p class="copy">${t(...copy)}</p><a href="${url}">${t(...link)} ${glyph('next',17)}</a></section>`;
function tray(list){
 return list.map(i=>`<button type="button" data-motif="${i}"><img width="64" height="64" alt="" src="${i===ram.id?ram.preview:'/spring-paper/print/'+patterns[i].slug+'.svg'}" draggable="false">${i===ram.id?t('Goat','瑞羊'):t(short[i],patterns[i].zh)}</button>`).join('')
}
function content(){
 return `<section class="window-game" aria-labelledby="win-title">
  <div class="win-heading">
   <div class="eyebrow">${t('Year of the Goat  ·  Feb 6, 2027','丁未羊年  ·  2027 年 2 月 6 日')}</div>
   <h1 id="win-title">${t('Chinese New Year','春节')} <em>${t('Window Decorations','贴窗花')}</em></h1>
   <p class="copy">${t('Wipe the frost, then tap or drag a paper cut onto the glass.','划开玻璃上的霜，轻点或拖动窗花，贴出你的新年窗景。')}</p>
  </div>
  <figure class="window-art">
   <div class="pane">
    <img id="win-view" width="1254" height="1254" fetchpriority="high" draggable="false" src="${images[0]}" alt="A snowy courtyard with red lanterns seen through a frosted window" data-cn-alt="结霜的玻璃后，红灯笼映着雪后的院子">
    <img id="win-poster" width="600" height="600" alt="" src="${ram.preview}">
    <canvas id="frost" width="800" height="800" aria-hidden="true"></canvas>
    <canvas id="window-cuts" width="1254" height="1254" role="group" tabindex="0" aria-label="Window. Use arrow keys to move the selected decoration." data-cn-label="窗户。用方向键移动选中的窗花。"></canvas>
   </div>
   <figcaption class="win-settings">
    <div class="sky-pick">
     <button id="morning" type="button" aria-pressed="true">${icon('sun')}${t('Day','白天')}</button>
     <button id="evening" type="button" aria-pressed="false">${icon('moon')}${t('Night','夜晚')}</button>
    </div>
    ${tool('ice','Window frost','玻璃结霜','aria-pressed="true"')}
    <button id="win-replay" type="button">${icon('replay')}${t('Replay','重播')}</button>
   </figcaption>
  </figure>
  <div class="win-panel">
   <div class="win-bar"><h2>${t('Paper cuts','挑一张窗花')}</h2>
    <button id="win-sheep" type="button" aria-haspopup="dialog">${t('12 goats','瑞羊 12 款')}${glyph('down',16)}</button>
    <button id="win-more" type="button" aria-expanded="false" aria-controls="win-extra">${t('More','更多花样')}${glyph('down',16)}</button>
   </div>
   <div class="paper-tray">${tray(front)}</div><div class="paper-tray" id="win-extra" hidden>${tray(more)}</div>
   <div class="win-tools">
    ${tool('undo','Undo','撤销')}${tool('redo','Redo','重做')}<i></i>
    ${tool('smaller','Make smaller','缩小')}${tool('bigger','Make larger','放大')}${tool('rotate','Turn 15°','旋转 15°')}${tool('up','Bring to front','移至最前')}${tool('remove','Remove paper cut','移除窗花')}<i></i>${tool('reset','Clear window','清空窗花')}
   </div>
   <div class="win-goal">
    <div class="task-list">${t('Lucky trio','集齐三福')}<b data-goal="10">${t('Goat','瑞羊')}</b><b data-goal="11">${t('Fu','福字')}</b><b data-goal="1">${t('Plum','梅花')}</b></div>
    <span id="win-count"></span>
   </div>
   <div class="win-send">
    <button type="button" id="win-cut" class="press">${glyph('cut')}${t('Cut your own','亲手剪一张')}</button>
    <button type="button" id="win-link" class="outline">${icon('link')}${t('Copy link','复制链接')}</button>
    ${tool('download','Save PNG','保存图片','class="outline"')}
   </div>
   <p class="win-feedback" role="status" id="win-status"></p>
   <input id="win-copy" readonly hidden aria-label="Link" data-cn-label="作品链接">
   <div id="win-pieces" role="group" aria-label="Placed paper cuts" data-cn-label="已贴的窗花"></div>
   <a class="win-travel" href="/landmark-paper-cuts/">${t('Add a paper landmark','再贴一座剪纸建筑')} ${glyph('next',16)}</a>
   <noscript>Turn on JavaScript to decorate the window, or <a href="/chinese-paper-cutting/templates/">print a pattern</a>.</noscript>
  </div>
 </section>
 <section class="instructions">
  <h2>${t('How to make a Chinese paper window flower','怎么剪一张能贴在窗上的窗花')}</h2>
  <div class="chapters">
   ${block(['01   Fold a square','01   对折一张方纸'],['Fold a thin square of red paper in half. For an easy first cut, sketch half a butterfly with its body touching the crease. Leave two short strips of the fold intact so the wings stay together.','把薄红纸对折。第一次可以画半只蝴蝶，让身体挨着折痕。沿折线保留两段相连的纸，展开时两片翅膀才连得住。'],['Get a butterfly template','下载蝴蝶纸样'],'/spring-paper/print/butterfly-letter.pdf')}
   ${block(['02   Cut, then open','02   先剪里面再展开'],['Snip a small notch at the crease. Cut around the wings last, then open the paper slowly from a corner. An adult should help children with scissors and enclosed cuts.','从折边剪一个小缺口，再沿翅膀外沿剪下轮廓，从一角慢慢展开。小朋友使用剪刀和剪内部镂空时，请大人帮忙。'],['Try the folding studio','试试在线折剪'],'/chinese-paper-cutting/')}
   ${block(['03   Dress the window','03   把窗花贴上玻璃'],['On real glass, wipe away moisture and use tiny pieces of removable tape. In the game, tap a design to place it. Drag to move it, then turn or resize it. Try a goat, a plum blossom and the character 福 together.','真实玻璃要先擦干，用少量可移除胶带固定窗花。在游戏里，轻点放置、拖动调整位置，再旋转或缩放。试着集齐瑞羊、梅花和福字。'],['Find more family crafts','更多亲子手工'],'/chinese-new-year-crafts/')}
  </div>
 </section>
 <section class="instructions win-story">
  <img loading="lazy" src="/spring-paper/print/fu.svg" width="188" height="188" alt="A red paper cut with the Chinese character for good fortune, 福" data-cn-alt="金色福字红窗花">
  <div><h2>${t('Why hang paper cuts at Lunar New Year?','过年为什么贴窗花？')}</h2>
  <p class="copy">${t('Called chuānghuā (窗花), or “window flowers,” these cutouts let light draw a pattern through the paper. A plum blossom opens in winter and suggests resilience. 福 means good fortune. A pair of fish plays on the shared sound of fish and abundance in Mandarin.','窗花贴在玻璃上，光从镂空处透进来。寒冬绽放的梅花让人想到坚韧，福字寄托好运，鱼与“余”谐音，取年年有余的好意头。')}</p>
  <p class="copy">${t('Chinese New Year falls on February 6 in 2027. Choose from 12 Year of the Fire Goat patterns. Start with eight cuts on the crescent goat or try all 53 on the Ruyi ram, including the curls on its horns. Save a picture, or send a link so someone else can watch your arrangement unfold and make a version of their own.','2027 年 2 月 6 日是大年初一，丁未火羊年从这天开始。12 款羊年窗花里，弯月羊只要 8 刀。如意瑞羊要剪 53 刀，连羊角的弦纹也能亲手剪出来。存下窗景，或分享链接，让对方看窗花一张张展开，再动手布置。')}</p>
  <a href="/postage/goat-patterns-a4.pdf" download>${icon('download')}${t('Print all 12 goat patterns · A4 PDF','下载 12 款瑞羊纸样 · A4 PDF')}</a>
  <a href="/chinese-new-year-cards/">${t('Make a Chinese New Year card','做一张春节贺卡')} ${glyph('next',16)}</a></div>
 </section>`
}
function script(read){
 const cuts=patterns.map(({slug})=>[...fs.readFileSync('public/spring-paper/print/'+slug+'.svg','utf8').matchAll(/<path [^>]*?\bd="([^"]+)"/g)].map(m=>m[1]));
 if(cuts.some(x=>!x.length))throw Error('Missing window template');
 const cityNames={};
 for(const m of cityCuts){
  cityNames[m.id]=[m.en,m.zh,m.key];
 }
 for(const m of [...cityCuts,...sheep.filter(m=>m.id>=14).map(m=>byKey[m.key])]){
  cuts[m.id]=[require('../holidays/folds/tools.cjs').svg(m).match(/fill-rule="evenodd" d="([^"]+)/)[1]]
 }
 return ['(()=>{','const goatPatterns='+JSON.stringify(sheep)+';',
  fs.readFileSync('public/spring-paper/studio/sheep.js','utf8'),
  'const cityNames='+JSON.stringify(cityNames)+';',fs.readFileSync('public/spring-paper/studio/stencil.js','utf8'),
  'const templates='+JSON.stringify(cuts)+';',read('window/model.js'),
  'const WindowScene=createWindowScene(goatPatterns,cityNames);',read('window/ice.js'),read('window/play.js'), '})();'].join('\n;\n')
}
module.exports={slug:'window',path,images:['/postage/window-cover.jpg',...images],script,content,
 dialog:studio.replace('id="studio"','id="studio" data-sheep="'+flock.ids.join(',')+'" data-travel="'+landmarks.ids.join(',')+'"'),type:['VideoGame','WebApplication'],
 title:'Chinese New Year Window Decorations 2027 | Paper Cut Game',
 description:'Decorate a frosty window with Chinese paper cuts for Lunar New Year 2027. Place a goat, lanterns and Fu, cut your own design and share your animated window.',
 extra:{applicationCategory:'GameApplication',playMode:'SinglePlayer',genre:'Creative',numberOfPlayers:1}};
