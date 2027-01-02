'use strict';
// Optional, after npm test: CHROME=... node scripts/check-atelier.cjs.
// Use the built assets exclusively. No real location requests, clipboard
// content, analytics, outbound shares, or server are required.
const {chromium}=require('playwright');
const a=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../dist');
const base='https://paper.test';
const {path:glass}=require('../src/window/view.cjs');
const {path:atlas}=require('../src/landmarks/catalog.cjs');
const {byKey,calendarSheets,sceneSheets,sheep}=require('../src/holidays/paper.cjs');
const key='paper-window-2027-v1';
const errors=[];
async function visit(browser,route,date){
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,
  locale:'en-US',timezoneId:'America/Los_Angeles',reducedMotion:'reduce'});
 page.setDefaultTimeout(14000);
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{
  const u=new URL(r.request().url());
  if(u.origin!==base)return r.abort();
  const file=path.resolve(root,'.'+u.pathname+(u.pathname.endsWith('/')?'index.html':''));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){
   errors.push('Missing '+u.pathname);
   return r.abort()
  }
  return r.fulfill({path:file})
 });
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.lastCopied=text}}});
  localStorage.setItem('xmas-analytics-choice-v1','no');
  localStorage.setItem('xmas-ui-language','en')
 });
 if(date)await page.clock.setFixedTime(new Date(date+'T12:00:00Z'));
 await page.goto(base+route);
 await page.evaluate(()=>document.fonts.ready);
 a(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'mobile horizontal overflow');
 return page
}
async function studio(page){
 const iframe=await page.waitForSelector('dialog#studio[open] iframe:not([hidden])');
 const f=await iframe.contentFrame();
 await f.waitForFunction(()=>typeof phase!=='undefined'&&typeof tour!=='undefined');
 return f
}
async function gallery(browser){
 const home=await visit(browser,'/','2027-02-06');
 const click=s=>home.locator(s).click();
 const visible='#gallery [data-print]:visible';
 const deck=key=>'#prints-drawn [data-occasion="'+key+'"]';
 const toggleSet=key=>click(deck(key)+' .set-toggle');
 const panel=async(medium,count)=>{
  a.equal(await home.getAttribute('#gallery','data-medium'),medium);
  a.equal(await home.getAttribute('#tab-'+medium,'aria-selected'),'true');
  a.equal(await home.locator('.print-grid:visible').count(),1);
  const ids=await home.locator(visible+',#gallery .set-stack:visible').evaluateAll(els=>els.flatMap(el=>
   el.dataset.print||el.dataset.covers.split(' ')));
  a(ids.length>0&&ids.every(id=>id.startsWith('fold-')===(medium==='paper')),ids.join(', '));
  if(count)a.equal(Number(await home.textContent('#tab-'+medium+' small')),count)
 };
 const dark=async(page,selector,on=true)=>{
  const color=await page.locator(selector).evaluate(el=>getComputedStyle(el).backgroundColor);
  const [r,g,b,alpha=1]=color.match(/[\d.]+/g).map(Number);
  a(alpha>.85,selector+' background '+color);
  a.equal((r+g+b)/3<130,on,selector+' '+color)
 };
 const theme='#site-frame [data-theme-switch]';
 await home.waitForSelector('html.gallery-ready');
 if(await home.getAttribute('html','data-xmas-theme')==='day')await click(theme);
 await panel('drawn',57);
 a(await home.isVisible('#prints-drawn.print-list.set-overview'),'Phone index has the artwork next to the label');
 await dark(home,'.workshop-projects a:first-child');
 await home.locator('#gallery').scrollIntoViewIfNeeded();
 await click('.frame-menu');
 a((await home.locator('.frame-menu').boundingBox()).y>=0,'close button stays in view');
 a(await home.locator('.frame-menu svg:last-of-type').isVisible());
 await click('.frame-menu');
 const sets=await home.locator('#prints-drawn .holiday-set:visible').evaluateAll(nodes=>nodes.map(set=>({
  key:set.dataset.occasion,ids:set.querySelector('.set-stack').dataset.covers.split(' '),
  prints:[...set.querySelectorAll('[data-print]')].map(card=>card.dataset.print)
 })));
 a.equal(sets.length,18);
 a.equal(new Set(sets.map(s=>s.key)).size,18);
 a.equal(sets.flatMap(s=>s.prints).length,57);
 a.equal(await home.locator(visible).count(),0);
 for(const set of sets)a.deepEqual(set.ids,set.prints.slice(0,3),set.key+' uses only its own covers');
 // Tap the cover, away from the caption. A pressed-state transform must
 // not shrink the touch target to just the text while the finger is down.
 const stack=home.locator(deck('valentines-day')+' .set-stack');
 await stack.scrollIntoViewIfNeeded();
 const box=await stack.boundingBox();
 await home.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
 await home.waitForSelector(deck('valentines-day')+' .set-toggle[aria-expanded=true]');
 a(await home.isVisible('#prints-drawn:not(.print-list) .set-cards:visible'));
 a.equal(await home.locator(visible).count(),3);
 a.equal(await home.locator(visible+':not([data-category=valentines-day])').count(),0);
 await click('[data-print=holiday-valentines-day-1] .print-link');
 await home.keyboard.press('ArrowLeft');
 a.match(await home.getAttribute('#quick-art img','src'),/valentines-day-3.webp$/);
 await home.keyboard.press('Escape');
 await toggleSet('valentines-day');
 await home.waitForSelector('#prints-drawn.set-overview');
 const thankStack=home.locator(deck('thanks')+' .set-stack');
 await thankStack.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
 const y=(await thankStack.boundingBox()).y;
 await toggleSet('thanks');
 await click('[data-print=art-47] .save-print');
 await home.goBack();
 await home.waitForSelector('#prints-drawn.set-overview');
 await home.waitForFunction(top=>Math.abs(document.querySelector('[data-occasion=thanks] .set-stack').getBoundingClientRect().top-top)<3,y);
 await toggleSet('christmas');
 await click('#more-prints');await panel('drawn',57);
 a.equal(await home.locator(visible+':not([data-category=christmas])').count(),0);
 await toggleSet('christmas');
 await home.waitForSelector('#prints-drawn.set-overview');
 await click('[data-view=list]');
 await home.locator('#tab-drawn').press('ArrowRight');
 await panel('paper',15);
 a(await home.locator('#prints-paper.print-list').isVisible());
 await click('[data-view=grid]');
 const lead='[data-print=fold-'+byKey.ramRuyi.id+']';
 a.equal(await home.locator(visible).first().getAttribute('data-print'),'fold-'+byKey.ramRuyi.id);
 await click(lead+' .save-print');
 await click('#gallery-filter');
 a(await home.locator('#card-occasion').isHidden());
 await home.selectOption('#cut-level','level-0');
 a.equal(await home.locator(visible+':not([data-category=level-0])').count(),0);
 await click('#clear-prints');
 await click('.frame-saved');
 await panel('paper',1);await click('#tab-drawn');await panel('drawn',1);
 await click('#clear-prints');
 await panel('drawn',57);
 await home.fill('#print-search','family');
 a.equal(await home.locator('#front-suggestions a[data-medium=paper]').count(),0);
 await click('#front-suggestions button[data-medium=paper]');
 await panel('paper');
 await home.fill('#print-search','Ruyi ram');
 await home.press('#print-search','Enter');
 await panel('paper',1);
 await click('#clear-prints');
 await home.reload();
 await panel('paper',15);
 for(const key of ['drawn','paper']){
  await click('#tab-'+key);
  await click('.frame-menu');await click('.frame-random');
  for(const arrow of ['ArrowLeft','ArrowRight']){
   await home.keyboard.press(arrow);
   a.equal(await home.locator('#quick-art .cut-print').isVisible(),key==='paper');
   a.equal(await home.locator('#quick-print [data-play]').isVisible(),key==='paper')
  }
  await click('.quick-close')
 }
 await click('#lang');
 a.match(await home.textContent('#tab-paper'),/剪纸/);
 await panel('paper',15);
 await click(lead+' a');await click('#quick-print [data-play]');
 const editor=await studio(home);
 a.equal(await editor.evaluate(()=>model().key),'ramRuyi');
 await dark(editor,'body>header');
 await editor.click('[data-sheet][aria-haspopup=dialog]');
 await dark(editor,'#sheep-picker');
 await editor.click('#sheep-close');await editor.click('#leaveStudio');
 await click(theme);
 await dark(home,'.workshop-projects a:first-child',false);
 await dark(editor,'body>header',false);
 await click(theme);
 await click(lead+' a');await click('#quick-print [data-sample]');
 const sample=await studio(home);
 a.equal(await sample.evaluate(()=>received.i),byKey.ramRuyi.id);
 await click('#close');await click(lead+' a');await click('#quick-print [data-play]');
 a.equal(await studio(home),editor,'sample and theme switches preserve the pending work');
 await editor.click('#leaveStudio');
 // Archived paper is accessible through direct favorites, never in the ordinary shelf.
 await home.evaluate(()=>{
  localStorage.setItem('ax-saved-prints-v1','["fold-17"]');
  localStorage.setItem('ax-card-medium-v1','drawn')
 });
 await home.goto(base+'/#saved');
 await home.reload(); // fresh visit with a saved card from an earlier release
 await home.waitForSelector('[data-print=fold-17]:visible');
 await panel('paper',1);
 await click('#clear-prints');await panel('paper',15);
 a(!(await home.locator('[data-print=fold-17]').isVisible()));
 await click('#tab-drawn');await toggleSet('fourth-of-july');
 a.equal(await home.locator('#quick-print [data-step]:visible').count(),0);
 await click('#write-on-print');
 await home.waitForSelector('#writer[open]');
 a(await home.locator('#studio').isHidden());
 await home.keyboard.press('Escape');await click('.frame-find');await home.fill('#finder-query','family');
 const hits='#finder-suggestions .finder-result';
 a.equal(await home.locator(hits+'[data-medium=paper]').count(),0);
 await click('#finder-suggestions button[data-medium=paper]');
 a.equal(await home.locator(hits+'[data-medium=drawn]').count(),0);
 a(await home.locator(hits+'[data-medium=paper]').count()>0);
 await home.close()
}
async function paperCalendar(browser){
 const home=await visit(browser,'/','2027-03-28');
 const check=async plate=>{
  await home.waitForFunction(id=>document.querySelector('.post-bundle .cut-cover')?.dataset.sheet===id,String(plate.id));
  a(!(await home.locator('.post-bundle').textContent()).includes('T00:00:'),'show only a local date');
  const row=home.locator('.frame-scroll a[aria-current]');
  a.equal(await row.getAttribute('data-stamp'),String(plate.id));
  a((await row.getAttribute('style')).includes(plate.preview));
  a((await home.locator('.post-bundle .paper-finish').getAttribute('style')).includes(plate.preview));
  a.equal(await home.locator('.post-bundle img,.post-bundle .world-paint,.season-shelf .world-paint').count(),0)
 };
 const set=calendarSheets.easter;
 await check(set[0]);
 a.equal(await home.locator('#prints-drawn .holiday-set').first().getAttribute('data-occasion'),'easter','Promote the current holiday once');
 a.equal(await home.locator('#prints-drawn [data-occasion=easter]').count(),1);
 await home.click('#later');await check(set[1]);
 await home.click('#edition-preview');
 const f=await studio(home);
 await f.waitForSelector('#worldJacket.cut-jacket canvas');
 a.deepEqual(await f.evaluate(()=>[received.i,received.front]),[set[1].id,1]);
 await home.click('#studio #close');
 await home.click('#edition-make');
 const editor=await studio(home);
 a.equal(await editor.evaluate(()=>index),set[1].id);
 const prints=[...new Map([...Object.values(calendarSheets).flat(),...Object.values(sceneSheets),...sheep]
  .map(p=>[p.id,p.preview.replace(/\.webp$/,'.svg')])).entries()];
 // Compare the actual cut material to each SVG thumbnail. Allow antialiasing
 // at hole edges but never a swapped design, extra panel or missing half.
 const mismatch=await editor.evaluate(async plates=>{
  const pixels=384;
  const surface=canvas(pixels),ctx=surface.getContext('2d',{willReadFrequently:true});
  const alpha=()=>ctx.getImageData(0,0,pixels,pixels).data;
  const bad=[];
  for(const [i,src] of plates){
   const s=patterns[i].paths.length;
   paper(surface,{v:2,i,s,c:0});
   const cut=alpha();
   const img=new Image();img.src=src;
   await img.decode();
   ctx.clearRect(0,0,pixels,pixels);ctx.drawImage(img,0,0,pixels,pixels);
   const print=alpha();
   let area=0,delta=0,mirror=0;
   for(let j=3,k=0;j<cut.length;j+=4,k++){
    area+=cut[j];
    delta+=Math.abs(print[j]-cut[j]);
    mirror+=Math.abs(cut[j]-cut[j+4*(pixels-1-2*(k%pixels))])
   }
   if(area<100000||delta/area>.016||mirror/area>.016)bad.push([i,src,delta/area,mirror/area])
  }
  return bad
 },prints);
 a.deepEqual(mismatch,[],'Each printed cover must match its mirrored workshop sheet '+JSON.stringify(mismatch));
 await editor.click('#action');
 await editor.waitForFunction(()=>!busy&&phase==='pick');
 await editor.click('#action');
 await editor.waitForFunction(()=>!busy&&phase==='cut');
 const n=await editor.evaluate(()=>model().paths.length);
 for(let i=0;i<n;i++){
  await editor.evaluate(()=>markProgress(route.length-1));
  await editor.waitForFunction(()=>!busy)
 }
 await editor.click('#action');await editor.waitForFunction(()=>!busy&&phase==='shown');
 await editor.click('#make');await editor.waitForSelector('#compose:visible');
 await editor.fill('#msg','Easter lilies for you!');
 const [url,old]=await editor.evaluate(()=>{
  const v=infoNow(),newLink=urlFor(v);
  delete v.front;return [newLink,urlFor(v)]
 });
 await home.close();
 const recipient=await visit(browser,url.slice(base.length));
 const open=await studio(recipient);
 await open.waitForSelector('#worldJacket.cut-jacket canvas');
 a.equal(await open.evaluate(()=>received.i),set[1].id);
 a.equal(await open.evaluate(()=>received.msg),'Easter lilies for you!');
 await open.click('#envelope');await open.click('#turnGift');await open.click('#reply');
 await open.waitForFunction(()=>!busy&&phase==='fold');
 a.equal(await open.evaluate(()=>index),set[1].id);
 await recipient.close();
 const archive=await visit(browser,old.slice(base.length));
 const legacy=await studio(archive);
 await legacy.waitForSelector('#jacket:visible');
 a((await legacy.getAttribute('#jacket','src')).includes('/holiday-thumbs/'));
 await archive.close();
 console.log('PASS',prints.length,'physical silhouettes, changing designs, editing and old and new shared envelopes')
}
async function frost(browser){
 const page=await visit(browser,glass);
 const alpha=()=>page.evaluate(()=>document.getElementById('frost').getContext('2d').getImageData(144,264,1,1).data[3]);
 const box=await page.locator('#window-cuts').boundingBox();
 const x=box.x+box.width*.18,y=box.y+box.height*.33;
 const when=new Date('2027-02-06T13:00:00Z');
 await page.clock.install({time:new Date(+when-15000)});
 await page.clock.pauseAt(when);
 const iced=await alpha();
 a(iced>30,'visible frost');
 await page.mouse.move(x,y);
 await page.clock.runFor(7900);
 a.equal(await alpha(),0,'a resting hand stays warm');
 await page.mouse.move(1,1);
 await page.clock.runFor(3900);
 const middle=await alpha();
 a(0<middle&&middle<iced,'frost grows back progressively');
 await page.clock.runFor(2400);
 a.equal(await alpha(),iced);
 await page.touchscreen.tap(x,y);
 await page.clock.runFor(350);
 a.equal(await alpha(),0,'touch clears the same area');
 await page.evaluate(()=>document.getElementById('win-ice').click());
 a.equal(await alpha(),0);
 await page.evaluate(()=>document.getElementById('win-ice').click());
 a(await alpha()>30);
 await page.close()
}
async function windowGame(browser){
 const page=await visit(browser,glass);
 const click=selector=>page.locator(selector).click();
 const saved=()=>page.evaluate(k=>localStorage.getItem(k),key);
 const copy=async()=>{
  await click('#win-link');
  return page.evaluate(()=>window.lastCopied)
 };
 const pieces=page.locator('#win-pieces button');
 a.equal(await pieces.count(),1);
 const toggle='#site-frame [data-theme-switch]';
 const sky=async name=>{
  a.equal(await page.getAttribute('#'+name,'aria-pressed'),'true');
  a((await page.getAttribute('#win-view','src')).endsWith('/'+name+'.webp'))
 };
 await sky('morning');
 await click(toggle);await sky('evening');
 a.equal(await saved(),null,'switching theme is not an edit');
 await click('#morning');
 await click(toggle);await click(toggle);
 await sky('morning'); // an explicit choice wins over a later UI change
 await click('#evening');
 await click('[data-motif="11"]');await click('[data-motif="1"]');
 a.equal(await page.locator('#win-count').textContent(),'3/3');
 await click('#win-rotate');await click('#win-bigger');
 const three=await saved();
 await click('#win-remove');a.equal(await pieces.count(),2);
 await click('#win-undo');a.equal(await saved(),three);
 await click('#win-redo');a.equal(await pieces.count(),2);
 await click('#win-undo');a.equal(await copy(),base+glass+'#window='+three);
 await click(toggle);
 await page.reload();a.equal(await pieces.count(),3);await sky('evening');
 await click('#win-cut');
 const f=await studio(page);
 const next=async phase=>{
  await f.click('#action');
  await f.waitForFunction(p=>!busy&&window.document.body.dataset.phase===p,phase)
 };
 await f.click('#free');await f.locator('#counts button').first().click();
 await next('pick');await next('cut');
 await f.click('#auto');
 await f.waitForFunction(()=>cuts.length===1&&!busy);
 await next('shown');await f.click('#make');
 await page.waitForSelector('dialog#studio:not([open])',{state:'attached'});
 a.equal(await pieces.count(),4);
 const url=await copy();
 a(url.startsWith(base+glass+'#window=')&&url!==base+glass+'#window='+three);
 const local=await saved();
 // The recipient may edit a copy, but their own draft must not be lost.
 await page.goto(base+glass+'#window='+three);
 await page.waitForFunction(()=>document.querySelectorAll('#win-pieces button').length===3);
 await click(toggle);await click(toggle);await sky('evening');
 await click('#win-reset');a.equal(await pieces.count(),0);
 a.equal(await saved(),local);
 await page.goto(url);await page.waitForFunction(()=>document.querySelectorAll('#win-pieces button').length===4);
 a.equal(await copy(),url);
 await page.goto(base+glass+'#window=broken');
 await page.waitForFunction(()=>document.getElementById('win-status').textContent.includes('Incomplete'));
 a.equal(await pieces.count(),4);
 await page.close()
}
async function rams(browser){
 const spring='/chinese-new-year-cards/';
 const home=await visit(browser,'/','2027-02-06');
 const featured=byKey.ramRuyi.id;
 const stamp=()=>home.getAttribute('.post-bundle .cut-cover','data-sheet');
 a.equal(await stamp(),String(featured));
 a((await home.getAttribute('#edition-make','href')).endsWith(spring+'#sheep'));
 await home.click('#edition-preview');
 const sample=await studio(home);
 await sample.waitForSelector('#worldJacket.cut-jacket canvas');
 a.equal(await sample.evaluate(()=>received.i),featured);
 await home.click('#close');
 await home.click('.frame-menu');
 await home.locator('.frame-scroll a[href="/easter-cards/"]').first().click();
 a.equal(home.url(),base+'/');
 a.equal(await stamp(),String(calendarSheets.easter[0].id));
 await home.click('#date-reset');
 a.equal(await stamp(),String(featured));
 await home.close();
 const page=await visit(browser,glass);
 const click=q=>page.locator(q).click();
 const tile=i=>'[data-ram="'+i+'"]';
 const season=async()=>page.evaluate(()=>JSON.parse(atob(window.lastCopied.split('#window=')[1].replaceAll('-','+').replaceAll('_','/'))));
 const copy=async()=>{await click('#win-link');return season()};
 const first=await copy();
 a.equal(first[3][0][0],featured);
 await click('#win-rotate');await click('#win-bigger');await click('[data-motif="11"]');await click('[data-motif="1"]');
 const before=await copy();
 await click('#win-sheep');
 a.equal(await page.getAttribute(tile(featured),'aria-pressed'),'true');
 for(const tier of [0,1,2]){
  await click('[data-tier="'+tier+'"]');
  a.equal(await page.locator('[data-ram]').count(),4);
  const choices=sheep.filter(m=>m.tier===tier);
  for(const {id,strokes,preview} of choices){
   await click(tile(id));
   a.equal(await page.getAttribute('#ram-file','href'),preview);
   a.equal(await page.getAttribute(tile(id)+' img','src'),preview);
   a.equal(await page.locator(tile(id)+' small').textContent(),strokes+' cuts')
  }
 }
 await click('[data-tier="0"]');await click(tile(10));await click('#ram-place');
 const after=await copy();
 const expected=structuredClone(before);expected[3][0][0]=10;
 a.deepEqual(after,expected,'only replace the goat, retaining color, rotation, scale and other paper');
 a.equal(await page.locator('#win-count').textContent(),'3/3');
 const oldLink=await page.evaluate(()=>window.lastCopied);
 await click('#win-undo');a.deepEqual(await copy(),before);
 await click('#win-redo');a.deepEqual(await copy(),after);
 await page.goto(oldLink);
 await page.waitForSelector('[data-motif="10"]');
 a.deepEqual(await copy(),after);
 await click('#win-sheep');
 await click('[data-tier="2"]');await click('#ram-cut');
 const f=await studio(page);
 a.equal(await f.evaluate(()=>index),featured);
 await f.click('[aria-haspopup="dialog"][data-sheet]');
 await f.click('[data-tier="0"]');await f.click(tile(byKey.ramCrescent.id));await f.click('#ram-cut');
 a.equal(await f.evaluate(()=>model().key),'ramCrescent');
 await f.click('#demoCut');
 await f.waitForFunction(()=>phase==='shown'&&!busy,null,{timeout:55000});
 await f.click('#make');
 await page.waitForSelector('dialog#studio:not([open])',{state:'attached'});
 expected[3][0][0]=byKey.ramCrescent.id;
 a.deepEqual(await copy(),expected,'place the just-cut design on the same spot');
 await page.close();
 const topic=await visit(browser,spring);
 a.equal(await topic.getAttribute('.hero .paper img','src'),sheep[0].preview);
 await topic.click('.hero .intro button[data-play]');
 const card=await studio(topic);
 a.deepEqual(await card.evaluate(()=>[index,paperOccasion,model().n]),[featured,'flock',2]);
 await card.click('#demoCut');
 await card.waitForFunction(()=>phase==='shown'&&!busy,null,{timeout:90000});
 await card.click('#make');await card.waitForSelector('#compose:not([hidden])');
 const url=await card.evaluate(()=>urlFor(infoNow()));
 a(url.startsWith(base+spring+'#gift='));
 await topic.close();
 const reader=await visit(browser,url.slice(base.length));
 const view=await studio(reader);
 await view.waitForSelector('#worldJacket.cut-jacket canvas');
 a.deepEqual(await view.evaluate(()=>[received.i,received.o]),[featured,'flock']);
 await view.click('#envelope');await view.click('#turnGift');await view.click('#reply');
 await view.waitForFunction(()=>phase==='fold'&&!busy);
 a.equal(await view.evaluate(()=>model().key),'ramRuyi');
 await reader.close()
}
async function landmarks(browser){
 const page=await visit(browser,atlas);
 await page.click('[data-place="europe"]');
 a.equal(await page.locator('.place:visible').count(),12);
 await page.click('[data-key="cathedral"] button');
 a((await page.getAttribute('#place-save','href')).endsWith('/cathedral.svg'));
 await page.click('#place-hang');
 await page.waitForURL(base+glass+'*');
 a.equal(await page.locator('#win-pieces button').count(),1);
 await page.click('#win-cut');
 const f=await studio(page);
 const index=await f.evaluate(()=>model().id);
 a.equal(index,byKey.cathedral.id);
 a(await f.evaluate(()=>document.body.hasAttribute('data-window-cut')));
 await page.close();
 const play=await visit(browser,atlas+'#tiantan');
 await play.click('#place-watch');
 const g=await studio(play);
 await g.waitForFunction(()=>phase==='cut'&&tour.playing&&along>2);
 await g.click('#demoCut');a(!await g.evaluate(()=>tour.playing));
 await g.click('#demoCut');
 await g.waitForFunction(()=>phase==='shown'&&!busy,null,{timeout:70000});
 await g.click('#make');await g.waitForSelector('#compose:not([hidden])');
 const url=await g.evaluate(()=>urlFor(infoNow()));
 a(url.startsWith(base+atlas+'#gift='));
 await play.close();
 const mail=await visit(browser,url.slice(base.length));
 const viewer=await studio(mail);
 await viewer.waitForSelector('#worldJacket.travel-jacket canvas');
 a.equal(await viewer.evaluate(()=>received.i),byKey.tiantan.id);
 await viewer.click('#envelope');await viewer.click('#turnGift');await viewer.click('#reply');
 await viewer.waitForFunction(()=>phase==='fold'&&!busy);
 a.equal(await viewer.evaluate(()=>model().key),'tiantan');
 await mail.close()
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined});
 try{
  for(const test of [gallery,paperCalendar,frost,windowGame,rams,landmarks]){
   if(process.argv.length>2&&!process.argv.includes(test.name))continue;
   await test(b);a.deepEqual(errors,[]);console.log('PASS',test.name)
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e,errors);process.exitCode=1});
