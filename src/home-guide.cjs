const icon=require('./guide-icons.cjs');
const {renderFooter,rackOrder}=require('./site-footer.cjs');
const {homeSection}=require('./guide-postcards.cjs');
const cardFilms=require('./card-films.cjs');
const {renderTour}=require('./post-office-tour.cjs');
const deliveryCompare=require('./delivery-compare.cjs');
const occasions=require('./occasion-content.cjs');
const recipientPresets=require('./recipient-wish-presets.json');
const featuredRecipients=[
 ['santa','🎅 Santa Claus',138,'Santa holding a wrapped Christmas gift against a tartan background','home','gold'],
 ['self','✨ Myself',61,'Fox sitting on a crescent moon under a shooting star on a Winter Wishes Christmas card','star','lavender']
];
const roles=[
 ...featuredRecipients.map(([key,label])=>{const preset=recipientPresets[key][0];return [key,label,preset.title.en,preset.emojis.join(' '),preset.message.en]}),
 ['crush','💘 Crush','Flirty & subtle','🎄 👀 ❄️ 💌 ✨','All I want for Christmas is an excuse to text you first. Scratch the foil if you agree.'],
 ['bestie','🤡 Bestie','Bestie roast','🎅 😈 🍷 😂 🎄','Merry Christmas to the only person who knows all my bad decisions and still defends me.'],
 ['lover','❤️‍🔥 Lover','Cozy & romantic','🔥 🧣 ❄️ ❤️ 🎁','You’re still my favorite gift under the tree—even when you steal all the blankets.'],
 ['coworker','💼 Work','Coworkers & teams','💻 ☕ 🎄 🗓️ 🎉','Wishing you a Merry Christmas and an inbox that magically stays at zero until January.'],
 ['mom','💐 Mom','Warm chaos for Mom','🎅 🤫 👑 💐 ❤️','Merry Christmas from your objectively favorite child. Love you, Mom!'],
 ['dad','🛋️ Dad','Classic Dad energy','🛋️ 🧦 📺 🎄 😴','Merry Christmas, Dad! May your naps be uninterrupted and your thermostat stay untouched.'],
 ['sibling','😈 Sibling','Sibling menace','🎁 😈 🎄 😂 ✨','Merry Christmas! I didn’t get you a gift because my presence is already doing the heavy lifting.'],
 ['family','🏠 Relatives','Sweet & family-safe','🏠 🥧 ❄️ 🎄 ✨','Sending warm wishes, cozy winter nights, and joyful holiday cheer to the whole family!']
];
const faq=[
 ['Are these animated Christmas cards free with no sign-up?','Yes. You can make and share a card without creating an account or entering payment details.'],
 ['How do I send a Christmas card by text or WhatsApp?','Make a card, copy its link, then paste it into iMessage, SMS, WhatsApp, or another chat. The recipient taps the link to open the card. For more tips, see animated Christmas cards for WhatsApp.'],
 ['Why doesn’t the link include my selected photo?','The card link does not carry your photo. Use Save PNG or Share image to include it in an image you send separately.'],
 ['Does the recipient need an app?','No separate app is required. Open the link in a browser with JavaScript enabled. If a chat preview does not open properly, try opening the link in your browser.'],
 ['How do emoji clues and Chemistry Match work?','Choose emojis to hint at your wish. In scratch mode, a friend can enter a guess before revealing the message. The score appears only if they entered a guess.'],
 ['Can the card read my wish aloud?','Open Talking Letter to try Tiny Voice, Secret Whisper, or Elf Courier playback. Custom messages use the device’s available speech engine, so voices vary.'],
 ['Can my friend send a card back?','Yes. Send Back starts a new card. Your friend can customize it and send its link back in your chat.']
];
const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const marks={'how-it-works-title':'envelope','features-title':'foil','card-ideas-title':'friends','guide-title':'book','faq-title':'question'};
const title=(id,k,h,sub='')=>'<div class="ax-head"><p class="ax-eyebrow">'+e(k)+'</p>'+icon(marks[id])+'<h2 id="'+id+'">'+e(h)+'</h2>'+(sub?'<p>'+e(sub)+'</p>':'')+'</div>';
const section=(id,k,h,sub,body)=>'<section id="'+id+'" class="ax-section" aria-labelledby="'+id+'-title">'+title(id+'-title',k,h,sub)+body+'</section>';
const payload=Object.fromEntries(roles.map(([key,,,emojis,message])=>[key,{emojis:emojis.split(' '),message}]));
const sampleCovers={crush:131,coworker:127};
const samples='<div class="ax-showcase"><h3>Two cards you can try</h3><div class="ax-grid-2">'+[
 ['crush',sampleCovers.crush,'A Christmas note for your crush','A playful opener you can send as a surprise.','sample'],
 ['coworker',sampleCovers.coworker,'A card for your work bestie','A stocking puppy for someone who’s ready to log off.','sample']
].map(([key,source,title,description,edition])=>'<figure class="ax-card ax-sample"><img src="/art/'+source+'.webp" width="540" height="720" alt="'+e(title)+' cover" loading="lazy" decoding="async" class="ax-sample-cover"><figcaption><h4>'+e(title)+'</h4><p>'+e(description)+'</p><a href="/?preset='+key+ '&amp;note=0'+(edition?'&amp;edition='+edition:'')+'#card-maker">Try this card <span aria-hidden="true">→</span></a></figcaption></figure>').join('')+'</div></div>';
const rackCoverAlt=[
 ...featuredRecipients.map(([, , ,alt])=>alt),
 'Little Cow dressed as a Christmas tree against red and cream stripes',
 'Little Cow in a tuxedo sitting in a red armchair with a mug',
 'A white rabbit with a red bow against a snowy pine-green Christmas backdrop',
 'Little Cow at a laptop with a hot drink against a red Christmas backdrop',
 'Little Cow dressed in a festive Christmas wreath',
 'Little Cow pressing against the glass of a Christmas snow globe',
 'Little Cow in a blue headscarf and pearl earring on a gold-trimmed Christmas card',
 'Snow-covered winter lodge with skis resting beside a tree'
];
const rackAlternateCovers={crush:115,sibling:108,lover:131,mom:111,...Object.fromEntries(featuredRecipients.map(([key,,image])=>[key,image]))};
const roleCovers=[...featuredRecipients.map(([, ,image])=>image),115,109,131,112,111,113,108,53];
const rackArrow=direction=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(direction==='left'?'M19 12H5m6-6-6 6 6 6':'M5 12h14m-6-6 6 6-6 6')+'"/></svg>';
const rack='<div class="ax-recipient-rack" data-recipient-rack><div class="ax-rack-controls" hidden><p>Swipe to browse</p><div><button type="button" data-rack-prev aria-label="Previous card">'+rackArrow('left')+'</button><span data-rack-count aria-live="polite">01 / '+String(roles.length).padStart(2,'0')+'</span><button type="button" data-rack-next aria-label="Next card">'+rackArrow('right')+'</button></div></div><div class="ax-rack-track" tabindex="0" aria-label="Recipient cards. Use left and right arrows to browse.">'+rackOrder.map((role,position)=>{const i=roles.findIndex(([key])=>key===role),[key,label,h,emojis,msg]=roles[i];return '<article class="ax-recipient ax-rack-card ax-rack-'+key+'" data-rack-card'+(['santa','self'].includes(key)?' id="card-idea-'+key+'"':'')+'><div class="ax-rack-art"><div class="ax-rack-seal">'+icon([...featuredRecipients.map(([, , , ,seal])=>seal),'wink','friends','heart','case','flower','mug','star','home'][i],[...featuredRecipients.map(([, , , , ,tone])=>tone),'rose','mint','rose','gold','rose','lavender','gold','mint'][i])+'</div><span class="ax-rack-num" aria-hidden="true">No. '+String(position+1).padStart(2,'0')+'</span><img class="ax-rack-img" src="/art/'+(rackAlternateCovers[key]??roleCovers[i])+'.webp" width="540" height="720" alt="'+e(rackCoverAlt[i])+'" loading="lazy" decoding="async" draggable="false"><span class="ax-rack-clue" aria-hidden="true">'+e(emojis)+'</span></div><div class="ax-rack-copy"><p class="ax-rack-to">'+e(label.replace(/^\S+\s/,''))+'</p><h3>'+e(h)+'</h3><blockquote>“'+e(msg)+'”</blockquote><div class="ax-rack-actions"><button class="ax-tpl-btn" type="button" data-select-recipient="'+key+'" aria-label="Customize '+e(h)+' card">'+icon('edit')+'<span>Use this card</span></button></div></div></article>';}).join('')+'</div></div>';
const snowyLink='<a href="/snowfall-christmas-cards/" style="display:block;width:fit-content;margin:16px auto 0;padding-block:10px;color:var(--ax-gold);text-decoration:underline;text-underline-offset:4px">Snowy Christmas Cards with Music</a>';
const seasonalKeys=new Set(['thanks','new-year']);
const occasionLinks=(items,id,heading)=>'<div class="ax-showcase ax-occasions ax-occasions-pair"><h3 id="'+id+'">'+e(heading)+'</h3><nav aria-labelledby="'+id+'">'+
 items.map(({path,crumb,prints})=>'<a href="'+path+'"><img class="ax-occasion-img" src="/art/'+prints[0][0]+'.webp" width="45" height="60" loading="lazy" decoding="async" alt=""><span>'+e(crumb)+'</span>'+rackArrow('right')+'</a>').join('')+
 '</nav></div>';
