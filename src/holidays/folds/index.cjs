'use strict';
const fs=require('node:fs');
const {svg}=require('./tools.cjs');
const plates={
 ...require('./valentine.cjs'),
 ...require('./garden.cjs'),
 ...require('./pranks.cjs'),
 ...require('./family.cjs'),
 ...require('./midnight.cjs'),
 ...require('./lights.cjs'),
 ...require('./east.cjs'),
 ...require('./nature.cjs'),
 ...require('./festivals.cjs'),
 ...require('./winter.cjs'),
 ...require('./landmarks.cjs'),
 ...require('./parade.cjs'),
 ...require('./community.cjs'),
 ...require('./voyages.cjs'),
 ...require('./almanac.cjs'),
 ...require('./monuments.cjs'),
 ...require('./sheep.cjs')
};

function writeFolds(output){
 const dir=output+'spring-paper/folds/';
 fs.mkdirSync(dir,{recursive:true});
 for(const [key,plate] of Object.entries(plates))fs.writeFileSync(dir+key+'.svg',svg(plate))
}
function fold(key,id){
 if(!Object.hasOwn(plates,key))throw Error('Missing folded sheet: '+key);
 return {...plates[key],id,key,preview:'/spring-paper/folds/'+key+'.svg'}
}
module.exports={fold,plates,writeFolds};
