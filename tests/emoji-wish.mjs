import assert from 'node:assert/strict';
import {translateWish,wishAllowed,MAX_EMOJI,validBrandRuns} from '../public/emoji-connect/wish.mjs';
import {allowed,animals,groups} from '../public/emoji-connect/catalog.mjs';
const cases=[
 ['我的圣诞愿望是要一个Jellycat的小熊',['🧸','🐻','🅹','🆃']],
 ['我想要 McHugs 的薰衣草小熊陪我睡觉',['🧸','🤗','💜','🌿','😴','🅼']],
 ['泡泡马特的面包脑袋，鳄鱼先动的口',['🍞','🧠','🐊','💢','👄','🅿']],
 ['I want a Nintendo Switch console',['🎮','🅽','🅷']],
 ['家族とクリスマスディナーを楽しみたい',['👨‍👩‍👧‍👦','🍽️','🍗']],
 ['Quiero vacaciones en la nieve',['🏔️','🎿','⛄','✈️']],
 ['希望妈妈健康开心',['💪','❤️','😊']]
];
for(const [input,expected] of cases){const a=translateWish(input);assert.equal(a.matched,true,input);assert.deepEqual(a.icons.slice(0,6),['🎄','✨','❄️','🙏','🎅','➡️']);for(const e of expected)assert(a.icons.includes(e),input+' '+e);assert(a.icons.every(e=>allowed.has(e)&&wishAllowed.includes(e)));assert(a.icons.length<=MAX_EMOJI);assert(validBrandRuns(a.icons));}
const unknown=translateWish('世界中の未知の物体 xyz_unrecognized');assert.equal(unknown.matched,false);assert(unknown.icons.includes('❓'));assert(unknown.icons.every(e=>allowed.has(e)));
assert.equal(translateWish('').icons.length,0);assert.equal(validBrandRuns(['🅰']),false);
for(const sign of ['❗','❓','‼️','⁉️','💢'])assert(groups.some(g=>g.includes(sign))&&allowed.has(sign));
for(const role of ['🎅','🎄','🦌','🐶','🧦','🍟','🐦'])assert(animals.includes(role));
console.log('PASS wishes in four languages, full Santa framing, brands, detailed subject, 48-emoji bounds, unknown-input review and role avatars.');
