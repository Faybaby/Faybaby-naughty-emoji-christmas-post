'use strict';
const {sheet,cut,row,dot,oval,leaf,arc,drop,star,rosette,local,f,box,bar,slots,arch,pointed,arcade,vault,ogee,disk}=require('./tools.cjs');

// Three diminishing circular eaves, a gilded finial and the stepped marble
// terrace of the Hall of Prayer for Good Harvests, facing south.
exports.tiantan=sheet('Temple of Heaven','天坛祈年殿',
 'M300 17 Q325 32 310 48 L317 58 L313 71 Q358 127 466 144 L460 154 L437 159 L425 173 L409 174 V195 Q442 210 493 210 L488 220 L461 227 L451 239 H438 V263 Q474 283 526 282 L518 296 L487 303 L482 320 H467 V425 H490 V450 H516 V476 H541 V505 H569 V538 H300',
 cut('Parasol roof','攒尖宝顶',
  'M300 87 L312 93 L325 140 H300',
  'M321 101 Q345 119 374 139 L340 140Z',
  bar(150,124,7),slots(307,169,11,22,5,19)),
 cut('Triple eaves','三重檐',
  'M300 201 H405 L437 212 H300',
  bar(222,133,7),slots(308,240,13,24,6,21),
  'M300 275 H433 L469 286 H300',bar(296,165,8)),
 cut('Vermilion pillars','丹陛朱柱',
  box(305,316,28,16),slots(343,316,15,15,6,20),
  bar(342,15,74),slots(326,342,21,74,4,34)),
 cut('Marble stairs','三层石台',
  bar(429,35,9),bar(446,42,9),bar(464,49,9),bar(482,56,9),bar(500,63,9),bar(518,70,9),
  slots(354,435,17,14,6,22),slots(367,460,15,14,7,21),
  slots(380,486,16,15,7,22),slots(391,514,16,14,8,22))
);

exports.wumen=sheet('Meridian Gate','故宫午门',
 'M300 96 H411 L424 76 L439 83 L424 105 Q442 157 488 146 L479 161 L449 171 L442 199 Q479 209 522 193 L506 214 L476 223 V308 H507 V327 L535 327 L563 478 H579 V502 H300',
 cut('Roof ridge','正脊',
  'M300 112 H403 L439 151 H300',
  bar(161,124,8),slots(306,178,14,17,6,21)),
 cut('Golden eaves','重檐庑殿顶',
  'M300 205 H426 L446 218 H300',
  slots(306,229,11,11,9,18),bar(250,158,8)),
 cut('Red gallery','朱廊',bar(268,16,37),slots(329,268,20,37,5,29),
  slots(308,317,16,9,8,24),bar(335,221,7)),
 cut('Three entrances','三座明门',vault(356,42,120),
  arch(419,376,59,100),slots(471,361,14,10,3,20),bar(485,257,7))
);
exports.watchtower=sheet('Great Wall beacon tower','长城敌楼',
 'M300 67 H320 V102 H352 V67 H391 V102 H423 V67 H467 V127 H479 V143 H462 L479 309 L506 287 L501 252 L532 234 L537 265 L561 246 L558 215 L585 194 V468 L490 518 V539 H300',
 cut('Battlements','垛口',bar(116,145,13),box(439,82,11,26),box(366,82,11,26)),
 cut('Arched windows','箭窗',vault(166,26,84),
  arcade(368,166,41,84,2,56),bar(268,155,12)),
 cut('Watch gate','城门',vault(327,55,183),
  slots(379,313,26,19,3,32),slots(386,355,23,18,3,32),
  box(386,404,37,16),box(422,454,37,16)),
 cut('Mountain wall','山墙',
  'M489 325 L570 265 L570 304 L493 357Z',
  'M496 373 L571 319 L571 357 L498 405Z',
  'M501 419 L569 375 L569 448 L502 489Z',
  bar(518,166,10))
);
exports.oriental=sheet('Oriental Pearl Tower','东方明珠',
 'M300 14 H306 L309 82 Q329 97 310 113 V147 H323 V162 Q390 198 349 249 L335 260 V336 Q425 369 391 445 L500 535 H530 V561 H300',
 cut('Antenna','天线',disk(96,9),bar(117,3,29)),
 cut('Upper sphere','上球体',
  'M300 170 Q341 170 354 205 H300',slots(306,215,11,12,3,17),
  'M300 239 H344 Q328 256 300 256'),
 cut('Three shafts','三根塔柱',box(308,269,16,64),
  'M300 344 Q354 345 375 381 H300',
  slots(305,391,11,17,5,16),'M300 418 H382 Q362 462 300 461'),
 cut('Tripod','斜撑',
  'M356 476 L383 456 L463 533 H435Z',
  'M314 476 L339 475 L380 530 H314Z',bar(543,203,8))
);


