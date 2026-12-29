import assert from 'node:assert/strict';
import fs from 'node:fs';
import {viewerCards,cards,selectableCards} from '../public/emoji-connect/catalog.mjs';
import {validColor,safeColor,colorMatrix,dragColor} from '../public/emoji-connect/card-color.mjs';
assert.equal(new Set([...cards,...viewerCards]).size,70);assert.equal(new Set([...cards,...selectableCards]).size,50);
assert.equal(colorMatrix([100,0]),'1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0');
assert.deepEqual(dragColor([100,0],80,80,'x'),[100,88]);
assert.deepEqual(dragColor([100,0],80,-80,'y'),[180,0]);
assert.deepEqual(dragColor([100,0],-200,100,'x'),[100,-100]);
assert.deepEqual(dragColor([100,0],0,100,'y'),[0,0]);
for(const val of [null,[-1,0],[181,0],[100,101],['100',0],[100,'url()'],[100,0,1]]){assert(!validColor(val));assert.deepEqual(safeColor(val),[100,0])}
const m=colorMatrix([100,100]).split(' ').map(Number);assert(m[0]<1&&m[12]>1);
const inverse=colorMatrix([100,-100]).split(' ').map(Number);assert(inverse[0]>1&&inverse[12]<1);
for(const c of [[100,100],[100,-100],[0,77],[180,-88]]){const mat=colorMatrix(c).split(' ').map(Number);for(let i=0;i<3;i++)assert(Math.abs(mat[i*5]+mat[i*5+1]+mat[i*5+2]+mat[i*5+4]-1)<.00003,'white paper stays neutral');}
const html=fs.readFileSync('dist/emoji-connect/index.html','utf8'),css=fs.readFileSync('dist/emoji-connect/post.css','utf8');
assert(!html.includes('id="mail-shuffle"'));assert(css.includes('overflow-x:auto'));assert(css.includes('scroll-snap-type:x proximity'));
console.log('PASS 70 unique mapped covers; bounded neutral/warm/cool color matrices, independent axes and old default.');
