const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const pairs=require("../src/covers.json");
const html=fs.readFileSync(__dirname+'/../dist/card-source.txt','utf8');
function portion(start,end){
 const a=html.indexOf(start),b=html.indexOf(end,a+1);
 assert(a>=0&&b>a,start);return html.slice(a,b)
}
const body=portion('const postmarkCount=18','function textToEmojis(')+portion('function automaticFoldFormat(','function getCurrentCardUrl(data)')+
 'function restore(decoded){'+portion('state.unwrapData=decoded;','manualLayout=decoded.auto')+'}';

// Each complete shuffle must contain every value exactly once. Check the seam too.
function shuffled(label,size,previous,allowed=null){
 const seen=new Set();
 return value=>{
   assert(Number.isInteger(value)&&(allowed?allowed.includes(value):value>=0&&value<size),label+' outside active range');
   assert.notEqual(value,previous,label+' repeated on consecutive draws');
   assert(!seen.has(value),label+' repeated before the bag was empty');
   seen.add(value);previous=value;
   if(seen.size===size)seen.clear();
 };
}

for(const mode of ['random','alwaysFirst','alwaysLast']){
 const state={role:'bestie',message:'Hello',sender:'Santa',emojis:['🎁']};
 const dataset={};
 let stranger=false;
 const script=vm.createContext({document:{body:{dataset}},state,isStrangerMode:()=>stranger,ROLE_KEYS:['bestie'],ROLES:{bestie:{defaultSign:'Santa'}},
   wide:false,manualLayout:null,scratchMode:false,design:7,cardStyle:'editorial',selection:0,
   TextDecoder,TextEncoder,atob,btoa});
 if(mode!=='random')vm.runInContext('Math.random=()=>'+(mode==='alwaysFirst'?'0':'.9999999999'),script);
 vm.runInContext(body,script);
 const {cardData,encodePayload,decodePayload,drawStationery,restore}=script;
 const saved=(x=cardData())=>decodePayload(encodePayload(x));
 if(mode==='random'){
   const sample={k:'bestie',classic:true,deck:7,cardStyle:'editorial',postmark:14,coverIndex:12,wide:true,auto:false,
     scratch:true,voice:true,v:2,to:'小兔',f:'Santa',e:['🎄','💌','✨'],m:'I hope your Christmas wish comes true.',r:'For the holidays'};
   const added=require('../src/recipient-wish-presets.json');
   const seg=new Intl.Segmenter();
   assert.equal(Object.values(added).flat().length,72);
   const locales=['en','zh-CN','ja','es'];
   const localeScript=portion('const retiredSceneWishes=','const uiOriginals=');
   for(const [roleKey,entries] of Object.entries(added)){
     const base={message:'Original unchanged',emojis:['🎄'],ref:'',answer:'x'};
     for(const activeLanguage of locales){
       const expected=entries.filter(t=>t.id!=='1-child').map(t=>t.message[activeLanguage]);
       const role={key:roleKey,templates:[base]};
       const {list,films}=vm.runInNewContext(localeScript+';({list:templatesFor(role),films:roleMovieWishes[role.key]})',{role,activeLanguage,recipientWishPresets:added,
         localizedWishes:{},presetArt:{[roleKey]:33}});
       assert.equal(list[0],base);
       assert.deepEqual([...list.slice(1,1+expected.length)].map(t=>t.message),expected);
       const movies=list.slice(1+expected.length);
       assert.equal(films.length,2);
       assert.equal(movies.length,films.length);
       for(const [i,[film,icons,...messages]] of films.entries()){
         assert.equal(movies[i].message,messages[locales.indexOf(activeLanguage)]);
         assert.equal(movies[i].ref,'🎬 '+film);
         assert.deepEqual([...movies[i].emojis],icons.split(' '));
         assert.equal(movies[i].deck,33);
       }
       assert.equal(role.templates.length,1);
       for(const [i,t] of entries.entries()){
         if(!['santa','self','galpal','child'].includes(roleKey))assert.equal(t.emojis.length,t.id.startsWith('8-')?(roleKey==='crush'?5:6):i===0?7:i===3&&roleKey==='lover'?9:i===6?({lover:8,coworker:6}[roleKey]??7):8);
         if(t.id.startsWith('7-'))assert(t.message[activeLanguage].includes('\n\n'),'Preserve paragraph breaks');
         if(t.id==='9-bestie')assert.equal(t.message[activeLanguage].split('\n\n').length,5,'Keep all five Star Express paragraphs in each language');
         assert.deepEqual(t.emojis,[...seg.segment(t.emojis.join(''))].map(x=>x.segment));
         assert(t.message[activeLanguage].length<=350);
         const roundtrip=saved({...sample,e:t.emojis,m:t.message[activeLanguage]});
         assert.equal(roundtrip.m,t.message[activeLanguage]);
         assert.deepEqual([...roundtrip.e],t.emojis);
       }
     }
   }
   // Emoji-only friend cards survive the actual packer and recipient decoder.
   for(const e of [['❤️'],['🎄','✨','💌'],['🇺🇸','1️⃣','🧑🏽‍🎄']]){
    const empty=saved({...sample,m:'',e,rich:[[['小兔',1,'#9d3024']],[],[['Santa',0,'']]]});
    assert.equal(empty.m,'');assert.deepEqual([...empty.e],e);
    assert.equal(saved({...sample,m:'  \n ',e}).m,'');
   }
   assert.equal(saved({...sample,m:'',e:[]}),null);
   assert.equal(saved({...sample,m:'',e:['not emoji']}),null);
   const priorMessage=state.message,priorEmoji=state.emojis;
   state.message='';state.emojis=['💌'];assert.equal(cardData().m,'');assert.equal(saved().m,'');
   state.strangerWishIcons=['🎄'];
   assert(!Object.hasOwn(cardData(),'wish'));
   stranger=true;
   assert.deepEqual([...cardData().wish],['🎄']);
   stranger=false;delete state.strangerWishIcons;
   state.message=priorMessage;state.emojis=priorEmoji;
   const old=Buffer.from(JSON.stringify(sample)).toString('base64url');
   const withClue={...sample,clue:['Harry Potter Hirono','A Switch','A cozy blanket']};
   assert.deepEqual([...saved(withClue).clue],withClue.clue);
   assert.equal(decodePayload(old).clue,null);
   const flight=['newyork','paris',0];
   assert.deepEqual([...saved({...sample,flight}).flight],flight);
   assert.equal(saved({...sample,flight:['newyork','newyork',0]}).flight,null);
   assert.equal(saved({...sample,flight:['newyork','paris',100]}).flight,null);
   assert.equal(decodePayload(old).flight,null);
   assert.deepEqual([...saved({...sample,artColor:[142,-63]}).artColor],[142,-63]);
   assert.deepEqual([...saved({...sample,coverColor:[85,40]}).coverColor],[85,40]);
   assert.equal(saved({...sample,artColor:[181,0]}).artColor,null);
   assert.equal(decodePayload(old).artColor,null);
   assert.equal(saved({...sample,clue:['Same','same','Something else']}).clue,null);
   const now=encodePayload(sample);
   assert(now.length<old.length*.72);
   for(const key of Object.keys(sample)){
      const normalized=x=>JSON.stringify(x);
      assert.equal(normalized(decodePayload(old)[key]),normalized(decodePayload(now)[key]),key);
   }
   const styled={...sample,rich:[[['小兔',1,'#9d3024']],[[sample.m,2,'']], [['Santa',0,'']]]};
   assert.equal(JSON.stringify(saved(styled).rich),JSON.stringify(styled.rich));
   assert.equal(decodePayload(Buffer.from('[9,0,0,7,14,12,[],"x"]').toString('base64url')),null);
   const base='https://animatedxmascards.com/c/#card='.length;
   const previous=d=>Buffer.from(JSON.stringify(script.compactCard(d))).toString('base64url');
   const preset={...sample,m:require('../src/share-presets-v1.json')[0],to:'',r:'',rich:null};
   const custom={...sample,to:'Ava',r:'',m:'For all the little things you did this year, for making room at the table, for the tea after dinner, and for always, always making us laugh. Merry Christmas, Ava.'};
   // The opening choice belongs to the share, not to the next draw.
   for(const d of [sample,preset,styled,custom])for(const opening of ['envelope','ring','shuffle','sleigh','direct']){
     const result=saved({...d,opening,classicColor:'#8a143a'});
     assert.equal(result.opening,opening);
     assert.equal(result.classicColor,'#8a143a');
     for(const k of ['postmark','deck','coverIndex','m','k','voice','v','scratch','classic'])assert.equal(result[k],d[k]);
     assert.equal(saved({...d,classic:false,opening,classicColor:'#123456'}).classicColor,null);
   }
   for(const invalid of ['#fff','red','url(example)',17,['#123456']]){
     const linked=decodePayload(Buffer.from(JSON.stringify({...sample,opening:'true',classicColor:invalid})).toString('base64url'));
     assert.equal(linked.classicColor,null);
     assert.equal(linked.opening,'envelope');
   }
   assert.equal(decodePayload(old).opening,'envelope');
   restore(saved({...sample,classicColor:'#195044',opening:'shuffle'}));
   assert.equal(state.classicColor,'#195044');
   assert.equal(saved().classicColor,'#195044');
   assert.equal(saved().opening,'ring');

   const rows=[];
   for(const [label,d] of [['preset',preset],['custom',custom],['styled',styled]]){
      const old=previous(d),next=encodePayload(d);
      assert(next.length<=old.length);
      assert.deepEqual(decodePayload(old),decodePayload(next),label);
      rows.push(label+': '+(old.length+base)+' → '+(next.length+base));
   }
   assert(encodePayload(preset).length<previous(preset).length);
   assert.equal(decodePayload(Buffer.from([1,128,0,0]).toString('base64url')),null);
   console.log('V2 vs current URL lengths: '+rows.join(', '));
   console.log('Same sample URL:',old.length+35,'→',now.length+35,'characters; old links and rich text preserved.');
 }
 const checkStamp=shuffled('stamp',18,state.postmark);
 const available=pairs.flatMap((p,i)=>[26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43].includes(p.id)?[]:[i]);
 const checkCover=shuffled('cover',available.length,state.coverIndex,available);
 for(const [index,pair] of require('../src/covers.json').entries()){
  assert.equal(script.pairedIllustration(index),pair.id);
  assert.equal(script.matchingCover(pair.id,index),index);
 }
 function checkDraw(previous,expectedClassic){
   const {classic,coverIndex,postmark}=state;
   assert.equal(typeof classic,'boolean');
   if(expectedClassic!==undefined)assert.equal(classic,expectedClassic);
   assert.equal(dataset.postmark,String(postmark));
   assert.equal(dataset.coverIndex,String(coverIndex));
   checkStamp(postmark);
   if(classic)assert.equal(coverIndex,previous,'solid cover advanced the illustration');
   else {checkCover(coverIndex)}
 }
 function drawWithRoll(roll,expectedClassic){
   const previous=state.coverIndex;
   drawStationery(roll);
   assert.equal(state.classicColor,null);
   checkDraw(previous,expectedClassic);
   const data=saved();
   for(const key of ['classic','postmark','coverIndex'])assert.equal(data[key],state[key]);
   assert.deepEqual(saved(),data);
 }
 for(let n=0;n<1800;n++)drawWithRoll(.15,false);

 for(const [coverIndex,deck] of [[22,26],[23,27]]){
   const data=saved({...cardData(),coverIndex,deck,classic:false});
   assert.equal(data.deck,deck);
   assert.equal(data.coverIndex,coverIndex);
   assert.equal(script.pairedIllustration(data.coverIndex),data.deck);
 }

 // Adjacent representable values on each side of 40%, plus the old boundary.
 const mixed=[[0,false],[.4,true],[.8,true],[.39999999999999997,false],[.4000000000000001,true],
              [.99,true],[.5,true],[.125,false],[.3,false],[.9999999999999999,true]];
 for(let n=0;n<180;n++)for(const [roll,classic] of mixed)drawWithRoll(roll,classic);

 // Exercise the unmodified, no-argument entry point independently of injected rolls.
 const total=mode==='random'?100000:180;
 let illustrated=0;
 for(let n=0;n<total;n++){
   const previous=state.coverIndex;
   drawStationery();
   checkDraw(previous,mode==='random'?undefined:mode==='alwaysLast');
   if(!state.classic)illustrated++;
 }
 if(mode==='random'){
   console.log('Random draws:',illustrated,'illustrated,',total-illustrated,'solid');
   assert(Math.abs(illustrated/total-.4)<.01,'illustrated share outside 39–41%');
 }

 for(const [key,size] of Object.entries({postmark:18,coverIndex:pairs.length})){
   for(const bad of [null,true,'1',-1,1.5,undefined,{},[],size,1e6])assert.equal(saved({...cardData(),[key]:bad})[key],0);
 }
 for(const classic of [false,true]){
   for(let postmark=0;postmark<18;postmark++){
     for(let coverIndex=0;coverIndex<pairs.length;coverIndex++){
       const data=saved({...cardData(),postmark,coverIndex,classic});
       state.classic=!classic;
       restore(data);
       assert.equal(dataset.coverIndex,String(coverIndex));
       assert.equal(dataset.postmark,String(postmark));
       assert.equal(cardData().coverIndex,coverIndex);
       assert.equal(cardData().postmark,postmark);
       assert.equal(state.classic,classic);
       assert.equal(saved().classic,classic);
     }
   }
 }
 for(const classic of [undefined,null,'true',1,{}]){
   state.classic=true;
   restore(saved({...cardData(),classic}));
   assert.equal(state.classic,false,'missing or invalid classic flag');
 }
 console.log(mode,'1800 illustrated + 1800 mixed draws, 2052 shares, invalid and missing values passed');
}

