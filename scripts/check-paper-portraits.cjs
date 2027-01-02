'use strict';
// Run after npm run build with Playwright and Chromium installed.
// Route the built studio and SVGs from disk so this never reads the live site.
const {chromium}=require('playwright');
const path=require('node:path');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../dist');
const origin='https://workshop.test';

async function check(){
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
 try{
  const page=await browser.newPage({viewport:{width:390,height:670},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
   const url=new URL(route.request().url());
   const file=path.resolve(root,'.'+url.pathname+(url.pathname.endsWith('/')?'index.html':''));
   if(url.origin!==origin||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
   return route.fulfill({path:file})
  });
  await page.goto(origin+'/spring-paper/studio/');
  const count=await page.evaluate(async()=>{
   // Count solid components after trimming a pixel off either side of
   // a bridge. A stray antialiased point must not join two pieces of paper.
   function connected(alpha){
    const side=600,area=side*side,paper=new Uint8Array(area),stack=new Int32Array(area);
    const neighbors=[-1,1,-side,side];
    for(let i=side;i<area-side;i++){
     const solid=k=>alpha[k*4+3]>127;
     if(solid(i)&&neighbors.every(delta=>solid(i+delta)))paper[i]=1
    }
    let pieces=0;
    for(let i=0;i<area;i++){
     if(!paper[i])continue;
     let length=1,size=0;
     stack[0]=i;paper[i]=0;
     while(length){
      const pixel=stack[--length];size++;
      for(const delta of neighbors){
       const neighbor=pixel+delta;
       if(paper[neighbor]){paper[neighbor]=0;stack[length++]=neighbor}
      }
     }
     if(size>=9)pieces++
    }
    return pieces===1
   }
   async function checkFold(m,surface,finished){
    // Sample the same path metric used by the draggable shears.
    for(const step of m.paths){
     const path=document.createElementNS('http://www.w3.org/2000/svg','path');
     path.setAttribute('d',step.d);
     const length=path.getTotalLength();
     for(let n=0;n<=Math.ceil(length);n++){
      const {x,y}=path.getPointAtLength(n);
      if(x<299.99||x>600||y<0||y>600)throw Error(m.key+' crosses a fold at '+x+', '+y)
     }
    }
    const image=new Image();image.src=m.preview;await image.decode();
    const g=surface.getContext('2d');
    g.clearRect(0,0,600,600);g.drawImage(image,0,0,600,600);
    const print=g.getImageData(0,0,600,600).data;
    let ink=0,error=0,asymmetry=0;
    for(let y=0;y<600;y++)for(let x=0;x<600;x++){
     const j=4*(y*600+x)+3;
     ink+=finished[j];
     error+=Math.abs(finished[j]-print[j]);
     asymmetry+=Math.abs(finished[j]-finished[4*(y*600+599-x)+3])
    }
    if(ink<255*30000||error/ink>.012||asymmetry/ink>.008||!connected(finished)){
     throw Error(m.key+' disconnected, asymmetric or mismatched: '+[ink,error/ink,asymmetry/ink])
    }
   }
   const count={legacy:0,mirrored:0};
   for(const [i,m] of patterns.entries()){
    if(!m.portrait&&!m.preview)continue;
    if(m.portrait)await Portraits.prepare(m);
    const surface=canvas(600);
    const ctx=surface.getContext('2d',{willReadFrequently:true});
    function pixels(s){
     paper(surface,{v:2,i,c:0,s});
     return ctx.getImageData(0,0,600,600).data
    }
    const last=m.paths.length;
    const finished=pixels(last);
    let prev=pixels(0),area=0;
    for(let j=3;j<prev.length;j+=4)area+=prev[j];
    for(let s=1;s<=last;s++){
     const frame=pixels(s);
     let sum=0,lost=0,filled=0;
     for(let j=3;j<frame.length;j+=4){
      // Allow partially covered pixels at antialiased edges.
      if(finished[j]>=224&&frame[j]<160)lost++;
      if(prev[j]<50&&frame[j]>210)filled++;
      sum+=frame[j]
     }
     if(lost||filled||sum>=area)throw Error(m.key+' step '+s+' lost '+lost+', filled '+filled+', area '+sum+' after '+area);
     area=sum;prev=frame
    }
    if(m.preview){await checkFold(m,surface,finished);count.mirrored++}
    else count.legacy++
   }
   return count
  });
  // Help must export the selected sheet, never a generic substitute or a
  // guided design after the visitor has switched to a freehand cut.
  await page.goto('about:blank');
  await page.goto(origin+'/spring-paper/studio/#p=60&lang=en');
  await page.click('#help');
  const file=page.locator('#cutFile');
  assert.equal(await file.getAttribute('href'),'/spring-paper/folds/fish.svg');
  assert.equal(await file.getAttribute('download'),'PaperBloom-fish.svg');
  // Read the link in the page so it stays inside the disk-backed route.
  // Chromium handles system downloads outside Playwright's page route.
  const xml=await file.evaluate(async a=>(await fetch(a.href)).text());
  assert.equal(xml,fs.readFileSync(root+'/spring-paper/folds/fish.svg','utf8'));
  await page.click('#popup .close');
  await page.click('#free');
  await page.click('#help');
  assert(await file.isHidden());
  assert.deepEqual(errors,[]);
  assert.equal(count.legacy,28);
  assert.equal(count.mirrored,Object.keys(require('../src/holidays/folds/index.cjs').plates).length);
  console.log('PASS progressive cuts on '+count.legacy+' old portraits and '+count.mirrored+' connected, symmetric sheets matching their previews.')
 }finally{await browser.close()}
}
check().catch(error=>{console.error(error);process.exitCode=1});
