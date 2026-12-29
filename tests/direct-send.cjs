const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const post=fs.readFileSync('public/emoji-connect/post.mjs','utf8'),maker=fs.readFileSync('src/creator-guide.js','utf8');
const ref='00000000-0000-4000-8000-000000000123';
function gate(type){
 let handler,starts=[],states=[];const parent={postMessage(){}},origin='https://test.example';
 const context={handoffParams:new URLSearchParams(),embedded:true,pendingCard:{id:127,ref,locked:true},window:{parent,addEventListener(k,h){assert.equal(k,'message');handler=h}},location:{origin},show:x=>states.push(x),renderHandoff(){},mail:{start:(...a)=>starts.push(a)},document:{querySelector:()=>({scrollIntoView(){}})}};
 vm.runInNewContext(post.slice(post.indexOf('let makerCommandConsumed=false;'),post.indexOf('if(embedded){\n const brand=')),context);
 const event={source:parent,origin,data:{type,ref}};
 handler({...event,origin:'https://evil.example'});
 handler({...event,source:{}});
 handler({...event,data:{type,ref:'wrong'}});
 assert.equal(starts.length,0);
 handler(event);handler(event);assert.equal(starts.length,1);assert.deepEqual(states,[type==='xmas-send-random'?'setup':'mailbox']);
 return starts[0];
}
let [card,opts]=gate('xmas-send-random');assert.equal(card.ref,ref);assert(opts.sendNow);
[card,opts]=gate('xmas-show-mailbox');assert.equal(card,null);assert(opts.inbox);
// One editor mounted in the writing desk; the old share-sheet entry is absent.
assert(maker.includes("recipientPicker.className='maker-recipient-mode'"));
assert(!maker.includes("strangerModes.className='stranger-mode-switch'"));
assert.doesNotMatch(maker,/const strangerLink=document.createElement/);
const fields={coverIndex:0,postmark:7,wish:['🎅'],artColor:[125,-30],m:'private message',to:'private recipient',f:'private signature',e:['🏠'],photo:'private photo'};
const share=maker.slice(maker.indexOf("function strangerArt("),maker.indexOf("function applyStrangerPresentation("))+maker.slice(maker.indexOf("function strangerFrameURL("),maker.indexOf("function loadStrangerCatalog("));
const createURL=vm.runInNewContext(share+';strangerFrameURL',{
 document:{documentElement:{dataset:{xmasTheme:'day'}}},covers:['/art/131.webp'],URLSearchParams,
 activeLanguage:'zh-CN',cleanArtColor:c=>c
});
const opened=new URL(createURL(fields,ref),'https://test.example');
assert.equal(opened.pathname,'/emoji-connect/');
const params=new URLSearchParams(opened.hash.slice(1));
assert.deepEqual(Object.fromEntries(params),{art:'131',stamp:'7',wish:'["🎅"]',color:'[125,-30]',mode:'stranger',em:'["🏠"]',ref,theme:'day',lang:'zh'});
assert(!opened.href.includes('private'));
const replyURL=new URL(createURL(fields,ref,'00000000-0000-4000-8000-000000000222'),'https://test.example');
assert.equal(new URLSearchParams(replyURL.hash.slice(1)).get('reply'),'00000000-0000-4000-8000-000000000222');
class N{
 constructor(){this.children=[];this.dataset={};this.classList={toggle(){},add(){},remove(){}};this.style={};this.value='';this.textContent='';this.hidden=false;this.scrollLeft=0;}
 append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}querySelector(){return null}querySelectorAll(){return this.children}toggleAttribute(){}
 setAttribute(){} addEventListener(){} focus(){} scrollIntoView(){} showModal(){this.open=true}close(){this.open=false}
}
async function testMailbox(){
 const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,new N);return nodes.get(id)};
 const called=[],previews=[],landings=[];let success=0,fail=true,listing=null;
 const mock={document:{body:new N,documentElement:{lang:'en'},getElementById:get,createElement:()=>new N,querySelector:()=>new N},crypto,performance:{now:()=>0},AbortController,
  setTimeout:(f,ms)=>{if(ms<15000)queueMicrotask(f);return 1},clearTimeout(){},setInterval(){return 1},clearInterval(){},matchMedia:()=>({matches:true}),
  groups:[['😀','🎄']],groupIcons:['😀'],selectableCards:[127,131,134],cards:[127,131,134],artUrl:n=>'/art/'+n+'.webp',neutralColor:()=>[100,0],safeColor:x=>x||[100,0],installColorFilter:()=>'',beginFlight:()=>({deliver:async text=>landings.push(text),close(){}}),
  nativeEmoji:()=>null,safeEmojiDraft:x=>x,isAcceptedEmoji:()=>true};
 const src=fs.readFileSync('public/emoji-connect/mailbox.mjs','utf8').replace(/^import .*\n/gm,'').replace('export function createMailbox','function createMailbox');
 const create=vm.runInNewContext(src+'\ncreateMailbox',mock);
 const draftCard={id:131,stamp:7,wish:['🎅'],ref:params.get('ref'),em:['🎄','✨','💌'],color:[125,-30],locked:false};
 const editor=create({api:async(action,body)=>{called.push({action,body:JSON.parse(JSON.stringify(body))});return {letters:[]}},T:x=>x,active:()=>true,openCard(...args){previews.push(args)},orbit(){},onHandoffSent(){success++}});
 await editor.start(null);
 assert.equal(get('mail-compose').hidden,false,'empty mailbox starts in Write');
 await editor.start(draftCard);
 assert.equal(get('mail-preview').hidden,false);
 get('mail-groups').children[1].onclick();get('mail-quick').children[0].onclick();
 get('mail-preview').onclick();
 const outgoing={id:131,stamp:7,wish:['🎅'],em:['🎄','✨','💌','😀'],color:[125,-30]};
 assert.deepEqual(JSON.parse(JSON.stringify(editor.handoffCard())),outgoing);
 assert.deepEqual(JSON.parse(JSON.stringify(previews.pop())),[{value:131,em:outgoing.em,color:outgoing.color,stamp:outgoing.stamp,wish:outgoing.wish},false,true]);
 editor.stop();await editor.start(draftCard);
 assert.deepEqual(JSON.parse(JSON.stringify(editor.handoffCard())),outgoing,'reopening preserves edits');
 assert(called.every(c=>c.action==='list'),'opening and preview must never send');
 await Promise.all([get('mail-send').onclick(),get('mail-send').onclick()]);
 const sends=called.filter(c=>c.action==='send');assert.equal(sends.length,1,'double tap must send once');
 assert.deepEqual(sends[0].body,{request:sends[0].body.request,art:131,emoji:outgoing.em,color:outgoing.color,stamp:outgoing.stamp,wish:outgoing.wish});
 assert.equal(get('mail-inbox').hidden,false);assert.equal(success,1);editor.stop();
 assert.deepEqual(landings,['mailSent']);landings.length=0;called.length=0;success=0;
 nodes.clear();
 const mail=create({api:async(action,body)=>{called.push({action,body:JSON.parse(JSON.stringify(body))});if(action==='send'&&fail){const e=Error('daily limit');e.status=429;throw e}return {letters:listing||[{id:'old',mine:true,state:'waiting',created:Date.now()}]}},T:x=>x,active:()=>true,openCard(...args){previews.push(args)},orbit(){},onHandoffSent(){success++}});
 const c={id:131,ref,em:['🎁'],color:[125,-30],locked:true};
 await mail.start(c,{sendNow:true});
 assert.equal(called.length,2);assert.equal(called[1].action,'list');assert.equal(called[0].action,'send');assert.deepEqual(called[0].body,{request:ref,art:131,emoji:['🎁'],color:[125,-30],stamp:0,wish:[]});
 assert.equal(success,0);assert.equal(get('mail-compose').hidden,true);assert.equal(get('mail-inbox').hidden,false);assert.equal(get('mail-pending').hidden,false);assert.equal(get('mail-pending-note').textContent,'mailDailyLimit');assert.equal(get('mail-list').children.length,1);get('postbox-sent').onclick();assert.equal(get('mail-list').children.length,1);assert.equal(get('mail-send').textContent,'retryCard');
 assert.deepEqual(landings,[],'an unconfirmed letter never enters the box');
 fail=false;await get('mail-pending-retry').onclick();assert.deepEqual(landings,['mailSent']);assert.equal(called[2].body.request,ref);assert.equal(success,1);assert.equal(get('mail-inbox').hidden,false);assert.equal(get('mail-pending').hidden,true);
 mail.start(null);assert.equal(get('mail-inbox').hidden,false);
 await new Promise(setImmediate);
 const now=Date.now(),base={created:now,expires:now+1000};
 listing=[{...base,id:'i1',mine:false,state:'delivered'},{...base,id:'i2',mine:false,state:'delivered'},{...base,id:'r1',mine:true,state:'replied',replyOpened:false},{...base,id:'read',mine:false,state:'opened'},{...base,id:'wait',mine:true,state:'waiting'}];
 await mail.refreshBadge({collect:true});
 assert.equal(called.at(-1).body.collect,true);assert.equal(get('mail-entry-badge').textContent,'3');assert.equal(get('mail-entry-badge').hidden,false);assert.equal(get('mail-badge').textContent,'3');assert.equal(get('mail-summary').textContent,'mailUnreadCount');get('postbox-received').onclick();assert.equal(get('mail-list').children.length,4);assert.equal(get('mail-list').children[0].dataset.id,'i1');get('postbox-sent').onclick();assert.equal(get('mail-list').children.length,2);get('postbox-received').onclick();
 listing=listing.map(l=>l.state==='delivered'?{...l,state:'opened'}:l.id==='r1'?{...l,replyOpened:true}:l);
 await mail.refreshBadge();assert.equal(called.at(-1).body.collect,false);assert.equal(get('mail-entry-badge').hidden,true);assert.equal(get('mail-entry-badge').textContent,'');
 get('mail-compose-tab').onclick();get('mail-quick').children[0].onclick();const before=called.length;get('mail-preview').onclick();assert.equal(called.length,before);assert.equal(previews.at(-1)[2],true);assert.equal(previews.at(-1)[1],false);assert.equal(previews.at(-1)[0].em[0],'🎄');
 // Public inbox has no usable Write tab and routes replies to the maker.
 called.length=0;nodes.clear();let replyTarget=null;
 const inbox=create({inboxOnly:true,api:async(action,body)=>{called.push({action,body});return {letters:[{...base,id:ref,mine:false,state:'opened'}]}},T:x=>x,active:()=>true,openCard(){},orbit(){},onHandoffSent(){},onReplyNavigate:id=>{replyTarget=id}});
 await inbox.start(null);assert.equal(get('mail-compose').hidden,true);assert.equal(get('mail-inbox').hidden,false);
 get('mail-compose-tab').onclick();assert.equal(get('mail-compose').hidden,true);
 await get('mail-send').onclick();assert(called.every(x=>x.action==='list'));
 const item=get('mail-list').children[0];const actions=item.children.at(-1).children[1];actions.children[0].onclick();assert.equal(replyTarget,ref);assert.equal(get('mail-compose').hidden,true);
 inbox.stop();
 // A sealed letter remains sealed until the server accepts the open; failures
 // cannot display protected contents or remove the unread indication.
 nodes.clear();let sealed={...base,id:ref,mine:false,state:'delivered'},deny=true,openedView=[];
 const receiving=create({inboxOnly:true,api:async(action)=>{if(action==='open'){if(deny)throw Error('offline');sealed={...sealed,state:'opened',art:131,emoji:['🎁'],color:[100,0]}}return {letters:[sealed]}},T:x=>x,active:()=>true,openCard(...args){openedView.push(args)},orbit(){},onHandoffSent(){}});
 await receiving.start(null);
 let seal=get('mail-list').children[0].children[0];
 await seal.onclick();assert.equal(openedView.length,0);assert.equal(get('mail-badge').textContent,'1');
 deny=false;await seal.onclick();assert.equal(openedView.length,1);assert.equal(openedView[0][0].value,131);assert.equal(openedView[0][1],true);assert.equal(get('mail-badge').hidden,true);receiving.stop();
 // Inline maker: review first, explicit send only; callback after confirmed success.
 called.length=0;nodes.clear();let completed=0;
 const inline=create({editorOnly:true,api:async(action,body)=>{called.push({action,body});return {letters:[]}},T:x=>x,active:()=>true,openCard(){},orbit(){},onHandoffSent(){},onEditorSent(){completed++}});
 await inline.start(draftCard,{reply:ref});
 assert.equal(get('mail-compose').hidden,false);await get('mail-send').onclick();assert(called.every(x=>x.action==='list'));
 assert(inline.setReview(true));await get('mail-send').onclick();
 assert.equal(called.filter(x=>x.action==='reply').length,1);assert.equal(called.find(x=>x.action==='reply').body.id,ref);
 assert.equal(completed,1);assert.equal(landings.at(-1),'mailReplySent');assert.equal(get('mail-compose').hidden,false);
 inline.stop();

}
testMailbox().then(()=>console.log('PASS shared editor, private fields omitted, preview without send, double-tap protection, legacy same-origin one-shot handshake, stable request id on retry, no false receipt, successful inbox, reopen without second send; actual unread count and zero state.')).catch(e=>{console.error(e);process.exitCode=1});
