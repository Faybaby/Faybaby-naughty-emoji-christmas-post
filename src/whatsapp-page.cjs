const {origin,p,e,layout}=require('./seo-pages.cjs');

const path='/animated-christmas-cards-for-whatsapp/';
const title='Free Animated Christmas Cards for WhatsApp';
const titleTag=title+' (No Sign-Up)';
const description='Send free animated Christmas cards on WhatsApp with no card-maker sign-up. Personalize a hand-illustrated design, copy its link, and paste it into your chat.';
const art=127;
const image=origin+'/animated-xmas-share.jpg';
const url=origin+path;
const updated='2026-12-22';
const faq=[
 ['How do I send an animated Christmas card on WhatsApp for free?','Make a card, add your wish, then choose Share and Copy interactive link. Paste the full link into a WhatsApp conversation or group. You do not need an Animated Xmas Cards account.'],
 ['Does the recipient need a separate app to open the card?','No. The card opens in a browser, including from a WhatsApp link. If the in-app view has trouble opening it, try the full link in Safari or Chrome with JavaScript enabled.'],
 ['Can I send the same card to a WhatsApp family group?','Yes. Anyone with the complete link can open the same card. Use a private chat instead if the wish is only for one person, and keep the part of the link after the #.'],
 ['What is the difference between a card link and a GIF?','The link opens an interactive card: friends can open the envelope and, if you enabled them, scratch the gold foil, guess an emoji clue, or play the Talking Letter. A GIF can move but it cannot respond to taps or guesses.'],
 ['How do I share a card with my own photo?','Your uploaded photo is not included in the interactive link. Use Save PNG or Share image to send the photo version in WhatsApp. A PNG is a still image, so send the link too if you also want the interactive version.']
];
const steps=[
 ['Pick a card','Open a festive blind box or start with a hand-illustrated design. You can edit the same card before sending it.'],
 ['Write your wish','Add a personal message. If you want a surprise, turn on the scratch-off gold foil or add an emoji clue.'],
 ['Paste the link into WhatsApp','Choose Share, then Copy interactive link. Paste the full link into a WhatsApp chat or family group. Leave everything after the # intact.']
];
const recipients=[
 ['mom','Christmas card for Mom','A warm thank-you or a little joke from her favorite child.'],
 ['bestie','Christmas card for your bestie','An inside joke worth hiding under the foil.'],
 ['crush','Christmas card for your crush','A playful excuse to text first.'],
 ['coworker','Christmas card for coworkers','A good wish for the team chat, without another meeting.'],
 ['family','Christmas card for the whole family','One greeting everyone can open in the group.']
];
const graph=[
 {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:origin+'/'},{'@type':'ListItem',position:2,name:'WhatsApp Christmas Cards',item:url}]},
 {'@type':'WebPage',name:title,url,description,primaryImageOfPage:{'@type':'ImageObject',url:image,width:1200,height:630}},
 {'@type':'FAQPage',mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}
];
const styles='<style>.wa-hero{min-height:max(520px,calc(100svh - 130px));display:grid;align-content:start;justify-items:center;text-align:center;gap:clamp(12px,2vh,20px);padding:clamp(28px,6vh,64px) 0 32px}.wa-hero h1{max-width:19ch;margin:0;font-size:clamp(2rem,5vw,4rem);line-height:1.08}.wa-cover{display:block;width:clamp(125px,24vh,216px);max-width:64vw;height:auto;border-radius:9px;box-shadow:0 12px 30px #21171166}.wa-hero .inner-actions{justify-content:center;margin:0}.wa-page .wa-hero .inner-actions a.inner-primary{min-width:154px;background:#842d43;color:#fff5e8}.wa-page .wa-hero .inner-actions a.inner-primary:hover{background:#702338}.wa-copy{max-width:52rem;margin:auto}.wa-copy li p{margin:.3rem 0 0}.wa-copy summary{font-weight:600}.wa-copy .inner-jumps{row-gap:.65rem}.wa-copy a{overflow-wrap:anywhere}</style>';
function render(css){
 const body='<article class="inner-card inner-tone-berry wa-page"><header class="wa-hero"><h1>'+e(title)+'</h1><img class="wa-cover" alt="Sleeping puppy in a red Christmas stocking on a hand-illustrated card" src="/art/'+art+'.webp" width="537" height="716" fetchpriority="high" decoding="async"><div class="inner-actions"><a class="inner-primary" href="/?preset=coworker&amp;note=0&amp;edition=sample#card-maker">Make a card</a></div></header>'+
 '<div class="wa-copy"><section class="inner-section" id="whatsapp-steps"><h2>Send an animated Christmas card on WhatsApp in 3 steps</h2><ol>'+steps.map(([h,t])=>'<li><h3>'+e(h)+'</h3><p>'+e(t)+'</p></li>').join('')+'</ol></section>'+
 '<section class="inner-section" id="whatsapp-formats"><h2>Interactive link vs. PNG on WhatsApp</h2><h3>Use a link for the animation</h3><p>Send the copied link to keep the envelope reveal and any optional foil, emoji clue or Talking Letter you turned on. The WhatsApp preview may show a still image; the interactive card opens when your friend taps the link.</p><h3>Use PNG to include a personal photo</h3><p>Your cover photo stays on your device and is not included in the link. Save a PNG, then attach the image in WhatsApp. A PNG won’t animate.</p><p>Need help? See <a href="/guides/sharing-help/">Christmas card sharing help</a> or browse all <a href="/">free animated Christmas cards</a>.</p></section>'+
 '<section class="inner-section"><h2>Christmas cards for your WhatsApp chats</h2><ul class="inner-notes">'+recipients.map(([k,label,copy])=>'<li><a href="'+p[k].path+'">'+e(label)+'</a><p>'+e(copy)+'</p></li>').join('')+'</ul></section>'+
 '<section class="inner-section" id="whatsapp-faq"><h2>Frequently asked questions</h2>'+faq.map(([q,a])=>'<details><summary>'+e(q)+'</summary><p>'+e(a)+'</p></details>').join('')+'</section>'+
 '<p><a href="/">Explore all free animated Christmas cards</a></p></div></article>';
 const social='<meta property="og:description" content="'+e(description)+'"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+e(titleTag)+'"><meta name="twitter:description" content="'+e(description)+'"><meta name="twitter:image" content="'+image+'">';
 return layout(path,titleTag,description,body,graph,css,{crumb:'WhatsApp Christmas Cards',titleTag,singleAction:true})
  .replace('</head>',styles+social+'</head>');
}
module.exports={path,title,art,updated,render};
