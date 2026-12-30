const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const pairs=require('../src/covers.json');
for(const file of ['dist/christmas-cards/index.html','dist/card-source.txt']){
 const html=require('./hosted.cjs')(file);
 function part(from,to){
  const a=html.indexOf(from),b=html.indexOf(to,a+1);
  assert(a>=0&&b>a,from);return html.slice(a,b);
 }
 const inks=JSON.parse(html.match(/const coverInks=(\[.*?\]);/)[1]);
 assert.deepEqual(inks,pairs.map(p=>p.backColor),'both builds keep the colour at the original cover index');
 const api=vm.createContext({document:{body:{dataset:{}}},TextDecoder,TextEncoder,btoa,atob,
  state:{},design:7,renderBuilder(){},setDesign(id){api.design=id}});
 const code=part('const ROLES = {','const uiOriginals=')+part('function uiPhrase(text){','function quizLabel(')+
  part('const postmarkCount=18','function textToEmojis(')+part('const deckNames=','let applied=null')+
  part('const specials=','function showClue(');
 vm.runInContext(code+';this.catalog={sceneNotes,matchedMessages,ROLES,prankRoles,translations,uiDictionary,templatesFor,secretWishFor};',api);
 const {sceneNotes,matchedMessages,ROLES,prankRoles,translations,uiDictionary,templatesFor,secretWishFor}=api.catalog;
 const retired=['Gift custody battle','A comeback dance','A song to take home'];
 for(const [id,answer] of [[26,retired[0]],[43,retired[1]],[56,retired[2]]]){
  const old=sceneNotes.get(id).find(t=>t.answer===answer);
  assert(old&&matchedMessages.get(old.message)===id,'old card content and art remain available');
  for(const locale of ['en','zh-CN','ja','es']){
   vm.runInContext('activeLanguage='+JSON.stringify(locale),api);
   const role=ROLES.crush;
   let last;
   for(let i=0;i<8;i++){
    const note=api.noteForScene(id,role.key,last);
    assert(note&&!retired.includes(note.answer));last=note.message;
   }
   assert(!templatesFor(ROLES.child).some(t=>t.presetId==='1-child'));
  }
 }
 vm.runInContext("activeLanguage='en'",api);
 const seen=new Set(),art=new Set(pairs.map(p=>p.id));
 assert.equal(art.size,58);assert.equal(pairs.length,70);
 assert.deepEqual(art,new Set(sceneNotes.keys()));
 assert.equal(Object.keys(translations).length,179);
 for(const role of Object.values(ROLES)){
  for(const t of role.templates)assert(art.has(t.deck),t.message);
  for(const [message,,,id] of (prankRoles[role.key]||[])){
   assert(id>=26&&id<=43);
   assert.equal(matchedMessages.get(message),id);
  }
 }
 for(const lang of ['en','zh-CN','ja','es']){
  vm.runInContext('activeLanguage='+JSON.stringify(lang),api);
  for(const role of Object.values(ROLES)){
   for(const t of templatesFor(role))assert.equal(matchedMessages.get(t.message),t.deck);
  }
  const santaNote=sceneNotes.get(42).find(t=>t.answer==='A dumpling spa');
  const localizedSanta=api.localNote(santaNote).message;
  assert(templatesFor(ROLES.santa).some(t=>t.message===localizedSanta));
  for(const target of ['santa','self','galpal','child']){
   api.state.recipient='';
   api.newDelivery(target,true);
   assert.equal(api.state.sender,api.uiPhrase(ROLES[target].defaultSign));
   if(lang!=='en')assert(api.state.recipient&&api.state.sender!==ROLES[target].defaultSign);
   assert.equal(api.state.role,target);
   assert(templatesFor(ROLES[target]).some(t=>t.message===api.state.message));
   assert.equal(api.decodePayload(api.encodePayload({k:target,e:api.state.emojis,m:api.state.message})).k,target);
  }
  for(let i=0;i<25;i++)assert.notEqual(api.noteForScene(42,'dad').message,localizedSanta);
  assert.equal(api.decodePayload(api.encodePayload({k:'family',e:['🎄'],m:'Legacy family card'})).k,'family');
  const hidden=require('../src/secret-wish-cards.json');
  for(const role of Object.values(ROLES)){
   const k=role.key,pool=hidden[k];
   assert.equal(secretWishFor(k,false,()=>0),null);
   assert.equal(secretWishFor(k,true,()=>.02),null);
   if(!pool){assert.equal(secretWishFor(k,true,()=>0),null);continue}
   for(const [i,card] of pool.entries()){
    const rolls=[.01999,(i+.5)/pool.length];
    const won=secretWishFor(k,true,()=>rolls.shift());
    assert.equal(won.message,card.message[lang]);
    assert.equal(won.ref,card.ref);
    assert.equal(won.deck,card.deck);
    assert.deepEqual([...won.emojis],card.emojis);
    assert(!templatesFor(role).some(t=>t.message===won.message||t.ref===won.ref));
    const payload=api.decodePayload(api.encodePayload({deck:won.deck,k,coverIndex:0,m:won.message,e:won.emojis,r:won.ref}));
    assert.equal(payload.m,card.message[lang]);
    assert.equal(payload.r,card.ref);
    api.restorePair(payload);
    assert.equal(payload.deck,card.deck);
   }
   const card=pool[0];
   vm.runInContext('var saveRandomForSecret=Math.random; Math.random=()=>0;',api);
   try{
    api.state.classic=false;
    api.newDelivery(k);
    assert.notEqual(api.state.message,card.message[lang]);
    api.newDelivery(k,true);
    assert.equal(api.state.message,card.message[lang]);
    assert.equal(api.state.ref,card.ref);
    assert.equal(api.design,card.deck);
   }finally{vm.runInContext('Math.random=saveRandomForSecret;',api)}

  }
  pairs.forEach(({id},i)=>{
   if([26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43].includes(id)){
    const note=api.noteForScene(id,'bestie');
    const legacy=api.decodePayload(api.encodePayload({deck:id,k:'bestie',coverIndex:i,m:note.message,e:note.emojis}));
    api.restorePair(legacy);assert.equal(legacy.deck,id);assert.equal(legacy.coverIndex,i);
    api.state.classic=false;api.newDelivery('bestie');
    assert(![26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43].includes(api.design));
    const next=api.decodePayload(api.encodePayload({deck:api.design,k:'bestie',coverIndex:api.state.coverIndex,m:api.state.message,e:api.state.emojis}));
    api.restorePair(next);assert(![26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43].includes(next.deck));return;
   }
   api.state.classic=false;api.state.coverIndex=i;
   api.newDelivery('bestie');
   assert.equal(api.design,id);
   assert.equal(api.state.coverIndex,i);
   const {message,emojis}=api.state;
   assert.equal(matchedMessages.get(message),id);
   const card=api.decodePayload(api.encodePayload({deck:id,k:'bestie',coverIndex:i,m:message,e:emojis}));
   api.restorePair(card);
   assert.equal(card.deck,id);
   assert.equal(card.coverIndex,i);
  });
 }
 function check(t){
  const messages=[t.message,...translations[t.answer]];
  const answers=api.questionFor(t.message,t.emojis);
  assert.equal(answers.answer,t.answer);
  assert.equal(new Set(answers.answers).size,3);
  for(const label of answers.answers)assert.equal(uiDictionary[label].length,3,label);
  for(const message of messages){
   assert.equal(matchedMessages.get(message),t.deck);
   assert.deepEqual(api.questionFor(message,t.emojis),answers);
  }
  seen.add(t.message);
 }
 for(const notes of sceneNotes.values())notes.forEach(check);
 for(const role of Object.values(ROLES))role.templates.filter(t=>t.answer).forEach(check);
 assert.equal(seen.size,179);
 const old={deck:7,m:ROLES.family.templates[0].message,coverIndex:0};
 api.restorePair(old);
 assert.equal(old.deck,29);assert.equal(api.pairedIllustration(old.coverIndex),29);
}
console.log('PASS 70 cover pairs, all 58 scenes, 179 new greetings in four languages, prank links and legacy recovery in both formats.');
