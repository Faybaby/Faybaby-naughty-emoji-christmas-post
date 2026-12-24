const animals=["🧑","👩","👨","👧","👦","👵","👴","🐱","🐰","🐶","🦊","🐻","🐼","🐹","🦌","🎅","🎄","🧦","🍟","🐦"];
const regions=new Set('AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' '));
const regionFlag=code=>regions.has(code)?String.fromCodePoint(...[...code].map(c=>0x1F1E6+c.charCodeAt(0)-65)):'🏳️';
const flags=['','🏳️',...[...regions].map(regionFlag)];
const cards=[127,131,134,115,108,114];
const allowed=new Set(["🎄","🎅","🎁","❄️","☃️","🦌","🧦","🔔","⭐","🕯️","🛷","🍪","❤️","💛","💚","💙","💜","💌","✨","🌟","🥰","🤗","💖","🫶","🐱","🐰","🐶","🐻","🦊","🐼","🐹","🐧","🦉","🐨","🐥","😀","😂","🥹","😊","😉","😎","😍","🥳","🤩","🙌","👏","👋","❗","❓","‼️","⁉️","❕","❔","💢","💥","✅","❌","🚫","💯","🧸","🙏","➡️","📦","👉","👈","🎮","🏔️","🎿","⛄","🎒","✈️","👨‍👩‍👧‍👦","🍗","🍽️","🥂","🏠","💤","🎀","🥺","🍟","🥕","🦴","🐦","💨","🌊","🐾","🪽","🧂","🧼","🫧","🥛","🅰","🅱","🅲","🅳","🅴","🅵","🅶","🅷","🅸","🅹","🅺","🅻","🅼","🅽","🅾","🅿","🆀","🆁","🆂","🆃","🆄","🆅","🆆","🆇","🆈","🆉","⚡","🪄","🎨","👹","🍞","🧠","🐊","😤","👄","🌿","2️⃣","💪","😴","🌙","💑","💕","👫","📱","💻","🎧","📷","📚","📖","✍️","🏆","💼","💰","🔑","🚗","🌷","💗","🧥","🧣","👟","☕","🍰","🍫","🎶","🎤","🏖️","🕊️","🤍","🎉","🤢","⚫","↔️","⚪","🌈","🙋","☀️","🆕","🎂","😔","💭","⚖️","⬅️","➕","📅","⏰","♾️","🔁","👥","🧑","🤝","👩","👨","🧒","👴","👵","👀","👂","🗣️","📬","🛒","🚶","🏃","🥤","⏳","😘","🧳","🏫","🏥","🌧️","😢","😠","😲","😟","😩","📏","⬆️","⬇️","🔴","🟢","🔵","🤔","📝","1️⃣","0️⃣","3️⃣","4️⃣","5️⃣","6️⃣","7️⃣","8️⃣","9️⃣","➖","💬","🔹"]);
const brandAlphabet=Array.from({length:26},(_,i)=>String.fromCodePoint(0x1F170+i));
function validBrandRuns(icons){let run='';const flush=()=>{const ok=!run||/^(?:JELLYCAT|MCHUGS|POPMART|NINTENDOSWITCH|HARRYPOTTER|HIRONO|LABUBU|MCDONALDS)+$/.test(run);run='';return ok};for(const icon of icons){const i=brandAlphabet.indexOf(icon);if(i>=0)run+=String.fromCharCode(65+i);else if(!flush())return false}return flush()}
const allowedHosts=new Set(['https://animatedxmascards.com','https://www.animatedxmascards.com']);
const idle=900000,heartbeat=45000,maxSessions=100;
const uuid=()=>crypto.randomUUID();
const hash=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),b=>b.toString(16).padStart(2,'0')).join('');
export async function handle(request,env){
 const url=new URL(request.url),origin=request.headers.get('Origin'), cors=origin===url.origin||allowedHosts.has(origin);
 const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Vary':'Origin',...(cors?{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'600'}:{})};
 const reply=(status,data)=>new Response(data===null?null:JSON.stringify(data),{status,headers});
 if(url.pathname==='/health'){try{await env.DB.prepare('SELECT 1 AS ready').first();return reply(200,{ok:true,service:'emoji-post',version:1})}catch{return reply(503,{ok:false})}}
 if(!url.pathname.startsWith('/api/emoji/'))return reply(404,{error:'not found'});
 if(request.method==='OPTIONS')return cors?reply(204,null):reply(403,{error:'origin'});
 if(!cors||request.method!=='POST')return reply(cors?405:403,{error:'origin or method'});
 if(Number(request.headers.get('Content-Length')||0)>8192)return reply(413,{error:'too large'});
 let body;try{const text=await request.text();if(text.length>8192)return reply(413,{error:'too large'});body=JSON.parse(text);if(!body||Array.isArray(body)||typeof body!=='object')return reply(400,{error:'body'})}catch{return reply(400,{error:'body'})}
 const db=env.DB,now=Date.now(),q=(sql,...args)=>db.prepare(sql).bind(...args);
 const action=url.pathname.slice('/api/emoji/'.length);
 if(action==='country'){
  const code=String(request.cf?.country||request.headers.get('CF-IPCountry')||'').toUpperCase();
  return reply(200,{country:regions.has(code)?code:null});
 }
 const cleanup=async()=>{
  await db.batch([
   q("UPDATE sessions SET state='ended' WHERE state='matched' AND (seen<? OR NOT EXISTS(SELECT 1 FROM sessions p WHERE p.id=sessions.partner AND p.seen>=? AND MAX(p.activity,sessions.activity)>=?))",now-heartbeat,now-heartbeat,now-idle),
   q("DELETE FROM sessions WHERE seen<? OR (state='waiting' AND created<?) OR (state='ended' AND seen<?)",now-heartbeat,now-idle,now-15000),
   q("DELETE FROM events WHERE created<? OR recipient NOT IN(SELECT id FROM sessions WHERE state='matched')",now-idle),
   q("DELETE FROM letters WHERE created<? OR sender NOT IN(SELECT id FROM sessions WHERE state='matched') OR recipient NOT IN(SELECT id FROM sessions WHERE state='matched')",now-idle),
   q("DELETE FROM rate WHERE expires<?",now)
  ]);
 };
 try{
 if(action==='join'){
  if(!animals.includes(body.animal)||!flags.includes(body.flag)||(body.mode!==undefined&&body.mode!=='emoji'))return reply(400,{error:'profile'});
  await cleanup();
  const ip=request.headers.get('CF-Connecting-IP')||'local';
  const rateKey=await hash('emoji-join:'+Math.floor(now/60000)+':'+ip);
  const rate=await q("INSERT INTO rate(key,count,expires) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count",rateKey,now+120000).first();
  if(rate.count>12)return reply(429,{error:'wait before retrying'});
  const token=uuid()+uuid(),id=await hash(token);
  const results=await db.batch([
   q("INSERT INTO sessions(id,animal,flag,mode,state,created,seen,activity) SELECT ?,?,?,?,'waiting',?,?,? WHERE (SELECT COUNT(*) FROM sessions)< ?",id,body.animal,body.flag,'emoji',now,now,now,maxSessions),
   q("UPDATE sessions SET state='matched',partner=?,activity=? WHERE id=(SELECT id FROM sessions WHERE state='waiting' AND mode=? AND id<>? AND seen>=? ORDER BY created LIMIT 1) AND EXISTS(SELECT 1 FROM sessions WHERE id=? AND state='waiting')",id,now,'emoji',id,now-heartbeat,id),
   q("UPDATE sessions SET state='matched',partner=(SELECT id FROM sessions WHERE partner=? AND state='matched' LIMIT 1),activity=? WHERE id=? AND state='waiting' AND EXISTS(SELECT 1 FROM sessions WHERE partner=? AND state='matched')",id,now,id,id),
   q("SELECT state FROM sessions WHERE id=?",id)
  ]);
  const state=results[3].results[0]?.state;
  return state?reply(200,{token,state}):reply(503,{error:'queue busy'});
 }
 if(typeof body.token!=='string'||body.token.length!==72)return reply(404,{error:'session ended'});
 const id=await hash(body.token);
 if(action==='poll'){
  const p=await q("SELECT state,partner,mode,activity,seen FROM sessions WHERE id=?",id).first();
  if(!p||p.seen<now-heartbeat)return reply(404,{error:'session ended'});
  if(now-p.seen>=10000)await q('UPDATE sessions SET seen=? WHERE id=?',now,id).run();
  if(p.state==='ended')return reply(200,{state:'ended',events:[{type:'left'}]});
  if(p.state!=='matched')return reply(200,{state:p.state,events:[]});
  const peer=await q("SELECT animal,flag,activity,seen FROM sessions WHERE id=? AND state='matched' AND partner=?",p.partner,id).first();
  if(!peer||peer.seen<now-heartbeat||Math.max(p.activity,peer.activity)<now-idle){
   await q("UPDATE sessions SET state='ended' WHERE id IN(?,?)",id,p.partner).run();
   return reply(200,{state:'ended',events:[{type:'left'}]});
  }
  if(Array.isArray(body.ack)&&body.ack.length<=100&&body.ack.every(x=>typeof x==='string'&&x.length<=80)){
   if(body.ack.length)await db.batch(body.ack.map(x=>q("DELETE FROM events WHERE recipient=? AND id=?",id,x)));
  }
  const pending=await q("SELECT id,payload FROM events WHERE recipient=? AND created>=? ORDER BY created,id LIMIT 100",id,now-idle).all();
  return reply(200,{state:'matched',events:[{type:'matched',animal:peer.animal,flag:peer.flag},...pending.results.map(r=>({...JSON.parse(r.payload),eventId:r.id}))]});
 }
 if(action==='cancel_wait'){
  const removed=await q("DELETE FROM sessions WHERE id=? AND state='waiting' AND partner IS NULL",id).run();
  return removed.meta.changes===1?reply(200,{ok:true}):reply(409,{error:'already matched or ended'});
 }
 if(action==='leave'){
  await db.batch([q("UPDATE sessions SET state='ended' WHERE partner=?",id),q("DELETE FROM events WHERE recipient=? OR recipient IN(SELECT id FROM sessions WHERE partner=?)",id,id),q("DELETE FROM letters WHERE sender=? OR recipient=?",id,id),q("DELETE FROM sessions WHERE id=?",id)]);
  return reply(200,{ok:true});
 }
 if(action==='send'){
  let value;
  if(body.kind==='emoji'&&Array.isArray(body.value)&&body.value.length>=1&&body.value.length<=48&&body.value.every(x=>allowed.has(x))&&validBrandRuns(body.value))value=body.value;
  else if(body.kind==='card'&&cards.includes(body.value))value=body.value;
  else return reply(400,{error:'unsupported content'});
  const op=uuid(),letter={type:'letter',id:uuid(),kind:body.kind,value,huge:body.huge===true&&body.kind==='emoji'&&value.length===1};
  const r=await db.batch([
   q("UPDATE sessions SET sent=?,seen=?,activity=?,operation=? WHERE id=? AND state='matched' AND sent<=? AND EXISTS(SELECT 1 FROM sessions p WHERE p.id=sessions.partner AND p.state='matched' AND p.partner=? AND p.seen>=?) AND (SELECT COUNT(*) FROM events WHERE recipient=sessions.partner)<100",now,now,now,op,id,now-700,id,now-heartbeat),
   q("INSERT INTO letters(id,sender,recipient,created) SELECT ?,id,partner,? FROM sessions WHERE id=? AND operation=?",letter.id,now,id,op),
   q("INSERT INTO events(id,recipient,created,payload) SELECT ?,partner,?,? FROM sessions WHERE id=? AND operation=?",uuid(),now,JSON.stringify(letter),id,op)
  ]);
  return r[0].meta.changes===1?reply(200,{letter}):reply(409,{error:'not matched or busy'});
 }
 if(action==='open'||action==='sticker'){
  if(typeof body.id!=='string'||body.id.length!==36||action==='sticker'&&!allowed.has(body.value))return reply(400,{error:'letter'});
  const op=uuid(), e={type:action,id:body.id,...(action==='sticker'?{value:body.value}:{})};
  const r=await db.batch([
   q("UPDATE sessions SET activity=?,seen=?,operation=? WHERE id=? AND state='matched' AND EXISTS(SELECT 1 FROM letters l WHERE l.id=? AND l.recipient=? AND l.sender=sessions.partner AND (?='open' OR l.opened=1))",now,now,op,id,body.id,id,action),
   q("UPDATE letters SET opened=1 WHERE id=? AND recipient=? AND EXISTS(SELECT 1 FROM sessions WHERE id=? AND operation=?) AND ?='open'",body.id,id,id,op,action),
   q("INSERT INTO events(id,recipient,created,payload) SELECT ?,partner,?,? FROM sessions WHERE id=? AND operation=? AND (SELECT COUNT(*) FROM events WHERE recipient=sessions.partner)<100",uuid(),now,JSON.stringify(e),id,op)
  ]);
  return r[0].meta.changes===1?reply(200,{ok:true}):reply(400,{error:'unknown letter'});
 }
 return reply(404,{error:'route'});
 }catch{return reply(503,{error:'service temporarily unavailable'})}
}
export default {fetch:handle};
