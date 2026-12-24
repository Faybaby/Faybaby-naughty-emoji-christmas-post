import assert from 'node:assert/strict';import {createRelay} from '../server/relay-preview.mjs';
const s=createRelay();await new Promise(r=>s.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+s.address().port;const post=async(action,payload)=>{const r=await fetch(base+'/api/emoji/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});return [r.status,await r.json()]};
try{
 for(const p of ['/emoji-connect/','/','/c/','/emoji-connect/post.mjs','/emoji-connect/globe.js','/art/127.webp'])assert.equal((await fetch(base+p)).status,200);
 const [s1,a]=await post('join',{animal:'🐰',flag:''});assert.equal(s1,200);assert.equal(a.state,'waiting');
 const [s2,b]=await post('join',{animal:'🐶',flag:'🇯🇵'});assert.equal(s2,200);assert.equal(b.state,'matched');
 const [,pa]=await post('poll',{token:a.token});assert.equal(pa.events[0].animal,'🐶');const [,pb]=await post('poll',{token:b.token});assert.equal(pb.events[0].animal,'🐰');
 assert.equal((await post('send',{token:a.token,kind:'emoji',value:['private text']}))[0],400);
 assert.equal((await post('send',{token:a.token,kind:'emoji',value:Array(49).fill('🎄')}))[0],400);
 const [sent,letter]=await post('send',{token:a.token,kind:'emoji',value:Array(20).fill('🎄'),huge:true});assert.equal(sent,200);
 const [,msg]=await post('poll',{token:b.token});assert.deepEqual(msg.events[0].value,Array(20).fill('🎄'));
 assert.equal((await post('open',{token:b.token,id:letter.letter.id}))[0],200);
 const [,receipt]=await post('poll',{token:a.token});assert.equal(receipt.events[0].type,'open');
 assert.equal((await post('sticker',{token:b.token,id:letter.letter.id,value:'🎄'}))[0],200);
 const [,sticker]=await post('poll',{token:a.token});assert.equal(sticker.events[0].value,'🎄');
 const [card,cl]=await post('send',{token:b.token,kind:'card',value:2,em:['🎄','💌','✨']});assert.equal(card,200);
 const [,got]=await post('poll',{token:a.token});assert.equal(got.events[0].value,2);assert.deepEqual(got.events[0].em,['🎄','💌','✨']);
 assert.equal((await post('open',{token:a.token,id:cl.letter.id}))[0],200);
 assert.equal((await post('leave',{token:b.token}))[0],200);const [,ended]=await post('poll',{token:a.token});assert.equal(ended.events.at(-1).type,'left');
 assert.equal((await post('send',{token:b.token,kind:'card',value:127}))[0],404);
 console.log('Two independent sessions: wait, match, restricted emoji, cards, open receipts and leave PASS; all preview assets HTTP 200');
}finally{s.close()}
