const {origin,e,layout}=require('./seo-pages.cjs');
const videos=[
 {path:'/watch/christmas-card-opening/',guide:'/guides/christmas-blind-box/',guideName:'Christmas blind-box guide',label:'Christmas card opening demo',
  title:'Watch an Animated Christmas Card Open',description:'Watch a sealed Christmas envelope open. An illustrated card unfolds to reveal an emoji greeting.',
  content:'/gameplay/box-demo-clear.mp4',poster:'/gameplay/christmas-card-opening-poster.jpg',duration:7,width:640,height:650,
  details:['The pink envelope opens and a note pops out.','The cover flips forward and the card unfolds.','A hand-drawn illustration and an emoji greeting appear inside.']},
 {path:'/watch/christmas-card-emoji-clues/',guide:'/guides/emoji-clues/',guideName:'Emoji clues guide',label:'Christmas card emoji clues demo',
  title:'Watch a Christmas Card Emoji Clue Reveal',description:'Watch a short Christmas card demo featuring the emoji clue and its answer choices.',
  content:'/gameplay/emoji-demo-clear.mp4',poster:'/gameplay/emoji-clues-watch-poster.jpg',duration:4,width:540,height:490,
  details:['Look at the complete row of emoji before choosing an answer.','The clue is optional on playable cards. Use the guide to try a fresh clue.']}
];
const style=`
.watch-demo{max-width:900px;margin:0 auto;padding:clamp(14px,4vw,42px) clamp(14px,4vw,36px) 52px}
.watch-demo h1{max-width:20ch;margin:.25em 0 .65em;color:#fff1d0;font:600 clamp(28px,5vw,48px)/1.08 Georgia,serif}
.watch-kicker{color:#e3c48b;text-transform:uppercase;font:700 12px/1.4 system-ui;letter-spacing:.15em}
.watch-demo figure{float:none;width:100%;max-width:none;margin:0}
.watch-frame{position:relative;display:block;overflow:hidden;width:min(100%,640px,62svh);margin-inline:auto;border-radius:14px;background:#122d27;box-shadow:0 0 0 1px #e7c88766}
.watch-frame::before{content:"";display:block;padding-top:var(--watch-ratio,101.5625%)}
.watch-frame video{position:absolute;inset:0;display:block;width:100%;height:100%;max-width:none;max-height:none;object-fit:contain}
@media(max-width:560px){.watch-frame{width:min(100%,54svh)}}
.watch-demo figcaption{margin:14px 0 0;color:#dedfca;font:400 15px/1.6 system-ui}
.watch-actions{margin:20px 0 28px}
.watch-demo .watch-cta{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:12px 18px;border-radius:12px;background:#ab342d;color:#fff8e9;font:600 16px/1.25 system-ui;text-decoration:none}
.watch-demo .watch-cta:hover{background:#912922;color:#fff8e9}
.watch-details{border-top:1px solid #debf8360;padding-top:20px}
.watch-details h2{margin:0 0 10px;color:#fff1d0;font:600 24px/1.18 Georgia,serif}
.watch-details ol{padding-inline-start:22px;line-height:1.7}
.watch-details a,.watch-demo figcaption a{color:#f4d399;text-underline-offset:3px}
.watch-demo a:focus-visible{outline:2px solid currentColor;outline-offset:4px}
html[data-xmas-theme=day] .watch-demo :is(h1,h2){color:#21372c}
html[data-xmas-theme=day] .watch-kicker{color:#886028}
html[data-xmas-theme=day] .watch-demo figcaption{color:#4b594a}
html[data-xmas-theme=day] .watch-demo :is(.watch-details a,figcaption a){color:#24503e}
html[data-xmas-theme=day] .watch-demo .watch-cta{color:#fff8e9}
`;
function render(page,css){
 const {path,title,description,poster,content,width,height,guide,guideName,label,details}=page;
 const url=origin+path;
 const crumbs={'@type':'BreadcrumbList',itemListElement:[
  {'@type':'ListItem',position:1,name:'Home',item:origin+'/'},
  {'@type':'ListItem',position:2,name:label,item:url}
 ]};
 const extra=path===videos[0].path?
 ['This short recording shows the opening sequence from sealed envelope to unfolded illustration. It is a demonstration of one card, not a live random draw; the cover and wish in your own card can be different.','To try it, open the maker, use Draw a Card for a surprise or Make a card for a chosen message. After editing, preview the card and copy the full link. The recipient can let the opening animation play or use the visible skip control. If you prefer a still keepsake, choose Save PNG instead of sending a recording.']:
 ['This recording demonstrates an optional sender-written emoji clue. On an interactive card, compare the whole row of icons with the three meanings rather than guessing from one symbol. The example in the video is not your personal card or a live quiz.','In the editor, choose Add an emoji clue when you want the recipient to guess. Include one correct answer and two different alternatives. Your friend can try a choice or use Read the card to see the greeting without guessing. For a simple Christmas wish, leave the clue off.'];
 const body='<article class="watch-demo"><p class="watch-kicker">Christmas Post · Video demo</p><h1>'+e(title)+'</h1>'+
 '<figure><div class="watch-frame" style="--watch-ratio:'+(height/width*100).toFixed(4)+'%"><video controls playsinline preload="metadata" width="'+width+'" height="'+height+'" poster="'+poster+'" aria-label="'+e(label)+'" aria-describedby="watch-description"><source src="'+content+'" type="video/mp4">Your browser doesn’t support embedded video. <a href="'+content+'">Open the MP4</a>.</video></div>'+
 '<figcaption id="watch-description">'+e(description)+' <a href="'+content+'">Open MP4</a></figcaption></figure>'+
 '<div class="watch-actions"><a class="watch-cta" href="'+(path===videos[0].path?'/?preset=crush#card-maker':'/#card-maker')+'">Make a card like this</a></div>'+
 '<section class="watch-details" aria-labelledby="watch-scenes"><h2 id="watch-scenes">What to look for</h2><ol>'+details.map(d=>'<li>'+e(d)+'</li>').join('')+'</ol>'+extra.map(text=>'<p>'+e(text)+'</p>').join('')+'<p>Want the interactive version? Read the <a href="'+guide+'">'+e(guideName)+'</a> or <a href="/">browse the free animated card maker</a>.</p></section></article>';
 return layout(path,title,description,body,[crumbs],css,{crumb:label})
  .replace(origin+'/animated-xmas-share.jpg',origin+poster)
  .replace('</head>','<style>'+style+'</style></head>');
}
function sitemapXml({poster,title,description,content,duration}){
 return '<video:video><video:thumbnail_loc>'+origin+poster+'</video:thumbnail_loc>'+
 '<video:title>'+e(title)+'</video:title><video:description>'+e(description)+'</video:description>'+
 '<video:content_loc>'+origin+content+'</video:content_loc><video:duration>'+duration+'</video:duration></video:video>';
}
module.exports={videos,render,sitemapXml};
