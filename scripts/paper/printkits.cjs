#!/usr/bin/env node
/* Run "node scripts/paper/printkits.cjs". Requires @napi-rs/canvas, Python 3 + reportlab.
   PDFs and SVGs are vectors. No model is fetched or traced from a thumbnail. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const {Path2D,createCanvas,PathOp,DOMMatrix}=require('@napi-rs/canvas');
const studio=path.resolve(__dirname,'../../public/spring-paper/studio'), out=path.resolve(__dirname,'../../public/spring-paper/print');
fs.mkdirSync(out,{recursive:true});
const scope={window:{}};
const scripts=['v2-garden','v2-rabbit','v2-koi','v2-bloom','v3-motifs'];
if(fs.existsSync(path.join(studio,'festival.js')))scripts.push('festival');
for(const s of scripts)vm.runInNewContext(fs.readFileSync(path.join(studio,s+'.js'),'utf8'),scope);
const {foldGarden,foldRabbit,foldKoi,foldBloom,foldSpecial,foldFestival=[]}=scope.window;
const patterns=[foldGarden[0],foldBloom[0],foldRabbit[0],foldRabbit[1],foldGarden[1],foldKoi,foldGarden[2],foldBloom[1],...foldSpecial,...foldFestival];
const labels=[
 ['butterfly','Spring Butterfly'],['plum','Plum Blossom'],['rabbit','Jade Rabbit'],['lantern','Red Lantern'],
 ['happiness','Double Happiness'],['koi','Lucky Koi'],['hearts','Joined Hearts'],['snow','Snowflake'],
 ['lotus','Lotus Flower'],['wings','Butterfly Dance'],['goat','Year of the Goat'],['fu','Good Fortune'],
 ['peony','Peony Blossom'],['window','Window Flower']
];
const fix=d=>d.replace(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi,n=>String(Math.round(Number(n)*1000)/1000));
const normalize=d=>fix(new Path2D(d).toSVGString());
const paths=patterns.map((model,index)=>{
 const [key,title]=labels[index],n=model.n||([1,6,7,8,9].includes(index)?4:2);
 assert([2,4].includes(n));
 const outline=normalize(model.outline),cuts=model.cuts.map(c=>normalize(c.d)),gold=(model.sealPaths||[]).map(normalize);
 const panel=outline+(n===4?' L300 300 Z':' Z');
 const mats=[];for(const x of [1,-1])for(const y of n===4?[1,-1]:[1])mats.push(new DOMMatrix([x,0,0,y,x===1?0:600,y===1?0:600]));
 // Weld the uncut panels first so that digital cutters don't slice the creases.
 const art=new Path2D(),check=createCanvas(1200,1200).getContext('2d');
 check.scale(2,2);
 const outlineUnion=new Path2D();
 const apply=(d,mat,op)=>{
   const sub=new Path2D();sub.addPath(new Path2D(d),mat);
   art.op(sub,op);
   if(op===PathOp.Union)outlineUnion.addPath(sub);else check.fill(sub);
 };
 for(const mat of mats)apply(panel,mat,PathOp.Union);
 check.fill(outlineUnion);check.globalCompositeOperation='destination-out';
 for(const mat of mats)for(const hole of cuts)apply(hole,mat,PathOp.Difference);
 const screen=check.getImageData(0,0,1200,1200).data;
 const expanded=fix(art.toSVGString());
 assert.equal(expanded.match(/M/g).length,expanded.match(/Z/g).length);
 assert(!/NaN|Infinity/.test(expanded));
 const vectorArt=new Path2D(expanded);
 check.globalCompositeOperation='source-over';check.clearRect(0,0,600,600);
 check.fill(vectorArt,'evenodd');
 const svgImage=check.getImageData(0,0,1200,1200).data;
 let difference=0,area=0;
 for(let j=3;j<screen.length;j+=4){difference+=Math.abs(screen[j]-svgImage[j]);area+=screen[j]}
 assert(area>0&&difference/area<.006,`${key} has an SVG mismatch (${difference/area})`);
 const extra=gold.length?'<g id="gold-fu-ink" fill="#ffda85" fill-rule="evenodd">'+gold.map(d=>'<path d="'+d+'"/>').join('')+'</g>':'';
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="180mm" height="180mm" viewBox="0 0 600 600">
<title>${title} | Chinese paper cutting</title>
<desc>Full-size unfolded artwork. Cut the red layer on a flat sheet.${gold.length?' The gold Fu layer is for ink only. Hide that layer before cutting.':''}</desc>
<path id="paper-cut" fill="#c4251b" fill-rule="evenodd" d="${expanded}"/>
${extra}</svg>\n`;
 fs.writeFileSync(path.join(out,key+'.svg'),svg);
 const tile=createCanvas(600,600),ctx=tile.getContext('2d');
 ctx.translate(30,30);ctx.scale(.9,.9);
 ctx.save();ctx.clip(vectorArt,'evenodd');
 const ground=ctx.createLinearGradient(115,0,478,610);
 for(const [t,col] of [[0,'#ec4831'],[.36,'#d52719'],[.71,'#c71e13'],[1,'#9d1511']])ground.addColorStop(t,col);
 ctx.fillStyle=ground;ctx.fillRect(0,0,600,600);
 let seed=6253;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let j=0;j<2650;j++){
   ctx.fillStyle=j%11?'#ffe0aa22':'#ffe5a284';
   ctx.beginPath();let x=random()*600,y=random()*600,r=.3+random()**4*1.05;
   ctx.moveTo(x-r,y);ctx.lineTo(x,y-r*.45);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.closePath();ctx.fill();
 }
 for(let j=0;j<n/2;j++){
   ctx.save();ctx.translate(300,300);ctx.rotate(Math.PI/2*j);
   let l=ctx.createLinearGradient(-18,0,23,0);
   for(const [t,c] of [[0,'#ffc48700'],[.435,'#ffd3a932'],[.445,'#64060033'],[1,'#77000000']])l.addColorStop(t,c);
   ctx.fillStyle=l;ctx.fillRect(-18,-304,41,608);ctx.restore();
 }
 ctx.restore();
 ctx.fillStyle='#ffda85';for(const ink of gold)ctx.fill(new Path2D(ink),'evenodd');
 fs.writeFileSync(path.join(out,key+'.webp'),tile.toBuffer('image/webp',89));
 return {key,title,index,n,outline,panel,cuts,gold,expanded,delta:+(100*difference/area).toFixed(3)};
});
// Keep reproducible metadata tied to the print edition rather than a tool default.
const sourceFiles=[__filename,path.join(__dirname,'printkits.py'),...scripts.map(s=>path.join(studio,s+'.js'))];
const sourceDate=Math.floor(Math.max(...sourceFiles.map(p=>fs.statSync(p).mtimeMs))/1000);
const env={SOURCE_DATE_EPOCH:String(sourceDate),...process.env};
const pdf=spawnSync(process.env.PYTHON||'python3',[path.join(__dirname,'printkits.py'),out],{env,encoding:'utf8',input:JSON.stringify(paths)});
if(pdf.error)throw pdf.error;
if(pdf.status!==0)throw Error(pdf.stderr);
for(const p of paths)console.log(p.key,p.n+' layers',p.cuts.length+1+' guides',p.delta+'% SVG coverage deviation');
console.log(paths.length+' patterns, '+paths.length*4+' files in '+out);
