// Specific wishes take priority over filler words like "gift" and "Christmas".
const wishSubjects=[
 [/\b(?:harry\s+potter|hogwarts|wizard(?:ry)?|gryffindor)\b/i,['⚡','🪄']],
 [/\b(?:hirono|popo?[\s-]*mart|blind[\s-]*box|collectible\s+figure)\b/i,['🧸','📦']],
 [/\b(?:labubu|jellycat|teddy\s+bear)\b/i,['🧸']],
 [/\b(?:nintendo|switch\s*(?:2|game|console)|playstation|xbox|game\s+console|switch(?=\s*[.!?,]|\s*$))\b/i,['🎮']],
 [/\b(?:owl|owls)\b/i,['🦉']],
 [/\b(?:books?|novels?|bookshop)\b/i,['📚']],
 [/\b(?:pancakes?|waffles?)\b/i,['🥞']],
 [/\b(?:gingerbread|cookies?|baking)\b/i,['🍪']],
 [/\b(?:coffee|latte|cappuccino)\b/i,['☕']],
 [/\b(?:family|parents|grandparents|kids)\b/i,['🏠','❤️']],
 [/\b(?:dinner|feast|turkey)\b/i,['🍽️']],
 [/\b(?:skiing|snowboard(?:ing)?|ski\s+trip)\b/i,['🎿','🏔️']],
 [/\b(?:snow(?:y|fall|flakes)?|white\s+christmas)\b/i,['❄️']],
 [/\b(?:concert|music|guitar)\b/i,['🎶']],
 [/\b(?:trip|travel|flight|vacation)\b/i,['✈️']],
 [/\b(?:sleep|sleeping\s+in|nap|rest)\b/i,['😴']],
 [/\b(?:dogs?|pupp(?:y|ies))\b/i,['🐶']],
 [/\b(?:cats?|kittens?)\b/i,['🐱']],
 [/\b(?:rabbits?|bunn(?:y|ies))\b/i,['🐰']]
];
function suggestWishEmojis(value){
 const text=value.trim();
 if(!text||!/[a-z]{2}/i.test(text))return null;
 const matched=wishSubjects.flatMap(([pattern,icons])=>pattern.test(text)?icons:[]);
 const theme=KEYWORD_MAP.flatMap(([pattern,emoji])=>new RegExp('\\b(?:'+pattern.source+')(?:s|es)?\\b','i').test(text)?[emoji]:[]);
 const explicit=text.match(/\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?)*/gu)||[];
 const icons=[...new Set([...explicit,...matched,...theme])];
 return icons.length?icons.slice(0,6):['🎄','✨'];
}
