'use strict';
// A plate contains groups of piercings. Keep the group number used by
// existing cards but follow every closed path separately. Only a lifted
// tool travels through the paper bridges between two openings.
const CutPath=(()=>{
 function make(guide,path){
  const points=[],runs=[];
  for(const source of [guide.d,...(guide.lace||'').split(/(?=M)/)]){
   const d=source.trim();
   if(!d)continue;
   path.setAttribute('d',d);
   const length=path.getTotalLength();
   const count=Math.max(42,Math.ceil(length/2));
   const start=path.getPointAtLength(0),prior=points.at(-1);
   if(prior){
    const [x,y]=prior;
    const hops=Math.ceil(24+Math.min(58,Math.hypot(start.x-x,start.y-y)/5));
    for(let i=1;i<=hops;i++){
     const f=i/(hops+1),u=.5-.5*Math.cos(Math.PI*f);
     points.push([x+(start.x-x)*u,y+(start.y-y)*u])
    }
   }
   const first=points.length;
   for(let i=0;i<=count;i++){
    const p=path.getPointAtLength(length*i/count);points.push([p.x,p.y])
   }
   runs.push({first,last:points.length-1,length,d,hole:new Path2D(d)})
  }
  return {points,runs,erased:0,plotted:-1,painted:-1}
 }
 function at(plan,n){
  return plan.runs.findIndex(c=>n<=c.last)
 }
 function part(points,from,to){
  let d='';
  for(let i=from;i<=to;i++){
   const [x,y]=points[i];
   d+=(i===from?'M':'L')+x.toFixed(2)+' '+y.toFixed(2)
  }
  return d
 }
 function remove(plan,n,i,board){
  const g=board.getContext('2d');
  g.save();g.scale(board.width/600,board.height/600);
  g.globalCompositeOperation='destination-out';
  // A hole is only released when its own boundary closes. In particular,
  // never run lineTo from the last point of one window to the next.
  while(plan.erased<i)g.fill(plan.runs[plan.erased++].hole,'evenodd');
  const start=plan.runs[i].first,prev=Math.max(start,plan.plotted);
  if(n>prev){
   g.lineJoin='round';g.lineCap='round';g.lineWidth=1.55;
   g.stroke(new Path2D(part(plan.points,prev,n)))
  }
  plan.plotted=n;g.restore()
 }
 return {make,at,part,remove}
})();
