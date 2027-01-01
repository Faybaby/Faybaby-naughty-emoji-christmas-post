'use strict';
// An illustration is not a mirror repeat. Trim the two free corners together,
// open the sheet, then trace the actual negative spaces and silhouette flat.
// Every SVG stores its outer contour first, then three hand cuts, then all
// the fine cuts. The final plate, preview, PNG and gift use that same path.
const Portraits=(()=>{
 const trim='M528 0 Q578 2 600 66';
 const corner=()=>new Path2D(trim+' L600 0 Z');
 function steps(){
  return [
   {name:'修纸角',en:'Trim the corner',d:trim},
   {name:'第一处镂空',en:'First opening'},
   {name:'第二处镂空',en:'Second opening'},
   {name:'第三处镂空',en:'Third opening'},
   {name:'剪出轮廓',en:'Silhouette'},
   {name:'镂刻细纹',en:'Fine cuts'}
  ];
 }
 function prepare(m){
  if(m.print)return Promise.resolve();
  if(m.loading)return m.loading;
  m.failed=false;
  m.loading=fetch(m.portrait).then(async response=>{
   if(!response.ok)throw Error('Paper pattern unavailable');
   const path=(await response.text()).match(/ d="([^"]+)"/)?.[1];
   const loops=path?.match(/M[^M]+Z/g);
   if(!loops||loops.length<5)throw Error('Incomplete paper pattern');
   const [edge,...holes]=loops;
   m.edge=new Path2D(edge);
   m.corner=corner();
   m.holes=holes.slice(0,3).map((d,j)=>{
    m.paths[j+1].d=d;
    return new Path2D(d)
   });
   m.paths[4].d=edge;
   m.print=new Path2D(path);
  }).catch(error=>{m.failed=true;throw error}).finally(()=>{m.loading=null});
  return m.loading;
 }
 function mask(c,m,s){
  if(s===m.paths.length){c.fill(m.print,'evenodd');return}
  if(s===5){
   // Preserve small islands outside the traced contour, e.g. flying petals.
   c.fill(m.print,'evenodd');c.fill(m.edge)
  }else c.fillRect(0,0,600,600);
  if(!s)return;
  c.globalCompositeOperation='destination-out';
  if(s<5)mirrors(c,2,()=>c.fill(m.corner));
  for(let j=0;j<Math.min(3,s-1);j++)c.fill(m.holes[j])
 }
 function stencil(dest,m,s){
  const c=dest.getContext('2d');
  c.save();c.scale(dest.width/600,dest.width/600);
  c.globalCompositeOperation='source-atop';
  c.fillStyle=s===0?'#fff0c836':'#fff0c85e';
  c.fill(m.print,'evenodd');
  if(s>0&&s<4){
   c.strokeStyle='#fff6c287';c.lineWidth=2.5;
   c.stroke(m.holes[s-1])
  }
  c.restore()
 }
 // Repeated SVG getPointAtLength walks every preceding Bézier again.
 // The portrait assets use absolute M/L/C/Z only. Walk those curves once
 // and resample by distance for the pointer. The cut itself stays Bézier.
 function route(d){
  const points=[],lengths=[];
  let x,y,total=0;
  function line(a,b){
   if(points.length)total+=Math.hypot(a-x,b-y);
   if(!points.length||total>lengths.at(-1)){
    points.push([a,b]);lengths.push(total)
   }
   x=a;y=b
  }
  for(const part of d.match(/[MLCZ][^MLCZ]*/g)){
   const op=part[0];
   if(op==='Z'){line(...points[0]);continue}
   const values=part.slice(1).trim().split(/[\s,]+/).map(Number);
   if(op!=='C'){line(...values);continue}
   const [a,b,c,e,u,v]=values,ox=x,oy=y;
   const bound=Math.hypot(a-x,b-y)+Math.hypot(c-a,e-b)+Math.hypot(u-c,v-e);
   const count=Math.max(4,Math.ceil(bound/1.5));
   for(let j=1;j<=count;j++){
    const t=j/count,r=1-t;
    line(r*r*r*ox+3*r*r*t*a+3*r*t*t*c+t*t*t*u,
         r*r*r*oy+3*r*r*t*b+3*r*t*t*e+t*t*t*v)
   }
  }
  const steps=Math.max(40,Math.ceil(total/2));
  let j=1;
  return Array.from({length:steps+1},(_,i)=>{
   const distance=i*total/steps;
   while(j<lengths.length-1&&lengths[j]<distance)j++;
   const f=(distance-lengths[j-1])/(lengths[j]-lengths[j-1]);
   const a=points[j-1],b=points[j];
   return [a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])]
  })
 }
 return {steps,prepare,mask,stencil,route};
})();
