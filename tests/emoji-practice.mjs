import assert from 'node:assert/strict';
import {helpers,helperNames,pickHelper,response,shouldSurprise,missions} from '../public/emoji-connect/practice.mjs';
assert.equal(helpers.length,7);
assert.equal(shouldSurprise(()=>0.099999),true);assert.equal(shouldSurprise(()=>0.1),false);assert.equal(shouldSurprise(()=>0.999),false);
assert.deepEqual(helpers.map(h=>h.key),['santa','tree','reindeer','dog','sock','fries','gull']);
for(const h of helpers){
 for(const names of Object.values(helperNames))assert(names[h.key]);
 assert(new Set(h.cards).size>=3);
 assert.equal(response(h,4,'emoji',['🎄']).kind,'card');
 const complete=response(h,1,'emoji',[missions[h.key].targets[0]]);assert.equal(complete.goal,true);assert(h.cards.includes(complete.bonus));
 if(!missions[h.key].targets.includes('❤️'))assert.deepEqual(response(h,1,'emoji',['❤️']).value,h.heart);
 assert.deepEqual(response(h,2,'emoji',['🍪']).value,h.food);
 assert.notEqual(pickHelper(()=>0,h.key).key,h.key);
}
assert.notDeepEqual(helpers[0].hello,helpers[1].hello);
assert.deepEqual(helpers[4].hello,['🧦','💨','🤢','😂']);
assert.deepEqual(response(helpers[5],1,'emoji',['🐦']).value,['🍟','😱','🐦','💨']);
assert.deepEqual(response(helpers[6],1,'emoji',['🍟']).value,['🐦','💨','🍟','😋','‼️']);
console.log('PASS seven distinct automated character personas, themed card rotation, heart/food reactions and no immediate repeat.');
