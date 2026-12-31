'use strict';
const fs=require('node:fs');
const {path,line,oval,dot,box,group,shift,turn,fade,loop,both,wheel,spark,cream,milk,ink,berry,leaf,brass,glint,bloom,petal,twig,cloud,gradients,n}=require('./ink.cjs');
const titles=require('./titles.json');
const names=require('./names.cjs');
const palettes={
 // paper, ink, foil, horizon, neighboring ink
 meadow:['#bde1d0','#1c5545','#b36937','#fff1c6','#205349'],
 midnight:['#113457','#ffe6a7','#dd944e','#336384','#153956'],
 rose:['#ffdfd3','#9b203a','#bc643b','#fff5d6','#80273a'],
 slate:['#c6d8db','#1b3e56','#926043','#fff0c8','#294d63'],
 indigo:['#1f294d','#ffebb1','#dda365','#564477','#282443'],
 lagoon:['#156361','#ffebb2','#edb653','#309080','#154240'],
 saffron:['#f6c66d','#742d22','#b65729','#feedbd','#653333'],
 mist:['#dde6eb','#203c50','#926e45','#fff1d6','#284760'],
 plum:['#402044','#fff1c3','#f9b75c','#8a4467','#4b214b'],
 violet:['#e1d7ed','#552947','#925476','#fff0df','#623a66'],
 red:['#982936','#ffedb1','#f6ba68','#bf4a3e','#7d2838'],
 emerald:['#104435','#ffecbe','#dfa95d','#337656','#144a41'],
 sage:['#e0e8c7','#284f3e','#94613c','#fff6d4','#315645'],
 berry:['#9d295b','#fff3cc','#f8bc6e','#d9546a','#8a2347'],
 peach:['#fde1bf','#7b382e','#ab582e','#fff3dd','#84382c'],
 navy:['#123a55','#fff3ce','#f3ae64','#305b72','#233854'],
 sky:['#aecee4','#193f56','#9b4b33','#fff1d5','#295670'],
 pumpkin:['#f4c296','#77331e','#a4542f','#ffebbf','#843321']
};
const sans='Georgia,Times New Roman,serif';
const dark=key=>palettes[key][1][1]==='f';
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const secondary={meadow:'indigo',rose:'red',mist:'navy',sage:'lagoon',sky:'indigo',saffron:'emerald',pumpkin:'red',peach:'plum',violet:'plum',slate:'navy',midnight:'mist',navy:'sky',indigo:'violet',red:'peach',lagoon:'sage',emerald:'sage',berry:'rose',plum:'peach'};
function script(title,y,width,height,tint,back){
 const shape=titles[title];
 if(!shape)throw new Error('Run scripts/holiday-titles.py for '+title);
 const [[x1,y1,x2,y2],d]=shape,scale=Math.min(width/(x2-x1),height/(y2-y1));
 const attrs='transform="translate(240 '+y+') scale('+scale.toFixed(5)+') translate('+n(-(x1+x2)/2)+' '+n(-(y1+y2)/2)+')"';
 const letters=path(d,tint,tint,5);
 return fade(.32,shift(group(path(d,back),attrs),0,2))+group(letters,attrs);
}
function lead(word,y,fill,rule){
 const text=word.toUpperCase(),size=Math.min(21,(y===79?268:343)/(.98*text.length)),tracking=Math.min(6,size*.22);
 const w=text.length*(.75*size+tracking);
 const textArt='<text x="'+(240+tracking/2)+'" y="'+y+'" text-anchor="middle" fill="'+fill+'" font-weight="bold" font-family="'+sans+'" font-size="'+size+'" letter-spacing="'+tracking+'">'+esc(text)+'</text>';
 return textArt+both(k=>spark(240+k*Math.min(185,w/2+19),y-size*.35,6,rule));
}
function heading(festival,colors,v){
 const [,tint,foil]=colors;
 const [small,hand]=festival.lettering.split('/');
 const y=v===1?462:v===0?55:79;
 return lead(small,y,tint,foil)+script(hand,y+(v===2?57:66),v===2?323:388,v===1?92:v===2?86:104,tint,foil);
}
// A single tile keeps the moving artwork independent of paper texture.
const grain=fs.readFileSync(__dirname+'/grain.png').toString('base64');
const texture='<pattern id="grain" width="72" height="72" patternUnits="userSpaceOnUse"><image width="72" height="72" href="data:image/png;base64,'+grain+'"/></pattern>';
function easing(colors){
 return '<linearGradient id="wash" x1=".15" y1="0" x2=".36" y2="1"><stop stop-color="'+colors[0]+'"/><stop offset="1" stop-color="'+colors[3]+'"/></linearGradient>';
}
function border(shade){
 const corner=group(line('M22 60V28Q28 28 28 22H60M17 33Q34 34 34 17',shade,1.4)+dot(35,35,2.2,shade)+spark(45,45,5,shade));
 return box(14,14,452,612,7,'none',shade,1.7)+box(19,19,442,602,4,'none',shade,.65)
  +corner+shift(corner,480,0,-1,0,1)+shift(corner,480,640,-1,0,-1)+shift(corner,0,640,1,0,-1);
}
const garden=new Set(['bunny','groundhog','poppies','salmon','riverCanyon','dove','palms','oak','moonRabbit','jet','prideRainbow','bee','sailboat','porch','schoolhouse','whiteBook','twinLights']);
function scenic(p,night,nature){
 const foothills=path('M0 504Q120 428 251 499T480 483V640H0Z',night?'#578095':'#aec78e')+path('M0 475Q117 481 188 527Q385 461 480 546V640H0Z',night?'#355569':'#79a381')+path('M0 546Q91 516 228 561Q392 516 480 507V640H0Z',night?'#193649':'#52816c')+
 fade(.45,loop(17,i=>line('M'+(i*32-35)+' '+(580+(i%3)*13)+'l15 -4m-7 2l5 3',cream,1.5)));
 const rays=fade(.19,shift(wheel(48,i=>path('M-1 -117L-3 -'+(175+i%3*14)+'L2 -114Z',p[2])),240,366));
 return box(0,0,480,640,0,'~wash')+(nature?foothills:rays)+
 (!night&&nature?fade(.64,cloud(32,208,1.5,milk)+cloud(432,260,1.4,milk)+cloud(109,300,.6,milk)):'')+
 loop(31,i=>{
  const x=(i*137+33)%420+30,y=(i*69+81)%392+173;
  if(x>80&&x<402&&y>217&&y<501)return '';
  return fade(.56,(i%4?dot(x,y,1.2+i%3*.48,night?cream:p[2]):spark(x,y,6+i%5,night?cream:p[2])));
 })+both(k=>shift(twig(0,0,1,8,night?'#497462':'#336555',night?'#82a875':'#80a168')+
  twig(26,-20,.8,50,night?'#71946b':'#456d4b',night?'#ced58c':'#79a860')+
  bloom(-4,-43,1.2,night?p[2]:milk)+bloom(25,-25,1.04,'#e8996b')+bloom(5,-84,.65,cream),240+159*k,628,k*.98,0,.98))+
 shift(both(k=>shift(line('M15 0H74',nature?cream:p[2],1.4)+dot(81,0,2,nature?cream:p[2]),0,0,k,0,1))+spark(0,0,9,nature?cream:p[2],4,.43),240,593)+
 border(nature&&!night?'#fff2c7':p[2]);
}
function cameo(p,night){
 return box(0,0,480,640,0,'~wash')+border(p[2])+
  shift(wheel(52,i=>line('M0 -'+(176+i%2*6)+'V-'+(i%4?191:203),p[2],1.4)),240,236)+
  dot(240,236,172,'none',p[2],1.3)+dot(240,236,166,'none',p[2],.68)+
  both(k=>shift(twig(0,0,.89,19,night?'#bbad6d':'#427065',night?'#87a679':'#789157')+
   twig(-5,12,.74,-24,night?'#bba25d':'#437467',night?'#b2c998':'#688e74')+bloom(-3,-30,.94,p[1],p[2]),240+k*182,431,k,0,1))+
  both(k=>shift(glint(0,0,10)+spark(-27,-20,7,p[2])+dot(26,14,2,p[2]),240+k*149,82,k,0,1))+
  shift(line('M-64 0H-10M10 0H64',p[2],1.3)+spark(0,0,7,p[2]),240,597);
}
function keepsake(p){
 return box(0,0,480,640,0,p[0])+
 fade(.145,loop(14,i=>box(i*36,0,15,640,0,cream))+loop(18,i=>box(0,i*36,480,15,0,cream)))+
 box(29,29,422,582,120,'#fff3d9',p[2],2)+box(36,36,408,568,115,'none',p[2],1.25)+
 loop(4,i=>{
  const k=i%2?1:-1,l=i>1?1:-1;
  return shift(twig(-9,3,.5,-12,leaf,'#688c61')+twig(0,5,.51,81,leaf,'#809661')+bloom(0,0,1.64,'#dc765b')+bloom(25,9,.7,cream)+bloom(8,-33,.88,milk),240+k*182,320+l*261,k,0,l);
 })+fade(.83,both(k=>shift(twig(0,0,.75,25,leaf,'#8eab7d')+bloom(1,-32,.92,'#f89174')+
   bloom(16,-68,.72,'#e1a43c'),240+k*123,539,k,0,1)))+
 shift(line('M-50 0Q-20 -16 -8 0M8 0Q20 -16 50 0',p[2],1.35)+spark(0,0,7,p[2]),240,568);
}
function svg(content,desc,colors,cut=false){
 const defs=gradients().replace(/<(linear|radial)Gradient id="([^"]+)"[^>]*>.*?<\/\1Gradient>/g,(all,tag,id)=>content.includes('url(#'+id+')')?all:'');
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+(cut?'-192 -192 384 384':'0 0 480 640')+'" width="'+(cut?1152:960)+'" height="'+(cut?1152:1280)+'" fill="none" stroke-linecap="round" stroke-linejoin="round"><title>'+esc(desc)+'</title><defs>'+defs+(cut?'':texture+easing(colors))+'</defs>'+content+
  (cut?'':'<rect width="480" height="640" fill="url(#grain)" opacity=".28" style="mix-blend-mode:soft-light" pointer-events="none"/><rect width="480" height="640" fill="url(#grain)" opacity=".13" style="mix-blend-mode:multiply" pointer-events="none"/>')+'</svg>';
}
function render(event,number,drawing){
 const key=event.motifs[number],scheme=event.palette;
 const pigment=number===1?secondary[scheme]:scheme,p=palettes[pigment];
 if(!p)throw new Error('No palette '+scheme);
 const art=drawing(key);
 const colors=number===2?[p[0],p[4],dark(scheme)?'#ad7341':p[2],p[3]]:p;
 const backdrop=number===0?scenic(colors,dark(pigment),garden.has(key)):number===1?cameo(colors,dark(pigment)):keepsake(colors);
 const illustration=shift(art,240,[372,236,365][number],[1.14,.94,1.06][number]);
 const label=event.en+' — '+names[key][0];
 return {card:svg(backdrop+illustration+heading(event,colors,number),label,colors),cut:svg(art,label,colors,true)};
}
const vectorAsset=(e,i,cut=false)=>'/holiday-art/'+e.id+'-'+(i+1)+(cut?'-cut':'')+'.svg';
// A new cover keeps the old motif index in favourites and shared messages.
// Retain both the original public vector URL and the transparent download.
const painted=new Set(['clock','calendar','cork','loveMail','shamrock','fish','bunny','lily','chick',
 'carnations','fireworks','jackLantern','blackCat','hauntedHouse','pumpkinPie',
 'mask','lovebirds','heartBox','globe','sailboat','diya','rangoli','toran','hanukkiah','teacup','nest','jackBox','moustache']);
function asset(e,i,cut=false){
 return !cut&&painted.has(e.motifs[i])?'/holiday-art/'+e.id+'-'+(i+1)+'.webp':vectorAsset(e,i,cut);
}
// Use a small proof on shelves. The src remains the canonical, print-size
// asset for editing, downloads, image search and older clients.
function proof(src){
 return src.startsWith('/holiday-art/')&&src.endsWith('.webp')
  ?' srcset="'+src.replace('/holiday-art/','/holiday-thumbs/')+'"':'';
}
function write(output,pages,paint){
 fs.mkdirSync(output+'holiday-art',{recursive:true});
 for(const e of pages){
  e.motifs.forEach((motif,i)=>{
   const {card,cut}=render(e,i,paint);
   fs.writeFileSync(output+vectorAsset(e,i).slice(1),card);
   fs.writeFileSync(output+asset(e,i,true).slice(1),cut);
  });
 }
}
module.exports={write,render,asset,vectorAsset,painted,proof,palettes};
