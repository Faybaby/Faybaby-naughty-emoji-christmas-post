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
 require('./paper.cjs').installStudio(output,writeHash);
 const keys=pages.flatMap(e=>e.motifs);
 assert.deepEqual(Object.keys(drawings).sort(),keys.sort(),'Each edition needs a unique illustration');
 write(output,pages,k=>drawings[k]());
 const script='(()=>{\n'+read('holidays/layer.js')+'\n'+read('holidays/motion.js')+'\n'+read('holidays/edition.js')+'\n})();';
 new vm.Script(script);
 const assets={gameJs,gameCss,css:writeHash('holiday','css',read('holidays/edition.css')),
  js:writeHash('holiday','js',script),language:writeHash('paper-language','js',fs.readFileSync('public/spring-paper/paper.js'))};
 return [null,...pages].map(e=>{
  const path=e?e.path:indexPath,dir=output+path.slice(1);
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(dir+'index.html',themedPage(render(e,assets)));
  const images=e?available(e).map(i=>asset(e,i)):[];
  return {path,images,lastmod:'2027-01-01',
   title:e?e.en+(images.length?' Cards':' Messages'):'U.S. Holiday Cards'};
 });
}
module.exports={build,drawings};
