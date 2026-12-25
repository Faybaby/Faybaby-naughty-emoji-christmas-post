const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const src=fs.readFileSync('src/winter-forest.js','utf8');
function sandbox(width,height,staticMotion=false,home=false){
 const events=new Map(),runs=new Map(),count={arc:0};let rid=0;
 const nop=()=>{},listeners=(n,cb)=>events.set(n,cb);
 const c=new Proxy({}, {get:(_,k)=>k==='createLinearGradient'?()=>({addColorStop:nop}):k==='arc'?()=>count.arc++:nop,set:()=>true});
 class Element{constructor(active=false){this.active=active;}closest(){return this.active;}};
 const canvas={setAttribute:nop,getContext:()=>c,getBoundingClientRect:()=>({left:0,top:0,width,height})};
 const reduced={matches:staticMotion,addEventListener:(n,cb)=>listeners('motion',cb)};
 const document={getElementById:()=>home?{classList:{contains:()=>false}}:null,body:{prepend:nop},documentElement:{clientHeight:height,dataset:{}},scrollingElement:{scrollHeight:height*2},querySelector:()=>null,hidden:false,
  createElement:()=>({...canvas}),addEventListener:listeners};
 const env={document,Element,location:{pathname:home?'/':'/guide/'},matchMedia:()=>reduced,window:{devicePixelRatio:3,scrollY:0,addEventListener:listeners},
  Path2D:class{lineTo(){}moveTo(){}closePath(){}addPath(){}bezierCurveTo(){}},MutationObserver:class{observe(){}},requestAnimationFrame:cb=>{runs.set(++rid,cb);return rid;},cancelAnimationFrame:key=>runs.delete(key)};
 vm.runInNewContext(src.replace(/\}\)\(\);\s*$/, `globalThis.probe={get canvas(){return canvas}, get profile(){return profile},get depth(){return depth}, get dust(){return dust},get shake(){return shake},get sparks(){return sparks},get flakes(){return flakes},get shift(){return nearShift},get gustSpots(){return gustSpots},draw,sample,surface,settle,classicSnow};})();`),env);
 return {...env,events,runs,count,reduced};
}
for(const [w,h,n] of [[360,650,50],[1280,900,76]]){
 const s=sandbox(w,h),f=s.probe;
 assert.equal(f.canvas.width,2*w);assert.equal(f.flakes.length,n);
 const edge=Math.max(...f.profile.slice(18,48).map(y=>222-y));const middle=Math.max(...f.profile.slice(w/2, w/2+36).map(y=>222-y));assert(edge>middle+25);
 const i=f.sample(32);
 assert(Math.abs(f.depth[i]-.8)<.001);
 for(let j=0;j<25;j++)f.settle(i,{r:2});
 assert(f.depth[i]>5.79&&f.depth[i]<5.81);
 assert(f.sparks.length>0);
 const click=active=>s.events.get('pointerdown')({isPrimary:true,button:0,clientX:32,clientY:h-25,composedPath:()=>[new s.Element(active)]});
 click(true);assert(!f.shake);click(false);assert(f.shake&&f.depth[i]<2.3);assert.equal(f.dust.length,16);
 s.window.scrollY=h;s.events.get('scroll')();for(let j=0;j<35;j++)f.draw(.033);assert(f.shift>7.8);assert(f.shake?.ambient);
 s.document.hidden=true;s.events.get('visibilitychange')();assert.equal(s.runs.size,0);
 s.document.hidden=false;s.events.get('visibilitychange')();assert.equal(s.runs.size,1);
 s.reduced.matches=true;s.events.get('motion')();assert.equal(s.runs.size,0);assert.equal(f.shift,0);
}
for(const [w,h] of [[390,780],[1360,900]]){
 const test=sandbox(w,h),f=test.probe;
 assert(f.gustSpots.length>1);
 f.flakes.length=0;f.depth.fill(.8);
 test.document.hidden=true;
 f.draw(.016);assert(!f.shake);
 test.document.hidden=false;
 f.draw(.016);
 assert(f.shake?.ambient);
 assert(f.shake.radius<90&&f.shake.amplitude>=5);
 assert.equal(f.dust.length,4);
 const first=f.shake.i;
 assert(f.depth[first]>.40&&f.depth[first]<.65);
 for(let j=0;j<15;j++){f.draw(.033);assert(f.shake?.ambient);}
 assert.notEqual(f.shake.i,first,'the next section moves without waiting for a timer');
 const outsideGust=f.shake.i-18+f.shift;
 test.events.get('pointerdown')({isPrimary:true,button:0,clientX:outsideGust,clientY:h-8,composedPath:()=>[new test.Element()]});
 assert(f.shake&&!f.shake.ambient);
 for(let j=0;j<15;j++)f.draw(.033);
 assert(f.shake?.ambient,'ambient activity resumes as soon as the click settles');
 assert(f.dust.length<=48);
}
const quiet=sandbox(360,650,true);assert.equal(quiet.runs.size,0);assert.equal(quiet.count.arc,0);
// Crossing the editor header breakpoint by a single pixel must preserve snow
// without copying a wider buffer into the new canvas.
const resized=sandbox(820,640,true);
resized.probe.canvas.getBoundingClientRect=()=>({width:819,height:640});
resized.events.get('resize')();
for(const fn of [...resized.runs.values()])fn(0);
assert.equal(resized.probe.canvas.width,819*2);
const home=sandbox(390,780,false,true);
const regularMobile=sandbox(390,780);
for(const [from,to] of [[10,43],[365,403]]){
 const summit=probe=>Math.min(...probe.profile.slice(from,to));
 assert(summit(home.probe)<summit(regularMobile.probe)-15,'the mobile homepage has taller side pines');
}
assert.deepEqual([...home.probe.profile.slice(175,245)],[...regularMobile.probe.profile.slice(175,245)],'the center clearing stays the same');
assert.deepEqual([...sandbox(1360,900,false,true).probe.profile],[...sandbox(1360,900).probe.profile],'desktop forest has no change');
const small=home.probe.classicSnow(0,.75),large=home.probe.classicSnow(10000,.75);
assert.equal(small.fade,0);assert.equal(large.fade,1);
assert(large.size>small.size*2);assert(large.speed>small.speed*3);
assert.deepEqual(home.probe.classicSnow(0,0).size,home.probe.classicSnow(20000,0).size);
console.log('PASS winter forest: tree profile, actual collision/depth cap, click exclusions, snow dust, parallax alignment, DPR, visibility, and reduced motion.');