exports.yueyang=sheet('Yueyang Tower','岳阳楼',
 'M300 70 Q358 70 386 44 L401 60 L394 88 Q447 145 489 111 Q469 162 431 161 V188 Q473 218 531 187 Q516 238 460 242 V291 Q527 327 562 282 Q548 349 487 355 V438 H511 V481 H536 V511 H556 V546 H300',
 cut('Helmet roof','盔顶飞檐',
  'M300 86 Q339 94 375 75 L377 92 L390 116 H300',
  'M300 130 H407 L440 147 H300',
  bar(160,23,28),slots(334,159,18,29,4,24)),
 cut('Upper storey','上层回廊',
  'M300 201 H408 L461 220 H300',bar(229,132,8),
  slots(305,245,18,19,6,25),bar(274,139,12)),
 cut('Lower storey','下层回廊',
  'M300 302 H440 Q493 337 529 321 L496 342 H300',
  bar(354,29,69),slots(343,356,29,69,4,36)),
 cut('Railings','木栏杆',
  slots(306,442,19,26,8,25),
  bar(481,198,9),bar(499,212,10),bar(520,229,11))
);
exports.bellTower=sheet('Xi’an Bell Tower','西安钟楼',
 'M300 37 Q320 55 310 67 L327 84 Q393 139 477 120 L451 149 L412 158 V192 Q446 214 512 190 L483 223 L438 233 V264 Q492 294 542 260 L524 297 L471 313 V372 H494 V405 H514 L538 540 H300',
 cut('Gilded peak','金顶',disk(56,7),
  'M300 78 L374 137 H300','M376 125 L440 136 L400 142Z',
  bar(151,99,8),slots(305,167,13,24,5,20)),
 cut('Three roofs','飞檐',
  'M300 201 H399 L441 219 H300',
  slots(305,232,17,34,5,25),
  'M300 278 H436 L479 300 H300'),
 cut('Bell chamber','钟室','M300 317 Q337 318 338 358 H300',
  slots(349,317,17,44,5,24),bar(377,174,8),
  slots(310,393,12,12,9,20)),
 cut('Passage','城台券门',vault(424,59,104),
  bar(411,60,6),slots(385,420,27,13,4,32),
  slots(390,440,24,15,4,32),slots(378,464,30,16,4,37),
  slots(388,490,29,12,4,34),slots(384,509,40,13,3,46))
);
exports.pavilion=sheet('Pavilion of Prince Teng','滕王阁',
 'M300 58 H399 L413 41 L422 58 Q451 103 486 81 L475 108 L425 120 V169 H446 V190 Q475 210 511 186 L499 216 L438 228 V279 H454 V303 Q495 324 537 301 L521 336 L462 348 V404 H487 V437 H519 V466 L565 524 H300',
 cut('Crowned roof','顶层飞檐',bar(70,97,14),
  'M300 94 H419 L436 105 H300',
  slots(308,121,18,31,5,23),bar(159,111,8)),
 cut('Top terrace','上层平座',slots(305,176,13,15,7,20),
  'M300 201 H439 L458 213 H300',
  slots(308,229,15,33,6,21),bar(271,116,8)),
 cut('Open gallery','明廊',slots(306,289,12,14,7,21),
  'M300 313 H444 L475 330 H300',
  slots(308,348,19,40,6,25),bar(396,144,7)),
 cut('Double base','双层台基',slots(307,412,15,16,8,22),
  bar(442,175,7),bar(457,99,8),bar(477,134,8),bar(497,169,10),
  'M422 458 H496 L534 505 H492Z')
);
