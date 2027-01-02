'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {indexPath,pages}=require('./calendar.cjs');
const {write}=require('./print.cjs');
const {asset,available}=require('./covers.cjs');
const {render}=require('./pages.cjs');
const drawings=Object.assign({},require('./animals.cjs'),require('./botanicals.cjs'),
 require('./celebrate.cjs'),require('./lamplight.cjs'),require('./table.cjs'),
 require('./emblems.cjs'),require('./writing.cjs'),require('./landscape.cjs'));

function build(output,{themedPage,read,writeHash,gameJs,gameCss}){
 const keys=pages.flatMap(e=>e.motifs);
 assert.deepEqual(Object.keys(drawings).sort(),keys.sort(),'Each edition needs a unique illustration');
 write(output,pages,k=>drawings[k]());
 const script='(()=>{\n'+read('holidays/layer.js')+'\n'+read('holidays/motion.js')+'\n'+read('holidays/edition.js')+'\n})();';
 new vm.Script(script);
 // Only Easter and New Year need the workshop's articulated cut-paper animation.
 require('./folds/index.cjs').writeFolds(output);
 const {folds}=require('./paper.cjs');
 const sheets=folds.filter(p=>p.theme==='holiday-new-year'||p.theme==='holiday-easter');
 const patterns=Object.fromEntries(sheets.map(({id,n,preview})=>[id,{n,preview}]));
 const paperScript=['(()=>{', 'const patterns='+JSON.stringify(patterns)+';',
  'const PI=Math.PI,reduce=matchMedia("(prefers-reduced-motion: reduce)");',
  'const noise=()=>{},canvas=size=>Object.assign(document.createElement("canvas"),{width:size,height:size});',
  ...['fold-geometry','unfold'].map(file=>fs.readFileSync('public/spring-paper/studio/'+file+'.js','utf8')),
  read('holidays/open-paper.js'),'})();'].join('\n');
 new vm.Script(paperScript);
 const assets={gameJs,gameCss,bridge:writeHash('paper-bridge','css',fs.readFileSync('public/spring-paper/occasion-bridge.css')),paper:writeHash('paper-opener','js',paperScript),css:writeHash('holiday','css',read('holidays/edition.css')),
  js:writeHash('holiday','js',script),language:writeHash('paper-language','js',fs.readFileSync('public/spring-paper/paper.js'))};
 return [null,...pages].map(e=>{
  const path=e?e.path:indexPath,dir=output+path.slice(1);
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(dir+'index.html',themedPage(render(e,assets)));
  const images=e?available(e).map(i=>asset(e,i)):[];
  return {path,images,lastmod:'2027-01-01',
   title:e?e.en+(images.length?' Cards':' Messages'):'Holiday Cards by Country'};
 });
}
module.exports={build,drawings};
