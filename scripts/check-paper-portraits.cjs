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
   let count=0;
   for(const [i,m] of patterns.entries()){
    if(!m.portrait)continue;
    await Portraits.prepare(m);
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
    count++
   }
   return count
  });
  assert.deepEqual(errors,[]);
  assert.equal(count,28);
  console.log('PASS every cut removes paper and protects the final artwork on all '+count+' portraits.')
 }finally{await browser.close()}
}
check().catch(error=>{console.error(error);process.exitCode=1});