const mail=vm.createContext({state:{},document:{body:{dataset:{}}}});
vm.runInContext(portion('const postmarkCount=18','function textToEmojis(')+
 ';this.pick=drawStationery;',mail);
assert(html.includes('drawStationery(draw?.roll);'));
// Exercise the actual stationery, back and envelope paths, including saved
// cards. Two jackets can have the same inside scene but different backs.
const inks={};
Object.assign(mail,{
 ROLE_KEYS:['crush','bestie','lover','coworker','mom','dad','sibling','family','santa','self','galpal','child'],
 specialRecipients:{santa:{7:4},self:{7:5},galpal:{7:0},child:{7:2}},
 design:7,reduced:{matches:false},accordionBack:style=>style,
 unboxOverlay:{style:{setProperty:(key,value)=>inks[key]=value},querySelector:()=>({})},
 mailbox:{querySelector:()=>({})},workSnowflake:"",MOTE_SVGS:[],unboxMark:{},motes:{replaceChildren(){}},
 matchMedia:()=>({matches:true})
});
vm.runInContext(portion('const cast=[','const mailbox=')+
 portion('const shuffleBacks=','// Start decoding configured artwork')+
 portion('function coverHue(','function syncFoldFace(')+
 portion('function backInk(','const MOTE_SVGS=')+
 portion('function showMagic(','const specials='),mail);
