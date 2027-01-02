'use strict';
// Append-only pattern IDs. The first fourteen IDs belong to the original
// Spring Festival cards and must never be renumbered (including old gift links).
const seasonalPatterns=[
 {id:14,slug:'new-year-star',en:'Wishing star',zh:'许愿星',mark:'★',meaning:'A wish for 2027',theme:'new-year',color:2,n:2,
  outline:'M300 25 L365 202 L552 205 L404 324 L460 540 L300 420',
  cuts:[{name:'星光',en:'Starlight',d:'M300 112 L335 212 L300 240'},{name:'光芒',en:'Ray',d:'M354 251 L480 241 L378 305Z'},{name:'丝带',en:'Ribbon',d:'M327 336 Q391 371 418 461 L348 408Z'},{name:'心愿',en:'Wish',d:'M300 264 C344 224 366 278 300 329'}]},
 {id:15,slug:'new-year-firework',en:'Midnight fireworks',zh:'跨年烟花',mark:'✦',meaning:'A brighter year',theme:'new-year',color:0,n:4,
  outline:'M300 30 Q328 87 335 139 L388 67 Q411 125 386 176 L494 65 Q491 149 448 198 L579 167 Q548 243 474 255 L581 300',
  cuts:[{name:'火花',en:'Spark',d:'M300 90 Q327 126 300 186'},{name:'流星',en:'Comet',d:'M350 179 Q370 116 398 109 Q393 145 350 179Z'},{name:'金光',en:'Gold ray',d:'M364 222 Q422 169 459 130 Q437 204 364 222Z'},{name:'花火',en:'Burst',d:'M408 264 Q487 204 530 204 Q495 247 408 264Z'},{name:'中心',en:'Center',d:'M316 243 Q349 264 354 284 L330 282Z'}]},
 {id:16,slug:'new-year-clock',en:'Midnight clock',zh:'午夜钟',mark:'12',meaning:'Hello, 2027',theme:'new-year',color:2,n:2,
  outline:'M300 22 C453 22 578 146 578 300 C578 454 453 578 300 578',
  cuts:[{name:'钟边',en:'Clock rim',d:'M333 50 C436 64 520 139 539 246 L520 250 C501 151 427 84 330 69Z'},{name:'刻度',en:'Hour marks',d:'M300 88 L310 88 L310 135 L300 135'},{name:'刻度',en:'Hour marks',d:'M400 110 L416 119 L393 158 L377 149Z'},{name:'刻度',en:'Hour marks',d:'M484 205 L493 222 L453 244 L444 227Z'},{name:'刻度',en:'Hour marks',d:'M478 292 L515 292 L515 308 L478 308Z'},{name:'刻度',en:'Hour marks',d:'M450 354 L490 380 L481 395 L440 370Z'},{name:'刻度',en:'Hour marks',d:'M382 449 L405 482 L389 492 L367 458Z'},{name:'刻度',en:'Hour marks',d:'M300 474 L310 474 L310 511 L300 511'},{name:'午夜指针',en:'Midnight hands',d:'M300 165 L309 190 L309 279 Q339 300 313 320 L300 320'}]},
 {id:17,slug:'easter-egg',en:'Painted egg',zh:'花纹彩蛋',mark:'○',meaning:'A little Easter surprise',theme:'easter',color:6,n:2,
  outline:'M300 30 C411 30 526 255 526 390 C526 496 433 570 300 570',
  cuts:[{name:'波纹',en:'Ribbon',d:'M300 185 Q355 140 418 184 L432 207 Q359 166 300 212'},{name:'花瓣',en:'Petal',d:'M300 264 C346 218 394 264 300 303'},{name:'小叶',en:'Leaf',d:'M396 258 Q442 212 460 269 Q445 296 396 258Z'},{name:'波纹',en:'Ribbon',d:'M300 368 Q395 321 492 371 L493 395 Q398 346 300 393'},{name:'心形',en:'Heart',d:'M300 442 C338 406 382 440 300 503'},{name:'圆点',en:'Dot',d:'M417 435 C441 435 443 463 417 463 C391 463 392 435 417 435Z'}]},
 {id:18,slug:'easter-bunny',en:'Garden bunny',zh:'花园兔',mark:'♡',meaning:'Some bunny loves you',theme:'easter',color:7,n:2,
  outline:'M300 212 Q322 191 338 195 C307 100 337 22 391 28 C438 34 432 115 390 211 C472 238 501 328 443 381 Q525 408 528 493 Q522 565 439 560 Q356 588 300 562',
  cuts:[{name:'长耳',en:'Ear',d:'M356 181 C333 110 358 52 383 60 C408 72 388 132 356 181Z'},{name:'眼睛',en:'Eye',d:'M376 261 C396 261 396 290 376 290 C356 290 356 261 376 261Z'},{name:'笑脸',en:'Smile',d:'M300 316 Q321 296 338 318 Q329 327 316 333 Q344 344 355 327 Q350 361 300 342'},{name:'小心心',en:'Heart',d:'M300 418 C343 369 389 427 300 492'},{name:'花叶',en:'Leaf',d:'M423 437 Q493 405 487 479 Q459 508 423 437Z'},{name:'脚掌',en:'Paw',d:'M350 524 Q398 484 452 530 Q402 547 350 524Z'}]},
 {id:19,slug:'easter-bloom',en:'Spring garden',zh:'春日花园',mark:'✿',meaning:'Fresh little beginnings',theme:'easter',color:3,n:4,
  outline:'M300 51 C343 22 411 41 414 91 Q468 58 507 91 Q565 145 489 208 Q560 202 565 255 Q558 287 542 300',
  cuts:[{name:'花心',en:'Flower heart',d:'M300 116 Q351 57 389 111 Q356 161 300 156'},{name:'郁金香',en:'Tulip',d:'M404 174 Q381 92 421 122 L442 148 L469 117 Q498 182 404 174Z'},{name:'绿叶',en:'Leaf',d:'M351 252 Q359 181 412 177 Q409 232 351 252Z'},{name:'花瓣',en:'Petal',d:'M427 254 Q475 211 511 251 Q475 289 427 254Z'},{name:'花蕊',en:'Bud',d:'M316 218 Q337 247 342 280 L320 267Z'}]}
];
const paperSeasons={
 spring:{en:'Lunar New Year',zh:'春节',greeting:['新春快乐','Happy New Year'],year:'2027',ids:[0,1,2,3,4,5,6,7,8,9,10,11,12,13],route:'/chinese-new-year-cards/'},
 'new-year':{en:'New Year',zh:'元旦',greeting:['新年快乐','Happy New Year'],year:'2027',ids:[14,15,16],route:'/animated-new-year-cards/',wishes:[['愿2027年，每一个小愿望都能慢慢实现。','May your little wishes come true in 2027.'],['新一年多一些惊喜，少一些烦恼。','More joy, fewer worries, and brighter days in 2027.'],['新年见！愿我们一起创造更多美好的回忆。','Here’s to fresh starts and more memories together.']]},
 easter:{en:'Easter',zh:'复活节',greeting:['复活节快乐','Happy Easter'],year:'SPRING',ids:[17,18,19],route:'/easter-cards/',wishes:[['把春天的小快乐折进纸里送给你。','A little spring joy, folded just for you.'],['愿你找到满篮惊喜和一整天好心情。','Wishing you a basket full of joy and surprises.'],['有只小兔偷偷给你送来了温暖与好运。','Some bunny loves you. Happy Easter!']]}
};
let paperOccasion='spring';
const patternTheme=i=>seasonalPatterns.find(m=>m.id===i)?.theme||'spring';
// No holiday names, URLs or arbitrary art are taken from an incoming card.
// Resolve the stable calendar code against the same tables as the sender.
function knownOccasion(o){
 if(typeof o!=='string')return false;
 if(Object.hasOwn(paperSeasons,o))return true;
 if(!o.startsWith('day.')||typeof HolidayRegions==='undefined'||typeof WorldCards==='undefined')return false;
 const item=HolidayRegions.dates.resolve(o.slice(4));
 if(!item)return false;
 const sheet=WorldCards.paper(item);
 if(!sheet)return false;
 const [en,zh]=item.name,[wishEN,wishZH]=WorldCards.wish(item);
 const oldSheet=WorldCards.originalPaper(item);
 paperSeasons[o]={en,zh,ids:[sheet.id],legacyIds:oldSheet.id===sheet.id?[]:[oldSheet.id],edition:true,single:true,item,
  route:'/holiday-cards/',year:String(item.cycle),greeting:[zh,en],wishes:[[wishZH,wishEN]],color:0};
 return true
}
const acceptsSheet=(season,i)=>season.ids.includes(i)||!!season.legacyIds?.includes(i);
// Incoming mail paints its saved number. New sheets and replies start on
// the corresponding active design, keeping the original jacket.
function activeSheet(season,i){
 if(season.ids.includes(i))return i;
 const slot=season.legacyIds?.indexOf(i);
 return season.ids[slot]??season.ids[0]
}
const paperThemeFor=v=>{
 if(knownOccasion(v?.o)&&(v.v===1||acceptsSheet(paperSeasons[v.o],v.i)))return v.o;
 return v?.v===2?patternTheme(v.i):'spring'
};
const paperTheme=()=>paperSeasons[paperOccasion]||paperSeasons.spring;
const singleFold=()=>paperTheme().paired||paperTheme().single;
function setPaperTheme(theme){
 paperOccasion=knownOccasion(theme)?theme:'spring';
 const season=paperTheme(),flags=document.body.dataset;
 flags.occasion=paperOccasion;
 if(season.edition)flags.edition='';else delete flags.edition;
 if(singleFold())flags.paired='';else delete flags.paired;
 const seal=document.querySelector?.('#imprint');
 if(seal)seal.textContent=paperOccasion==='easter'?'✿':paperOccasion==='spring'?'吉祥':'★';
}
if(typeof module!=='undefined')module.exports={seasonalPatterns,paperSeasons,patternTheme,paperThemeFor};
