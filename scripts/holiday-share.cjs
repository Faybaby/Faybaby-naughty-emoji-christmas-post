'use strict';
// Generate small shelf proofs and social previews after exporting new holiday art.
// node scripts/holiday-share.cjs [easter ...] (Playwright with Chromium)
const fs=require('node:fs');
const {chromium}=require('playwright');
const {pages,when}=require('../src/holidays/calendar.cjs');
const {palettes}=require('../src/holidays/print.cjs');
const {available,asset}=require('../src/holidays/covers.cjs');
const folder='public/holiday-share';
const events=new Map(pages.map(e=>[e.id,e]));
const wanted=process.argv.slice(2);
const image=(e,i)=>'data:image/webp;base64,'+fs.readFileSync('public'+asset(e,i)).toString('base64');
const paper='data:image/webp;base64,'+fs.readFileSync('public/spring-paper/fiber.webp').toString('base64');
const roman='data:font/woff2;base64,'+fs.readFileSync('src/fonts/cormorant/cormorant-garamond-latin-600-normal.woff2').toString('base64');
function html(key){
 const e=events.get(key);
 const slots=e?available(e):[];
 const art=e?[...slots.slice(1),...slots.slice(0,1)].map(i=>image(e,i)):
  ['valentines-day','easter','new-year'].map(k=>image(events.get(k),0));
 const c=e?palettes[e.palette][0]:'#104435';
 return `<!doctype html><html lang="en"><head><meta charset="utf-8">
 <style>
 @font-face{font-family:Stationer;src:url("${roman}")}
 *{box-sizing:border-box}
 html{width:1200px;height:630px;background:${c};background-image:linear-gradient(to right,#fffaeeef,#fffaeed4 38%,#fff7e1a1)}
 body{width:100%;height:100%;margin:0;position:relative;color:#1a4033}
 body:before{position:absolute;content:'';inset:0;background:url("${paper}") center/500px;mix-blend-mode:multiply;opacity:.38}
 section{height:100%;padding:0 0 0 63px;width:550px;display:flex;flex-direction:column;position:relative;justify-content:center}
 h1{margin:0 -12px 0 0;font:normal 102px/.97 Stationer;letter-spacing:-.043em;text-wrap:balance}
 span{margin:0 0 26px;font:650 20px/1.4 system-ui,sans-serif;letter-spacing:.17em;text-transform:uppercase;color:#9c3226}
 p{margin:45px 0 0;font:500 24px/1.35 Georgia,serif;color:#7c5227}
 img{position:absolute;width:299px;height:auto;left:699px;top:118px;box-shadow:0 20px 29px #37160040,0 3px 6px #38211234;border-radius:7px;transform-origin:50% 90%;transform:translate(-54px,10px) rotate(-17deg)}
 img+img{transform:translate(64px,10px) rotate(16deg)}
 img:last-child{width:332px;top:85px;transform:rotate(-2deg)}
 img:only-of-type{width:363px;top:70px;left:680px;transform:rotate(5deg)}
 .messages section{width:100%;padding:0 90px;text-align:center}
 .messages section:before,.messages section:after{content:'';position:absolute;inset:40px;border:1px solid #935a2773}
 .messages section:after{inset:48px}
 .messages p{padding-top:18px;border-top:2px solid #a7723b;align-self:center;margin-top:36px}
 </style></head><body class="${art.length?'':'messages'}">
 <section><span>${!e?'Free animated cards':art.length?'Animated Cards':'Messages to share · '+when(e)[0]}</span>
 <h1>${e?e.en:key==='calendar'?'Holiday Card Calendar':'A card for every celebration'}</h1>
 <p>animatedxmascards.com</p></section>
 ${art.map(src=>'<img alt="" src="'+src+'">').join('')}
 </body></html>`;
}
(async()=>{
 fs.mkdirSync(folder,{recursive:true});
 const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
 try{
  const page=await browser.newPage({viewport:{width:1200,height:630}});
  for(const key of [...events.keys(),'calendar','home']){
   if(wanted.length&&!wanted.includes(key))continue;
   const event=events.get(key);
   for(const i of event?available(event):[]){
    const data=await page.evaluate(async source=>{
     const art=new Image();
     art.src=source;await art.decode();
     const canvas=document.createElement('canvas');
     canvas.width=450;canvas.height=600;
     const ctx=canvas.getContext('2d');
     ctx.imageSmoothingQuality='high';
     ctx.drawImage(art,0,0,450,600);
     return canvas.toDataURL('image/webp',.83);
    },image(event,i));
    if(!data.startsWith('data:image/webp;base64,'))throw Error('WebP export unavailable');
    fs.mkdirSync('public/holiday-thumbs',{recursive:true});
    fs.writeFileSync('public'+asset(event,i).replace('/holiday-art/','/holiday-thumbs/'),Buffer.from(data.split(',')[1],'base64'));
   }
   await page.setContent(html(key));
   await page.evaluate(async()=>{
    await Promise.all([...document.images].map(img=>img.decode()));
    await document.fonts.ready;
    const h=document.querySelector('h1');
    let size=102;
    while(size>44&&(h.scrollWidth>h.clientWidth||h.offsetHeight>320))h.style.fontSize=(size-=2)+'px';
    if(h.scrollWidth>h.clientWidth)throw Error('Title does not fit');
    if([...document.images].some(i=>i.getBoundingClientRect().right>1170))throw Error('Insufficient margin');
   });
   await page.screenshot({path:folder+'/'+key+'.jpg',type:'jpeg',quality:82});
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
