const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const guides=require('../src/play-guides.cjs');
const {shotPath,clipPath}=require('../src/guide-postcards.cjs');
const htmlFor=p=>fs.readFileSync('dist'+p+'index.html','utf8');
const home=htmlFor('/');
a(home.indexOf('href="/guides/"')>home.indexOf('id="ax-home-guide"'),'Home guide link must be below the tool');
const hub=htmlFor('/guides/');
const guideSection=h=>h.match(/<ul class="post-folios"[\s\S]*?<\/ul>/)[0];
a(home.indexOf('id="features"')>home.indexOf('id="screen-hero"'));
a(home.indexOf('id="features"')<home.indexOf('id="how-it-works"'));
a.equal(guideSection(home),guideSection(hub),'Home and hub should share the visual entry points');
for(const p of guides.pages.slice(1)){
 const cards=guideSection(home);
 const card=cards.match(new RegExp('<a class="post-folio[^"]*" href="'+p.path+'"[^>]+>([\\s\\S]*?)</a>'))?.[1];
 a(card?.includes('<h3'),'Heading must remain inside each functional link');
 a.equal(fs.readFileSync('dist'+shotPath(p.key)).readUInt16BE(0),0xffd8);
 const mp4=fs.readFileSync('dist'+clipPath(p.key));
 a.equal(mp4.toString('ascii',4,8),'ftyp');
 a(mp4.length<200000,'Keep each inline clip small');
 if(['emoji','sharing'].includes(p.key)){
  a(card.includes('data-demo-motion="'+p.key+'"'));
  a(!card.includes('<video'));
 }else{
  const [w,h]=p.key==='box'?[640,650]:[390,768];
  a(card.includes('data-demo-src="'+clipPath(p.key)+'" width="'+w+'" height="'+h+'"'));
  a(card.includes(shotPath(p.key,true)));
 }
 a(htmlFor(p.path).includes('data-demo-src="'+clipPath(p.key)+'"'));

}
a(!home.includes('<h3>Photos stay out of links</h3>'),'Old static feature panels should be removed');
for(const p of guides.pages){
 const html=htmlFor(p.path);
 a(html.includes('id="quick-answer"')&&html.includes('"@type":"BreadcrumbList"'));
 a(html.includes('src="'+(shotPath(p.key)||'/art/'+p.art+'.webp')+'"'));
 a.equal((html.match(/<h1>/g)||[]).length,1);
 const link=html.match(/href="\/#card=([^"]+)"/);
 const card=JSON.parse(Buffer.from(link[1],'base64url').toString());
 a.equal(typeof card.m,'string');
 a.equal(card.voice===true,p.key==='voice');
 if(p.key==='sharing'){a.equal(card.deck,57);a.equal(require('../src/covers.json')[card.coverIndex].image,62);a(guideSection(home).includes('/art/62.webp'));}
}
const html=htmlFor('/guides/emoji-clues/');
const src=html.match(/src="(\/assets\/emoji-practice[^"]+)"/)[1];
const css=html.match(/href="(\/assets\/guides[^"]+)"/)[1];
a(fs.readFileSync('dist'+css,'utf8').includes('@media(max-width:520px){.field-gallery{grid-template-columns:1fr}'));
let focused;
function element(){
 return {children:[],hidden:false,disabled:false,textContent:'',addEventListener(k,l){this[k]=l},focus(){focused=this},append(x){this.children.push(x)},replaceChildren(){this.children.length=0},get firstElementChild(){return this.children[0]}};
}
const nodes=Object.fromEntries(['clue','choices','status','start','skip'].map(k=>['practice-'+k,element()]));
const events={},pending=new Map();let clock=0;
const document={hidden:false,get activeElement(){return focused},getElementById:key=>nodes[key],createElement:element,addEventListener:(k,fn)=>events[k]=fn};
vm.runInNewContext(fs.readFileSync('dist'+src,'utf8'),{document,window:{addEventListener(){}},setTimeout(fn,ms){pending.set(++clock,[fn,ms]);return clock},clearTimeout:i=>pending.delete(i)});
const start=nodes['practice-start'],skip=nodes['practice-skip'],choices=nodes['practice-choices'],status=nodes['practice-status'];
for(const sample of guides.practice){start.click();a.equal(choices.children.length,3);a.equal(new Set(sample.answers).size,3);a.equal(pending.size,1);a.equal([...pending.values()][0][1],3000);choices.children[(sample.correct+1)%3].click();a(status.textContent.includes('Not quite'));a.equal(pending.size,1);choices.children[sample.correct].click();a(status.textContent.includes(sample.answers[sample.correct]));a.equal(pending.size,0);}
start.click();document.hidden=true;events.visibilitychange();a.equal(pending.size,0);
document.hidden=false;events.visibilitychange();a.equal([...pending.values()][0][1],3000);
[...pending.values()][0][0]();a(status.textContent.startsWith('Auto-picked'));
start.click();skip.click();a(status.textContent.startsWith('Answer'));a.equal(focused,start);
start.click();const unrelated=element();unrelated.focus();[...pending.values()][0][0]();a.equal(focused,unrelated);a(status.textContent.startsWith('Auto-picked'));
const tourScript=home.match(/src="(\/assets\/post-office-motion[^"]+)"/)[1];
function tab(id){return {id,attrs:{},events:{},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){this.events[k]=f},focus(){focused=this}};}
const tabs=Array.from({length:3},(_,i)=>tab('tab'+i)),panels=Array.from({length:3},(_,i)=>tab('panel'+i));
const track=tab('track');track.hidden=true;
const tour={dataset:{},querySelector:()=>track,querySelectorAll:s=>s.includes('tab')?tabs:panels};
let observe,unobserved;
const stage={id:'how-it-works',classList:{add(s){this[s]=true}}};
const mockDocument={querySelector:()=>null,getElementById:()=>({querySelector:()=>tour,querySelectorAll:()=>[stage]})};
const mockWindow={IntersectionObserver:true,matchMedia:()=>({matches:false})};
class MockObserver{constructor(f){observe=f;}observe(){}unobserve(node){unobserved=node;}}
vm.runInNewContext(fs.readFileSync('dist'+tourScript,'utf8'),{document:mockDocument,window:mockWindow,IntersectionObserver:MockObserver});
a.equal(track.hidden,false);a.equal(track.attrs.role,'tablist');a.equal(tour.dataset.playing,undefined);
observe([{isIntersecting:true,target:stage}]);a.equal(tour.dataset.playing,'true');a.equal(stage.classList['ax-arrived'],true);a.equal(unobserved,stage);
a.deepEqual(panels.map(p=>p.hidden),[false,true,true]);
tabs[1].events.click();a.deepEqual(panels.map(p=>p.hidden),[true,false,true]);a.equal(focused,tabs[1]);
tabs[1].events.keydown({key:'End',preventDefault(){}});a.deepEqual(panels.map(p=>p.hidden),[true,true,false]);
tabs[2].events.keydown({key:'ArrowRight',preventDefault(){}});a.equal(tabs[0].attrs['aria-selected'],'true');a.equal(focused,tabs[0]);
a(home.includes('data-ax-start')&&home.includes('/guides/sharing-help/'));
console.log('Verified 5 gameplay guides, real sample payloads, three-choice practice, retry, 3-second auto-pick, tab pause and skip.');


