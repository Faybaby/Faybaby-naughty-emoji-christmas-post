const {origin,e,layout}=require('./seo-pages.cjs');
const covers=require('./covers.json');
const home=require('./home-guide.cjs');

const pages=[
 {key:'thanks',path:'/christmas-thank-you-cards/',title:'Free Animated Christmas Thank You Cards',crumb:'Christmas Thank You Cards',titleTail:' (No Sign-Up) — Send by Text',art:53,alt:'A winter lodge in the snow',occasion:'thanks',cta:'Make a thank-you card',
  desc:'Make a free animated Christmas thank-you card for a gift, holiday dinner, or a thoughtful gesture. Write a personal note and text the link without signing up.',
  intro:'Send a little thank-you after Christmas. Mention what they gave you or the moment you’re still thinking about, then tuck the note into an animated winter envelope.',
  section:'Thank-you notes for gifts and Christmas hospitality',
  drafts:[
   ['family','For a Christmas gift','Thank you for the Christmas gift. You remembered something I mentioned months ago, which made it feel especially thoughtful.','🎁 💌 ✨'],
   ['family','For hosting dinner','Thank you for having me over for Christmas dinner. I’m still thinking about that first quiet cup of tea after everyone went home.','🍽️ 🏡 ☕'],
   ['coworker','For a colleague','Thank you for making the busy weeks feel manageable. I hope the last few days of the year bring a well-earned break.','☕ 💌 ✨'],
   ['mom','For someone who made Christmas happen','Thank you for all the little things that made Christmas feel like home. I noticed more of them than I said.','🏡 🕯️ ❤️']
  ],
  faq:[
   ['What should I write in a Christmas thank-you card?','Name the gift or gesture first, then say what it meant to you. A short, specific note is enough for a gift, a meal, or a place to stay.'],
   ['Can I send a Christmas thank-you card after December 25?','Yes. A note after the holiday is a natural way to thank someone for a gift or a visit without squeezing another message into Christmas Day.'],
   ['Do I need to sign up or print the card?','No. Make the card in your browser and send its interactive link. Save a PNG if you want to keep or print a still image.']
  ]},
 {key:'new-year',path:'/animated-new-year-cards/',title:'Free Animated New Year Cards',crumb:'Animated New Year Cards',titleTail:' (No Sign-Up) — Send by Text',art:124,alt:'A moonlit winter scene on an illustrated card',occasion:'new-year',cta:'Make a New Year card',
  desc:'Personalize a free animated Happy New Year card and share it by text or WhatsApp. Open a winter envelope, add an optional gold-foil reveal, and send a link without signing up.',
  intro:'Give your New Year message an envelope of its own. Start with a moonlit winter card, add your wish, and let the recipient open it in the browser.',
  section:'New Year wishes to make your own',
  drafts:[
   ['bestie','For a friend','Happy New Year! More walks that turn into dinner, more last-minute plans, and at least one group photo where nobody is blinking.','🎉 ✨ 📸'],
   ['lover','For your partner','Happy New Year. If the next twelve months bring more ordinary mornings with you, I’ll count that as a very good year.','✨ ☕ ❤️'],
   ['family','For the family chat','Happy New Year to the whole family. Here’s to more long lunches, second helpings, and stories we’ve all heard before.','🎉 🏡 🥂'],
   ['coworker','For coworkers','Happy New Year! I hope the coffee stays hot, the calendars stay roomy, and the good projects find us early.','🎉 ☕ 🗓️'],
   ['self','For my future self','Dear next-year me, I hope you notice the good days while they’re happening. You don’t have to wait for a big win.','🌙 ✨ 💌']
  ],
  faq:[
   ['Can I send an animated New Year card by text or WhatsApp?','Yes. Copy the complete interactive link and paste it into your chat. The recipient opens the card in a browser; no separate card app is required.'],
   ['Can I use these New Year cards next year too?','Yes. The design says Happy New Year and uses January 1 without printing a year. Add a year to the message yourself if you want one.'],
   ['Can I hide the New Year message under gold foil?','Yes. Turn on gold foil in the editor if it isn’t already on. The interactive link preserves the reveal; a saved PNG is static.']
  ]},
 {key:'self',path:'/christmas-card-for-myself/',title:'Write an Animated Christmas Card to Myself',crumb:'Christmas Card to Myself',titleTail:' | Animated Xmas Cards',art:152,alt:'Fox sitting on a crescent moon under a shooting star',cta:'Write to myself',
  desc:'Write a free Christmas card to yourself. Start with a quiet year-end message, personalize it, and keep it as a local card file or PNG without signing up.',
  intro:'Write the little note you wish someone had sent you. Read it now, save it, or leave it for a quiet moment at the end of the year.',
  section:'Three ways to start a note to yourself',
  drafts:[
   ['self','Rest is allowed',home.payload.self.message,'🌙 ☕ ✨'],
   ['self','Something I did well','Dear me, I noticed you kept showing up on the days that didn’t look impressive from the outside. I’m glad you did.','💌 🌱 ✨'],
   ['self','For a quieter year','Dear me, next year doesn’t need a grand entrance. A warm drink and one good thing to look forward to will do.','🌙 ☕ 💛']
  ],
  faq:[
   ['How do I write a Christmas card to myself?','Open the editable card, leave yourself as the recipient, and replace the sample note with something you want to remember.'],
   ['Can I keep the note private?','Yes. Save the PNG or card file to your device and don’t share it. Anyone who gets the complete interactive link can read the card.'],
   ['Can I save it to open another day?','Yes. A saved PNG is a still image. For the interactive version, save the card file and open it in a browser when you’re ready. There’s no scheduled delivery.']
  ]},
 {key:'santa',path:'/letter-to-santa/',title:'Send a Free Animated Letter to Santa',crumb:'Letter to Santa',titleTail:' | Animated Xmas Cards',art:155,alt:'Santa with a wrapped Christmas gift',cta:'Write a letter to Santa',
  desc:'Write a free animated letter addressed to Santa. Personalize a North Pole wish, save it, or share it with family. No account required; this is a pretend letter.',
  intro:'Tell Santa one good thing about your year and one thing you’re wishing for. This is a pretend animated letter to save or share with family, not a delivery service.',
  section:'Letters to Santa you can start with',
  drafts:[
   ['santa','Milk and cookies',home.payload.santa.message,'🎅 🍪 🥛'],
   ['santa','A wish for someone else','Dear Santa, I have a wish for someone I love. Could you bring them a small surprise on a day when they least expect it?','🎅 🎁 💛'],
   ['santa','A little North Pole joke','Dear Santa, the cookies are ready. The dog keeps asking what time you’re arriving, but he says it’s just for planning purposes.','🎅 🍪 🐶']
  ],
  faq:[
   ['Does this letter really go to Santa?','No. It’s a pretend letter addressed to Santa that you can save or share with someone you know. It is not sent to a postal service.'],
   ['Will Santa send a reply?','No automatic reply is sent. If you share the link with family, they can open your letter and make a card to send back.'],
   ['Do I need to share a name or mailing address?','No. You can use a nickname or a sign-off, and no mailing address is needed. Don’t include personal information in a link that others can open.']
  ]}
];
const styles='<style>.season-hero{min-height:max(470px,calc(100svh - 130px));display:grid;align-content:start;justify-items:center;gap:clamp(12px,2vh,20px);text-align:center;padding:clamp(26px,6vh,62px) 0 28px}.season-hero h1{max-width:20ch;margin:0;font-size:clamp(2rem,5vw,3.65rem);line-height:1.08}.season-cover{display:block;width:clamp(118px,23vh,207px);max-width:60vw;height:auto;border-radius:9px;box-shadow:0 12px 30px #21171166}.season-hero .inner-actions{justify-content:center;margin:0}.season-page .season-hero .inner-actions a.inner-primary{min-width:154px;background:#842d43;color:#fff5e8}.season-page .season-hero .inner-actions a.inner-primary:hover{background:#702338}.season-copy{max-width:52rem;margin:auto}.season-copy summary{font-weight:600}.season-copy a{overflow-wrap:anywhere}</style>';
const openingPresets=Object.fromEntries(pages.map(page=>[
 page.key,page.drafts.map(([role,label,message,icons])=>{
  const coverIndex=covers.findIndex(c=>c.image===page.art);
  if(coverIndex<0)throw Error('Missing art for '+page.key);
  return {role,coverIndex,deck:covers[coverIndex].id,message,emojis:[...new Set([...icons.split(' '),'✨','💌','⭐','🕯️','💛'])].slice(0,5),occasion:page.occasion||'',scratch:page.key==='new-year'};
 })
]));
const draftLink=(key,index)=>'/?collection='+key+(index?'&amp;example='+index:'')+'#card-maker';
const lastmod='2026-12-22';
function render(page,css){
 const url=origin+page.path;
 const image=origin+'/art/'+page.art+'.webp';
 const related=pages.filter(q=>q!==page).map(q=>'<a href="'+q.path+'">'+e(q.crumb)+'</a>').join('');
 const body='<article class="inner-card inner-tone-berry season-page"><header class="season-hero"><h1>'+e(page.title)+'</h1><img class="season-cover" src="/art/'+page.art+'.webp" alt="'+e(page.alt)+'" width="537" height="716" fetchpriority="high" decoding="async"><div class="inner-actions"><a class="inner-primary" href="'+draftLink(page.key,0)+'">'+e(page.cta)+'</a></div></header><div class="season-copy">'+
 '<section class="inner-section" id="occasion-steps"><h2>Make it yours in three steps</h2><p id="occasion-intro">'+e(page.intro)+'</p><ol><li>Choose a sample to open the editor.</li><li>Write your own message and sign it. Add gold foil if you want to keep the message hidden until it’s opened.</li><li>'+(page.key==='self'?'Save a card file or PNG to keep the note.':'Copy the interactive link to share it, or save a still PNG.')+'</li></ol></section>'+
 '<section class="inner-section" id="occasion-wishes"><h2>'+e(page.section)+'</h2><ul class="inner-notes">'+page.drafts.map(([,label,message],i)=>'<li><h3>'+e(label)+'</h3><p>'+e(message)+'</p><a class="inner-note-link" href="'+draftLink(page.key,i)+'">Use this note</a></li>').join('')+'</ul></section>'+
 '<section class="inner-section" id="occasion-faq"><h2>Frequently asked questions</h2>'+page.faq.map(([q,a])=>'<details><summary>'+e(q)+'</summary><p>'+e(a)+'</p></details>').join('')+'</section>'+
 '<section class="inner-section"><h2>More cards to send</h2><nav class="inner-jumps" aria-label="Related cards"><a href="/">Free animated Christmas cards</a>'+related+'</nav></section></div></article>';
 const graph=[{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:origin+'/'},{'@type':'ListItem',position:2,name:page.crumb,item:url}]},
 {'@type':'WebPage',name:page.title,url,description:page.desc,primaryImageOfPage:{'@type':'ImageObject',url:image}},
 {'@type':'FAQPage',mainEntity:page.faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}];
 const fullTitle=page.title+page.titleTail;
 const social='<meta property="og:description" content="'+e(page.desc)+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+e(fullTitle)+'"><meta name="twitter:description" content="'+e(page.desc)+'"><meta name="twitter:image" content="'+image+'">';
 return layout(page.path,page.title,page.desc,body,graph,css,{crumb:page.crumb,titleTag:fullTitle,singleAction:true})
 .replace('property="og:image" content="'+origin+'/animated-xmas-share.jpg"','property="og:image" content="'+image+'"').replace('</head>',styles+social+'</head>');
}
module.exports={pages,openingPresets,lastmod,render};
