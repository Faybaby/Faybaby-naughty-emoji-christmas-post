const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const s=fs.readFileSync('src/app.js','utf8');
const {bounds,place}=vm.runInNewContext(s.slice(s.indexOf('function foldArtBounds'),s.indexOf('function fitFoldIllustration'))+';({bounds:foldArtBounds,place:foldArtPlacement})');
for(const [name,ink,paper,ratio] of [
 ['right subject',[65,4,99,94],[252,251,247,255],1.5],
 ['tall',[30,5,70,95],[255,255,255,255],.55],
 ['wide full',[0,0,99,99],[216,208,200,255],2.4],
 ['transparent',[14,30,84,64],[0,0,0,0],1],
 ['blank',null,[255,255,255,255],1]
]){
 const rgba=new Uint8Array(100*100*4);
 for(let y=0;y<100;y++)for(let x=0;x<100;x++)rgba.set(ink&&x>=ink[0]&&x<=ink[2]&&y>=ink[1]&&y<=ink[3]?[170,64,44,255]:paper,(y*100+x)*4);
 const b=bounds(rgba,100,100),p=place(b,ratio),h=p.width*.75/ratio;
 if(ink){a(b[0]<=ink[0]/100&&b[1]<=ink[1]/100);a(b[2]>ink[2]/100&&b[3]>ink[3]/100)}
 a(p.left+b[0]*p.width>=.049);a(p.left+b[2]*p.width<=.951);
 a(p.top+b[1]*h>=.039);a(p.top+b[3]*h<=.921);
 if(name==='right subject')a(p.width>1.2);
 if(name==='blank'||name==='wide full')a.equal(b.join(','),'0,0,1,1');
}
console.log('PASS A-fold placement: off-center, portrait, whole scene, transparent, and blank.');
