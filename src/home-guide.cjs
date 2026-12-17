const icon=require('./guide-icons.cjs');
const roles=[
 ['crush','💘 Crush','Flirty & subtle','🎄 👀 ❄️ 💌 ✨','All I want for Christmas is an excuse to text you first. Scratch the foil if you agree.'],
 ['bestie','🤡 Bestie','Bestie roast','🎅 😈 🍷 😂 🎄','Merry Christmas to the only person who knows all my bad decisions and still defends me.'],
 ['lover','❤️‍🔥 Lover','Cozy & romantic','🔥 🧣 ❄️ ❤️ 🎁','You’re still my favorite gift under the tree—even when you steal all the blankets.'],
 ['coworker','💼 Work','Coworkers & teams','💻 ☕ 🎄 🗓️ 🎉','Wishing you a Merry Christmas and an inbox that magically stays at zero until January.'],
 ['mom','💐 Mom','Warm chaos for Mom','🎅 🤫 👑 💐 ❤️','Merry Christmas from your objectively favorite child. Love you, Mom!'],
 ['dad','🛋️ Dad','Classic Dad energy','🛋️ 🧦 📺 🎄 😴','Merry Christmas, Dad! May your naps be uninterrupted and your thermostat stay untouched.'],
 ['sibling','😈 Sibling','Sibling menace','🎁 😈 🎄 😂 ✨','Merry Christmas! I didn’t get you a gift because my presence is already doing the heavy lifting.'],
 ['family','🏠 Relatives','Sweet & family-safe','🏠 🥧 ❄️ 🎄 ✨','Sending warm wishes, cozy winter nights, and joyful holiday cheer to the whole family!']
];
const steps=[
 ['Pick a recipient','Draw a Christmas blind box or choose a relationship preset below.'],
 ['Make it yours','Edit the wish and emoji clue. Choose Add foil from the card’s More actions menu to make a scratch-off card.'],
 ['Copy the link and send it','Paste the card link into iMessage, SMS, WhatsApp, or another chat. Your friend opens it in a browser.']
];
const features=[
 ['🎁','Free, no sign-up','Make or open a card without an account, subscription trial, or payment details.'],
 ['✨','Scratch-off surprise','Choose gold-foil scratch mode or open the card as a letter.'],
 ['🔊','Talking Letter','Try Tiny Voice, Secret Whisper, or Elf Courier playback. Custom messages depend on the receiving device’s speech support.'],
 ['💘','Emoji clue & Chemistry Match','Give your friend a clue. A Chemistry Match score appears if they enter a guess.'],
 ['🔗','Interactive link or PNG','Send the link for the reveal. Save a PNG for an image-only greeting.'],
 ['🖼️','Photos stay out of links','Add and crop a photo for PNG export. Your shared link does not include the selected photo.']
];
const faq=[
 ['Are these animated Christmas cards free with no sign-up?','Yes. You can make and share a card without creating an account or entering payment details.'],
 ['How do I send a Christmas card by text or WhatsApp?','Make a card, copy its link, then paste it into iMessage, SMS, WhatsApp, or another chat. The recipient taps the link to open the card.'],
 ['Why doesn’t the link include my selected photo?','The card link does not carry your photo. Use Save PNG or Share image to include it in an image you send separately.'],
 ['Does the recipient need an app?','No separate app is required. Open the link in a browser with JavaScript enabled. If a chat preview does not open properly, try opening the link in your browser.'],
 ['How do emoji clues and Chemistry Match work?','Choose emojis to hint at your wish. In scratch mode, a friend can enter a guess before revealing the message. The score appears only if they entered a guess.'],
 ['Can the card read my wish aloud?','Open Talking Letter to try Tiny Voice, Secret Whisper, or Elf Courier playback. Custom messages use the device’s available speech engine, so voices vary.'],
 ['Can my friend send a card back?','Yes. Open a Blind Box Back starts a new card. Your friend can customize it and send its link back in your chat.']
];
const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const marks={'how-it-works-title':'envelope','features-title':'foil','card-ideas-title':'friends','guide-title':'book','faq-title':'question'};
const title=(id,k,h,sub='')=>'<div class="ax-head"><p class="ax-eyebrow">'+e(k)+'</p>'+icon(marks[id])+'<h2 id="'+id+'">'+e(h)+'</h2>'+(sub?'<p>'+e(sub)+'</p>':'')+'</div>';
const section=(id,k,h,sub,body)=>'<section id="'+id+'" class="ax-section" aria-labelledby="'+id+'-title">'+title(id+'-title',k,h,sub)+body+'</section>';
const payload=Object.fromEntries(roles.map(([key,,,emojis,message])=>[key,{emojis:emojis.split(' '),message}]));
const samples='<div class="ax-showcase"><h3>Two cards you can try</h3><div class="ax-grid-2">'+[
 ['crush',120,'A Christmas note for your crush','A playful opener you can send as a surprise.'],
 ['coworker',112,'A card for your work bestie','An inbox joke for someone who’s ready to log off.']
].map(([key,source,title,description])=>'<figure class="ax-card ax-sample"><img src="/art/'+source+'.webp" width="540" height="720" alt="'+e(title)+' cover" loading="lazy" decoding="async" class="ax-sample-cover"><figcaption><h4>'+e(title)+'</h4><p>'+e(description)+'</p><a href="/?preset='+key+'&amp;note=0#card-maker">Try this card <span aria-hidden="true">→</span></a></figcaption></figure>').join('')+'</div></div>';
const body='<div id="ax-home-guide" class="ax-below-fold">'+
 section('how-it-works','How it works','Send an animated Christmas card in 3 steps','No account to make one. No separate app to open it.','<ol class="ax-grid-3 ax-list">'+steps.map(([h,p],i)=>'<li class="ax-card"><div class="ax-step-icons">'+icon(['envelope','edit','send'][i],['gold','rose','mint'][i])+'<span class="ax-eyebrow" aria-hidden="true">0'+(i+1)+'</span></div><h3>'+e(h)+'</h3><p>'+e(p)+'</p></li>').join('')+'</ol>')+
 section('features','The little details','Made for group chats','', '<div class="ax-grid-3">'+features.map(([,h,p],i)=>'<article class="ax-card">'+icon(['gift','foil','voice','match','link','photo'][i],['gold','gold','lavender','rose','mint','mint'][i])+'<h3>'+e(h)+'</h3><p>'+e(p)+'</p></article>').join('')+'</div>')+
 section('card-ideas','Card ideas','Find a Christmas card for your person','Pick a preset to open the editor with the wish and emojis you see here.', '<div class="ax-grid-4">'+roles.map(([key,label,h,emojis,msg],i)=>'<article class="ax-card"><div class="ax-role-head">'+icon(['wink','friends','heart','case','flower','mug','star','home'][i],['rose','mint','rose','gold','rose','lavender','gold','mint'][i])+'<span class="ax-eyebrow">'+e(label.replace(/^\S+\s/,''))+'</span></div><span class="ax-icon" aria-hidden="true">'+e(emojis)+'</span><h3>'+e(h)+'</h3><p>“'+e(msg)+'”</p><button class="ax-tpl-btn" type="button" data-select-recipient="'+key+'" aria-label="Customize '+e(h)+' card">Customize this card →</button></article>').join('')+'</div>'+samples)+
 section('guide','About Christmas Post','What makes it a blind-box eCard?','',
 '<div class="ax-grid-2"><article class="ax-card"><h3>Give them something to open</h3><p>Animated Xmas Cards is a free browser tool for making animated Christmas eCards. Send a surprise envelope with a message, emoji clue, or optional scratch-off reveal.</p></article><article class="ax-card"><h3>Link or PNG?</h3><p>Pick a link for the interactive reveal. Pick PNG if you want to include your selected photo. Anyone with a complete card link can open it.</p></article></div>')+
 section('faq','FAQ','Frequently asked questions','', '<div class="ax-faq">'+faq.map(([q,a],i)=>'<details class="ax-card"'+(i===0?' open':'')+'><summary>'+e(q)+'</summary><p>'+e(a)+'</p></details>').join('')+'</div>')+
 '<section class="ax-section ax-cta" aria-label="Create your card"><h2>Ready to send a festive surprise?</h2><p>Write a wish. Give your friend something to open.</p><a href="#card-maker" class="ax-cta-btn" data-ax-start>Create your free card</a></section>'+
 '<footer class="ax-footer"><strong>Animated Xmas Cards · Christmas Post</strong><nav aria-label="Footer"><a href="#how-it-works">How It Works</a><a href="#card-ideas">Card Ideas</a><a href="#faq">FAQ</a><a href="/privacy/">Privacy &amp; Card Links</a><a href="/terms/">Terms</a><a href="/contact/">Contact</a></nav></footer></div>';
module.exports={faq,payload,body};
