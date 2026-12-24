import {grammarAllowed,translateGrammar} from './grammar.mjs';
// Deliberately local transformation: text never leaves the browser. Rules
// recognize concrete subjects in English, Chinese, Japanese and Spanish, and
// may enhance an explicit subject with a themed detail, not invent a fact.
const rule=(pattern,icons)=>({pattern,icons});
const brandRules=[
 {pattern:/jelly\s*cat|杰丽猫|吉利猫|ジェリーキャット/iu,name:'JELLYCAT',icons:['🧸','🐻']},
 {pattern:/mc\s*hugs|麦哈格|麦可抱抱|マックハグ/iu,name:'MCHUGS',icons:['🧸','🤗']},
 {pattern:/pop\s*mart|泡泡玛特|泡泡马特|ポップマート/iu,name:'POPMART',icons:['🧸','📦']},
 {pattern:/nintendo\s*switch|任天堂|\bswitch(?:\s*2)?\b|ニンテンドー|スイッチ/iu,name:'NINTENDOSWITCH',icons:['🎮']},
 {pattern:/harry\s*potter|哈利波特|ハリー・ポッター|ハリーポッター/iu,name:'HARRYPOTTER',icons:['⚡','🪄']},
 {pattern:/hirono|小野|ヒロノ/iu,name:'HIRONO',icons:['🧸','🎨']},
 {pattern:/labubu|拉布布|ラブブ/iu,name:'LABUBU',icons:['🧸','👹']},
 {pattern:/mcdonald'?s|麦当劳|マクドナルド/iu,name:'MCDONALDS',icons:['🍟']},
 {pattern:/jellycat小熊/iu,name:'JELLYCAT',icons:['🧸','🐻']}
];
const subjects=[
 rule(/面包脑袋|面包头|bread\s*head|パン頭|cabeza de pan/iu,['🍞','🧠']),
 rule(/鳄鱼|crocodile|alligator|ワニ|cocodrilo/iu,['🐊']),
 rule(/先动的口|动口|fight|怒|怒る|enfadad/iu,['💢','😤','👄']),
 rule(/小熊|玩偶|毛绒|泰迪|teddy\s*bear|plush|soft toy|ぬいぐるみ|くま|oso de peluche|peluche/iu,['🧸','🐻']),
 rule(/薰衣草|lavender|ラベンダー|lavanda/iu,['💜','🌿']),
 rule(/薯条|fries|ポテト|patatas fritas|papas fritas/iu,['🍟']),
 rule(/switch\s*2|switch2|スイッチ2|二代/iu,['2️⃣']),
 rule(/游戏机|游戏|game\s*console|gaming|video\s*games?|ゲーム|consola|videojuego/iu,['🎮']),
 rule(/家人|家族|全家|父母|family|parents|familia|家族|両親/iu,['👨‍👩‍👧‍👦']),
 rule(/圣诞大餐|晚餐|团圆饭|聚餐|dinner|feast|turkey|cena|banquete|ディナー|ごちそう/iu,['🍗','🍽️','🍪','🥂']),
 rule(/团聚|团圆|reunion|together|reunir|juntos|再会|一緒/iu,['🏠','🤗']),
 rule(/雪地|玩雪|雪山|滑雪|snow|ski|nieve|esquí|雪|スキー/iu,['🏔️','🎿','⛄','❄️']),
 rule(/旅行|度假|旅游|假期|vacation|trip|travel|vacaciones|viaj|旅行|休暇/iu,['✈️','🎒']),
 rule(/健康|身体好|health|healthy|salud|健康/iu,['💪','❤️']),
 rule(/开心|快乐|幸福|happy|joy|happiness|feliz|felicidad|幸せ|嬉し/iu,['😊','💖']),
 rule(/睡觉|做梦|美梦|睡眠|sleep|dream|nap|dormir|sueño|眠|夢/iu,['😴','🌙','💤']),
 rule(/爱人|恋人|约会|love|partner|romance|amor|pareja|恋人|愛/iu,['💑','💕']),
 rule(/朋友|闺蜜|friend|bestie|amig|友達|友人/iu,['👫','🤗']),
 rule(/宠物|小狗|狗狗|puppy|\bdog\b|perro|犬|子犬/iu,['🐶','🐾']),
 rule(/小猫|猫咪|kitten|\bcat\b|gato|猫|子猫/iu,['🐱','🐾']),
 rule(/手机|iphone|android|phone|telefon|móvil|スマホ|携帯/iu,['📱']),
 rule(/电脑|笔记本|laptop|computer|ordenador|computadora|パソコン/iu,['💻']),
 rule(/耳机|headphones|earbuds|auriculares|イヤホン/iu,['🎧']),
 rule(/相机|camera|cámara|カメラ/iu,['📷']),
 rule(/书|读书|book|novel|libro|本|読書/iu,['📚']),
 rule(/学业|考试|学习|study|exam|school|estudi|examen|勉強|試験/iu,['📖','✍️','🏆']),
 rule(/工作|升职|事业|career|work|promotion|trabajo|ascenso|仕事|昇進/iu,['💼','🏆']),
 rule(/钱|存款|财富|money|wealth|savings|dinero|ahorro|お金|貯金/iu,['💰','✨']),
 rule(/房子|新家|house|home|new home|casa|hogar|新居|一軒家|家を買/iu,['🏠','🔑']),
 rule(/车|汽车|car|automóvil|coche|車/iu,['🚗']),
 rule(/香水|perfume|fragrance|香水/iu,['🌷','💗']),
 rule(/衣服|毛衣|sweater|clothes|ropa|suéter|服|セーター/iu,['🧥','🧣']),
 rule(/鞋|sneakers|shoes|zapatos|靴/iu,['👟']),
 rule(/咖啡|coffee|café|コーヒー/iu,['☕']),
 rule(/蛋糕|甜点|cake|dessert|pastel|postre|ケーキ/iu,['🍰','🍪']),
 rule(/巧克力|chocolate|チョコ/iu,['🍫']),
 rule(/演唱会|音乐|concert|music|concierto|música|音楽|ライブ/iu,['🎶','🎤']),
 rule(/海边|海滩|beach|sea|playa|mar|海|ビーチ/iu,['🌊','🏖️']),
 rule(/自由|时间|休息|freedom|time|rest|descanso|libertad|休息|自由/iu,['🕊️','🕯️']),
 rule(/平静|安心|平安|peace|calm|safe|paz|tranquilidad|安心|平和/iu,['🕊️','🤍']),
 rule(/惊喜|surprise|sorpresa|サプライズ/iu,['🎉','🎁'])
];
const emotions=[
 rule(/孤单|孤独|想念|lonely|miss|soledad|extraño|寂し|会いた/iu,['🥺','🤗']),
 rule(/治愈|温暖|暖|comfort|warm|cozy|calidez|consuelo|癒し|温か/iu,['🤗','💖']),
 rule(/期待|渴望|想要|hope|wish|want|esper|deseo|願|欲し/iu,['🥺']),
 rule(/兴奋|惊喜|excit|thrill|emocion|ワクワク/iu,['🤩','✨'])
];
const framing=['🎄','✨','❄️','🙏','🎅','➡️','📦','🎁','👉','👈','💖','🎀'];
const letters=Array.from({length:26},(_,i)=>String.fromCodePoint(0x1F170+i));
const unique=arr=>[...new Set(arr)];
export const wishAllowed=unique([...grammarAllowed,...framing,...letters,...brandRules.flatMap(b=>b.icons),...subjects.flatMap(b=>b.icons),...emotions.flatMap(b=>b.icons),'❗','❓','‼️','⁉️','❕','❔','💢','💥','✅','❌','🚫','💯','🎀','🐦','🍟','🥕','🦴','💨','🤢','🌊','🐾','🪽','🧂','🧼','🫧','🥛','❤️']);
export const MAX_EMOJI=48;
export function validBrandRuns(icons){
 let run='';const flush=()=>{const ok=!run||/^(?:JELLYCAT|MCHUGS|POPMART|NINTENDOSWITCH|HARRYPOTTER|HIRONO|LABUBU|MCDONALDS)+$/.test(run);run='';return ok};
 for(const icon of icons){const i=letters.indexOf(icon);if(i>=0)run+=String.fromCharCode(65+i);else if(!flush())return false}return flush();
}
const brandLetters=name=>Array.from(name.toUpperCase()).filter(c=>/[A-Z]/.test(c)).map(c=>letters[c.charCodeAt(0)-65]);
export function translateWish(input){
 const text=typeof input==='string'?input.normalize('NFC').slice(0,400).trim():'';
 if(!text)return {icons:[],matched:false,brands:[]};
 const brands=brandRules.filter(b=>b.pattern.test(text));
 const names=unique(brands.map(b=>b.name));
 const explicit=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text)].map(s=>s.segment).filter(x=>wishAllowed.includes(x)&&!framing.includes(x)&&!letters.includes(x)):[];
 const details=unique([...brands.flatMap(b=>b.icons),...subjects.flatMap(b=>b.pattern.test(text)?b.icons:[]),...explicit]);
 // Require at least a concrete subject, not just a wish verb or holiday.
 if(!details.length)return {icons:['🎄','✨','❄️','🙏','🎅','➡️','🎁','👉','❓','👈','💖'],matched:false,brands:names};
 const feeling=unique(emotions.flatMap(e=>e.pattern.test(text)?e.icons:[]));
 const actual=details.slice(0,12),brand=names.slice(0,2).flatMap(brandLetters);
 // Preserve the closing wish and brand lettering inside the 48-grapheme cap.
 const prefix=['🎄','✨','❄️','🙏','🎅','➡️','📦','🎁','👉'],tail=['👈',...brand,'✨',...feeling,'💖','🎀'];
 const keep=Math.max(1,MAX_EMOJI-prefix.length-tail.length);
 return {icons:[...prefix,...actual.slice(0,keep),...tail].slice(0,MAX_EMOJI),matched:true,brands:names};
}

