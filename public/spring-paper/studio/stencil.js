'use strict';
// Common coordinates for freehand scissors, the paper studio and the window.
const colors=['#cc261b','#ec6429','#cd8d20','#207466','#29548d','#873351','#df795e','#8062a3'];
function symmetry(c,n,fn){
 for(let k=0;k<n;k++){c.save();c.translate(300,300);c.rotate(Math.floor(k/2)*4*Math.PI/n);if(k%2)c.scale(-1,1);c.translate(-300,-300);fn();c.restore()}
}
function mask(c,a){
 if(a.s===0){c.beginPath();c.arc(300,300,282,0,Math.PI*2);c.fill()}else c.fillRect(32,32,536,536);
 c.globalCompositeOperation='destination-out';
 c.lineCap='round';c.lineJoin='round';c.lineWidth=7;
 for(let points of a.p){
  const d=new Path2D();
  if(points.length<3)d.arc(points[0][0],points[0][1],10,0,Math.PI*2);
  else{points.forEach(([x,y],j)=>j?d.lineTo(x,y):d.moveTo(x,y));d.closePath()}
  symmetry(c,a.n,()=>{c.fill(d);c.stroke(d)});
 }
}
