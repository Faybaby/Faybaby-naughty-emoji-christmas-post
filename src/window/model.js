// The glass is measured in thousandths of the picture, independent of DPR.
// Whitelist small integers. No text, external asset or unvalidated SVG from a link.
function createWindowScene(goatPatterns,cityNames){
 const cap=14,limit=16000;
 const goatById=new Map(goatPatterns.map(m=>[m.id,m]));
 const bound=(x,a,b)=>Math.max(a,Math.min(b,x));
 function fit(p){
  const a=p.angle*Math.PI/180;
  const r=Math.ceil(p.size/2*(Math.abs(Math.cos(a))+Math.abs(Math.sin(a))));
  p.x=bound(Math.round(p.x),34+r,966-r);
  p.y=bound(Math.round(p.y),32+r,896-r);
  return p
 }
 function bytes(bytes){
  return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
 }
 function unbytes(value){
  if(typeof value!=='string'||!value.length||value.length>limit||!/^[A-Za-z0-9_-]+$/.test(value))throw Error('Invalid window');
  return Uint8Array.from(atob(value.replaceAll('-','+').replaceAll('_','/')),s=>s.charCodeAt(0))
 }
 function freehand(v){
  if(![2,4,6,8].includes(v.n)||![0,1].includes(v.s)||!Array.isArray(v.p)||v.p.length>32||!v.p.length)throw Error('Fold');
  const result=[v.n,v.s];
  for(const line of v.p){
   if(!Array.isArray(line)||!line.length||line.length>54)throw Error('Path');
   result.push(line.length);
   for(const [x,y] of line){
    if(![x,y].every(n=>Number.isFinite(n)&&n>=0&&n<=600))throw Error('Point');
    result.push(Math.round(x*255/600),Math.round(y*255/600))
   }
  }
  return bytes(result)
 }
 function strokes(data){
  const b=unbytes(data),v={n:b[0],s:b[1],p:[]};
  if(b.length<5||b.length>3490)throw Error('Size');
  for(let j=2;j<b.length;){
   const n=b[j++];if(!n||n>54||j+n*2>b.length||v.p.length>=32)throw Error('Stroke');
   const line=[];
   for(let k=0;k<n;k++)line.push([b[j++]*600/255,b[j++]*600/255]);
   v.p.push(line)
  }
  if(freehand(v)!==data)throw Error('Invalid fold');
  return v
 }
 function pack({sky,ice,items}){
  const raw=JSON.stringify([1,sky,+ice,items.map(({id,x,y,size,angle,c,custom})=>[id,x,y,size,angle,c,custom||''])]);
  return bytes(new TextEncoder().encode(raw))
 }
 function unpack(token){
  const tree=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(unbytes(token)));
  if(!Array.isArray(tree)||tree.length!==4)throw Error('Header');
  const [v,sky,ice,list]=tree;
  if(v!==1||![0,1].includes(sky)||![0,1].includes(ice)||!Array.isArray(list)||list.length>cap)throw Error('Scene');
  const items=list.map(a=>{
   if(!Array.isArray(a)||a.length!==7||!a.slice(0,6).every(Number.isInteger))throw Error('Piece');
   const [id,x,y,size,angle,c,custom]=a;
   if(id< -1||id>=14&&!goatById.has(id)&&!Object.hasOwn(cityNames,id)||c<0||c>=8||x<0||x>1000||y<0||y>1000||size<90||size>550||angle<0||angle>=360||angle%15)throw Error('Bounds');
   if(id===-1)strokes(custom);else if(custom!=='')throw Error('Motif');
   return fit({id,x,y,size,angle,c,custom})
  });
  return {sky,ice:!!ice,items}
 }
 function first(){
  return {sky:0,ice:true,items:[fit({id:goatPatterns[0].id,x:500,y:452,size:409,angle:0,c:0})]}
 }
 return {goatById,cap,limit,fit,pack,unpack,freehand,strokes,first,bound}
}
if(typeof module!=='undefined')module.exports=createWindowScene;