export function translateMessage(input){
 const text=String(input??'').normalize('NFC').slice(0,400).trim();
 const brands=brandRules.filter(b=>b.pattern.test(text));
 const extra=[];
 for(const b of brands){
  if(b.pattern.source==='jellycat小熊')continue;
  const m=text.match(b.pattern);
  if(m)extra.push({word:m[0].toLowerCase(),icons:[...(b.name==='JELLYCAT'||b.name==='MCHUGS'||b.name==='POPMART'||b.name==='HIRONO'||b.name==='LABUBU'?[]:b.icons),...brandLetters(b.name)]});
 }
 const wish=/圣诞愿望|聖誕願望|christmas wish|dear santa|圣诞老人[，,:： ]*(?:我)?(?:想|希望|请|願)|クリスマスの願い|deseo navideño|quiero que papá noel/iu;
 if(wish.test(text)){
  const body=text.replace(/^(?:我的|我)?(?:圣诞愿望|聖誕願望)(?:是|：|:)?(?:要|想要)?|^(?:my )?christmas wish(?: is|:)?|^dear santa[,: ]*|^クリスマスの願いは|^mi deseo navideño es/iu,'').trim();
  const result=translateGrammar(body,wishAllowed.filter(x=>!letters.includes(x)),extra);const prefix=['🎄','🙏','🎅','➡️','🎁','👉'],tail=['👈'];
  return {...result,icons:[...prefix,...result.icons.slice(0,MAX_EMOJI-prefix.length-tail.length),...tail],matched:result.matched&&result.icons.length<=MAX_EMOJI-prefix.length-tail.length,clipped:result.clipped||result.icons.length>MAX_EMOJI-prefix.length-tail.length};
 }
 return translateGrammar(text,wishAllowed.filter(x=>!letters.includes(x)),extra);
}

export function safeEmojiDraft(icons){
 const out=[];let run=[];
 const flush=()=>{if(run.length){out.push(...(validBrandRuns(run)?run:['❓']));run=[]}};
 for(const icon of icons){if(letters.includes(icon))run.push(icon);else{flush();out.push(icon)}}
 flush();return out;
}
