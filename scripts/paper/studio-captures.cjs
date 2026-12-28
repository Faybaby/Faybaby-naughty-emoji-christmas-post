// npm dependency @napi-rs/canvas. Run with node scripts/paper/studio-captures.cjs
// Render the game's native canvas layers. SVG guides, the envelope's clipped
// CSS polygons and textured stage are composited for a cropped, text-free guide.
const base=require('node:path').join(__dirname,'..','..','public','spring-paper','studio');
process.chdir(base);
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),lib=require('@napi-rs/canvas');
let clock=1,queue=new Map(),id=0;
function schedule(cb,delay=0){queue.set(++id,{cb,at:clock+delay});return id}
function tick(ms=250){let end=clock+ms;for(let j=0;j<5000;j++){const next=[...queue].sort((a,b)=>a[1].at-b[1].at)[0];if(!next||next[1].at>end)break;const [id,entry]=next;clock=entry.at;queue.delete(id);entry.cb(clock)}clock=end}
const els=new Map();
class Tokens extends Set{remove(...args){args.forEach(a=>this.delete(a))}contains(a){return this.has(a)}toggle(a,on){on??=!this.has(a);on?this.add(a):this.delete(a);return on}}
const nop=()=>{};
function build(type='div'){
 const el=type==='canvas'?lib.createCanvas(1200,1200):{};
 const style={setProperty(k,v){this[k]=v},removeProperty(k){delete this[k]}};
 Object.assign(el,{style,dataset:{},classList:new Tokens,children:[],attrs:{},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},setPointerCapture:nop,isConnected:true,hidden:false,open:false,showModal(){this.open=true},focus:nop,close(){this.open=false},addEventListener:nop,append(...nodes){for(const n of nodes){n.parentElement=this;this.children.push(n)}},prepend(n){this.children.unshift(n);n.parentElement=this},replaceChildren(...n){this.children=n},remove(){this.isConnected=false;this.parentElement?.children.splice(this.parentElement.children.indexOf(this),1)},querySelector(q){return this.children.find(x=>x.className&&q.includes(x.className))||null},getBoundingClientRect(){return {x:0,y:0,left:0,top:0,width:300,height:300}},animate(){return {cancel:nop}},title:'',value:'',innerHTML:''});
 return el;
}
function $(q){
 if(!els.has(q))els.set(q,build(['#art','#gift','#stationery','#preview','#giftStill','#giftLeaf','#flap'].includes(q)?'canvas':'div'));
 return els.get(q)
}
$('.letter').append($('#imprint'));
const document={createElement:build,querySelector:$,querySelectorAll:()=>[],createTextNode:text=>({text}),body:build(),documentElement:build(),addEventListener:nop};
const ctx={document,console,DOMMatrix:lib.DOMMatrix,Path2D:lib.Path2D,setTimeout:schedule,clearTimeout:n=>queue.delete(n),requestAnimationFrame:fn=>schedule(fn,130),cancelAnimationFrame:n=>queue.delete(n),performance:{now:()=>clock},devicePixelRatio:1,location:{hash:'',origin:'https://example.test',pathname:'/chinese-new-year-cards/'},matchMedia:()=>({matches:false}),addEventListener:nop,atob,btoa,assert,TextEncoder,TextDecoder,window:null};
ctx.window=ctx;ctx.parent=ctx;vm.createContext(ctx);
for(const name of ['folk','butterfly','motifs','postcard','v2-garden','v2-bloom','v2-koi','v2-rabbit','v3-motifs','festival','game','live-paper','unfold','ceremony','gifts']){
 const f=name+'.js';if(fs.existsSync(f))vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f})
}
const run=js=>vm.runInContext(js,ctx);
run('sound=false');
const {Path2D,createCanvas,loadImage}=lib,src=fs.readFileSync('index.html','utf8');
const style=fs.readFileSync('style.css','utf8');
const grain=run('grain'),PI=Math.PI;
const samples=Object.create(null);
const msg='May a little good news find you every day this spring.';
const example=i=>({v:2,c:0,i,s:run('patterns['+i+'].paths.length'),seal:1,en:true,to:'You',from:'Paper Bloom',msg});
assert.equal(run('patterns.length'),14);
assert.equal(example(1).s,7);
const line=$('#line');
// Supply virtual SVG length APIs from the actual guide path in the game.
let points=[],len=0;
function xyAt(frac){
 const lineD=line.attrs.d;
 if(frac<.000001){const [x,y]=lineD.match(/-?[\d.]+/g).slice(0,2).map(Number);return {x,y}}
 const [x,y]=new Path2D(lineD).trim(0,Math.min(.999999,frac)).toSVGString().match(/-?[\d.]+/g).slice(-2).map(Number);
 return {x,y}
}
line.getTotalLength=()=>{
 len=0;points=[xyAt(0)];
 for(let j=1;j<=600;j++){
  const p=xyAt(j/600),q=points.at(-1);len+=Math.hypot(p.x-q.x,p.y-q.y);points.push(p)
 }
 return len
};
line.getPointAtLength=s=>xyAt(s/len);
function plain(g){
 const grad=g.createRadialGradient(180,150,0,180,150,630);
 grad.addColorStop(0,'#fffef2');grad.addColorStop(.77,'#fff8e4');grad.addColorStop(1,'#f6e7c9');
 g.fillStyle=grad;g.fillRect(0,0,600,600);
 g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,600,600)
}
function shade(g,b=9,x=3,y=7){g.shadowColor='#7d2b1259';g.shadowOffsetX=x;g.shadowOffsetY=y;g.shadowBlur=b}
function paperLayer(g,art,deg,width=450,cx=300,cy=300){
 const [dx,dy,z]=run('view('+deg+')');
 g.save();g.translate(cx,cy);g.scale(z*width/600,z*width/600);g.translate(dx-300,dy-300);
 shade(g);
 g.drawImage(art,0,0,600,600);g.restore()
}
function stroke(g,d,ink,size,dashes=[]){
 g.save();g.strokeStyle=ink;g.setLineDash(dashes);
 g.lineWidth=size;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(d));g.restore()
}
function circle(g,x,y,r,ink,edge,width=1){
 g.save();g.fillStyle=ink;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill();
 if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke()}g.restore()
}
function svgAsset(name,w,h){
 const xml=fs.readFileSync(name+'.svg','utf8').replace(/<svg\b[^>]*>/,v=>v.replace(/ (width|height)="[^"]+"/g,'').replace('>', ' width="'+w+'" height="'+h+'">'));
 const ready=name==='mark'?xml.replace('<svg ','<svg xmlns:xlink="http://www.w3.org/1999/xlink" ').replaceAll('href="','xlink:href="'):xml;
 return loadImage(Buffer.from(ready))
}
function rule(selector,attr){
 const s=style.split('\n').find(line=>line.startsWith(selector+'{'));
 assert(s);return s.split(attr+':')[1].split(/[;}]/)[0]
}
function envelope(g,mark,emboss){
 const width=475,height=width/parseFloat(rule('#envelope','aspect-ratio'));
 g.save();g.translate(300,291);g.rotate(-2.7*PI/180);g.translate(-width/2,-height/2);
 g.beginPath();g.roundRect(0,0,width,height,7);g.fillStyle='#891306';shade(g,29,0,18);g.fill();
 g.clip();g.shadowColor='transparent';
 for(const ruleName of ['.envface','#envelope:after','.flap']){
  const mask=rule(ruleName,'clip-path').slice(8,-1);
  g.save();g.beginPath();
  mask.split(',').forEach((p,k)=>{
   const [x,y]=p.trim().split(' ').map(v=>parseFloat(v)/100);
   g[k?'lineTo':'moveTo'](x*width,y*height)
  });g.closePath();g.clip();
  const [a,b]=rule(ruleName,'background').match(/#[0-9a-f]{6}/ig);
  const grad=ruleName==='.flap'?g.createLinearGradient(0,0,0,height):ruleName==='.envface'?g.createLinearGradient(0,0,width,0):g.createLinearGradient(0,height,60,0);
  grad.addColorStop(0,a);grad.addColorStop(1,b);g.fillStyle=grad;g.fillRect(0,0,width,height);
  if(ruleName==='.flap')for(let x=0;x<width;x+=42)for(let y=0;y<height;y+=42)g.drawImage(emboss,x,y,42,42);
  g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,width,height);g.restore()
 }
 const wax=width*.17/2,cx=width/2,cy=height*.43+wax;
 const gold=g.createLinearGradient(cx-wax,cy-wax,cx+wax,cy+wax);gold.addColorStop(0,'#fff0a5');gold.addColorStop(1,'#d68d35');
 g.save();shade(g,8,0,4);circle(g,cx,cy,wax,gold,'#c0882d',1.5);g.restore();
 circle(g,cx,cy,wax-3,'transparent','#c0882d',1.5);
 const d=(wax*2-8)*.86;g.drawImage(mark,cx-d/2,cy-d/2,d,d);
 g.font='bold 24px Georgia,serif';g.textAlign='center';g.textBaseline='bottom';g.fillStyle='#ffebba';
 g.fillText($('#envname').textContent,cx,height*.90);
 g.restore()
}
async function generate(){
 fs.mkdirSync('../steps',{recursive:true});
 const [shears,mark,emboss]=await Promise.all([svgAsset('shears',600,320),svgAsset('mark',200,200),svgAsset('emboss',84,84)]);
 const cornerXML=$('.frame').innerHTML.match(/<svg[\s\S]*?<\/svg>/)[0].replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="124" height="124" ');
 const corner=await loadImage(Buffer.from(cornerXML));
 function stage(name,border=true){
  const tile=samples[name]=createCanvas(600,600),g=tile.getContext('2d');plain(g);
  if(border){
   g.strokeStyle='#d5ab65';g.strokeRect(21,21,558,558);g.strokeStyle='#e6c994';g.strokeRect(25,25,550,550);
   g.save();
   for(let k=0;k<4;k++){
    g.fillStyle='#fff8e6';g.fillRect(20,20,62,62);g.drawImage(corner,20,20,62,62);g.translate(600,0);g.rotate(PI/2)
   }
   g.restore()
  }
  return g
 }
 run('en=true;index=1;free=false;phase="fold";layer=0;step=0;draw()');
 let g=stage('fold');paperLayer(g,$('#art'),360);
 const z=run('view(360)[2]')*.75;
 g.save();g.translate(300,300);g.scale(z,z);g.translate(-300,-300);
 stroke(g,$('#crease').attrs.d,'#ffe6b1',2.7,[11,10]);
 const arrow=src.match(/<g id="foldArrow">([\s\S]+?)<\/g>/)[1];
 for(const [i,path]of [...arrow.matchAll(/<path[^>]* d="([^"]+)"/g)].entries())stroke(g,path[1],'#ffe6b1',4.5);
 circle(g,98,327,27,'#fff4d82b','#ffe6b1',2.6);circle(g,98,327,10,'#ffeab5');
 g.restore();
 g.save();g.translate(300+225*.76,300+225*.10);g.rotate(63*PI/180);shade(g,5,0,6);g.drawImage(shears,-2,-50,189,101);g.restore();
 // Capture the seventh and final pass through the folded plum.
 $('.artbox').clientWidth=450;
 run('phase="cut";layer=2;step=6;draw();along=Math.floor(route.length*.46);marker()');
 g=stage('cut');paperLayer(g,$('#art'),90);
 const [x,y]=run('route[Math.floor(along)]');
 const [dx,dy,scale]=run('view(90)'),k=scale*.75;
 g.save();g.translate(300,300);g.scale(k,k);g.translate(dx-300,dy-300);
 stroke(g,$('#halo').attrs.d,'#69060178',5.2/k);
 stroke(g,$('#line').attrs.d,'#fff7cb',2.7/k,[5/k,6/k]);
 stroke(g,$('#traveled').attrs.d,'#fff9e9',2.65,$('#traveled').style.strokeDasharray.split(' ').map(Number));
 circle(g,x,y,13,'#fbbb4544','#ffdc72',1.3);circle(g,x,y,8,'#fff','#fdd461',1.6);g.restore();
 const [u,v,deg,size]=$('#shears').style.cssText.match(/translate3d\(([.\d-]+)px,([.\d-]+)px,0\).*?rotate\(([.\d-]+)deg\) scale\(([.\d-]+)\)/).slice(1).map(Number);
 g.save();g.translate(75+u,75+v);g.rotate(deg*PI/180);g.scale(size,size);shade(g,4,2,5);g.drawImage(shears,-1.5,-41,153,81.6);g.restore();
 run('phase="unfold";layer=2;step=7;draw();leafStudio.open()');tick(1570);assert.equal(run('layer'),1);
 g=stage('unfold');paperLayer(g,$('#art'),180);
 run('leafStudio.open()');tick(5380);assert.equal(run('phase'),'shown');
 $('#make').onclick();tick(1450);assert(run('studioStamped'));
 g=stage('stamp');paperLayer(g,$('#art'),360);g.save();g.translate(535,481);g.scale(.53,.53);run('window.paperSeal')(g,0,0);g.restore();
 $('#to').value='You';$('#from').value='Paper Bloom';$('#msg').value=msg;run('refreshPreview()');
 g=stage('wish',false);g.save();shade(g,17,1,8);g.drawImage($('#preview'),86,26,428,535);g.restore();
 $('#try').onclick();assert(!$('#opening').hidden);
 g=stage('envelope',false);envelope(g,mark,emboss);
 ctx.demo=example(9);run('openEnvelope(demo,true)');$('#envelope').onclick();tick(1300);
 for(const [i,name] of ['closed','half','opened'].entries()){
  const c=samples[name]=createCanvas(600,750);g=c.getContext('2d');
  if(i===2){
   assert(run('stageReady'));g.drawImage($('#gift'),0,0,600,750)
  }else{
   assert($('#gift').hidden);
   g.drawImage($('#stationery'),0,0,600,750);
   const angle=run('giftSession.state().arc');assert.equal(angle,[90,180][i]);
   paperLayer(g,$('#giftStill'),angle,480,300,375);
   $('#turnGift').onclick();tick(i?8250:1650)
  }
 }
 for(const [name,art]of Object.entries(samples)){
  const output=art.toBuffer('image/webp',83);
  fs.writeFileSync('../steps/'+name+'.webp',output);
  const check=await loadImage(output);assert.equal(check.width,art.width);assert.equal(check.height,art.height);
  console.log(name,art.width,art.height,output.length)
 }
 if(process.env.SHEET){
  const q=createCanvas(1080,1170),c=q.getContext('2d');
  Object.values(samples).forEach((v,i)=>c.drawImage(v,(i%3)*360,Math.floor(i/3)*360,360,v.height*.6));
  fs.writeFileSync(process.env.SHEET,q.toBuffer('image/png'))
 }
}
generate().catch(error=>{console.error(error);process.exitCode=1});
