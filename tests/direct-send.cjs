const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const post=fs.readFileSync('public/emoji-connect/post.mjs','utf8'),maker=fs.readFileSync('src/creator-guide.js','utf8');
const ref='00000000-0000-4000-8000-000000000123';
function gate(type){
 let handler,starts=[],states=[];const parent={postMessage(){}},origin='https://test.example';
 const context={embedded:true,pendingCard:{id:127,ref,locked:true},window:{parent,addEventListener(k,h){assert.equal(k,'message');handler=h}},location:{origin},show:x=>states.push(x),renderHandoff(){},mail:{start:(...a)=>starts.push(a)},document:{querySelector:()=>({scrollIntoView(){}})}};
 vm.runInNewContext(post.slice(post.indexOf('let makerCommandConsumed=false;'),post.indexOf('if(embedded){\n const brand=')),context);
 const event={source:parent,origin,data:{type,ref}};
 handler({...event,origin:'https://evil.example'});
 handler({...event,source:{}});
 handler({...event,data:{type,ref:'wrong'}});
 assert.equal(starts.length,0);
 handler(event);handler(event);assert.equal(starts.length,1);assert.deepEqual(states,['mailbox']);
 return starts[0];
}
let [card,opts]=gate('xmas-send-random');assert.equal(card.ref,ref);assert(opts.sendNow);
[card,opts]=gate('xmas-show-mailbox');assert.equal(card,null);assert(opts.inbox);
// The current maker must open the shared editor. Old tabs still get the
// origin/ref-checked, one-shot compatibility path tested above.
assert.doesNotMatch(maker,/stranger-mode-switch|stranger-editor|switchStrangerMode|xmas-send-random/);
let opened;
const link={lastElementChild:{},setAttribute(){}};
const fields={coverIndex:0,artColor:[125,-30],m:'private message',to:'private recipient',f:'private signature',e:['🏠'],photo:'private photo'};
const share=maker.slice(maker.indexOf("const strangerLink=document.createElement("),maker.indexOf("openingRow.before(strangerLink);"));
vm.runInNewContext(share,{
 document:{createElement:()=>link,documentElement:{dataset:{xmasTheme:'day'}}},
 quizLabel(){},videoJob:false,pictureData:fields,covers:['/art/131.webp'],crypto,URLSearchParams,
 activeLanguage:'zh-CN',cleanArtColor:c=>c,openPostView:path=>{opened=new URL(path,'https://test.example')}
});
link.onclick();
assert.equal(opened.pathname,'/emoji-connect/');
const params=new URLSearchParams(opened.hash.slice(1));
assert.deepEqual(Object.fromEntries(params),{art:'131',color:'[125,-30]',mode:'compose',em:'["🎄","✨","💌"]',ref:params.get('ref'),theme:'day',lang:'zh'});
assert.match(params.get('ref'),/^[a-f0-9-]{36}$/);
class N{
 constructor(){this.children=[];this.dataset={};this.classList={toggle(){},add(){},remove(){}};this.style={};this.value='';this.textContent='';this.hidden=false;this.scrollLeft=0;}
 append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}querySelector(){return null}
 setAttribute(){} addEventListener(){} focus(){} scrollIntoView(){} showModal(){this.open=true}close(){this.open=false}
}
async function testMailbox(){
 const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,new N);return nodes.get(id)};
 const called=[],previews=[];let success=0,fail=true,listing=null;
 const mock={document:{documentElement:{lang:'en'},getElementById:get,createElement:()=>new N,querySelector:()=>new N},crypto,performance:{now:()=>0},AbortController,
  setTimeout:(f,ms)=>{if(ms<15000)queueMicrotask(f);return 1},clearTimeout(){},setInterval(){return 1},clearInterval(){},matchMedia:()=>({matches:true}),
  groups:[['😀','🎄']],groupIcons:['😀'],viewerCards:[127,131,134],cards:[127,131,134],artUrl:n=>'/art/'+n+'.webp',neutralColor:()=>[100,0],safeColor:x=>x||[100,0],installColorFilter:()=>'',flyEmoji:()=>()=>{},
  nativeEmoji:()=>null,safeEmojiDraft:x=>x,isAcceptedEmoji:()=>true};
 const src=fs.readFileSync('public/emoji-connect/mailbox.mjs','utf8').replace(/^import .*\n/gm,'').replace('export function createMailbox','function createMailbox');
 const create=vm.runInNewContext(src+'\ncreateMailbox',mock);
 const draftCard={id:131,ref:params.get('ref'),em:['🎄','✨','💌'],color:[125,-30],locked:false};
 const editor=create({api:async(action,body)=>{called.push({action,body:JSON.parse(JSON.stringify(body))});return {letters:[]}},T:x=>x,active:()=>true,openCard(...args){previews.push(args)},orbit(){},onHandoffSent(){success++}});
 await editor.start(null);
 assert.equal(get('mail-compose').hidden,false,'empty mailbox starts in Write');
 await editor.start(draftCard);
 assert.equal(get('mail-preview').hidden,false);
 get('mail-groups').children[1].onclick();get('mail-quick').children[0].onclick();
 get('mail-preview').onclick();
 const outgoing={id:131,em:['🎄','✨','💌','😀'],color:[125,-30]};
 assert.deepEqual(JSON.parse(JSON.stringify(editor.handoffCard())),outgoing);
 assert.deepEqual(JSON.parse(JSON.stringify(previews.pop())),[{value:131,em:outgoing.em,color:outgoing.color},false,true]);
 editor.stop();await editor.start(draftCard);
 assert.deepEqual(JSON.parse(JSON.stringify(editor.handoffCard())),outgoing,'reopening preserves edits');
 assert(called.every(c=>c.action==='list'),'opening and preview must never send');
 await Promise.all([get('mail-send').onclick(),get('mail-send').onclick()]);
 const sends=called.filter(c=>c.action==='send');assert.equal(sends.length,1,'double tap must send once');
 assert.deepEqual(sends[0].body,{request:sends[0].body.request,art:131,emoji:outgoing.em,color:outgoing.color});
 assert.equal(get('mail-inbox').hidden,false);assert.equal(success,1);editor.stop();
 called.length=0;success=0;
 nodes.clear();
 const mail=create({api:async(action,body)=>{called.push({action,body:JSON.parse(JSON.stringify(body))});if(action==='send'&&fail){const e=Error('daily limit');e.status=429;throw e}return {letters:listing||[{id:'old',mine:true,state:'waiting',created:Date.now()}]}},T:x=>x,active:()=>true,openCard(...args){previews.push(args)},orbit(){},onHandoffSent(){success++}});
 const c={id:131,ref,em:['🎁'],color:[125,-30],locked:true};
 await mail.start(c,{sendNow:true});
 assert.equal(called.length,2);assert.equal(called[1].action,'list');assert.equal(called[0].action,'send');assert.deepEqual(called[0].body,{request:ref,art:131,emoji:['🎁'],color:[125,-30]});
 assert.equal(success,0);assert.equal(get('mail-compose').hidden,true);assert.equal(get('mail-inbox').hidden,false);assert.equal(get('mail-pending').hidden,false);assert.equal(get('mail-pending-note').textContent,'mailDailyLimit');assert.equal(get('mail-list').children.length,1);assert.equal(get('mail-send').textContent,'retryCard');
 fail=false;await get('mail-pending-retry').onclick();assert.equal(called[2].body.request,ref);assert.equal(success,1);assert.equal(get('mail-inbox').hidden,false);assert.equal(get('mail-pending').hidden,true);
 mail.start(null);assert.equal(get('mail-inbox').hidden,false);
 await new Promise(setImmediate);
 const now=Date.now(),base={created:now,expires:now+1000};
 listing=[{...base,id:'i1',mine:false,state:'delivered'},{...base,id:'i2',mine:false,state:'delivered'},{...base,id:'r1',mine:true,state:'replied',replyOpened:false},{...base,id:'read',mine:false,state:'opened'},{...base,id:'wait',mine:true,state:'waiting'}];
 await mail.refreshBadge({collect:true});
 assert.equal(called.at(-1).body.collect,true);assert.equal(get('mail-entry-badge').textContent,'3');assert.equal(get('mail-entry-badge').hidden,false);assert.equal(get('mail-badge').textContent,'3');
 listing=listing.map(l=>l.state==='delivered'?{...l,state:'opened'}:l.id==='r1'?{...l,replyOpened:true}:l);
 await mail.refreshBadge();assert.equal(called.at(-1).body.collect,false);assert.equal(get('mail-entry-badge').hidden,true);assert.equal(get('mail-entry-badge').textContent,'');
 get('mail-compose-tab').onclick();get('mail-quick').children[0].onclick();const before=called.length;get('mail-preview').onclick();assert.equal(called.length,before);assert.equal(previews.at(-1)[2],true);assert.equal(previews.at(-1)[1],false);assert.equal(previews.at(-1)[0].em[0],'🎄');

}
testMailbox().then(()=>console.log('PASS shared editor, private fields omitted, preview without send, double-tap protection, legacy same-origin one-shot handshake, stable request id on retry, no false receipt, successful inbox, reopen without second send; actual unread count and zero state.')).catch(e=>{console.error(e);process.exitCode=1});
