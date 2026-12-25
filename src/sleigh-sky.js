// A little painted North Pole panorama in the same ink, paper and gilt palette
// as the cards. Paint the artwork once on resize; animate only light and snow.
function makeSleighSky(w,h,ratio){
 const u=Math.min(w,h),dpr=Math.min(ratio,2),sx=w*.70,sy=h*.17,r=u*.072;
 const art=document.createElement('canvas');
 art.width=Math.max(1,Math.round(w*dpr));art.height=Math.max(1,Math.round(h*dpr));
 const g=art.getContext('2d');g.scale(art.width/w,art.height/h);
 let seed=251226;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
 function linear(x,y,x2,y2,colors){const p=g.createLinearGradient(x,y,x2,y2);colors.forEach((c,i)=>p.addColorStop(i/(colors.length-1),c));return p}
 function radial(x,y,size,colors){const p=g.createRadialGradient(x,y,0,x,y,size);colors.forEach((c,i)=>p.addColorStop(i/(colors.length-1),c));return p}
 function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()}
 function oval(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);g.fill()}
 function line(points,c,n=1){g.strokeStyle=c;g.lineWidth=n;g.lineCap='round';g.lineJoin='round';g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
 function poly(points,c){g.fillStyle=c;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
 const sky=linear(0,0,0,h,['#081a2a','#12353f','#1b4c4b','#62837d','#aeb7a2']);
 g.fillStyle=sky;g.fillRect(0,0,w,h);
 // Long sweeping aurora washes, laid down as continuous soft veils.
 g.save();g.globalCompositeOperation='screen';
 for(let k=0;k<3;k++){
  for(let i=0;i<Math.ceil(w/2);i++){
   const x=i*2,xx=x/w,yy=h*(.13+k*.025+.055*Math.sin(xx*4.6+1.8+k*.65)+.026*Math.sin(xx*10.3+k*.4));
   const spread=h*(.15+k*.035);
   const p=g.createLinearGradient(0,yy-spread,0,yy+spread*.28);
   p.addColorStop(0,'#3d867600');p.addColorStop(.54,k===1?'#579f9b13':'#7bc9a01e');p.addColorStop(.83,k===0?'#a6dd9a33':'#6cbfa025');p.addColorStop(1,'#96bb8100');
   g.fillStyle=p;g.fillRect(x,yy-spread,2.3,spread*1.28);
  }
 }
 g.restore();
 // A delicate moon with irregular stippled shading rather than circular bands.
 dot(sx,sy,r*3.2,radial(sx,sy,r*3.2,['#f4d2a054','#e8c47b18','#e7c88800']));
 dot(sx,sy,r,radial(sx-r*.25,sy-r*.30,r*1.5,['#fff4d5','#edcf9c','#d9b579']));
 g.save();g.beginPath();g.arc(sx,sy,r,0,Math.PI*2);g.clip();
 for(let i=0;i<960;i++){const a=rand()*6.28,z=Math.sqrt(rand())*r;dot(sx+Math.cos(a)*z,sy+Math.sin(a)*z,r*(.004+.022*rand()),i%3?'#aa866322':'#fff1cd2b')}
 g.restore();
 for(let j=0;j<Math.min(900,w*h/850);j++){
  const x=rand()*w,y=rand()*.67*h,rr=.22+Math.pow(rand(),3)*1.02;
  dot(x,y,rr,rand()<.15?'#f7dca5b3':'#c9ded6a1');
 }
 const bright=[];
 for(let i=0;i<17;i++){const x=w*(.03+rand()*.94),y=h*(.045+rand()*.56);if(Math.hypot(x-sx,y-sy)>r*1.3)bright.push([x,y,.7+rand()*1.8])}
 // Atmospheric ridgelines: irregular serrations, varied snow planes and mist.
 function ridge(base,amp,col1,col2,cap,phase){
  const p=[];const count=32;
  for(let i=-1;i<=count+1;i++){const x=i*w/count,y=base-amp*(.33+.29*Math.sin(i*.57+phase)+.18*Math.sin(i*1.6+phase*2)+rand()*.20);p.push([x,y])}
  poly([...p,[w,h],[0,h]],linear(0,base-amp,0,base+amp,[col1,col2]));
  for(let i=1;i<p.length-3;i++){
   const [x,y]=p[i],height=Math.max(2,(base-y)*.38),n=p[i+1];if(y>base-amp*.30)continue;
   const f=rand()*.6+.4;poly([[x,y],[n[0],n[1]],[n[0]-w/count*.25,n[1]+height*f],[x+w/count*.45,y+height*.9],[x+w/count*.12,y+height*.49]],cap)
  }
  for(let i=0;i<100;i++){const p1=p[1+Math.floor(rand()*(p.length-3))],x=p1[0]+rand()*w/count,y=p1[1]+rand()*amp*.38;line([[x,y],[x+u*.01*rand(),y+u*.01*rand()]],'#d3dbc91a',.7)}
 }
 ridge(h*.765,u*.25,'#647c7c','#2c5155','#b8c9bf7c',.7);
 ridge(h*.82,u*.19,'#3f6664','#264947','#c7d0bd68',2.9);
 function bank(y,bulge,c){g.fillStyle=c;g.beginPath();g.moveTo(-2,y);g.bezierCurveTo(w*.31,y-bulge,w*.68,y+bulge*.46,w+2,y-bulge*.1);g.lineTo(w+2,h+2);g.lineTo(-2,h+2);g.fill()}
 // Etched firs with individual branch sweeps and broken snow highlights.
 function tree(x,y,s,far){
  g.save();g.translate(x,y);g.scale(s/100,s/100);line([[0,0],[-1,-100]],far?'#365a58':'#213a38',far?1.5:2.6);
  for(let j=0;j<15;j++){
   const tip=-97+j*5.9,spread=3+j*1.8,skew=(rand()-.5)*4;
   for(const side of [-1,1]){
    const yy=tip+5+rand()*3,xx=side*spread*(.84+rand()*.3);
    poly([[0,tip-5],[xx*.62,yy-2],[xx,yy+3],[xx*.72,yy+1],[xx*.36,yy+5],[0,yy+2]],far?'#355a56':(j%2?'#153a38':'#1b4941'));
    line([[skew,tip-2],[xx*.44,yy-1],[xx*.91,yy+1]],far?'#9bb6af67':'#d2ded08c',.9+rand()*.9);
   }
  }
  g.restore();
 }
 for(let i=0;i<Math.ceil(w/u*45);i++)tree(rand()*w,h*(.81+rand()*.034),u*(.038+rand()*.086),true);
 bank(h*.823,u*.055,linear(0,h*.81,0,h,['#b4c5bf','#738f8f','#32585f']));
 // A small, warmly lit village below the sleigh; each house is a painted object.
 const windows=[];
 function house(x,y,s,type){
  g.save();g.translate(x,y);g.scale(s/100,s/100);
  const body=type===1?'#805143':type===2?'#374e4b':'#785d48';
  oval(2,3,37,6,'#223a4a48');
  poly([[-28,-36],[24,-36],[24,0],[-28,0]],linear(0,-36,0,0,[body,'#443c39']));
  poly([[24,-36],[37,-43],[37,-5],[24,0]],'#374547');
  poly([[-34,-34],[-2,-68],[30,-35],[37,-43],[10,-76],[-2,-68]],'#182d33');
  poly([[-34,-34],[-2,-68],[30,-35],[20,-37],[-2,-58],[-26,-34]],'#ede3c9');
  poly([[-2,-68],[10,-76],[37,-43],[30,-35],[24,-42],[7,-67]],'#9aaea6');
  for(let z=0;z<5;z++){const v=-28+z*10;line([[v,-30],[v,-3]],'#e8c5a119',1.1)}
  g.fillStyle='#3b3432';g.fillRect(13,-57,6,19);g.fillStyle='#deccaa';g.fillRect(12,-59,8,4);
  for(let j=0;j<5;j++)oval(15-j*j*.40,-63-j*4,2+j*.8,1.7+j*.7,'#d3e0d31e');
  for(const [a,b] of [[-18,-28],[3,-28],[17,-13]]){
   g.fillStyle=radial(a,b,14,['#ffcc7b66','#eab36e00']);g.fillRect(a-14,b-14,28,28);
   g.fillStyle='#efc881';g.fillRect(a-3.5,b-4.3,7,10);line([[a,b-4],[a,b+5]],'#7e6544',.9);line([[a-3,b],[a+3,b]],'#7e6544',.9);
   windows.push([x+a*s/100,y+b*s/100,s*.024]);
  }
  g.fillStyle='#51473c';g.fillRect(-6,-17,12,17);dot(3,-8,1,'#caac71');
  g.restore();
 }
 const villageX=w*.47;
 // A few remote cottages set well behind the central village.
 for(const [dx,dy,z,i] of [[-.39,.004,.052,1],[-.27,-.012,.061,0],[.29,-.006,.054,2],[.38,.01,.063,1]]){
  house(villageX+dx*w,h*.846+dy*u,z*u,i);
 }
 // A fine track around the village and into the foothills.
 g.strokeStyle='#f0ebce86';g.lineWidth=u*.017;g.lineCap='round';g.beginPath();
 g.moveTo(w*.18,h*.897);g.bezierCurveTo(w*.32,h*.852,w*.67,h*.895,w*.82,h*.856);g.stroke();
 // Group the nearby cottages rather than evenly spacing them along the horizon.
 for(const [dx,dy,z,i] of [[-.165,-.004,.084,2],[-.088,.003,.074,1],[.075,-.008,.08,0],[.154,.012,.092,2],[-.016,.016,.105,1]]){
  house(villageX+dx*w,h*.873+dy*u,z*u,i);
 }
 // The little post-office bell tower is the village's focal point.
 const tx=villageX+w*.023,ty=h*.848;g.save();g.translate(tx,ty);g.scale(u*.106/100,u*.106/100);
 poly([[-9,-23],[9,-23],[9,-66],[-9,-66]],linear(-9,-66,9,-23,['#89714e','#665043']));
 poly([[-13,-65],[0,-101],[13,-65]],'#244344');
 poly([[-13,-65],[0,-101],[-4,-83],[-9,-65]],'#dddac4');
 dot(0,-102,2,'#f7da9b');line([[0,-102],[0,-112]],'#d5b77a',1);
 dot(0,-57,4,'#e8d3a0');line([[0,-57],[-2,-59]],'#756650',.8);line([[0,-57],[2,-56]],'#756650',.8);
 g.restore();
 bank(h*.912,u*.029,linear(0,h*.89,0,h,['#c8d6cf','#8eaaa9','#476b72']));
 // Branches frame the illustration without boxing in its flight path.
 for(const side of [0,1])for(let j=0;j<6;j++){const x=(side?1:0)*w+(side?-1:1)*u*(.016+j*.032),y=h*(.98-j*.010),s=u*(.31-j*.035+rand()*.024);tree(x,y,s,false)}
 bank(h*.976,u*.037,linear(0,h*.91,0,h,['#a4bdb7','#50777b']));
 // Paper grain as a repeatable little ink wash. No network assets, no expensive
 // per-frame pixel reads, and both exported movie and web opening render it.
 const grain=document.createElement('canvas');grain.width=128;grain.height=128;
 const gg=grain.getContext('2d'),img=gg.createImageData(128,128);
 for(let i=0;i<img.data.length;i+=4){const q=rand(),v=q>.48?244:19;img.data[i]=v;img.data[i+1]=q>.48?221:37;img.data[i+2]=q>.48?174:39;img.data[i+3]=Math.floor(rand()*11)}
 gg.putImageData(img,0,0);g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,w,h);
 g.fillStyle=radial(w*.5,h*.48,Math.max(w,h)*.69,['#071b2900','#071b2900','#071b295c']);g.fillRect(0,0,w,h);
 return function paintSky(ctx,t){
  ctx.save();ctx.drawImage(art,0,0,w,h);const opacity=ctx.globalAlpha;
  windows.forEach(([x,y,z],i)=>{ctx.globalAlpha=opacity*(.22+.22*Math.sin(t*9+i*1.9));ctx.fillStyle='#fff3b9';ctx.beginPath();ctx.arc(x,y,z,0,2*Math.PI);ctx.fill()});
  bright.forEach(([x,y,z],i)=>{ctx.globalAlpha=opacity*(.25+.5*Math.abs(Math.sin(t*7+i*2)));ctx.strokeStyle='#f6e1aa';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(x-z,y);ctx.lineTo(x+z,y);ctx.moveTo(x,y-z*1.7);ctx.lineTo(x,y+z*1.7);ctx.stroke()});
  ctx.restore();
 };
}