function checkMail(expected,key='sibling'){
 const back=mail.revealBack(key);
 assert.equal(back.color,expected);
 mail.showMagic(key,mail.backInk(key));
 assert.equal(inks['--lo'],expected,'the envelope must follow the selected card');
 assert.equal(inks['--mail-ink'],expected,'the fallback insert must not flash red');
 if(mail.state.classic)assert.equal(mail.classicHue(key),expected);
}
const gold=require('../src/shuffle-backs.json').sibling.color;
assert.equal(pairs.find(p=>p.image===145).backColor,'#fde2b3');
mail.pick(.8,'sibling');
for(const {id} of pairs){
 mail.design=id;
 checkMail(gold);
}
for(const savedInk of ['#8a143a','#195044','#264d7a','#573665']){
 mail.state.classicColor=savedInk;
 checkMail(savedInk);
}
mail.pick(.8,'sibling');
checkMail(gold);
for(const key of mail.ROLE_KEYS){
 const seen=new Set();
 mail.state.role=key;
 for(let n=0;n<50;n++){
  mail.pick(.1);
  const index=mail.state.coverIndex;
  seen.add(index);
  checkMail(pairs[index].backColor,key);
  assert.equal(mail.state.coverIndex,index,'the selected illustration is preserved');
 }
 assert.equal(seen.size,50,key+' must have access to every active illustration');
 assert([...seen].every(i=>![26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43].includes(pairs[i].id)));
}
console.log('All 50 active illustrated backs and envelopes match across all configured recipients. Saved classic inks and older designs passed.');

