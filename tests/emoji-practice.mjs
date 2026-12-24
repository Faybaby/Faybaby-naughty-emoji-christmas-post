import assert from 'node:assert/strict';
import {helpers,helperNames,pickHelper,response,shouldSurprise,missions} from '../public/emoji-connect/practice.mjs';
import {personaQA,classify} from '../public/emoji-connect/persona-qa.mjs';
assert.equal(helpers.length,7);assert(shouldSurprise(()=>.09));assert(!shouldSurprise(()=>.1));
for(const h of helpers){
 assert(Object.keys(personaQA[h.key]).length>=12);
 assert.equal(new Set(h.cards).size,3);
 for(const names of Object.values(helperNames))assert(names[h.key]);
 const context={};
 const sequence=Array.from({length:4},(_,i)=>response(h,i+1,'emoji',['🍟'],context).value.join(' '));
 assert(new Set(sequence).size>=3,h.key);
 assert(sequence.every((x,i)=>i===0||x!==sequence[i-1]),h.key);
 assert(response(h,1,'emoji',[missions[h.key].targets[0]],{}).goal);
 assert.equal(response(h,2,'card',127,{}).kind,'card');
 assert.notEqual(pickHelper(()=>0,h.key).key,h.key);
}
const sock=helpers.find(h=>h.key==='sock');
assert.equal(classify(sock,['🧼']),'clean');assert.equal(classify(sock,['🤢']),'stink');
assert.notDeepEqual(response(sock,1,'emoji',['🧼'],{}).value,response(sock,1,'emoji',['🍟'],{}).value);
console.log('PASS 7 differentiated Q&A libraries, repeat-aware replies, role goals and card exchange.');
