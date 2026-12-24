// A local intent/reply book. Each character has its own motives and multiple
// reactions to a repeated input, rather than reusing one generic food answer.
const variants=s=>s.split('|').map(x=>x.trim().split(/\s+/u));
const book=defs=>Object.fromEntries(Object.entries(defs).map(([k,v])=>[k,variants(v)]));
export const personaQA={
 santa:book({
  hello:'🎅 👋 🤗|🎅 🔔 🎄|🎅 🛷 👋 ✨',
  heart:'🎅 ❤️ 🤗|🎁 💖 🎅|🫶 🎅 ✨',
  fries:'🎅 🍟 😋|🎅 🍟 🍪 ❓|🍟 🥛 🎅 😂',
  food:'🎅 🍪 🥛 😋|😋 🎅 🍽️|🎅 🍪 ❤️',
  gift:'🎅 🎁 ✅ ✨|📜 🎅 🎁|🎅 🛷 🎁 💨',
  question:'🎅 👂 ❓|📜 ✍️ 🎅|🤔 🎅 👉 🎁',
  sad:'🎅 🤗 💖|🎅 🥺 ❤️|🎁 🎅 🌟',
  laugh:'🎅 😂 🔔|🎅 🤭 🎄|🎅 🤣 💨',
  reject:'🎅 🤔 ❓|🎅 🙏 ❤️|🎅 🎁 ↩️',
  travel:'🎅 🛷 🌍|🦌 🎅 ❄️|🎅 ✈️ 🎄',
  sleep:'🎅 🌙 💤|🎄 🛌 ⭐|🎅 🤫 🎁',
  default:'🎅 📜 👀|🎅 💭 🎁|🎄 🎅 ✨'
 }),
 tree:book({
  hello:'🎄 👋 ✨|🎄 🔔 🌟|🎄 🤗 🎀',
  heart:'🎄 ❤️ 🌟|🎀 🎄 💖|🎄 🫶 ✨',
  decor:'⭐ 🎄 🤩|🎀 🎄 🔔|🎄 ✨ 🌟',
  fries:'🎄 🍟 ❓|🍟 ➡️ 🎄 🤔|🎄 🍟 🚫 😂',
  food:'🎄 🍪 ❓|🎄 🥛 🤔|🍗 🎄 😅',
  gift:'🎁 🎄 🎁|🎄 👀 🎁|🎀 🎄 💖',
  question:'🎄 ⭐ ❓|🎄 🔔 👀|🎄 ❄️ 🤔',
  sad:'🎄 ✨ 🤗|🎄 💖 🥺|🌟 🎄 🫶',
  laugh:'🎄 😂 🔔|🎄 🤣 ✨|🎄 🎀 😜',
  reject:'🎄 😢 💡|🎄 🤔 ⭐|🎄 🚫 🥺',
  travel:'🎄 🌍 ❄️|🎄 🏠 🧳|🎄 🛷 😂',
  sleep:'🎄 🌙 ⭐|🎄 🤫 💤|🌙 🎄 ✨',
  default:'🎄 🌟 ✨|🎄 🔔 🎀|🎄 ❄️ 🌲'
 }),
 reindeer:book({
  hello:'🦌 👋 🥕|🦌 🔔 🛷|🦌 🐾 ✨',
  heart:'🦌 🫶 ❄️|🦌 ❤️ 🥕|🦌 🤗 🔔',
  carrot:'🦌 🥕 😋|🥕 🥕 🦌 🤩|🦌 🥕 🛷 💨',
  fries:'🦌 🍟 🤨 🥕|🍟 ➡️ 🦌 😅|🦌 🍟 ❓ 🥕',
  food:'🦌 🍪 😋|🦌 🥛 🤔|🦌 🍽️ 🥕',
  gift:'🦌 🎁 🛷|🦌 🔔 🎁|🎁 🦌 🌟',
  question:'🦌 🥕 ❓|🦌 👀 🛷|🦌 🤔 🔔',
  sad:'🦌 🤗 ❄️|🦌 ❤️ 🥺|🦌 🌟 🫶',
  laugh:'🦌 😂 💨|🦌 🤣 🔔|🦌 🐾 😜',
  reject:'🦌 🥺 🥕|🦌 🤔 ❗|🦌 🙈 🛷',
  travel:'🦌 🛷 💨|🦌 🌍 🌟|🦌 ❄️ 🏔️',
  sleep:'🦌 🌙 💤|🦌 🥱 🥕|🦌 🤫 ⭐',
  default:'🦌 🥕 👀|🦌 🔔 🐾|🦌 🛷 ❄️'
 }),
 dog:book({
  hello:'🐶 👋 🐾|🐶 🐾 💕|🐶 🤩 🦴',
  heart:'🐶 ❤️ 🐾|🐶 💕 🤗|🐶 🫶 🐾',
  bone:'🐶 🦴 😋|🦴 🦴 🐶 🤩|🐶 🦴 🐾 💨',
  fries:'🐶 👀 🍟|🐶 🍟 😋|🐶 🍟 🐾 🏃',
  food:'🐶 🍪 😋|🐶 🍗 👀|🐶 🍽️ 🐾',
  gift:'🐶 🎁 🐾|🐶 🎁 ❤️|🎁 🐶 😍',
  question:'🐶 👂 ❓|🐶 🦴 👀|🐶 😯 🐾',
  sad:'🐶 🥺 🤗|🐶 ❤️ 🐾|🐶 💕 🫶',
  laugh:'🐶 😂 🐾|🐶 🤣 🦴|🐶 😜 💨',
  reject:'🐶 🥺 🐾|🐶 🙈 💔|🐶 🤔 ❓',
  clean:'🐶 🫧 🐾|🐶 🛁 😂|🐶 🧼 😬',
  travel:'🐶 🏃 🐾|🐶 🚗 👀|🐶 🧳 🐾',
  sleep:'🐶 💤 🦴|🐶 🌙 🐾|🐶 😴 💕',
  default:'🐶 🐾 🦴|🐶 👀 🧦|🐶 🐾 💨'
 }),
 sock:book({
  hello:'🧦 👋 💨|🧦 🤢 😂|🧦 🤝 🧼 🚫',
  heart:'🧦 ❤️ 🤢|🧦 🫶 💨|🧦 💖 😏',
  stink:'🧦 💨 🤢|🧦 💨 💨 🤣|🧦 😎 💨 💯|🧦 💨 🏃 😂',
  clean:'🧦 🧼 🚫 😱|🧦 🫧 😤|🧦 🧺 💨 🏃|🧦 🛁 😳',
  fries:'🧦 🍟 🤢 🚫|🍟 👀 🧦 💨|🧦 🍟 😵‍💫 😂|🍟 🧦 💨 🤮',
  food:'🧦 🍪 🤢|🧦 🍗 🚫|🧦 🥛 💨',
  gift:'🎁 🧦 💨|🧦 🎁 🤢|🎀 🧦 🤣',
  question:'🧦 👃 ❓|🧦 💨 ⁉️|🧦 🤔 🧺',
  sad:'🧦 🥺 🫂|🧦 ❤️ 💨|🧦 🧻 🤗',
  laugh:'🧦 🤣 💨|🧦 😂 👃|🧦 😎 🤭',
  reject:'🧦 😤 💨|🧦 😱 🧼|🧦 🙄 🚫',
  travel:'🧦 👟 💨|🧦 🧳 🤢|🧦 🏃 🧺',
  sleep:'🧦 🛏️ 💨|🧦 💤 🤢|🧦 🌙 👟',
  default:'🧦 👟 💨|🧦 🧺 🚫|🧦 👃 😏|🧦 💨 👑'
 }),
 fries:book({
  hello:'🍟 👋 😎|🍟 ✨ 🤗|🍟 👀 🐦',
  heart:'🍟 ❤️ 🍟|🍟 🫶 ✨|🍟 💖 😎',
  bird:'🍟 😱 🐦 💨|🍟 🛡️ 🐦|🍟 🚫 🐦 🏃',
  fries:'🍟 🍟 🤝|🍟 🧂 😎|🍟 🤩 🍟',
  food:'🍟 🍔 🤝|🍟 🍦 😋|🍟 🍽️ 😎',
  gift:'🍟 🎁 🤩|🍟 🎀 ✨|🎁 🍟 🫶',
  question:'🍟 🐦 ❓|🍟 🧂 🤔|🍟 👀 ⁉️',
  sad:'🍟 🥺 ❤️|🍟 💖 🤗|🍟 😢 🐦',
  laugh:'🍟 🤣 🧂|🍟 😂 💨|🍟 😜 🍟',
  reject:'🍟 😤 🚫|🍟 😱 🐦|🍟 🙈 🫶',
  travel:'🍟 💨 🏃|🍟 🏖️ 😎|🍟 🧳 🐦',
  sleep:'🍟 💤 🧂|🍟 🌙 🤫|🍟 😴 🍔',
  default:'🍟 🧂 😎|🍟 👀 🐦|🍟 💨 🏃'
 }),
 gull:book({
  hello:'🐦 👋 🍟|🐦 🌊 👀|🐦 🪽 ✨',
  heart:'🐦 ❤️ 🍟|🐦 🫶 🌊|🐦 💖 🪽',
  bird:'🐦 🐦 🤝|🐦 🪽 🌊|🐦 👀 🐦',
  fries:'🐦 💨 🍟 😋|🐦 🍟 🍟 🤩|🐦 🍟 🪽 💨|🐦 🍟 👑',
  food:'🐦 👀 🍪|🐦 🍗 ❓|🐦 🍔 💨',
  gift:'🐦 🎁 👀|🐦 🎁 🍟|🐦 🪽 💖',
  question:'🐦 🍟 ❓|🐦 👀 👉 🍟|🐦 🤔 🌊',
  sad:'🐦 🥺 🍟|🐦 🤗 🪽|🐦 ❤️ 🌊',
  laugh:'🐦 🤣 🍟|🐦 😂 💨|🐦 😜 🪽',
  reject:'🐦 😤 🍟|🐦 🥺 👀|🐦 🚫 💨',
  travel:'🐦 🪽 🌍|🐦 🌊 🏖️|🐦 ✈️ 🍟',
  sleep:'🐦 💤 🌙|🐦 🤫 🪽|🐦 😴 🍟',
  default:'🐦 👀 🍟|🐦 🪽 🌊|🐦 💨 🍟'
 })
};
const has=(values,options)=>options.some(e=>values.includes(e));
export function classify(helper,values){
 const a=Array.isArray(values)?values:[];
 if(helper.key==='sock'&&has(a,['🧼','🫧','🧺','🛁','🚿']))return 'clean';
 if(helper.key==='sock'&&has(a,['🤢','🤮','👃','💨','🧦']))return 'stink';
 if(['fries','gull'].includes(helper.key)&&has(a,['🐦','🪽','🕊️','🦅']))return 'bird';
 if(helper.key==='tree'&&has(a,['⭐','🌟','✨','🔔','🎀','🎄']))return 'decor';
 if(helper.key==='reindeer'&&a.includes('🥕'))return 'carrot';
 if(helper.key==='dog'&&a.includes('🦴'))return 'bone';
 if(helper.key==='dog'&&has(a,['🧼','🛁','🫧']))return 'clean';
 if(a.includes('🍟'))return 'fries';
 if(has(a,['🎁','💝','💐','🎀']))return 'gift';
 if(has(a,['❤️','❤','💖','💗','💕','💓','🫶','🤗','💌','😘','😍','🥰']))return 'heart';
 if(has(a,['😢','😭','🥺','😞','😔','💔','😿']))return 'sad';
 if(has(a,['😂','🤣','😆','😹','😜','🤭']))return 'laugh';
 if(has(a,['🚫','❌','🙅','🙅‍♀️','🙅‍♂️','😠','😡','👎']))return 'reject';
 if(has(a,['❓','❔','⁉️','🤔','🫤','🤨']))return 'question';
 if(has(a,['👋','🙋','🖐️','🤝','✌️']))return 'hello';
 if(has(a,['😴','💤','🌙','🥱','🛏️']))return 'sleep';
 if(has(a,['✈️','🛷','🚗','🌍','🌎','🌏','🏖️','🏔️','🚀','🧳']))return 'travel';
 if(has(a,['🍪','🥛','🥕','🦴','🍗','🍔','🍰','🍓','🍕','🍎','🍩','🍦','🍽️','☕','🍫','🥤']))return 'food';
 return 'default';
}
export function answer(helper,turn,values,context={}){
 const intent=classify(helper,values);
 const choices=personaQA[helper.key][intent]||personaQA[helper.key].default;
 const counts=context.counts??(context.counts={});
 const count=counts[intent]??0;counts[intent]=count+1;
 let i=(count+(context.seed??0))%choices.length;
 if(choices[i].join(' ')===context.last&&choices.length>1)i=(i+1)%choices.length;
 const value=choices[i];context.last=value.join(' ');
 return {kind:'emoji',value, intent};
}
