'use strict';
const {sheet,cut,row,dot,oval,leaf,arc,drop,star,rosette,local,f,box,bar,slots,arch,pointed,arcade,vault,ogee,disk}=require('./tools.cjs');

// Arched lower span, two open galleries, a much finer third platform
// and the long trussed taper. The centre is cut away on the crease.
exports.eiffel=sheet('Eiffel Tower','埃菲尔铁塔',
 'M300 14 H305 V48 H314 V63 H323 V80 H314 Q320 190 361 312 H379 V335 H370 L413 416 H438 L445 441 H427 L523 551 H534 V568 H414 C397 491 348 466 300 466',
 cut('Antenna','塔尖',
  bar(68,15,6),'M300 124 L308 198 L300 191',
  'M300 203 L315 222 L300 237','M300 251 L324 274 L300 286','M300 298 L323 312 H300',
  'M310 249 L322 235 L332 268Z','M311 289 L337 279 L349 311 L339 311Z'),
 cut('Observation deck','观景台',
  bar(321,61,7),
  'M300 340 H329 L300 406','M342 340 H357 L369 366Z',
  'M341 350 L365 377 L330 378Z','M327 386 H366 L314 414Z',
  'M379 386 L399 415 H334Z'),
 cut('Latticework','铁格栅',
  slots(304,424,12,10,7,19),
  'M300 445 H361 L343 458 L300 456','M354 465 L372 446 L407 445 L395 486Z'),
 cut('Arch legs','拱脚',
  'M410 453 L443 492 L408 492Z',
  'M411 502 H449 L425 540Z','M454 511 L486 546 H437Z',
  box(430,555,76,7))
);
exports.arcParis=sheet('Arc de Triomphe','凯旋门',
 'M300 58 H519 V104 H533 V126 H519 V209 H505 V431 H520 V481 H538 V531 H300',
 cut('Attic frieze','阁楼栏板',
  slots(307,72,32,23,5,40),bar(111,210,7),bar(134,201,13),
  slots(306,157,11,18,12,17),bar(185,196,12)),
 cut('Vault','穹拱',vault(246,96,246,107),
  'M300 213 C373 213 418 269 418 349 V405 H407 V349 C407 270 352 226 300 226'),
 cut('Sculpted panels','浮雕',
  leaf(387,228,453,243,22),star(461,285,22,8,.57),
  'M451 315 L473 315 L487 404 L433 404Z',box(426,417,61,12)),
 cut('Pedestals','拱座',box(411,448,89,26),bar(502,218,13))
);
exports.cathedral=sheet('Notre-Dame de Paris','巴黎圣母院',
 'M300 156 L335 218 H377 V54 H388 V36 H402 V53 H491 V37 H505 V53 H517 V218 H527 V433 H544 V521 H300',
 cut('Belfries','钟楼',box(390,65,114,12),arcade(414,87,34,113,2,65,pointed),
  'M300 183 L326 222 H300',box(395,212,104,10)),
 cut('Rose window','玫瑰花窗',
  disk(291,12),row(5,i=>{const p=local(300,291,i*36-72);return 'M'+p(25,0)+' C'+p(55,-17)+' '+p(50,-5)+' '+p(50,0)+' C'+p(50,5)+' '+p(55,17)+' '+p(25,0)+'Z'})),
 cut('Tracery','尖拱花格',arcade(405,242,28,94,3,41,pointed),
  bar(351,198,9),arcade(312,369,12,27,11,18,pointed)),
 cut('Three portals','三座门廊',
  ogee(404,48,101),pointed(436,411,91,94),
  slots(359,432,9,72,2,15),box(491,437,15,67))
);
exports.brandenburg=sheet('Brandenburg Gate','勃兰登堡门',
 'M300 25 L312 54 L338 43 L326 84 L349 121 L355 72 L377 60 L399 82 L383 92 L374 115 H406 L421 70 L441 72 L451 91 L439 104 L434 134 H467 V168 H544 V209 H528 V243 H516 V471 H534 V494 H561 V526 H300',
 cut('Quadriga','驷马战车',disk(80,9),bar(128,33,13),
  bar(152,144,9),bar(182,219,14)),
 cut('Doric frieze','檐壁纹样',slots(305,213,15,19,11,20)),
 cut('Five passages','五道门洞',bar(251,45,209),
  slots(372,251,47,209,2,73),slots(354,265,8,183,3,73)),
 cut('Stone plinth','石阶',bar(477,213,8),bar(502,234,9))
);
exports.elizabeth=sheet('Elizabeth Tower','伊丽莎白塔',
 'M300 14 L310 55 L328 81 V111 L359 167 L369 138 L377 186 H364 V225 H380 V247 H371 V388 H388 V405 H369 V525 H391 V554 H300',
 cut('Gothic spire','哥特尖顶',
  'M300 55 L317 86 H300',
  'M300 97 H314 L346 179 H300',
  slots(305,194,10,28,3,18),bar(233,66,7)),
 cut('Clock face','大本钟面',
  'M300 254 C326 254 349 268 353 288 L344 300 L300 312',
  'M300 330 L347 315 L356 304 C373 339 334 370 300 370',
  star(350,261,10),star(350,366,10)),
 cut('Lancets','长窗',
  bar(382,55,9),arcade(315,419,12,90,3,19,pointed)),
 cut('Plinth','塔脚',bar(532,77,9))
);
exports.towerBridge=sheet('Tower Bridge','伦敦塔桥',
 'M300 229 H407 V176 L416 121 L427 152 L457 97 L484 148 L496 117 L505 178 V249 Q536 368 585 373 V410 H522 V433 H545 V464 H576 V489 H300',
 cut('Gothic towers','塔尖',
  'M435 170 L457 120 L479 170Z',slots(421,182,13,34,4,19),
  bar(238,101,11)),
 cut('Upper walkways','上层步道',
  bar(261,105,33),pointed(455,230,58,66),
  'M300 307 H406 V401 H300'),
 cut('Bascule span','开合桥面',
  pointed(456,315,62,84),
  'M515 319 Q533 369 566 389 H515Z',bar(412,206,11)),
 cut('Thames','泰晤士河',bar(433,120,16),box(442,436,72,13),
  bar(462,109,13),box(429,466,90,10))
);
exports.parthenon=sheet('Parthenon','帕特农神庙',
 'M300 112 L566 199 V222 H553 V267 H534 V435 H552 V456 H569 V481 H584 V505 H300',
 cut('Pediment','三角楣', 'M300 130 L500 198 H300',bar(209,248,7)),
 cut('Metopes','陇间板',slots(310,234,20,21,8,30)),
 cut('Eight columns','八柱廊',bar(278,15,148),
  row(3,i=>{const x=352+62*i;return `M${x} 278 H${x+32} L${x+29} 426 H${x+3}Z`}),
  slots(328,286,7,132,4,62)),
 cut('Stylobate','柱廊台基',bar(443,232,7),bar(462,248,10),bar(487,268,8))
);

