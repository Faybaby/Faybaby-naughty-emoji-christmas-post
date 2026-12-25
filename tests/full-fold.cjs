const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('src/app.js','utf8');
const sourceBlock=source.slice(source.indexOf('      const shareOpenings='),source.indexOf('      function encodePayload('));
const context={ROLE_KEYS:['dad'],ROLES:{dad:{defaultSign:'QA'}},cleanCardClue:()=>null,classicInk:()=>null};
const {compactCard,expandCard}=vm.runInNewContext(sourceBlock+';({compactCard,expandCard})',context);
const data={k:'dad',e:['🎄'],m:'Merry Christmas'};
for(const opening of ['envelope','shuffle','ring','sleigh','direct']){
 const b=compactCard({...data,opening});
 const aFormat=compactCard({...data,opening,foldFormat:'portrait'});
 a.equal(aFormat[2],b[2]|512);
 a.equal(expandCard(aFormat).opening,opening);a.equal(expandCard(aFormat).foldFormat,'portrait');
 a.equal(expandCard(b).opening,opening);a.equal(expandCard(b).foldFormat,undefined);
 a.equal(compactCard({...data,opening,scratch:true,foldFormat:'portrait'})[2],b[2]|4|512);
}
const start=source.indexOf('  function size(){\n   if(run!==foldRun)return;',source.indexOf('async function unfold('));
const measure=source.slice(start,source.indexOf('  const viewport=window.visualViewport;',start));
for(const [dw,dh] of [[296,460],[366,548],[414,610],[1024,650],[680,250]]){
 const c={run:1,foldRun:1,folioDesk:{clientWidth:dw,clientHeight:dh},W:1200,H:1600,foldWide:false,previewWidth:0,portraitFront:{style:{}},fullFoldPage:{style:{}},sheet:{style:{}}};
 vm.runInNewContext(measure+';size()',c);
 const {width,height,left}=c.sheet.style;
 a.equal(c.fullFoldPage.style.width,width);a.equal(c.fullFoldPage.style.height,height);
 a.equal(c.fullFoldPage.style.left,left);a.equal(c.sheet.style.top,height);
 a(Math.abs(parseFloat(width)/parseFloat(height)-.75)<1e-10);
 a(parseFloat(width)<=dw-12);a(parseFloat(height)<=dh*.96+.001);
}
console.log('PASS four animations and direct mode preserve A/B in shared links; A has two exactly equal 3:4 leaves at five viewport sizes.');

const logic=source.slice(source.indexOf(' function automaticFoldFormat('),source.indexOf(' function cardData('));
const foldFor=vm.runInNewContext(logic+';automaticFoldFormat',{graphemes:s=>Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(s),e=>e.segment)});
for(const [text,format] of [
 ['Hello',undefined],['A'.repeat(150),undefined],['A'.repeat(151),'portrait'],
 ['愿'.repeat(75),undefined],['愿'.repeat(76),'portrait'],
 ['🎄'.repeat(76),'portrait'],['A\nB\nC\nD\nE',undefined],['A\nB\nC\nD\nE\nF','portrait']
])a.equal(foldFor(text),format);
a(source.includes('foldFormat:automaticFoldFormat(message)'));
a(source.includes('const data=friend?state.unwrapData:cardData()'));
