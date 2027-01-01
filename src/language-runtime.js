// Shared by the website and standalone cards. Preserve wishes and user input.
let activeLanguage='en';
try {
 const remembered=localStorage.getItem('xmas-ui-language');
 if(Object.hasOwn(uiLocaleIndex,remembered)) activeLanguage=remembered;
 else if(remembered===null&&localStorage.getItem('spring-lang')==='zh') activeLanguage='zh-CN';
} catch {}
const localePairs={mom:[26,42],dad:[29,40],bestie:[28,39],crush:[40,31],lover:[26,36],coworker:[32,40],sibling:[37,26],family:[54,53]};
// Exclude retired suggestions without rewriting existing shared cards.
const retiredSceneWishes=new Set(['Gift custody battle','A comeback dance','A song to take home']);
const retiredRecipientWishes=new Set(['1-child']);
const activeSceneWish=note=>!retiredSceneWishes.has(note.answer);
const roleMovieWishes={"mom":[["Home Alone","🏠 🎄 🍪 ❤️ 🤗","Mom, even if the whole movie is about getting home, you’re the reason home is worth getting back to. Merry Christmas!","妈，就算电影里所有人都在赶回家，还是因为有你，家才值得赶回去。圣诞快乐！","ママ、映画の最後にみんなが家へ帰るのは、そこにあなたのような人がいるから。メリークリスマス！","Mamá, por mucho que la película trate de volver a casa, tú haces que valga la pena regresar. ¡Feliz Navidad!"],["Klaus","🎅 🎁 🧣 💐 ❤️","Mom, Klaus may have delivered the gifts, but you made every Christmas feel like magic. Thank you.","妈妈，克劳斯负责送礼物，而你负责让每个圣诞节都像魔法。谢谢你。","ママ、クラウスが贈り物を届けても、クリスマスを魔法にしてくれたのはあなた。ありがとう。","Mamá, Klaus entrega los regalos, pero tú haces que cada Navidad sea mágica. Gracias."]],"dad":[["Star Wars","🌌 ⭐ 🧦 👨 🎄","Dad, may the holiday force keep the thermostat exactly where you left it. Love you!","爸，愿圣诞原力守护你的暖气温度，谁也别想调。爱你！","パパ、クリスマスのフォースが暖房の設定温度を守ってくれますように。大好き！","Papá, que la fuerza navideña mantenga el termostato exactamente donde lo dejaste. ¡Te quiero!"],["Home Alone","📺 🛋️ 🍿 🎅 ❤️","Dad, the only Christmas mission left is guarding the couch, snacks and remote. You’ve got this.","爸爸，今年圣诞最后的任务：守护沙发、零食和遥控器。非你莫属！","パパ、今年最後の任務はソファとおやつとリモコンを守ること。頼んだよ！","Papá, tu última misión navideña es proteger el sofá, los aperitivos y el mando. ¡Tú puedes!"]],"crush":[["Love Actually","🎄 🪧 💘 ☕ ✨","If this were a Christmas rom-com, this card would be the scene where I finally ask you for coffee.","如果这是部圣诞爱情电影，这张卡就是我终于开口约你喝咖啡的那一幕。","クリスマスの恋愛映画なら、このカードは勇気を出してコーヒーに誘う場面だね。","Si esto fuera una comedia romántica navideña, esta tarjeta sería la escena en la que por fin te invito a un café."],["The Holiday","❄️ 🏡 💌 😊 🎄","Plot twist: I put a tiny Christmas wish for you in this envelope, and it’s not entirely innocent.","剧情反转：我在信封里藏了个关于你的圣诞小愿望，有一点点不单纯。","まさかの展開。この封筒にはあなたへの小さな願いが入ってる。ちょっとだけ下心も。","Giro inesperado: he escondido un pequeño deseo navideño para ti en este sobre, y no es del todo inocente."]],"bestie":[["Elf","🧝 🎁 🍬 🤝 🎄","If we starred in Elf, the plot would be two adults being banned from the candy aisle. Merry Christmas, menace.","如果我们拍《圣诞精灵》，剧情大概是两个成年人被糖果区永久拉黑。圣诞快乐，损友！","エルフに出たら、私たちはお菓子売り場を出禁になる大人二人だね。メリークリスマス！","Si protagonizáramos Elf, nos prohibirían entrar en la sección de dulces. ¡Feliz Navidad, desastre favorito!"],["The Lord of the Rings","💍 🏔️ 🧙 🤝 🍪","Our fellowship has survived another year. Next quest: bring snacks and avoid all holiday drama.","我们的护戒小队又熬过一年。下一关：带上零食，远离节日抓马。","今年も旅の仲間として生き延びたね。次の冒険はおやつを持ってトラブルを避けること！","Nuestra compañía ha sobrevivido otro año. Próxima misión: llevar aperitivos y evitar el drama navideño."]],"lover":[["Up","🎈 🏠 ❤️ 🫶 🎄","Even without a house full of balloons, every little adventure feels bigger with you. Merry Christmas.","就算没有绑满气球的房子，和你在一起的每件小事也都是大冒险。圣诞快乐。","風船で飛ぶ家がなくても、あなたとなら小さな日々が大冒険。メリークリスマス。","Aunque no tengamos una casa llena de globos, contigo cada aventura pequeña se vuelve enorme. Feliz Navidad."],["The Holiday","🏡 ❄️ 🛋️ ☕ ❤️","My perfect Christmas movie has one setting: our couch, a blanket, and you stealing the warm side.","我最完美的圣诞电影只有一个场景：沙发、毯子，还有抢走暖和那边的你。","最高のクリスマス映画の舞台は一つ。ソファ、毛布、暖かい側を取るあなた。","Mi película navideña perfecta tiene un solo escenario: el sofá, una manta y tú robándome el lado calentito."]],"coworker":[["The Lord of the Rings","💻 📧 🏔️ 🤝 🎄","We survived the quest through the inbox. Our reward: an uninterrupted holiday and absolutely no meetings.","我们成功走出邮件魔窟，奖励是一整个不被打扰的假期，以及零会议。","受信箱の冒険を乗り越えたね。ご褒美は会議ゼロの静かな休暇！","Sobrevivimos a la aventura por la bandeja de entrada. Premio: vacaciones sin interrupciones ni reuniones."],["Groundhog Day","🔁 📅 ☕ 🚫 🎁","No more repeating the same meeting. May your Christmas be a one-of-a-kind day off.","再也不用重复开同一个会了。祝你的圣诞节成为独一无二的休息日。","同じ会議を繰り返すのは終わり。特別なクリスマス休暇になりますように。","Se acabó repetir la misma reunión. Que tu Navidad sea un día libre único."]],"sibling":[["Home Alone","🏠 🧦 😈 🎁 😂","If we were Home Alone, you’d still somehow manage to steal my snacks. Merry Christmas, sibling.","如果只剩我们俩在家，你肯定还会想办法偷吃我的零食。圣诞快乐，兄弟姐妹！","二人きりで留守番したら、どうせ私のおやつを盗むんでしょ。メリークリスマス！","Si nos quedáramos solos en casa, aun así encontrarías la forma de robarme los aperitivos. ¡Feliz Navidad!"],["Frozen","❄️ ⛄ 🧣 😤 💙","Can we build a snowman without fighting over who gets the carrot nose? A Christmas miracle.","我们能不能堆个雪人，不为了谁放胡萝卜鼻子吵架？这将是圣诞奇迹。","雪だるまのニンジンの鼻を巡ってケンカせずに作れたら、クリスマスの奇跡だね。","¿Podemos hacer un muñeco de nieve sin discutir por la nariz de zanahoria? Un milagro navideño."]],"family":[["It's a Wonderful Life","🏠 🔔 🎄 🤗 ❤️","The best part of our Christmas story is the noisy room full of people I love. Here’s to another year together.","我们圣诞故事里最好的片段，是满屋我爱的人和热热闹闹的声音。愿明年还一起过。","クリスマスの物語で一番好きなのは、大好きな人たちでにぎやかな部屋。今年も一緒にありがとう。","Lo mejor de nuestra historia navideña es esa habitación ruidosa llena de gente que quiero. Por otro año juntos."],["Ratatouille","🍲 🐭 🍷 👨‍👩‍👧‍👦 🎄","Every family recipe deserves its own movie. Tonight, let's eat well and give the kitchen crew a standing ovation.","每一道家传菜都值得一部电影。今晚好好吃饭，也给厨房里的家人一个起立鼓掌。","家族のレシピには一本ずつ映画ができそう。今夜はおいしく食べて、料理してくれた人に拍手！","Cada receta familiar merece su propia película. Hoy comamos bien y aplaudamos a quienes cocinaron."]],"santa":[["Klaus","🎅 📨 🎁 ⭐ ❤️","Dear Santa, I’m sending one small wish to the North Pole: more kindness in the world and a little magic for everyone.","亲爱的圣诞老人，我寄一个小愿望去北极：世界多一点善意，每个人都分到一点魔法。","サンタさん、北極に小さな願いを送ります。世界にもっと優しさを、みんなに少しの魔法を。","Querido Papá Noel, envío un pequeño deseo al Polo Norte: más bondad y un poquito de magia para todos."],["The Polar Express","🚂 ❄️ 🔔 🎅 🎁","Dear Santa, save me a seat on the snowy train of Christmas wishes. I still believe in tiny miracles.","亲爱的圣诞老人，请在载满圣诞愿望的雪夜列车上给我留个位。我还相信小小的奇迹。","サンタさん、願いを乗せた雪の列車に席を一つください。小さな奇跡をまだ信じています。","Querido Papá Noel, guárdame un asiento en el tren nevado de los deseos. Aún creo en los pequeños milagros."]],"self":[["The Holiday","🧣 ☕ 🛋️ 💌 ✨","This Christmas, I’m casting myself as the main character who finally takes a proper rest.","这个圣诞节，我要让自己做一次主角：一个终于能好好休息的人。","今年のクリスマスは、ちゃんと休む自分を主人公にしよう。","Esta Navidad me doy el papel protagonista: alguien que por fin descansa de verdad."],["It's a Wonderful Life","🔔 ⭐ 🕯️ ❤️ 🎄","Dear me, a quiet life can hold countless little wonders. May I notice a few more this Christmas.","亲爱的自己，平静的生活也藏着无数小小的奇迹。愿这个圣诞多发现几个。","自分へ。静かな日々にも小さな奇跡がたくさん。このクリスマスに少し多く気づけますように。","Querido yo, una vida tranquila guarda pequeñas maravillas. Ojalá descubra algunas más esta Navidad."]],"galpal":[["The Holiday","🛋️ ☕ 🍿 💕 🎄","Let's make our own holiday movie: hot chocolate, gossip, and not a single boring scene.","我们来拍自己的节日电影：热巧、八卦，没有一个无聊镜头。","私たちのクリスマス映画を作ろう。ホットチョコ、内緒話、退屈なシーンはなし！","Hagamos nuestra propia película navideña: chocolate caliente, cotilleos y ni una escena aburrida."],["Mean Girls","🎀 🍬 👑 💕 ✨","For my favorite girl: extra candy canes, extra compliments, and absolutely no holiday drama.","给我最爱的女孩：多一点糖果、多一点夸夸，圣诞抓马全部退散。","大好きな友達へ。キャンディも褒め言葉も多め、面倒なドラマはなし！","Para mi chica favorita: más bastones de caramelo, más cumplidos y nada de drama navideño."]],"child":[["The Polar Express","🚂 ❄️ 🔔 🧸 ⭐","Little star, may your Christmas be a magical train ride filled with snow, bells and wonderful surprises.","小星星，愿你的圣诞像一趟魔法列车，有雪花、铃铛和数不清的惊喜。","小さなお星さま、雪と鈴と素敵なサプライズでいっぱいの魔法の列車みたいなクリスマスを。","Estrellita, que tu Navidad sea un viaje en tren mágico lleno de nieve, campanas y sorpresas."],["Toy Story","🧸 🚀 🎁 🌟 ❤️","May your toys have secret Christmas adventures while you dream of all the big adventures ahead.","愿你梦见未来的大冒险时，玩具也在悄悄开启自己的圣诞小冒险。","大きな冒険を夢見て眠る間、おもちゃたちも秘密のクリスマス冒険を楽しめますように。","Que tus juguetes vivan aventuras navideñas secretas mientras sueñas con las grandes aventuras que te esperan."]]};
const localizedMovieWishes=role=>(roleMovieWishes[role.key]||[]).map(([film,icons,en,zh,ja,es])=>({message:({'en':en,'zh-CN':zh,'ja':ja,'es':es})[activeLanguage]||en,emojis:icons.split(' '),ref:'🎬 '+film,deck:presetArt[role.key]}));
const templatesFor=role=>{
 const wishes=localizedWishes[activeLanguage]?.[role.key];
 const base=wishes?wishes.map((message,i)=>({message,deck:localePairs[role.key][i],emojis:[...(role.templates[i]?.emojis||['🎄','✨','💌'])],ref:''})).concat(role.templates.filter(t=>t.answer).map(localNote)):role.templates.map(t=>t.recipient?localNote(t):t);
 const added=recipientWishPresets[role.key]||[];
 return base.filter(activeSceneWish).concat(added.filter(t=>!retiredRecipientWishes.has(t.id)).map(t=>({presetId:t.id,presetTitle:t.title[activeLanguage],message:t.message[activeLanguage],deck:presetArt[role.key],emojis:[...t.emojis],ref:''}))).concat(localizedMovieWishes(role));
};
const uiOriginals=new WeakMap();
const uiAttrOriginals=new WeakMap();
function uiPhrase(text){
 const translated=uiDictionary[text.trim()]?.[uiLocaleIndex[activeLanguage]];
 return translated?text.replace(text.trim(),()=>translated):text;
}
function quizLabel(node,label){
 node.dataset.quizLabel=label;
 node.textContent=uiPhrase(label);
}
function paintLocalizedInterface(){
 document.documentElement.lang=activeLanguage;
 document.querySelectorAll('[data-quiz-label]').forEach(node=>{
   const label=uiPhrase(node.dataset.quizLabel);
   if(node.textContent!==label)node.textContent=label;
 });
 const roots=[
   '#screen-hero','#ax-home-guide','.ax-analytics-settings','.ax-analytics-panel',
   '#screen-builder','#editorDock','#screen-result button:not(.emoji-chip)',
   '#btn-result-home','#screen-unwrap button','#screen-unwrap .own-card','#unwrap-scratch-helper',
   '#jacket .prompt','#skipOpen','#skipFold','#folioHint','#folioRevealBtn','#folio-read-letter',
   '#spell button','#toast','#album','.xmas-sfx','#picture .picture-actions','#picture .creator-share-settings'
 ];
 document.querySelectorAll(roots.join(',')).forEach(element=>{
  const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT,{acceptNode:n=>{
    const p=n.parentElement;
    return p&&!p.closest('svg, script, style, [translate=no], [contenteditable], #globalLanguage, textarea, .post-message')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;
  }});
  for(let node=walker.nextNode();node;node=walker.nextNode()){
   const previous=uiOriginals.get(node);
   const english=previous?.rendered===node.data?previous.english:node.data;
   const rendered=uiPhrase(english);
   if(node.data!==rendered)node.data=rendered;
   uiOriginals.set(node,{english,rendered});
  }
 });
 document.querySelectorAll('#btn-hero-create, #chooseRole, #role-bar, #screen-builder [placeholder], #editorDock #recipient, #layoutSwitch, #friend-guess-input, #folio-sound, #ax-home-guide [aria-label], .ax-analytics-panel').forEach(element=>{
   let attrs=uiAttrOriginals.get(element);
   if(!attrs){attrs={};uiAttrOriginals.set(element,attrs)}
   for(const name of ['aria-label','placeholder']){
     const actual=element.getAttribute(name);
     if(actual===null)continue;
     const original=attrs[name]?.rendered===actual?attrs[name].english:actual;
     const rendered=uiPhrase(original);
     if(actual!==rendered)element.setAttribute(name,rendered);
     attrs[name]={english:original,rendered};
   }
 });
 const toggle=document.querySelector('#globalLanguage .xmas-language');
 const indicator=toggle.querySelector('span');
 document.querySelectorAll('#languageOptions button').forEach(item=>{
   const selected=item.lang===activeLanguage;
   item.setAttribute('aria-current',String(selected));
   if(!selected)return;
   if(indicator.textContent!==item.dataset.code)indicator.textContent=item.dataset.code;
   toggle.setAttribute('aria-label',uiPhrase('Language')+' · '+item.textContent);
 });
}
let languageScreen='hero';
function sharedControlsHome(){
 if(languageScreen==='unwrap')return document.querySelector('.friend-preview-controls');
 return (languageScreen==='hero'||languageScreen==='result'||languageScreen==='builder')?document.getElementById(languageScreen+'-preferences')||document.body:document.body;
}
function syncLanguagePlacement(screen){
 languageScreen=screen;
 const control=document.getElementById('globalLanguage');
 const target=control?.parentElement?.matches('dialog[open]:not(#maker-post-view)')?control.parentElement:sharedControlsHome();
 if(control&&target&&control.parentElement!==target)target.append(control);
}
function installLanguageControls(){
 syncLanguagePlacement(document.getElementById('screen-hero').classList.contains('hidden')?'other':'hero');
 const control=document.getElementById('globalLanguage');
 const toggle=control.querySelector('.xmas-language');
 const menu=control.querySelector('#languageOptions');
 const options=[...menu.querySelectorAll('button')];
 function showLanguages(open,restoreFocus=false){
   if(open===!menu.hidden)return;
   menu.hidden=!open;
   toggle.setAttribute('aria-expanded',String(open));
   document.documentElement.toggleAttribute('data-language-open',open);
   if(open)options.find(item=>item.lang===activeLanguage).focus({preventScroll:true});
   else if(restoreFocus)toggle.focus({preventScroll:true});
 }
 toggle.onclick=()=>showLanguages(menu.hidden);
 for(const option of options)option.onclick=()=>{
   showLanguages(false,true);
   if(activeLanguage===option.lang)return;
   activeLanguage=option.lang;
   try{localStorage.setItem('xmas-ui-language',activeLanguage)}catch{}
   paintLocalizedInterface();
   document.dispatchEvent(new Event('xmas-language-change'));
 };
 control.addEventListener('keydown',event=>{
   if(event.key==='ArrowDown'||event.key==='ArrowUp'){
     event.preventDefault();
     if(menu.hidden){showLanguages(true);return}
     const delta=event.key==='ArrowDown'?1:-1;
     options[(options.indexOf(document.activeElement)+delta+options.length)%options.length].focus();
   }
 });
 document.addEventListener('keydown',event=>{
   if(event.key==='Escape'&&!menu.hidden){
     event.preventDefault();event.stopPropagation();showLanguages(false,true);
   }
 },true);
 function outside(event){if(!menu.hidden&&!control.contains(event.target))showLanguages(false)}
 document.addEventListener('pointerdown',outside,true);
 document.addEventListener('focusin',outside,true);

 // Native modal dialogs make everything behind them inert. Reuse the same
 // viewport control in the top layer as a sibling of the dialog content.
 const foldSound=document.getElementById('folio-sound'),foldSoundHome=foldSound?.parentElement;
 const foldSoundNext=foldSound?.nextSibling;
 function placeFoldSound(layer){
   if(!foldSound)return;
   if(layer?.id==='folio'&&layer.classList.contains('full-fold-audio')){
     if(foldSound.parentElement!==control)control.prepend(foldSound);
   }else if(foldSound.parentElement===control){
     foldSoundHome.insertBefore(foldSound,foldSoundNext?.parentElement===foldSoundHome?foldSoundNext:null);
   }
 }
 // The embedded Paper Bloom desk owns its own language and audio controls.
 const dialogs=[...document.querySelectorAll('dialog')].filter(dialog=>dialog.id!=='studio');
 const stack=dialogs.filter(dialog=>dialog.open&&dialog.id!=='maker-post-view');
 const modalObserver=new MutationObserver(changes=>{
   for(const {target,type} of changes){
     if(type!=='attributes')continue;
     const i=stack.indexOf(target);
     if(i>=0)stack.splice(i,1);
     if(target.open&&!target.matches('#picture.creator-share,#maker-post-view'))stack.push(target);
   }
   const layer=stack.at(-1)||sharedControlsHome();
   placeFoldSound(layer);
   if(control.parentElement!==layer){
     showLanguages(false);
     layer.append(control);
   }
 });
 for(const dialog of dialogs)modalObserver.observe(dialog,{attributeFilter:['open'],childList:true});
 paintLocalizedInterface();
 if(document.readyState!=='complete')window.addEventListener('load',paintLocalizedInterface,{once:true});
 // Only watch controls whose labels the existing tool changes after user actions.
 let pending=false;
 const observer=new MutationObserver(()=>{
   if(pending)return;
   pending=true;
   requestAnimationFrame(()=>{pending=false;paintLocalizedInterface()});
 });
 for(const root of document.querySelectorAll('#toast, #folioHint, #folioRevealBtn, #skipFold, #btn-result-customize, #replay, #screen-result .exportRow, #spell button, #album, #bookTools, #useNote, #features [data-demo-toggle]')){
   observer.observe(root,{childList:true,characterData:true,subtree:true});
 }
}
