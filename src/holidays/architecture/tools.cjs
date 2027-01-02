'use strict';
// All sizes are in the same 600-unit square used by the live paper.
// An opening meeting the crease is one open cut. Every other opening
// closes on the folded half, leaving a bridge to the next opening.
const tools=require('../folds/tools.cjs');
const {row}=tools;
const f=n=>Math.round(n*10)/10;
const box=(x,y,w,h)=>'M'+f(x)+' '+f(y)+'H'+f(x+w)+'V'+f(y+h)+'H'+f(x)+'Z';
const bar=(y,w,h)=>'M300 '+f(y)+'H'+f(300+w)+'V'+f(y+h)+'H300';
const slots=(x,y,w,h,n,dx)=>row(n,i=>box(x+i*dx,y,w,h));
const pointed=(x,y,w,h)=>'M'+x+' '+y+'q'+f(w/2)+' '+f(w*.39)+' '+f(w/2)+' '+f(w*.8)+'V'+f(y+h)+'H'+f(x-w/2)+'V'+f(y+w*.8)+'Q'+f(x-w/2)+' '+f(y+w*.39)+' '+x+' '+y+'Z';
const arch=(x,y,w,h)=>'M'+f(x-w/2)+' '+f(y+w/2)+'Q'+f(x-w/2)+' '+f(y)+' '+f(x)+' '+f(y)+'Q'+f(x+w/2)+' '+f(y)+' '+f(x+w/2)+' '+f(y+w/2)+'V'+f(y+h)+'H'+f(x-w/2)+'Z';
const arcade=(x,y,w,h,n,dx,fn=arch)=>row(n,i=>fn(x+i*dx,y,w,h));
const vault=(y,w,h,r=w)=>'M300 '+y+' Q'+(300+w)+' '+y+' '+(300+w)+' '+(y+r)+' V'+(y+h)+' H300';
const ogee=(y,w,h)=>'M300 '+y+' Q'+(300+w)+' '+(y+w*.6)+' '+(300+w)+' '+(y+w*1.2)+' V'+(y+h)+' H300';
const disk=(y,r)=>'M300 '+(y-r)+' C'+f(300+r*1.3333)+' '+(y-r)+' '+f(300+r*1.3333)+' '+(y+r)+' 300 '+(y+r);
function cut(en,zh,first,...more){
 const [guide,...lace]=[first,...more].flat(Infinity);
 return tools.cut(en,zh,guide,...lace)
}
module.exports={...tools,cut,f,box,bar,slots,arch,pointed,arcade,vault,ogee,disk};