const wishEmoji=vm.runInNewContext(portion('const KEYWORD_MAP =','// 2. APP STATE').split('// =========================================================')[0]
 +fs.readFileSync('src/wish-emoji.js','utf8')+';suggestWishEmojis');
const pop=wishEmoji('You go, Glen Coco! My favorite popomart.');
assert(pop.includes('🧸')&&pop.includes('📦')&&pop.length>=5);
const wizard=wishEmoji('Dear Santa, I want the POP MART Harry Potter Hirono.');
assert(wizard.includes('⚡')&&wizard.includes('🪄')&&wizard.includes('🎅')&&!wizard.includes('🚫'));
const winter=wishEmoji('I wish you the hush of a snowy ridge and the wonder of a stag.');
assert(winter.includes('🏔️')&&winter.includes('❄️')&&winter.includes('🦌')&&winter.length>=5);
assert(wishEmoji('A ski trip in the snow with my family.').includes('🎿'));
assert(wishEmoji('A Nintendo Switch, please.').includes('🎮'));
assert.equal(wishEmoji('圣诞快乐'),null);
assert.equal(wishEmoji(''),null);

const liveApp=require('./hosted.cjs')('dist/christmas-cards/index.html');
const fn=liveApp.slice(liveApp.indexOf('function tapeInset('),liveApp.indexOf('function fitGreetingMessage('));
const emojiRows=vm.runInNewContext(fn+';layoutEmojiRows');
for(const [count,expected] of [[5,[5]],[8,[8]],[9,[5,4]],[15,[8,7]],[16,[8,8]]]){
 const icons=Array.from({length:count},(_,i)=>['🎄','👩🏽‍💻','🇨🇦','❤️'][i%4]);
 const rows=emojiRows(icons).split('\n').map(row=>row.split(' '));
 assert.deepEqual(rows.map(row=>row.length),expected);
 assert.deepEqual(rows.flat(),icons);
}
for(const [width,padding,glyphs] of [[102,18,10],[162,30,10],[225,34,5],[110,25,6]]){
 let current=26;
 const node={clientWidth:width,getBoundingClientRect:()=>({width,left:0,right:width}),textContent:'🎄'.repeat(glyphs),style:{removeProperty(){current=26},set fontSize(px){current=parseFloat(px)}}};
 const r={selectNodeContents(){},getBoundingClientRect(){const ink=glyphs*1.11*current;return {width:ink,left:(width-ink)/2,right:(width+ink)/2}}};
 vm.runInNewContext(fn+';fitEmojiLine(node)',{node,graphemes:()=>Array(glyphs).fill('🎄'),document:{createRange:()=>r},getComputedStyle:()=>({paddingLeft:padding/2+'px',paddingRight:padding/2+'px',fontSize:current+'px'})});
 assert(r.getBoundingClientRect().width<=width-padding-6);
 if(glyphs*1.11*26<=width-padding-6)assert.equal(current,26);
}

