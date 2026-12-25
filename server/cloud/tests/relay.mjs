import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';import {readFileSync} from 'node:fs';import {handle} from '../worker/index.mjs';
const db=new DatabaseSync(':memory:');db.exec(readFileSync(new URL('../drizzle/0000_sessions.sql',import.meta.url),'utf8').replaceAll('--> statement-breakpoint',';'));
db.exec(readFileSync(new URL('../drizzle/0001_safety.sql',import.meta.url),'utf8').replaceAll('--> statement-breakpoint',';'));
db.exec(readFileSync(new URL('../drizzle/0002_mailbox.sql',import.meta.url),'utf8').replaceAll('--> statement-breakpoint',';'));
db.exec(readFileSync(new URL('../drizzle/0003_mailbox_color.sql',import.meta.url),'utf8').replaceAll('--> statement-breakpoint',';'));
const D1={prepare(sql){return {bind(...args){const st=()=>db.prepare(sql);return{first:async()=>st().get(...args)||null,all:async()=>({results:st().all(...args)}),run:async()=>({meta:{changes:Number(st().run(...args).changes)}}),_result:()=>{const x=st();if(/^\s*SELECT/i.test(sql)||/\bRETURNING\b/i.test(sql))return{results:x.all(...args),meta:{changes:0}};return{meta:{changes:Number(x.run(...args).changes)},results:[]};}}}}},async batch(stmts){db.exec('BEGIN');try{const result=stmts.map(s=>s._result());db.exec('COMMIT');return result}catch(e){db.exec('ROLLBACK');throw e}}};
const origin='https://animatedxmascards.com',base='https://relay.example';
const post=async(action,payload,from=origin)=>{const r=await handle(new Request(base+'/api/emoji/'+action,{method:'POST',headers:{Origin:from,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.1'},body:JSON.stringify(payload)}),{DB:D1});return {status:r.status,data:await r.json(),headers:r.headers}};
const join=async(animal,flag='')=>{const r=await post('join',{animal,flag});assert.equal(r.status,200,JSON.stringify(r));return r.data.token};
const geo=await handle(new Request(base+'/api/emoji/country',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','CF-IPCountry':'NZ'},body:'{}'}),{DB:D1});assert.equal((await geo.json()).country,'NZ');
assert.equal((await post('country',{})).data.country,null);
const unknown=await join('👵','🏳️');assert.equal((await post('cancel_wait',{token:unknown})).status,200);
const waiting=await join('🐱');assert.equal((await post('cancel_wait',{token:waiting})).status,200);assert.equal((await post('poll',{token:waiting})).status,404);
const a=await join('🧑🏽');const b=await join('👩🏻','🇯🇵');
assert.equal((await post('join',{animal:'🐶',flag:'',mode:'words'})).status,400);
const pA=await post('poll',{token:a});assert.equal(pA.data.events[0].animal,'👩🏻');assert.equal(pA.data.events[0].flag,'🇯🇵');
assert.equal((await post('cancel_wait',{token:a})).status,409);
const pB=await post('poll',{token:b});assert.equal(pB.data.events[0].animal,'🧑🏽');
assert.equal((await post('send',{token:a,kind:'written',value:127,wish:'free text'})).status,400);
assert.equal((await post('send',{token:a,kind:'emoji',value:['test text']})).status,400);
assert.equal((await post('send',{token:a,kind:'emoji',value:Array(49).fill('🎄')})).status,400);
assert.equal((await post('send',{token:a,kind:'emoji',value:['🅰']})).status,400);
const send=await post('send',{token:a,kind:'emoji',value:[...Array(17).fill('🎄'),'❗','‼️','⁉️']});assert.equal(send.status,200,JSON.stringify(send.data));
const msg=(await post('poll',{token:b})).data.events[1];assert.equal(msg.value.length,20);
const repeated=(await post('poll',{token:b})).data.events[1];assert.equal(repeated.eventId,msg.eventId);
assert.equal((await post('poll',{token:b,ack:[msg.eventId]})).data.events.length,1);
assert.equal((await post('sticker',{token:b,id:msg.id,value:'🎄'})).status,400);
assert.equal((await post('open',{token:b,id:msg.id})).status,200);
assert.equal((await post('sticker',{token:b,id:msg.id,value:'🎄'})).status,200);
const receipt=(await post('poll',{token:a})).data.events;assert(receipt.some(e=>e.type==='open'));assert(receipt.some(e=>e.type==='sticker'));
await new Promise(r=>setTimeout(r,760));
const native=await post('send',{token:a,kind:'emoji',value:['🦄','🪼','🧑🏽‍🎄','🇨🇳','🧑‍🚀']});assert.equal(native.status,200);assert.equal((await post('open',{token:b,id:native.data.letter.id,automatic:true})).status,200);assert((await post('poll',{token:a})).data.events.some(e=>e.type==='open'&&e.id===native.data.letter.id&&e.automatic===true));assert.equal((await post('send',{token:a,kind:'emoji',value:['text']})).status,400);
const ca=await post('send',{token:b,kind:'card',value:2,em:['🎄','💌','✨']});assert.equal(ca.status,200);assert.equal((await post('poll',{token:a})).data.events.find(e=>e.type==='letter').value,2);assert.deepEqual((await post('poll',{token:a})).data.events.find(e=>e.type==='letter').em,['🎄','💌','✨']);assert.equal((await post('send',{token:b,kind:'card',value:2,em:['private text']})).status,400);
assert.equal((await post('send',{token:b,kind:'card',value:999})).status,400);
assert.equal((await post('poll',{token:a},'https://untrusted.example')).status,403);
assert.equal((await post('leave',{token:b})).status,200);
assert.equal((await post('poll',{token:a})).data.events[0].type,'left');
assert.equal(db.prepare("SELECT count(*) n FROM letters").get().n,0);
assert.equal(db.prepare("SELECT count(*) n FROM events").get().n,0);
await post('leave',{token:a});
const pairs=await Promise.all([join('🎅'),join('🎄'),join('🍟'),join('🐦')]);for(const t of pairs){const p=await post('poll',{token:t});assert.equal(p.data.state,'matched');}
const rows=db.prepare("SELECT id,partner FROM sessions WHERE state='matched'").all();assert.equal(rows.length,4);
for(const row of rows)assert.equal(rows.find(r=>r.id===row.partner).partner,row.id);
for(const t of pairs)await post('leave',{token:t});
console.log('PASS D1-compatible SQL simulation: two independent matched pairs, atomic reciprocal pairing, 20 emoji, preset card, receipt/sticker, acknowledgement retry, leave/purge, custom text/third-party origin rejected.');

// Blocks survive a fresh session in the same browser; only mutual exclusion,
// no public device identifiers, no content or names retained in the report.
db.exec('DELETE FROM rate');
const deviceA=crypto.randomUUID(),deviceB=crypto.randomUUID(),deviceC=crypto.randomUUID();
const dj=async(device)=>{const r=await post('join',{animal:'🧑',flag:'',device});assert.equal(r.status,200,JSON.stringify(r));return r.data.token};
const aa=await dj(deviceA),bb=await dj(deviceB);
assert.equal((await post('poll',{token:aa})).data.state,'matched');
assert.equal((await post('report',{token:aa,reason:'harassment',text:'ignored'})).status,200);
assert.equal(db.prepare('SELECT count(*) n FROM reports').get().n,1);
assert.equal((await post('poll',{token:bb})).data.state,'ended');
await post('leave',{token:aa});await post('leave',{token:bb});
const anew=await dj(deviceA),bnew=await dj(deviceB);
assert.equal((await post('poll',{token:anew})).data.state,'waiting');
assert.equal((await post('poll',{token:bnew})).data.state,'waiting');
const cnew=await dj(deviceC);
assert.equal((await post('poll',{token:anew})).data.state,'matched');
assert.equal((await post('poll',{token:bnew})).data.state,'waiting');
assert.equal((await post('block',{token:anew})).status,200);
assert.equal((await post('poll',{token:cnew})).data.state,'ended');
for(const t of [anew,bnew,cnew])await post('leave',{token:t});
db.exec('DELETE FROM rate');
const sa=await dj(crypto.randomUUID()),sb=await dj(crypto.randomUUID());
assert.equal((await post('send',{token:sa,kind:'emoji',value:['🎄']})).status,200);
assert.equal((await post('send',{token:sa,kind:'emoji',value:['🎄']})).status,429);
for(let i=0;i<10;i++)await post('send',{token:sa,kind:'emoji',value:['🎄']});
assert.equal((await post('send',{token:sa,kind:'emoji',value:['🎄']})).status,429);
await post('leave',{token:sa});await post('leave',{token:sb});
console.log('PASS report, persistent mutual block, clean next match, and server anti-spam.');

const ma=crypto.randomUUID(),mb=crypto.randomUUID(),mc=crypto.randomUUID();
const mail=(action,device,b={})=>post('mail_'+action,{device,...b});
let queued=await mail('send',ma,{request:crypto.randomUUID(),art:127,emoji:['🎄','✨'],color:[136,-60]});
assert.equal(queued.status,200,JSON.stringify(queued));const mid=queued.data.letters[0].id;
assert.equal(queued.data.letters[0].state,'waiting');assert.deepEqual(queued.data.letters[0].color,[136,-60]);assert.equal((await mail('claim',ma)).data.found,false);
let mine=await mail('claim',mb);assert.equal(mine.data.found,true);assert.equal(mine.data.letters[0].art,undefined);assert.equal(mine.data.letters[0].color,undefined);
assert.equal((await mail('list',mc)).data.letters.length,0);assert.equal((await mail('open',mc,{id:mid})).status,409);
assert.equal((await mail('reply',mb,{id:mid,art:127,emoji:['💌']})).status,409);
let opened=await mail('open',mb,{id:mid});assert.deepEqual(opened.data.letters[0].emoji,['🎄','✨']);assert.deepEqual(opened.data.letters[0].color,[136,-60]);
assert.equal((await mail('reply',mb,{id:mid,art:127,emoji:['💌'],color:[300,0]})).status,400);
assert.equal((await mail('reply',mb,{id:mid,art:127,emoji:['private text']})).status,400);
assert.equal((await mail('reply',mb,{id:mid,art:127,emoji:['💌'],color:[82,55]})).status,200);
assert.equal((await mail('reply',mb,{id:mid,art:127,emoji:['💌']})).status,409);
let incoming=(await mail('list',ma)).data.letters[0];assert.equal(incoming.state,'replied');assert.equal(incoming.replyArt,undefined);
let answer=(await mail('open',ma,{id:mid})).data.letters[0];assert.deepEqual(answer.replyEmoji,['💌']);assert.deepEqual(answer.replyColor,[82,55]);
assert.equal((await mail('report',ma,{id:mid,reason:'spam'})).status,200);
assert.equal((await mail('list',mb)).data.letters[0].state,'closed');
let next=await mail('send',ma,{request:crypto.randomUUID(),art:127,emoji:[]});assert.equal(next.status,200);assert.deepEqual(next.data.letters.find(x=>x.state==='waiting').color,[100,0]);assert.equal((await mail('claim',mb)).data.found,false);assert.equal((await mail('claim',mc)).data.found,true);
console.log('PASS asynchronous mailbox: no self-match, sealed letter, recipient-only open/reply, sealed return, invalid content, block/reports, no cross-device access.');

const presenceA=crypto.randomUUID(),presenceB=crypto.randomUUID();assert.equal((await post('presence',{device:presenceA})).data.online,1);assert.equal((await post('presence',{device:presenceA})).data.online,1);assert.equal((await post('presence',{device:presenceB})).data.online,2);db.exec('UPDATE post_presence SET seen=0');assert.equal((await post('presence',{device:presenceA})).data.online,1);console.log('PASS unique recent-browser online count.');

// These quota boundary checks run only against the isolated in-memory D1 test database.
db.exec('DELETE FROM mailbox_letters; DELETE FROM rate; DELETE FROM blocks; DELETE FROM reports;');
const limitDevice=crypto.randomUUID(),requests=Array.from({length:13},()=>crypto.randomUUID()),sent=[];
const sendQuota=(device,request)=>mail('send',device,{request,art:127,emoji:['🎄']});
for(let i=0;i<6;i++){const r=await sendQuota(limitDevice,requests[i]);assert.equal(r.status,200);const current=r.data.letters.filter(x=>x.mine&&x.state==='waiting');assert.equal(current.length,i+1);sent.push(current.find(x=>!sent.includes(x.id)).id)}
for(let i=0;i<3;i++){const r=await sendQuota(limitDevice,requests[6]);assert.equal(r.status,429);assert.match(r.data.error,/outstanding/)}
assert.equal((await sendQuota(limitDevice,requests[0])).status,200,'existing request retried idempotently');
for(const id of sent)assert.equal((await mail('close',limitDevice,{id})).status,200);
for(let i=6;i<12;i++){const r=await sendQuota(limitDevice,requests[i]);assert.equal(r.status,200);const current=r.data.letters.find(x=>x.mine&&x.state==='waiting');assert.equal((await mail('close',limitDevice,{id:current.id})).status,200)}
const dailyBlocked=await sendQuota(limitDevice,requests[12]);assert.equal(dailyBlocked.status,429);assert.match(dailyBlocked.data.error,/daily limit/);
assert.equal((await mail('list',limitDevice)).status,200,'read remains available after daily send cap');
db.exec('DELETE FROM mailbox_letters; DELETE FROM rate;');
for(let d=0;d<10;d++){const device=crypto.randomUUID();for(let i=0;i<6;i++)assert.equal((await sendQuota(device,crypto.randomUUID())).status,200)}
const ipBlocked=await sendQuota(crypto.randomUUID(),crypto.randomUUID());assert.equal(ipBlocked.status,429);assert.match(ipBlocked.data.error,/daily limit/);
console.log('PASS relaxed quota: 6 outstanding, 12 daily, 60 shared IP; blocked outstanding retries do not consume daily quota, idempotency and inbox reads preserved.');