const loader=home.match(/src="(\/assets\/guide-motion[^"]+)"/)[1];
const loadPreview=fs.readFileSync('dist'+loader,'utf8');
function previewFixture(reduced){
 const states={counters:[],observer:null};
 const click={hidden:true,textContent:'',addEventListener(k,f){this[k]=f}};
 const group={querySelector:()=>click};
 const make=()=>({dataset:{demoSrc:'/gameplay/a.mp4'},attributes:{},src:'',muted:false,playing:false,events:{},classList:{add(){},remove(){}},closest:()=>group,addEventListener(k,f){this.events[k]=f},play(){this.playing=true;return Promise.resolve()},pause(){this.playing=false;}});
 const films=[make(),make()];
 const scene={active:false,closest:()=>group,classList:{toggle(_c,next){scene.active=next}}};
 const doc={hidden:false,events:{},querySelectorAll:s=>s==='[data-demo-motion]'?[scene]:films,addEventListener(k,f){this.events[k]=f}};
 class Observer{constructor(f){states.observer=f}observe(){}}
 vm.runInNewContext(loadPreview,{document:doc,navigator:{connection:{}},matchMedia:()=>({matches:reduced}),window:{IntersectionObserver:true},IntersectionObserver:Observer});
 return {click,films,scene,doc,show:(n,visible)=>states.observer([{target:films[n]||scene,isIntersecting:visible}])};
}
const v=previewFixture(false);
a.equal(v.click.hidden,false);a.equal(v.films[0].src,'');
v.show(0,true);a(v.films[0].playing&&v.films[0].muted);a(!v.films[1].src);
v.show(1,true);a(v.films[1].playing);v.show(0,false);a(!v.films[0].playing);
v.show(2,true);a(v.scene.active);v.click.click();a(!v.films[1].playing&&!v.scene.active);v.click.click();a(v.films[1].playing&&v.scene.active);
v.doc.hidden=true;v.doc.events.visibilitychange();a(!v.films[1].playing&&!v.scene.active);
const rm=previewFixture(true);
rm.show(0,true);a.equal(rm.films[0].src,'');rm.click.click();a(rm.films[0].playing);
const covers=require('../src/covers.json');
const paired=vm.runInNewContext('('+fs.readFileSync('src/pairing.js','utf8').match(/const presetArt=(\{[^}]+\})/)[1]+')');
for(const [role,scene] of Object.entries(paired)){
 const card=home.match(new RegExp('class="ax-recipient ax-rack-card ax-rack-'+role+'"[^>]*>([\\s\\S]*?)</article>'))?.[1];
 const img=role==='crush'?115:role==='sibling'?108:covers.find(x=>x.id===scene).image;
 a(card.includes('class="ax-rack-img" src="/art/'+img+'.webp"'));
 a(card.includes('data-select-recipient="'+role+'"'));
 a(card.includes('class="ax-idea-link"'));
}
a(home.includes('data-rack-prev')&&home.includes('data-rack-next')&&home.includes('data-rack-count'));

