// One uneven hand-torn edge shared by the studio and its cover proofs.
// Export at build time. The texture does not jitter between renders.
function deckle(){
 let seed=737;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const anchors=[[.6,20],[2,8],[7,6],[10,2],[19,3],[25,1],[40,4],[53,1],[62,3],[78,1],[91,3],[96,8],[99,16],[97,35],[99,49],[97,62],[99,78],[95,93],[78,98],[64,96],[52,98],[40,96],[28,99],[12,95],[6,97],[3,88],[4,82],[.7,73],[3,62],[1,50],[2,44],[.6,37],[2,28]];
 const points=[];
 function line([x,y],[u,v]){
  if(Math.hypot(u-x,v-y)<1.25){
   points.push(x.toFixed(2)+'% '+y.toFixed(2)+'%');
   return
  }
  const r=.24*(rand()-.5),mid=[(x+u)/2+r*(v-y),(v+y)/2-r*(u-x)];
  line([x,y],mid);line(mid,[u,v])
 }
 anchors.forEach((p,i)=>line(p,anchors[(i+1)%anchors.length]));
 return 'polygon('+points.join(',')+')'
}
module.exports={deckle};
