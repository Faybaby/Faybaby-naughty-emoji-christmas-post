const {origin,e,layout}=require('./seo-pages.cjs');
const {pages}=require('./occasion-pages.cjs');
const path='/lunar-new-year-cards/', title='Free Animated Lunar New Year Cards 2027';
const desc='Make a free animated Chinese New Year card for February 6, 2027. Choose a design, write in English or Chinese, then share a link or save a PNG.';
const groups=['Family','Friends','Colleagues'], themes=['Togetherness','Good fortune','Health & peace'];
const wishes=[
 ['May our table always have room for one more chair. I can’t wait for our next family dinner.','愿家里的饭桌永远热热闹闹，期待下一次围坐团圆。','願家裡的飯桌永遠熱熱鬧鬧，期待下一次圍坐團圓。'],
 ['May the new year bring good news to our door and enough to share with everyone we love.','愿新年喜讯常敲门，福气满满，一家人共享好时光。','願新年喜訊常敲門，福氣滿滿，一家人共享好時光。'],
 ['Wishing you slow mornings, a garden full of sunlight and a year of good health.','愿您晨起从容，满院阳光，新的一年安康自在。','願您晨起從容，滿院陽光，新的一年安康自在。'],
 ['Here’s to more late dinners, long walks and stories that only we find funny.','愿我们常有约不完的饭、散不完的步，还有只有彼此才懂的笑话。','願我們常有約不完的飯、散不完的步，還有只有彼此才懂的笑話。'],
 ['May a little luck find you just as you take that big leap you’ve been dreaming of.','愿你勇敢奔向心里的梦想，恰好与好运撞个满怀。','願你勇敢奔向心裡的夢想，恰好與好運撞個滿懷。'],
 ['I hope this year leaves you more time for the people and places that make you feel at home.','愿新的一年给你更多闲暇，去想去的地方，见想念的人。','願新的一年給你更多閒暇，去想去的地方，見想念的人。'],
 ['Thank you for making even the busiest days feel lighter. I look forward to another year together.','谢谢你让忙碌的日子也有了轻松的时刻，期待新一年继续携手。','謝謝你讓忙碌的日子也有了輕鬆的時刻，期待新一年繼續攜手。'],
 ['Wishing you a rewarding year, with fresh opportunities and time to celebrate each milestone.','祝你新的一年收获丰硕，机遇常伴，每一步都值得庆祝。','祝你新的一年收穫豐碩，機遇常伴，每一步都值得慶祝。'],
 ['May the holiday bring you a restful break and the year ahead bring you and your family good health.','愿你假期舒心，新一年工作顺利，阖家平安健康。','願你假期舒心，新一年工作順利，闔家平安健康。']
];
const questions=[
 ['When is Lunar New Year 2027?','Chinese New Year falls on Saturday, February 6, 2027. In the Chinese zodiac it begins the Year of the Fire Goat, also called the Ram. Other communities have their own names and traditions.'],
 ['What do I write to a colleague?',wishes[7][0]],
 ['Can I send a free card by text?','Yes. Copy the card link and paste it into a text. The recipient can open the animation without an account. If the app cuts the link short, send the PNG instead.'],
 ['Who can read the message?','Anyone with the complete link can read your greeting. The card is encoded in the link, so avoid sensitive details. A saved PNG is a still picture.']
];
const opts=a=>a.map((s,i)=>'<option value="'+i+'">'+e(s)+'</option>').join('');
function render(css,assets){
 const url=origin+path;
 const nav='<nav class="season-nav" aria-label="Card collections">'+pages.map(p=>'<a href="'+p.path+'">'+e(p.nav)+'</a>').join('')+'</nav>';
 const body=`<article class="season-page lunar" data-topic="lunar">
 <div class="ln-desk" id="composer">
  <header class="season-heading">
   <p class="season-kicker">06 FEB 2027　✧　Year of the Goat</p>
   <h1>Lunar New Year <em>Cards</em></h1>
   <p id="occasion-intro">Chinese New Year falls on <time datetime="2027-02-06">Saturday, February 6, 2027</time>. Send a little luck in English or Chinese.</p>
  </header>
  <div class="ln-display">
   <div class="ln-frame"><canvas id="ln-canvas" width="1080" height="1350" aria-label="Animated Lunar New Year card" role="img"></canvas></div>
   <div class="ln-under"><button id="ln-motion" type="button" aria-pressed="false">Pause animation</button><span>✧ 2027 ✧</span><button type="button" id="ln-save">Save PNG ↓</button></div>
   <div id="ln-receipt" hidden><p id="ln-read"></p><button type="button" id="ln-own">Make your own card</button></div>
  </div>
  <div class="ln-form">
   <div id="ln-styles" role="group" aria-label="Choose a design">${['Lanterns','Paper cut','Red & gold','Ink hills'].map((s,i)=>`<button type="button" data-print-id="${i}" aria-pressed="${i===0}"><i></i>${s}</button>`).join('')}</div>
   <div class="ln-fields">
    <label>For<select id="ln-who">${opts(groups)}</select></label>
    <label>Wish<select id="ln-subject">${opts(themes)}</select></label>
    <label>Language<select id="ln-lang">${opts(['English','简体中文','繁體中文'])}</select></label>
    <label>Greeting<select id="ln-heading">${opts(['Lunar New Year','Chinese New Year'])}</select></label>
    <label>To <input id="ln-to" maxlength="28" autocomplete="off" placeholder="Name (optional)"></label>
    <label>From <input id="ln-from" maxlength="28" autocomplete="off" placeholder="Your name (optional)"></label>
   </div>
   <div class="ln-row"><label for="ln-note">Your wish</label><button id="ln-gen" type="button">Generate a wish ↻</button></div>
   <textarea id="ln-note" maxlength="170" rows="3">${e(wishes[0][0])}</textarea>
   <div class="ln-row ln-mini"><button type="button" id="ln-copy">Copy wish</button><span id="ln-count"></span><button id="ln-reset" type="button">Reset</button></div>
   <div class="ln-share"><button id="ln-link" type="button">Copy card link</button><button type="button" id="ln-share">Share card ↗︎</button></div>
   <div class="ln-row ln-mini"><button type="button" id="ln-preview">Preview recipient view</button></div>
   <small>Anyone with the link can read your card. No signup or sound.</small>
  </div>
  <div class="ln-feedback"><output id="ln-status" role="status"></output><textarea id="ln-manual" aria-label="Select and copy" readonly hidden></textarea></div>
 </div>
 <noscript>Turn on JavaScript to create or open an animated card. You can also copy any of the wishes below.</noscript>
 <section id="ln-library" class="season-library">
  <p class="season-kicker">From the writing desk</p><h2>Nine wishes for the new year</h2>
  <div class="ln-examples">${groups.map((g,i)=>`<section><h3>${g}</h3>${wishes.slice(i*3,i*3+3).map((w,j)=>`<button type="button" data-wish="${i*3+j}"><span>${e(w[0])}</span><strong>Use this wish ↗</strong></button>`).join('')}</section>`).join('')}</div>
 </section>
 <div class="season-practical"><section id="ln-date"><h2>Plan your greeting</h2><p>Count down to midnight on February 6 in the time zone you choose.</p>
 <label>Time zone<select id="ln-zone"></select></label><p id="ln-when"></p>
 <p><a href="https://www.hko.gov.hk/en/gts/astron2027/files/2027cal02.pdf">February calendar</a> · <a href="https://www.si.edu/spotlight/lunar-year-goat">Year of the Goat</a></p>
 <p>Prefer to fold and cut your own? <a href="/chinese-new-year-cards/">Send an interactive paper-cut card</a> or <a href="/chinese-paper-cutting/">try free cutting</a>.</p>
 <p>Sending a January 1 greeting? <a href="/animated-new-year-cards/">Make a New Year card</a>.</p></section>
 <section><h2>Frequently asked questions</h2>${questions.map(([q,a])=>`<details><summary>${e(q)} <span aria-hidden="true">+</span></summary><p>${e(a)}</p></details>`).join('')}</section></div>
 </article>`;
 const graph=[{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:origin+'/'},{'@type':'ListItem',position:2,name:title,item:url}]},{'@type':'WebPage',name:title,url,description:desc},{'@type':'FAQPage',mainEntity:questions.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}];
 const html=layout(path,title,desc,body,graph,css,{crumb:'Lunar New Year',titleTag:title+' & Chinese New Year Wishes',singleAction:true,brand:assets.brand,nav,image:origin+'/lunar-post.jpg'});
 return html.replace('</head>',`<meta property="og:description" content="${e(desc)}"><meta name="twitter:card" content="summary_large_image"><link rel="stylesheet" href="${assets.css}"><link rel="stylesheet" href="${assets.paper}"><script defer src="${assets.ink}"></script></head>`).replace('</article>',`<script type="application/json" id="ln-wishes">${JSON.stringify(wishes).replaceAll('<','\\u003c')}</script></article>`);
}
module.exports={render,path,title};
