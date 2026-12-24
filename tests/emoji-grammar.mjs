import assert from 'node:assert/strict';
import {translateMessage,wishAllowed,validBrandRuns,MAX_EMOJI} from '../public/emoji-connect/wish.mjs';
const examples=[
 ['明天我想和朋友去海边，但不想下雨。',['📅','➡️','🙋','💭','🤝','👫','➡️','🏖️','⚖️','🚫','💭','🌧️']],
 ['I do not like rain',['🙋','🚫','❤️','🌧️']],
 ['No me gusta la lluvia',['🚫','❤️','🌧️']],
 ['私は猫が好き',['🙋','🐱','❤️']],
 ['I miss you',['🙋','🥺','👉']],
 ['Je t’aime',['🙋','❤️','👉']],
 ['非黑即白',['⚫','↔️','⚪','🚫','🌈']]
];
for(const [input,expected] of examples){const x=translateMessage(input);assert.deepEqual(x.icons,expected,input);assert(x.matched);assert(!x.icons.includes('🎅'));}
const wish=translateMessage('我的圣诞愿望是要一个Jellycat的小熊');
assert(wish.icons.includes('🎅')&&wish.icons.includes('🧸')&&validBrandRuns(wish.icons));
for(const input of ['unfamiliar word nearly untranslatable','仿佛非黑即白边个高高大大的词','I love you!','私のクリスマスの願いは旅行','明天去海边']){const r=translateMessage(input);assert(r.icons.every(x=>wishAllowed.includes(x)));assert(r.icons.length<=MAX_EMOJI);}
const abstract=translateMessage('设计的基本知识、概念、理论、原则');assert(abstract.matched&&abstract.icons.length>=10);const unknown=translateMessage('quasarfloop secondfloop thirdfloop');assert.equal(unknown.unknown.length,3);assert.equal(unknown.icons.filter(x=>x==='❓').length,3);assert(!unknown.matched&&unknown.icons.includes('❓')&&!unknown.icons.includes('🎁'));
console.log('PASS ordered multilingual grammar, negation, time, comparison, explicit Santa wish, unknown marker and allowed emoji only');

const questionCases=[
 ['困不困',['😴','❓']],['你困不困',['👉','😴','❓']],['困不困？',['😴','❓']],['你不困吗',['👉','🚫','😴','❓']],['累不累',['😩','❓']],['Are you sleepy?',['👉','😴','❓']],['Are you tired',['👉','😩','❓']],['眠いですか',['😴','❓']],['眠くないですか',['🚫','😴','❓']],['졸려요?',['😴','❓']],['¿Tienes sueño?',['👉','😴','❓']]
];for(const [source,expected] of questionCases){const r=translateMessage(source);assert.deepEqual(r.icons,expected,source);assert(r.matched,source)}
console.log('PASS language-specific question syntax; does not misinterpret A-not-A as literal negation.');