// A restitution of the complete amphitheatre, not the modern ruin.
exports.colosseum=sheet('Colosseum · restored elevation','罗马斗兽场·复原立面',
 'M300 117 Q465 120 553 169 L554 214 L560 220 L558 307 L566 312 L564 408 L571 413 L570 506 Q446 531 300 532',
 cut('Attic','顶层小窗',
  'M300 132 Q451 130 543 178 L543 191 Q428 154 300 154',
  row(6,i=>box(308+i*40,171+i*i*1.45,19-i,15))),
 ...row(3,i=>{
  const y=223+i*98;
  return cut(['Corinthian tier','Ionic tier','Ground arches'][i],['上层拱券','中层拱券','地层拱券'][i],
   vault(y,17,74),row(6,j=>arch(350+46*j-j*j*1.54,y+(2-i)*j*j*.5,34-3*j,74-3*j)),
   bar(y-17,157,8))
 })
);
exports.rialto=sheet('Rialto Bridge','里亚托桥',
 'M300 119 L362 152 V218 L544 320 V351 H557 V388 H581 V463 H486 Q422 346 300 351',
 cut('Loggia','桥顶门廊', 'M300 137 L342 156 H300',vault(172,32,69)),
 cut('Shops','店铺',row(5,i=>arch(382+i*33,240+i*18,22,33))),
 cut('Steps','台阶', 'M300 269 H341 L529 369 L526 387 L343 286 H300',
  'M300 304 Q422 305 518 415 Q409 335 300 336',
  box(531,410,32,33))
);
exports.florence=sheet('Florence Cathedral dome','佛罗伦萨大教堂穹顶',
 'M300 13 Q316 24 306 38 L325 63 H331 V76 H325 V114 Q453 216 478 369 H493 V392 H478 V480 H497 V518 H300',
 cut('Lantern','采光亭',bar(66,21,6),box(305,80,11,29)),
 cut('Dome ribs','穹肋',
  'M300 124 Q350 209 357 358 H300',
  'M328 144 Q422 265 414 357 H371 Q364 223 328 144Z',
  'M396 221 Q446 294 461 357 H428 Q429 301 396 221Z'),
 cut('Drum','鼓座',bar(373,172,9),disk(435,31),dot(389,434,26),dot(450,434,17)),
 cut('Cornice','檐脚',bar(474,165,8),slots(311,492,19,14,7,25))
);
exports.spain=sheet('Sagrada Família · Nativity','圣家堂·诞生立面',
 'M300 171 L311 197 L322 193 L337 243 L349 142 L357 87 L353 65 L366 52 L377 25 L390 56 L403 68 L395 87 L409 135 L427 267 L440 152 L455 109 L447 89 L466 77 L475 51 L490 82 L501 103 L494 120 L514 190 L527 412 L551 396 L563 539 H300',
 cut('Inner spires','内尖塔',star(376,67,12),
  row(5,i=>pointed(376,101+38*i,11+3*i,32)),
  box(370,294,16,31)),
 cut('Outer spires','外尖塔',star(475,99,11),
  row(5,i=>pointed(475,140+41*i,14+3*i,33))),
 cut('Tree of life','生命树',
  'M300 220 L322 272 L307 269 V305 L336 286 L351 330 L300 371',
  dot(342,373,10),pointed(415,310,28,65),pointed(477,358,42,48)),
 cut('Portals','诞生门廊',ogee(398,59,120),pointed(441,418,82,98),pointed(518,443,25,74))
);
exports.spas=sheet('Spasskaya Tower','斯帕斯克塔',
 'M300 12 L308 35 L334 34 L316 51 L322 74 L330 103 L353 163 L364 144 L375 185 H365 V225 H388 V248 H376 V390 H412 V502 H437 V550 H300',
 cut('Spire','红星尖顶', 'M300 83 L345 184 H300',
  slots(305,194,12,30,3,19),bar(233,73,8)),
 cut('Clock','报时钟',
  'M300 259 C360 259 375 331 352 341 L300 323',
  'M300 341 L342 354 Q332 373 300 372',dot(353,270,7),dot(357,368,7)),
 cut('Gate','塔门',vault(424,47,100),
  bar(398,94,11),slots(358,427,13,62,3,18),box(368,512,45,14))
);