const fullCardSizing=portion('function needsFullSizeCard(', 'async function unfold(');
const full=vm.runInNewContext(fullCardSizing+';needsFullSizeCard');
assert(full({font:60,lines:13},255,1200,390));
assert(!full({font:60,lines:4},255,1200,390));
assert(!full({font:60,lines:13},360,1200,390));
assert(!full({font:60,lines:13},255,1200,900));
assert(liveApp.includes("if(useFullSize()){finishFold({readFull:true});return}"));
assert(liveApp.includes("quizLabel(folioRevealBtn,useFullSize()?'Read full card':'Reveal message')"));

const messageFit=portion('function fitGreetingMessage(', 'function fitText(card)');
for(const [chars,direction] of [[24,'up'],[100,'down'],[330,'floor']]){
 let font=18;
 const message={textContent:'x'.repeat(chars),clientWidth:240,
  style:{removeProperty(){font=18},set fontSize(px){font=parseFloat(px)}},
  getBoundingClientRect(){return {height:Math.ceil(chars*font*.58/240)*font*1.38}}};
 vm.runInNewContext(messageFit+';fitGreetingMessage(message,300,false)',{message,getComputedStyle:()=>({fontSize:font+'px'})});
 if(direction==='up')assert(font>18&&font<=21.6);
 if(direction==='down')assert(font<18&&font>=15);
 if(direction==='floor')assert(font>=15&&font<16);
}

