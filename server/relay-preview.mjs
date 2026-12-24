import http from 'node:http';
import {randomBytes} from 'node:crypto';
import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {animals,flags,allCards,allowed,MAX_EMOJI,isAcceptedEmoji} from '../public/emoji-connect/catalog.mjs';
import {validBrandRuns} from '../public/emoji-connect/wish.mjs';
const root=fileURLToPath(new URL('../dist/',import.meta.url));
export function createRelay({idleMs=15*60*1000, maxSessions=200}={}){
 const peers=new Map();
 const id=()=>randomBytes(24).toString('base64url');
 const now=()=>Date.now();
 const emit=(p,e)=>{if(p.events.length>=200)p.events.shift();p.events.push(e);};
 const end=(p)=>{if(!p)return;peers.delete(p.id);const q=peers.get(p.partner);if(q){q.partner=null;q.state='ended';emit(q,{type:'left'});}};
 const expire=()=>{for(const p of peers.values())if(now()-p.last>Math.min(idleMs,45000)||now()-Math.max(p.lastActivity,peers.get(p.partner)?.lastActivity||0)>idleMs)end(p);};
 const timer=setInterval(expire,10000);timer.unref();
 const reply=(res,code,data)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));};
 const server=http.createServer(async(req,res)=>{
 try{
 const u=new URL(req.url,'http://localhost');
 if(u.pathname.startsWith('/api/emoji/')){
  expire();
  if(req.method!=='POST')return reply(res,405,{error:'method'});
  const origin=req.headers.origin;
  if(origin&&new URL(origin).host!==req.headers.host)return reply(res,403,{error:'origin'});
  let raw='';for await(const c of req){raw+=c;if(raw.length>4096)return reply(res,413,{error:'too large'});}
  let b={};try{b=JSON.parse(raw||'{}')}catch{return reply(res,400,{error:'invalid JSON'});}
  const action=u.pathname.split('/').pop();
  if(action==='country')return reply(res,200,{country:null});
  if(action==='join'){
   if(peers.size>=maxSessions)return reply(res,503,{error:'busy'});
   if(!animals.includes(b.animal)||!flags.includes(b.flag))return reply(res,400,{error:'profile'});
   const p={id:id(),animal:b.animal,flag:b.flag,state:'waiting',partner:null,last:now(),lastActivity:now(),lastSend:0,events:[],messages:new Map()};
   const q=[...peers.values()].find(x=>x.state==='waiting');
   peers.set(p.id,p);
   if(q){p.partner=q.id;q.partner=p.id;p.state=q.state='matched';
     emit(p,{type:'matched',animal:q.animal,flag:q.flag});emit(q,{type:'matched',animal:p.animal,flag:p.flag});}
   return reply(res,200,{token:p.id,state:p.state});
  }
  const p=peers.get(b.token);
  if(!p)return reply(res,404,{error:'session ended'});
  p.last=now();
  if(action==='poll')return reply(res,200,{state:p.state,events:p.events.splice(0)});
  if(action==='cancel_wait'){if(p.state!=='waiting'||p.partner)return reply(res,409,{error:'already matched or ended'});end(p);return reply(res,200,{ok:true});}
  if(action==='leave'){end(p);return reply(res,200,{ok:true});}
  const q=peers.get(p.partner);
  if(!q||p.state!=='matched')return reply(res,409,{error:'not matched'});
  if(action==='send'){
   if(now()-p.lastSend<700)return reply(res,429,{error:'slow down'});
   const m={type:'letter',id:id(),kind:b.kind,huge:b.huge===true};
   if(b.kind==='emoji'&&Array.isArray(b.value)&&b.value.length>=1&&b.value.length<=MAX_EMOJI&&b.value.every(x=>isAcceptedEmoji(x))&&validBrandRuns(b.value))m.value=b.value;
   else if(b.kind==='card'&&allCards.includes(b.value))m.value=b.value;
   else return reply(res,400,{error:'unsupported content'});
   if(b.em!==undefined){if(b.kind!=='card'||!Array.isArray(b.em)||!b.em.length||b.em.length>16||!b.em.every(isAcceptedEmoji)||!validBrandRuns(b.em))return reply(res,400,{error:'unsupported emoji'});m.em=b.em}
   p.lastSend=now();p.lastActivity=now();p.messages.set(m.id,{direction:'out'});
   q.messages.set(m.id,{direction:'in'});
   for(const a of [p,q])if(a.messages.size>200)a.messages.delete(a.messages.keys().next().value);
   emit(q,m);return reply(res,200,{letter:m});
  }
  if(action==='open'||action==='sticker'){
   const m=p.messages.get(b.id);
   if(!m||m.direction!=='in')return reply(res,400,{error:'unknown letter'});
   if(action==='sticker'&&!isAcceptedEmoji(b.value))return reply(res,400,{error:'unsupported sticker'});
   p.lastActivity=now();emit(q,{type:action,id:b.id,...(action==='sticker'?{value:b.value}:{automatic:b.automatic===true})});
   return reply(res,200,{ok:true});
  }
  return reply(res,404,{error:'route'});
 }
 let rel=decodeURIComponent(u.pathname).replace(/^\/+/, '');
 if(!rel)rel='index.html';else if(rel.endsWith('/'))rel+='index.html';else if(rel==='emoji-connect')rel+='\/index.html';
 const file=path.resolve(root,rel);
 if(!file.startsWith(root)||!['.html','.mjs','.js','.css','.webp','.png','.svg','.txt','.json','.ico','.jpg','.jpeg','.woff2','.mp4','.mp3','.xml','.vtt','.webmanifest'].includes(path.extname(file)))return reply(res,404,{error:'not found'});
 const s=await stat(file);if(!s.isFile())return reply(res,404,{error:'not found'});
 const types={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8','.json':'application/json','.ico':'image/x-icon','.jpg':'image/jpeg','.jpeg':'image/jpeg','.woff2':'font/woff2','.mp4':'video/mp4','.mp3':'audio/mpeg','.xml':'application/xml','.vtt':'text/vtt','.webmanifest':'application/manifest+json'};
 res.writeHead(200,{'Content-Type':types[path.extname(file)],'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cache-Control':'no-store'});res.end(await readFile(file));
 }catch(e){if(!res.headersSent)reply(res,e.code==='ENOENT'?404:400,{error:'request failed'});else res.end();}
 });
 server.on('close',()=>clearInterval(timer));return server;
}
if(process.argv[1]===fileURLToPath(import.meta.url))createRelay().listen(Number(process.env.PORT||8767),'127.0.0.1',()=>console.log('Emoji Post preview running'));