const coverIndex=covers.findIndex(x=>x.image===115&&x.id===35);
a(coverIndex>=0);
const appFiles=[...home.matchAll(/src="(\/assets\/card-[^"]+\.js)"/g)].map(m=>fs.readFileSync('dist'+m[1],'utf8')).join('\n');
const portraitIndex=covers.findIndex(x=>x.image===108&&x.id===28);
a(portraitIndex>=0);
a(appFiles.includes('const rackSamples='+JSON.stringify({crush:[35,coverIndex],sibling:[28,portraitIndex]})+';'));
a(appFiles.includes("edition==='rack'&&Object.hasOwn(rackSamples,key)){state.classic=false;pairArtwork(...rackSamples[key]);}"));
a(appFiles.includes("preset.closest('[data-rack-card]')?'rack':null"));
const petCases={crush:[8,131],coworker:[4,127]};
const showcase=home.slice(home.indexOf('class="ax-showcase"'),home.indexOf('id="guide"'));
for(const [role,[deck,image]] of Object.entries(petCases)){
 a(showcase.includes('src="/art/'+image+'.webp"'));
 a(showcase.includes('/?preset='+role+'&amp;note=0&amp;edition=sample#card-maker'));
 a(covers.some(p=>p.id===deck&&p.image===image));
}
const showcaseSamples=Object.fromEntries(Object.entries(petCases).map(([role,[deck,image]])=>[role,[deck,covers.findIndex(p=>p.image===image)]]));
a(appFiles.includes('const showcaseSamples='+JSON.stringify(showcaseSamples)+';'));
const showcaseStart=appFiles.indexOf('const showcaseSamples='), showcaseEnd=appFiles.indexOf("byId('ax-home-guide').addEventListener",showcaseStart);
for(const [key,[deck,index]] of Object.entries(showcaseSamples)){
 const ctx={state:{},guidePresets:{[key]:{message:'old',emojis:[]}},ROLES:{[key]:{}},drawStationery(){ctx.state.classic=true},loadRoleTemplate(){},pairArtwork(id,i){ctx.design=id;ctx.index=i},localNote:x=>x,sceneNotes:new Map([[deck,[{message:'pet wish',emojis:['🎁']}]]]),matchedMessages:new Map(),showScreen(){},roleBtns:[]};
 vm.runInNewContext(appFiles.slice(showcaseStart,showcaseEnd)+'openGuidePreset('+JSON.stringify(key)+',"sample")',ctx);
 a.equal(ctx.design,deck);a.equal(ctx.index,index);a.equal(ctx.state.classic,false);
 a.equal(ctx.state.message,'pet wish');a.equal(ctx.matchedMessages.get('pet wish'),deck);
}
a(covers.some(x=>x.image===108&&x.id===28));

const crushPage=htmlFor('/christmas-card-for-crush/');
a(crushPage.includes('class="crush-letter"')&&crushPage.includes('/art/108.webp'));
a(crushPage.includes('edition=pearl#card-maker'));
a(home.includes('id="delivery-live" type="radio" name="delivery-format" checked'));
a(home.includes('id="delivery-png" type="radio" name="delivery-format"'));
a(home.includes('See the PNG steps'));
const navHtml=home.match(/<nav class="post-footer-nav"[\s\S]*?<\/nav>/)[0];
a.equal((navHtml.match(/class="post-foot-group"/g)||[]).length,3);
for(const route of ['/guides/','/funny-animated-christmas-cards/','/funny-christmas-card-messages/','/privacy/','/terms/','/about/','/contact/','#how-it-works','#card-ideas','#faq',...Object.values(require('../src/seo-pages.cjs').p).map(p=>p.path)]){
 a(navHtml.includes('href="'+route+'"'),route);
}
a(htmlFor('/guides/').includes('href="/#card-ideas"'));

const paperRule="repeating-linear-gradient(0deg,#ac72410d 0 1px,transparent 1px 5px)";
const siteSheets=[...home.matchAll(/rel="stylesheet" href="([^"]+)"/g)].map(x=>fs.readFileSync('dist'+x[1],'utf8')).join('\n');
for(const selector of [".post-folio-copy",".ax-tour-copy",".delivery-switch"]){
 const rules=[...siteSheets.matchAll(/([^{}]+)\{([^{}]+)\}/g)];
 a(rules.some(([,sel,decl])=>sel.trim()===selector&&decl.includes(paperRule)),selector+" uses the same ruled stationery");
}

const pngPanel=home.slice(home.indexOf('class="delivery-result delivery-result--png"'),home.indexOf('id="faq"'));
a(pngPanel.includes('class="delivery-print-pocket"')&&pngPanel.includes('class="delivery-print-sheet"'));
a(!/<img\b/.test(pngPanel),'PNG delivery tile depicts a print rather than a catalog cover');
