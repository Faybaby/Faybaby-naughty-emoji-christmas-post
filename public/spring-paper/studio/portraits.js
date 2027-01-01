'use strict';
// An illustration is not a mirror repeat. Trim the two free corners together,
// open the sheet, then trace the actual negative spaces and silhouette flat.
// These are indices in the original compound SVG paths. Keep the existing
// artwork and gift IDs intact. Choose three places people can recognize and
// reach on a phone, away from faces. The outer edge is contour zero.
const Portraits=(()=>{
 const guides={
  clock:[[8,'裙摆','Hem'],[60,'衬衣','Shirt'],[4,'玫瑰','Rose']],
  calendar:[[1,'翅膀','Wing'],[18,'蝴蝶结','Bow'],[9,'后蹄','Hoof']],
  cork:[[4,'瓶身','Bottle'],[2,'瓶塞','Cork'],[1,'飘带','Ribbon']],
  mask:[[1,'衣袖','Sleeve'],[157,'裙摆','Tutu'],[188,'手套','Glove']],
  loveMail:[[1,'蒸汽','Steam'],[97,'车窗','Window'],[3,'火漆印','Seal']],
  lovebirds:[[1,'飞羽','Feather'],[2,'信封','Letter'],[18,'花瓣','Petal']],
  heartBox:[[31,'蝴蝶结','Bow'],[56,'衣袖','Sleeve'],[20,'裙摆','Skirt']],
  shamrock:[[1,'长耳','Ear'],[28,'外套','Coat'],[18,'绒尾','Tail']],
  bunny:[[54,'裙褶','Ruffle'],[97,'礼帽','Top hat'],[2,'小兔','Bunny']],
  lily:[[40,'叶片','Leaf'],[2,'衣裙','Gown'],[10,'百合','Lily']],
  chick:[[27,'蛋壳','Shell'],[2,'大号','Tuba'],[55,'翅膀','Wing']],
  jackBox:[[35,'发条','Key'],[1,'浪花','Splash'],[3,'沙丁鱼','Sardine']],
  fish:[[1,'鱼鳍','Fin'],[2,'小提琴','Violin'],[75,'袖口','Cuff']],
  moustache:[[131,'小鱼','Fish'],[61,'领结','Bow tie'],[5,'餐盘','Plate']],
  globe:[[3,'海洋','Ocean'],[1,'手掌','Palm'],[53,'叶片','Leaf']],
  carnations:[[24,'花瓣','Petal'],[27,'衣袖','Sleeve'],[7,'叶片','Leaf']],
  teacup:[[138,'花瓣','Petal'],[1,'茶杯','Teacup'],[76,'吐司','Toast']],
  nest:[[1,'花瓣','Petal'],[3,'羽毛','Feathers'],[46,'叶片','Leaf']],
  sailboat:[[66,'帽檐','Cap'],[37,'衣袖','Sleeve'],[9,'船舷','Boat']],
  fireworks:[[99,'手臂','Arm'],[98,'水手帽','Cap'],[27,'船舷','Boat']],
  diya:[[1,'门框','Doorway'],[5,'花瓣','Petal'],[37,'条纹','Stripes']],
  rangoli:[[1,'尾羽','Plume'],[2,'尾羽花纹','Eyespot'],[203,'叶片','Leaf']],
  toran:[[1,'鹦鹉','Parrot'],[2,'象耳','Ear'],[3,'绣毯','Blanket']],
  jackLantern:[[1,'幽灵','Ghost'],[10,'秋叶','Leaf'],[3,'笑脸','Grin']],
  blackCat:[[1,'猫耳','Ear'],[2,'南瓜灯眼睛','Lantern eye'],[3,'笑脸','Grin']],
  hauntedHouse:[[1,'塔楼','Tower'],[2,'小路','Path'],[3,'幽灵','Ghost']],
  pumpkinPie:[[108,'椅背','Chair'],[34,'奶油','Cream'],[4,'枫叶','Leaf']],
  hanukkiah:[[129,'雪地','Snow'],[16,'花纹','Flourish'],[4,'陀螺','Dreidel']]
 };
 const trim='M528 0 Q578 2 600 66';
 const corner=()=>new Path2D(trim+' L600 0 Z');
 function steps(key){
  return [
   {name:'修纸角',en:'Trim the corner',d:trim},
   ...guides[key].map(([part,name,en])=>({part,name,en})),
   {name:'外轮廓',en:'Outline',part:0},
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
   const [edge]=loops;
   for(const guide of m.paths){
    if(guide.part===undefined)continue;
    if(!loops[guide.part])throw Error('Missing paper guide');
    guide.d=loops[guide.part]
   }
   m.edge=new Path2D(edge);
   m.corner=corner();
   m.holes=m.paths.slice(1,4).map(p=>new Path2D(p.d));
   m.print=new Path2D(path);
   m.scrap=new Path2D(m.print);
   m.scrap.rect(0,0,600,600);
  }).catch(error=>{m.failed=true;throw error}).finally(()=>{m.loading=null});
  return m.loading;
 }
 function mask(c,m,s){
  if(s===m.paths.length){c.fill(m.print,'evenodd');return}
  if(s===5)c.fill(m.edge);
  else c.fillRect(0,0,600,600);
  if(!s)return;
  c.globalCompositeOperation='destination-out';
  if(s<5)mirrors(c,2,()=>c.fill(m.corner));
  for(let j=0;j<Math.min(3,s-1);j++)c.fill(m.holes[j]);
  // A loop can enclose smaller pieces, e.g. the flowers on the teacup.
  // The full even-odd drawing is protected material at EVERY stage. This
  // also keeps separate petals and feathers when the outside falls away.
  c.globalCompositeOperation='source-over';
  c.fill(m.print,'evenodd')
 }
 function stencil(dest,m,s){
  const c=dest.getContext('2d');
  c.save();c.scale(dest.width/600,dest.width/600);
  c.globalCompositeOperation='source-atop';
  // Tint only the waste. The retained drawing always reads in the chosen
  // paper color, so its eyes, lips and other fine details stay legible.
  c.fillStyle=s===0?'#fff4de58':'#fff4de92';
  c.fill(m.scrap,'evenodd');
  if(s>0){
   c.save();c.clip(m.edge);
   c.fillStyle='#fff7e496';c.fill(m.scrap,'evenodd');
   c.restore()
  }
  if(s>0&&s<4){
   c.clip(m.scrap,'evenodd');
   c.fillStyle='#ffc44aeb';c.fill(m.holes[s-1])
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
 // Work in the same 600-unit square as the cutting surface. The pivot
 // is at the blades. Fit the entire handle between the instructions above
 // and the caption below, with side room inside the mat for edge cuts.
 function scissors(x,y,angle,trim){
  if(trim)return {width:139,angle:97};
  const width=Math.min(156,(Math.min(y,600-y)-3)/.28);
  const pad=.28*width+3;
  const a=angle*Math.PI/180;
  const dy=Math.max((pad-y)/width,Math.min((600-pad-y)/width,Math.sin(a)));
  const tilt=Math.asin(dy);
  const left=Math.cos(a)<0;
  const room=left?x+68:668-x;
  return {width:Math.min(width,room/1.05),angle:(left?Math.PI-tilt:tilt)*180/Math.PI}
 }
 return {steps,prepare,mask,stencil,route,scissors};
})();
