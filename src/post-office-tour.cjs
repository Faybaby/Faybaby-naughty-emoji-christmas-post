const icons=require('./guide-icons.cjs');
const steps=[
 ['Pick a recipient','Pick','Draw a Christmas blind box or choose a relationship preset below.','Choose a recipient','#card-ideas','envelope','gold'],
 ['Make it yours','Write','Edit the wish and emoji clue. Choose Add foil from the card’s More actions menu to make a scratch-off card.','Open the editor','#card-maker','edit','rose'],
 ['Copy the link and send it','Send','Paste the card link into iMessage, SMS, WhatsApp, or another chat. Your friend opens it in a browser.','See sharing options','/guides/sharing-help/','send','mint']
];
const art=(n)=>[
 '<div class="ax-tour-postcard"><img class="ax-tour-img" width="540" height="720" loading="lazy" decoding="async" src="/art/114.webp" alt=""></div><div class="ax-tour-envelope"><i></i></div><span class="ax-tour-seal">❄</span>',
 '<div class="ax-tour-letter"><span>To: my favorite human</span><i></i><i></i><i></i><strong>🎄 💌 ✨</strong></div><span class="ax-tour-pencil"></span>',
 '<div class="ax-tour-bubble"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m10 13 4-4m-2 7-2 2a4 4 0 0 1-6-6l2-2m6-2 2-2a4 4 0 0 1 6 6l-2 2"/></svg></div><span class="ax-tour-flight"><svg viewBox="0 0 100 75" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><path fill="#fff2d5" d="m5 34 90-26-23 57-25-20-15 15-6-21z"/><path d="M32 60 56 33 95 8M47 45l9-12"/></svg></span><i class="ax-tour-route"></i>'
][n];
const renderTour=()=>'<div class="ax-tour" data-post-tour><div class="ax-tour-track" hidden aria-label="Card sending steps">'+steps.map(([,label,,,,ic,tone],i)=>'<button type="button" id="tour-tab-'+i+'" data-tour-tab="'+i+'" aria-controls="tour-panel-'+i+'">'+icons(ic,tone)+'<span>'+label+'</span></button>').join('')+'</div>'+
 '<ol class="ax-tour-panels">'+steps.map(([title,,desc,cta,href],i)=>'<li id="tour-panel-'+i+'" class="ax-tour-panel ax-tour-panel--'+i+'" data-tour-panel="'+i+'"><div class="ax-tour-scene" aria-hidden="true">'+art(i)+'</div><div class="ax-tour-copy"><span>0'+(i+1)+' / 03</span><h3>'+title+'</h3><p>'+desc+'</p><a class="ax-tour-action" href="'+href+'"'+(i===1?' data-ax-start':'')+'><span>'+cta+'</span><span aria-hidden="true">↗</span></a></div></li>').join('')+'</ol></div>';
module.exports={renderTour};
