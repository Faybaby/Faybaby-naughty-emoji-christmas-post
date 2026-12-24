// Local-only automatic holiday characters. They are always identified as
// practice helpers and never join the real-person relay or use private drafts.
export const helpers=[
 {key:'santa',animal:'🎅',cards:[138,155,140],hello:['🎅','📜','✅','🎁'],replies:[['🎅','🧝','🎁','✨'],['🎁','🎁','🎁'],['📜','✅','🔔'],['🍪','🥛','😋']],heart:['🤗','❤️','🎅'],food:['🍪','🥛','😋','🎅']},
 {key:'tree',animal:'🎄',cards:[125,154,69],hello:['🎄','🌟','🔔','✨'],replies:[['🎄','✨','🎄'],['🌟','🔔','🎀'],['❄️','🎄','❄️'],['🎁','🎄','🎁']],heart:['🌟','❤️','🎄'],food:['🎄','❓','🍪']},
 {key:'reindeer',animal:'🦌',cards:[128,139,156],hello:['🦌','🥕','🛷','💨'],replies:[['🦌','💨','💨','🛷'],['🥕','🥕','😋'],['🦌','🛷','🌟'],['🔔','🐾','❄️']],heart:['🦌','🫶','❄️'],food:['🥕','😋','🦌']},
 {key:'dog',animal:'🐶',cards:[127,140,151],hello:['🐶','🐾','🦴','🎁'],replies:[['🐶','🐾','🐾','💕'],['🦴','😋','🐶'],['🐶','🧦','💨'],['🎁','🐶','🐾']],heart:['🐶','💕','🐾','🐾'],food:['🦴','😋','🐶']},
 {key:'sock',animal:'🧦',cards:[127,134,140],hello:['🧦','💨','🤢','😂'],replies:[['🧦','💨','💨','🤣'],['🎁','🧦','😵'],['🧦','🫧','🧼'],['🧦','😂','💨']],heart:['🧦','❤️','🤢'],food:['🧦','🍪','🤢']},
 {key:'fries',animal:'🍟',cards:[140,122,127],hello:['🍟','✨','😎','🍟'],replies:[['🍟','🧂','😋'],['🍟','👀','🐦','😱'],['🍟','💨','💨'],['🍟','🤝','🎁']],heart:['🍟','❤️','🍟'],food:['🍟','🍟','😋']},
 {key:'gull',animal:'🐦',cards:[132,129,140],hello:['🐦','🌊','👀','🍟'],replies:[['🐦','👀','🍟','❓'],['🐦','💨','🍟','😋'],['🌊','🐦','🐦','🍟'],['🐦','🍟','🪽','💨']],heart:['🐦','❤️','🍟'],food:['🐦','💨','🍟','😋']}
];
export const helperNames={
 en:{santa:'Santa Claus',tree:'Christmas Tree',reindeer:'Santa’s Reindeer',dog:'The Neighbor’s Dog',sock:'Dad’s Smelly Sock',fries:'McDonald’s Fries',gull:'The Fries-Hungry Seagull'},
 zh:{santa:'圣诞老人',tree:'圣诞树',reindeer:'圣诞老人的驯鹿',dog:'邻居家的小狗',sock:'爸爸的臭袜子',fries:'麦当劳的薯条',gull:'想吃薯条的海鸥'},
 ja:{santa:'サンタクロース',tree:'クリスマスツリー',reindeer:'サンタのトナカイ',dog:'お隣のワンちゃん',sock:'パパのくさい靴下',fries:'マクドナルドのポテト',gull:'ポテトが欲しいカモメ'},
 es:{santa:'Papá Noel',tree:'Árbol de Navidad',reindeer:'Reno de Papá Noel',dog:'El perrito del vecino',sock:'El calcetín apestoso de papá',fries:'Las patatas de McDonald’s',gull:'La gaviota que quiere patatas'}
};
export function shouldSurprise(random=Math.random){return random()<0.10;}
export function pickHelper(random=Math.random,last=''){
 const choices=helpers.filter(h=>h.key!==last);
 return choices[Math.min(choices.length-1,Math.floor(random()*choices.length))];
}
export const missions={
 santa:{asks:['🎁','❓','🎅'],targets:['🎁','✅'],success:['🎅','📜','✅','🎁','‼️']},
 tree:{asks:['🎄','⭐','❓'],targets:['⭐','🌟','✨','🔔','🎀'],success:['🌟','🎄','✨','‼️']},
 reindeer:{asks:['🦌','🥕','❓'],targets:['🥕'],success:['🦌','🥕','😋','🛷','‼️']},
 dog:{asks:['🐶','🦴','❓'],targets:['🦴'],success:['🐶','🦴','🐾','💕','‼️']},
 sock:{asks:['🧦','💨','⁉️'],targets:['🤢','💨','🤣'],success:['🧦','💨','🤣','‼️']},
 fries:{asks:['🍟','🐦','😱','❗'],targets:['❤️','🫶','🚫'],success:['🍟','🫶','✨','✅']},
 gull:{asks:['🐦','👀','🍟','❓'],targets:['🍟'],success:['🐦','💨','🍟','😋','‼️']}
};
export function response(helper,turn,kind,value){
 const mission=missions[helper.key];
 if(kind==='emoji'&&Array.isArray(value)&&value.some(e=>mission.targets.includes(e))){
  return {kind:'emoji',value:mission.success,goal:true,bonus:helper.cards[(turn+1)%helper.cards.length]};
 }
 if(kind==='card'||turn%4===0)return {kind:'card',value:helper.cards[(Math.floor(turn/3)+helper.cards.length-1)%helper.cards.length]};
 if(Array.isArray(value)){
  if(helper.key==='fries'&&value.some(e=>['🐦','🪽'].includes(e)))return {kind:'emoji',value:['🍟','😱','🐦','💨']};
  if(helper.key==='gull'&&value.includes('🍟'))return {kind:'emoji',value:['🐦','💨','🍟','😋']};
  if(value.some(e=>['❤️','💖','💛','💕','🫶','🤗','💌'].includes(e)))return {kind:'emoji',value:helper.heart};
  if(value.some(e=>['🍪','🥛','🥕','🦴','🍗','🍟'].includes(e)))return {kind:'emoji',value:helper.food};
 }
 return {kind:'emoji',value:turn%3===2?mission.asks:helper.replies[(turn-1)%helper.replies.length],huge:helper.key==='sock'&&turn%2===0};
}
