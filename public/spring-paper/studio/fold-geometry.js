'use strict';
// Shared 1200px sheet and hinged panels for both the editor and the card reader.
const radians=a=>a*Math.PI/180;
function view(deg){
 return ({360:[0,0,.957],180:[-150,0,.968],120:[-150,75,1.21],90:[-150,150,1.7],60:[-130,150,1.6],45:[-150,150,1.67]})[deg]
}
function clipped(dst,source,start,end){
 const c=dst.getContext('2d');c.clearRect(0,0,1200,1200);c.save();
 if(end-start<360){
  c.beginPath();c.moveTo(600,600);c.arc(600,600,920,radians(start-90),radians(end-90));c.closePath();c.clip()
 }
 c.drawImage(source,0,0);c.restore();
}
