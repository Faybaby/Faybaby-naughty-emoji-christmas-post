const seo=require('./seo-pages.cjs');
const {renderGuideHelp}=require('./guide-reading-help.cjs');
const icon=require('./guide-icons.cjs');
const {arrow}=require('./inner-pages.cjs');
const {gallery,screenshots,shotPath,video,toggle}=require('./guide-postcards.cjs');
const {e,origin}=seo;
const pages=[
 {path:'/guides/',title:'Animated Christmas Card Game Guides',art:115,key:'hub',description:'Learn how to open the Christmas blind box, guess the emoji clue, play a talking letter, and send an animated card in a link.'},
 {path:'/guides/christmas-blind-box/',title:'How to Play the Christmas Blind Box',art:114,key:'box',description:'Draw a holiday blind box, unfold the card, try an optional emoji clue and read the message. Follow the exact steps or open a sample card.'},
 {path:'/guides/emoji-clues/',title:'Christmas Card Emoji Quiz Guide',art:110,key:'emoji',description:'Guess the meaning of the full emoji clue. Try an optional three-choice clue at your own pace.'},
 {path:'/guides/talking-letter/',title:'How to Play a Talking Christmas Letter',art:112,key:'voice',description:'Open a Talking Letter, try Tiny Voice, Secret Whisper or Elf Courier, then play or share a voice card from your browser.'},
 {path:'/guides/sharing-help/',title:'Christmas Card Sharing Help: Links, Photos and PNG',art:125,key:'sharing',description:'Fix an incomplete Christmas card link, include a photo with PNG, or save an interactive HTML card. Find the right format before sending.'}
];
const {records}=require('./guide-postcards.cjs');
const related=key=>records.filter(record=>record[0]!==key).map(([, , ,title, ,path])=>'<a href="'+path+'">'+e(title)+' <span aria-hidden="true">↗</span></a>').join('');
const tryCard=data=>'/#card='+Buffer.from(JSON.stringify({
 k:'coworker',m:'Wishing you a Merry Christmas and an inbox that magically stays at zero until January.',
 f:'A friend',to:'My Work Bestie',e:['💻','☕','🎄','🗓️','🎉'],postmark:0,deck:32,coverIndex:28,wide:false,auto:true,scratch:false,...data
})).toString('base64url');
const trainScene=57;
const trainCover=require('./covers.json').findIndex(cover=>cover.id===trainScene&&cover.image===62);
const [trainWish,trainIcons]=require('./scenes.json')[trainScene].notes[0];
const trainSample={k:'family',deck:trainScene,coverIndex:trainCover,m:trainWish,e:trainIcons.split(' '),to:'My family'};
const practice=[
 {emoji:'🎮 📡 🔴 🎄 💀',answers:['A lag spike ate your gift','A wish for a quiet afternoon','Santa brought a new tree'],correct:0,reason:'The game and the antenna hint at an online game. The red warning and skull signal that something went wrong.'},
 {emoji:'🛋️ 🧦 📺 🎄 😴',answers:['A snowy drive home','An uninterrupted couch nap','A loud Christmas party'],correct:1,reason:'The sofa, TV, and sleepy face are the main clues. The tree sets the Christmas scene.'},
 {emoji:'💻 ☕ 🎄 🗓️ 🎉',answers:['A coffee shop opening','A Christmas movie night','A quiet inbox over the holiday'],correct:2,reason:'The computer, coffee, and calendar point to work. The celebration hints at finally signing off for the holiday.'}
];
const play={
 box:[
  ['Choose a recipient or leave it random','On the homepage, press Draw a Card for a random cover. For a particular person, choose Make a card, or scroll to the postcard rack and choose Use this card on a recipient’s card. The cover reveals what you drew; it is free and no purchase is involved.'],
  ['Open the cover','Tap the cover to open it sooner, or let the opening animation finish. In the next view you can read the greeting as it appears. Use Skip if you want to go straight to the card.'],
  ['Reveal the wish','If the sender added a clue, choose Guess the emoji clue or Read the card. If gold foil covers the wish, scratch it or use the visible Reveal control.'],
  ['Finish or draw again','After the message is visible, continue to the static card. Use the red gift button to draw again. If you received a card, Send Back starts a separate card you can personalize and send back yourself.']
 ],
 voice:[
  ['Open the voice player','Open the greeting, then use Read letter or Voice card when available. If the device starts silently, tap a voice or the Play button. Chat app previews can require opening the link in Safari or Chrome first.'],
  ['Choose the way it sounds','Tiny Voice is the softer, higher first voice. Secret Whisper is quieter. Elf Courier is the faster, more stylized option. Custom text depends on device speech support; it may sound different on another phone.'],
  ['Send the voice card','Use Share voice card from that player to copy the link with the voice style. The recipient can open it and play the message in a browser. It is an interactive link, not an MP3 download.']
 ],
 sharing:[
  ['Link: keep the interactive surprise','Use Copy link in the maker. Paste the entire link, including the part after #. The recipient opens it in a browser. Anyone who has the full link can open the card; it is not password-protected.'],
  ['PNG: keep the local cover photo','The interactive link does not include the selected photo. Use Save PNG or Share image when you want the finished artwork to contain it. The PNG is still, not animated.'],
  ['Card file: save the interaction for offline use','Use Save card file to download an HTML file. Send it as a file, then have the recipient download it and open it in a browser. The file preserves the message and interaction; it does not include your local cover photo.'],
  ['Fix a card that will not open','A pasted link may have lost the part after #. Copy the complete link again. If a chat preview fails, open the full link in Safari or Chrome with JavaScript enabled. A static PNG will not open as an interactive card.']
 ]
};
const faqs={
 box:[['Do I need an account?','No. You can draw, edit, and share a card without signing up.'],['Can I skip the animation?','Yes. Use Skip on the opening screen or during the unfolding.']],
 emoji:[['How do I add a clue?','In the card editor, turn on Add an emoji clue. Add your emoji and enter one correct answer and two different alternatives.'],['Do I have to guess?','No. Use Read the card. The practice round below is separate from any private message.']],
 voice:[['Will everyone hear exactly the same voice?','Built-in readings use the available recordings. Custom text uses the recipient’s device speech support, so pronunciation and voices may vary.'],['Is a talking card an audio attachment?','No. Share voice card copies an interactive link, not a recording file.']],
 sharing:[['Why did my photo disappear from the link?','Your local photo is not included in the interactive link. Use Save PNG or Share image to send it.'],['Is a card link private?','Anyone with the complete link can open it. The contents are encoded, not encrypted.']]
};
function practiceMarkup(js){
 return '<section class="field-practice" aria-labelledby="practice-heading"><h2 id="practice-heading">Try a practice round</h2><p>Press Start round to begin. Pick one of three meanings. A wrong choice gives you another try.</p><p id="practice-clue" class="field-clue"></p><div role="group" aria-label="Answer choices" id="practice-choices"></div><p id="practice-status" role="status" aria-live="polite"></p><div class="field-actions"><button id="practice-start" type="button">Start round</button><button id="practice-skip" type="button" hidden>Show answer</button></div><noscript><p>The online practice round requires JavaScript. The written rules above are still available.</p></noscript><script src="'+js+'" defer></script></section>';
}
function render(page,style,js,motionJs){
 const k=page.key,sectionFAQ=faqs[k]||[];
 const playerLink=tryCard(k==='voice'?{voice:true,v:0}:k==='emoji'?{clue:['A quiet inbox over the holiday','A coffee shop opening','A Christmas movie night']}:k==='sharing'?trainSample:{});
 const cta=k==='hub'?'Open a sample card':k==='voice'?'Try a talking card':k==='emoji'?'Try the quiz on a real card':k==='sharing'?'Open the train card':'Open the sample card';
 const links='<div class="field-actions"><a class="field-primary" href="'+playerLink+'">'+cta+' '+arrow+'</a><a class="field-secondary" href="/#card-maker">Back to the card maker</a></div>';
 const intro={
 hub:'Animated Xmas Cards is a browser greeting-card game. Draw a card and read the sender’s wish, with a clue only when the sender adds one. Start with a playable sample or use a guide for the step you need.',
 box:'The Christmas blind box draws a surprise cover. Opening it starts the unfolding animation, and the greeting. Start by choosing a recipient or leaving the draw random.',
 emoji:'Read the entire emoji row as one clue. There are three choices and one correct meaning. There is no timer, and you can read the card without guessing.',
 voice:'Talking Letter reads the greeting aloud. Select a voice on the card, then play it or use Share voice card to pass the selected style to a friend.',
 sharing:'Choose the format before sending: an interactive link for the game, a PNG for a card with your local photo, or an HTML card file for an offline copy.'
 }[k];
 const steps=k==='hub'?'<section class="field-steps post-desk" data-demo-group aria-labelledby="guide-index"><div class="post-desk-head"><div><p>Four stamps, four things to try</p><h2 id="guide-index">The Playbook</h2></div>'+toggle+'</div>'+gallery()+'</section>':
 k==='emoji'?'<section><h2 id="steps">How to guess without spoiling the card</h2><ol class="field-list"><li><h3>Spot the situation</h3><p>Read all the emojis together. For example, a gamepad and antenna point to online play. A warning icon changes the story from a game wish to a connection problem.</p></li><li><h3>Compare all three answers</h3><p>The same icon can be part of more than one story. Choose the answer that explains the whole row, not just the first icon.</p></li><li><h3>Try again or read the card</h3><p>A wrong answer can be retried. Select Read the card whenever you want to see the wish.</p></li></ol></section>'+practiceMarkup(js):
 '<section><h2 id="steps">'+(k==='sharing'?'Choose an export or fix a link':'Step by step')+'</h2><ol class="field-list">'+play[k].map(([name,text])=>'<li><h3>'+e(name)+'</h3><p>'+e(text)+'</p></li>').join('')+'</ol></section>';
 const whatsAppLink=k==='sharing'?'<p>Sending through WhatsApp? See how to share <a href="/animated-christmas-cards-for-whatsapp/">animated Christmas cards for WhatsApp</a> in a chat or group.</p>':'';
 const questions=sectionFAQ.length?'<section><h2 id="guide-faq">Quick questions</h2>'+sectionFAQ.map(([q,a])=>'<details><summary>'+e(q)+'</summary><p>'+e(a)+'</p></details>').join('')+'</section>':'';
 const shot=screenshots[k];
 const evidence=shot?'<figure class="field-capture field-capture--'+k+'" data-demo-group><a class="field-demo-stage" href="'+shotPath(k)+'" aria-label="View full-size gameplay screenshot"><img src="'+shotPath(k)+'" width="'+shot.width+'" height="'+shot.height+'" alt="'+e(shot.alt)+'" decoding="async">'+(k==='box'?'':video(k))+'</a><figcaption>'+e(shot.caption)+'</figcaption>'+toggle+'</figure>':'';
 const hubArt=(k==='hub'||k==='emoji'||k==='sharing')?'<figure><img class="field-cover" src="/art/'+page.art+'.webp" width="540" height="720" alt="Original Christmas card cover used by the game" decoding="async"><figcaption>Original card art from Animated Xmas Cards.</figcaption></figure>':'';
 const headline={hub:'The Christmas Playbook',box:'Open the Christmas Blind Box',emoji:'Guess the emoji clue',voice:'Play a Talking Letter',sharing:'Send a Christmas card'}[k];
 const mark={hub:'book',box:'gift',emoji:'wink',voice:'voice',sharing:'send'}[k];
 const body='<article class="field-guide"><header class="field-hero'+(shot?' field-hero--with-capture':'')+'"><div><p class="field-kicker">'+icon(mark)+' North Pole field guide</p><h1>'+e(headline)+'</h1><p id="quick-answer">'+e(intro)+'</p>'+links+'</div>'+hubArt+evidence+'</header>'+steps+renderGuideHelp(k)+whatsAppLink+questions+(k==='hub'?'':'<section><h2>Keep exploring</h2><nav class="post-guide-links" aria-label="Other gameplay guides"><a href="/guides/">All guides <span aria-hidden="true">↗</span></a>'+related(k)+'</nav></section>')+'</article>';
 const trail=[['Home','/']].concat(k==='hub'?[]:[['Gameplay guides','/guides/']],[[page.title,page.path]]);
 const graph=[{'@type':'BreadcrumbList',itemListElement:trail.map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:origin+path}))}];
 if(sectionFAQ.length)graph.push({'@type':'FAQPage',mainEntity:sectionFAQ.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))});
 return seo.layout(page.path,page.title,page.description,body+('<script defer src="'+motionJs+'"></script>'),graph,style,{crumb:headline});
}
module.exports={pages,practice,render};
