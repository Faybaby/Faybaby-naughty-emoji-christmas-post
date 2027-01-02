'use strict';
// The crease is x=300. Each pattern describes one real half of a 600×600
// sheet. Keep a continuous outer edge and one pencil line per guided cut.
// Short piercings in the same area release with their guide, before unfolding.
const fmt=n=>Math.round(n*10)/10;
const append=parts=>parts.flat(Infinity).filter(Boolean).join(' ').trim().replace(/\s+/g,' ');
const row=(n,draw)=>Array.from({length:n},(_,i)=>draw(i));
function local(x,y,degrees=0){
 const a=degrees*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 return (u,v)=>fmt(x+c*u-s*v)+' '+fmt(y+s*u+c*v)
}
function oval(x,y,rx,ry=rx,deg=0){
 const p=local(x,y,deg),a=.55228*rx,b=.55228*ry;
 return `M${p(rx,0)}C${p(rx,b)} ${p(a,ry)} ${p(0,ry)}S${p(-rx,b)} ${p(-rx,0)}S${p(-a,-ry)} ${p(0,-ry)}S${p(rx,-b)} ${p(rx,0)}Z`
}
function dot(x,y,r=5){
 return `M${fmt(x-r)} ${fmt(y)}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`
}
// A traditional willow-leaf slit, a tapered droplet and a crescent.
function leaf(x,y,x2,y2,w){
 const p=local((x+x2)/2,(y+y2)/2,Math.atan2(y2-y,x2-x)*180/Math.PI);
 return `M${x} ${y}Q${p(0,-w)} ${x2} ${y2}Q${p(0,w)} ${x} ${y}Z`
}
function drop(x,y,x2,y2,w){
 const p=local(x,y,Math.atan2(y2-y,x2-x)*180/Math.PI),l=Math.hypot(x2-x,y2-y);
 return `M${x} ${y}C${p(l*.38,-w*.18)} ${p(l,-w)} ${x2} ${y2}C${p(l,w)} ${p(l*.38,w*.18)} ${x} ${y}Z`
}
function arc(x,y,a,b,x2,y2,w){
 const p=local(a,b,Math.atan2(y2-y,x2-x)*180/Math.PI);
 return `M${x} ${y}Q${a} ${b} ${x2} ${y2}Q${p(0,2*w)} ${x} ${y}Z`
}
function star(x,y,r,n=4,inner=.39,deg=0){
 const p=local(x,y,deg);
 return 'M'+row(n*2,i=>{
  const a=i*Math.PI/n,l=r*(i%2?inner:1);
  return p(Math.sin(a)*l,-Math.cos(a)*l)
 }).join('L')+'Z'
}
function rosette(x,y,r,n=6,deg=0){
 return [dot(x,y,fmt(.16*r)),row(n,i=>{
  const a=(i*360/n+deg),theta=a*Math.PI/180;
  return oval(x+Math.cos(theta)*.66*r,y+Math.sin(theta)*.66*r,.34*r,Math.min(.19,1.12/n)*r,a)
 })]
}
function heart(y,w,h){
 return `M300 ${y}C${fmt(300+w*.25)} ${fmt(y-h*.36)} ${300+w} ${fmt(y-h*.22)} ${300+w} ${fmt(y+h*.18)}Q${300+w} ${fmt(y+h*.53)} 300 ${fmt(y+h*.82)}`
}
function cut(en,name,d,...detail){
 return {en,name,d:append([d]),lace:append(detail)}
}
function sheet(en,zh,outline,...cuts){
 return {en,zh,n:2,outline:append([outline]),cuts}
}
// Join cuts that touch the crease before rasterisation. Placing two <use>
// halves next to each other leaves a pale seam at odd preview widths.
function unfold(d){
 const parts=d.match(/[MLHVQC][^MLHVQC]*/g);
 let x,y,start;
 const back=[];
 if(!parts||parts.join('')!==d||!/^M300 /.test(d))throw Error('Expected an open crease cut: '+d);
 for(const part of parts){
  const [cmd]=part,args=part.slice(1).trim().split(/[ ,]+/).map(Number);
  if(cmd==='H')args.push(y);
  if(cmd==='V')args.unshift(x);
  if(args.length!==({C:6,Q:4}[cmd]||2)||!args.every(Number.isFinite))throw Error('Malformed edge '+part);
  if(cmd!=='M'){
   const controls=[];
   for(let i=args.length-4;i>=0;i-=2)controls.push(fmt(600-args[i]),args[i+1]);
   back.push((cmd==='C'||cmd==='Q'?cmd:'L')+[...controls,fmt(600-x),y].join(' '));
  }else start=args[1];
  [x,y]=args.slice(-2);
  // A corner spilling into the other half would cross its own reflection.
  if(x<300)throw Error('Cut crosses the fold: '+part);
 }
 if(x!==300||y===start)throw Error('Cut must return to the crease: '+d);
 return d+back.reverse().join('')+'Z'
}
// Keep a single compound path, including the lace. A mask on a coloured
// square looks right on screen but imports as a square in some cutting tools.
function reflectHole(d){
 let x=0;
 const arity={M:2,L:2,H:1,V:1,C:6,Q:4,S:4,T:2,A:7,Z:0};
 return d.replace(/([A-Za-z])([^A-Za-z]*)/g,(_,cmd,values)=>{
  const op=cmd.toUpperCase(),relative=op!==cmd;
  const args=values.trim()?values.trim().split(/[ ,]+/).map(Number):[];
  if(arity[op]!==args.length||!args.every(Number.isFinite))throw Error('Malformed hole '+d);
  if(op!=='Z'&&op!=='V'){
   x=(relative?x:0)+args[op==='H'?0:args.length-2];
   if(x<=300)throw Error('Piercings on the fold need an open path: '+d);
  }
  const flip=n=>fmt((relative?0:600)-n);
  if(op==='A'){
   // Mirror the ellipse's rotation and sweep as well as the endpoint.
   args[2]=-args[2];args[4]=1-args[4];args[5]=flip(args[5])
  }else if(op!=='V'){
   for(let i=0;i<args.length;i+=2)args[i]=flip(args[i])
  }
  return cmd+args.join(' ')
 })
}
function svg(m,ink='#bd291c'){
 const paths=[unfold(m.outline)];
 for(const c of m.cuts){
  for(const segment of (c.d+' '+c.lace).trim().split(/(?=M)/)){
   const d=segment.trim();
   if(d.endsWith('Z'))paths.push(d,reflectHole(d));
   else paths.push(unfold(d))
  }
 }
 const name=m.en.replaceAll('&','&amp;').replaceAll('<','&lt;');
 return `<svg xmlns="http://www.w3.org/2000/svg" width="180mm" height="180mm" viewBox="0 0 600 600">
<title>${name} | Paper Bloom</title>
<path fill="${ink}" fill-rule="evenodd" d="${paths.join('')}"/></svg>`
}
module.exports={sheet,cut,row,local,oval,dot,leaf,arc,drop,star,rosette,heart,svg};