const seasonal=occasionLinks(occasions.filter(({key})=>seasonalKeys.has(key)),'ax-seasonal-title','After Christmas & New Year');
const collections=occasionLinks(occasions.filter(({key})=>!seasonalKeys.has(key)),'ax-occasion-title','More ways to write');
// Keep recipient shortcuts out of the hero, and in ordinary document flow.
const body='<div id="ax-home-guide" class="ax-below-fold">'+homeSection()+cardFilms()+
 section('how-it-works','How it works','Send an animated Christmas card in 3 steps','Make a Christmas greeting card without signing up. Your friend can open it right in their browser.',renderTour())+
 section('card-ideas','From the postcard rack','Find a Christmas card for your person','Pick a preset to open the editor with the wish and emojis you see here.',seasonal+'<div class="ax-showcase ax-occasions ax-occasions-pair"><h3>Spring Festival paper studio</h3><nav aria-label="Spring Festival"><a href="/chinese-new-year-cards/"><img src="/spring-paper/print/wings.webp" loading="lazy" width="45" height="45" alt=""><span>Make a Chinese New Year paper card</span>'+rackArrow('right')+'</a><a href="/chinese-paper-cutting/templates/"><img src="/spring-paper/print/goat.webp" loading="lazy" width="45" height="45" alt=""><span>Free printable paper cutting templates</span>'+rackArrow('right')+'</a></nav></div>'+rack+samples+collections+snowyLink)+
 section('guide','Delivery','Send your card','',deliveryCompare())+
 section('faq','FAQ','Frequently asked questions','', '<div class="ax-faq">'+faq.map(([q,a],i)=>'<details class="ax-card"'+(i===0?' open':'')+'><summary>'+e(q)+'</summary><p>'+e(a).replace('animated Christmas cards for WhatsApp','<a href="/animated-christmas-cards-for-whatsapp/">animated Christmas cards for WhatsApp</a>')+'</p></details>').join('')+'</div>')+
 '<section class="ax-section ax-cta" aria-label="Create your card"><h2>Ready to send a festive surprise?</h2><p>Write a wish. Give your friend something to open.</p><a href="#card-maker" class="ax-cta-btn" data-ax-start>Create your free card</a></section>'+
 renderFooter(true)+'</div>';
module.exports={faq,payload,body,sampleCovers,rackAlternateCovers,presetCovers:Object.fromEntries(roles.map(([key],i)=>[key,roleCovers[i]]))};