const blindBoxRole=vm.runInNewContext(portion('function blindBoxRole(', 'function openBlindBox(')+';blindBoxRole',{ROLE_KEYS:mail.ROLE_KEYS});
const liveRoles=mail.ROLE_KEYS.filter(key=>key!=='family');
for(const [i,role] of liveRoles.entries()){
 assert.equal(blindBoxRole(false,undefined,undefined,()=> (i+.5)/liveRoles.length),role);
 assert.equal(blindBoxRole(false,role,undefined,()=>.5),role);
 assert.notEqual(blindBoxRole(true,role,role,()=> i/liveRoles.length),role);
}
assert.equal(blindBoxRole(false,'invalid','dad',()=>0),'crush');
const liveHome=fs.readFileSync('dist/christmas-cards/index.html','utf8');
const heroMarkup=liveHome.slice(liveHome.indexOf('<section id="screen-hero"'),liveHome.indexOf('<section id="screen-result"'));
assert.equal((heroMarkup.match(/id="btn-start"/g)||[]).length,1);
assert(!heroMarkup.includes('chooseRole')&&!heroMarkup.includes('role-draw'));
assert(!liveHome.includes('data-draw-role='));
assert(heroMarkup.includes('id="btn-hero-create"'));
assert(heroMarkup.includes('<span>Make a card</span>'));
assert(!heroMarkup.includes('santa-cta-writing'));
assert(!/<div class="intro">[^]*?<p[ >]/.test(heroMarkup.split('<div class="mail">')[0]));
assert(liveApp.includes("byId('btn-hero-create')?.addEventListener('click', () => beginCard());"));
console.log('One primary random draw, direct creation, and different-role redraw passed.');


// Default random distribution. A manual choice is sticky until the seal cycles back.
{
 const app=fs.readFileSync('src/app.js','utf8');
 const setup=app.slice(app.indexOf('const shufflePreferenceKey='),app.indexOf('function renderShuffleChoice()'))+';drawOpening';
 const read=value=>vm.runInNewContext(setup,{localStorage:{getItem:key=>key==='north-pole-opening-v3'?value:null}});
 const choose=read(null),counts={};
 for(let i=0;i<6000;i++){
   const opening=choose(undefined,(i+.5)/6000);
   counts[opening]=(counts[opening]||0)+1;
 }
 assert.deepEqual(counts,{sleigh:2700,envelope:1100,ring:1100,shuffle:1100});
 for(const name of Object.keys(counts))assert.equal(read(name)(),name);
 assert.equal(read('invalid')(undefined,.45),'envelope');
 console.log('Four opening weights, manual choices and card-link round trips passed.');
}
