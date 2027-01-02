'use strict';
const {sheet,cut,row,dot,oval,leaf,arc,drop,star,rosette,local,f,box,bar,slots,arch,pointed,arcade,vault,ogee,disk}=require('./tools.cjs');

// Profile of one five-storey pagoda. The fifth ridge carries the rings of
// the sōrin finial. All storeys are individually cut, including the doors.
exports.pagoda=sheet('Chureito Pagoda','忠灵塔',
 'M300 15 H305 V34 H314 V43 H307 V56 H317 V65 H308 V79 H320 V89 H313 V101 '+
 row(5,i=>{
  const y=102+i*84,w=127+i*23,x=300+w;
  return `Q${x-53} ${y+43} ${x} ${y+35} L${x-18} ${y+50} L${x-42} ${y+56} V${y+85} `
 }).join('')+'H520 V539 H548 V554 H300',
 ...row(5,i=>{
  const y=102+i*84,w=127+i*23;
  return cut(['Finial','Fourth roof','Third roof','Second roof','Ground floor'][i],['塔刹','四层','三层','二层','塔门'][i],
   `M300 ${y+13} L${300+w-68} ${y+39} H300`,
   bar(y+46,w-48,6),slots(305,y+60,12,18,4+i,21))
 }),cut('Base','石阶',bar(531,188,10))
);
exports.miyajima=sheet('Itsukushima Torii','严岛神社大鸟居',
 'M300 121 Q493 132 579 87 L567 120 L507 142 L513 159 L477 163 L481 210 H544 V237 H485 L495 321 H562 V337 H536 V448 Q579 455 572 472 L464 484 Q401 487 300 481',
 cut('Swept lintel','笠木',
  'M300 135 Q473 146 556 110 Q496 154 300 153',
  'M300 166 H321 V209 H300','M336 169 L433 164 V209 H336Z'),
 cut('Pillars','主柱',
  bar(223,126,10),
  'M300 249 H432 L443 323 H300',
  'M300 337 H442 L450 447 Q383 439 300 452',
  'M448 166 L461 164 L474 320 L459 320Z'),
 cut('Braces','辅柱',
  'M492 346 L517 345 V439 L501 450Z',
  'M458 343 H475 L481 446 L468 446Z',
  'M300 463 Q417 457 487 471 L300 472')
);
exports.gwanghwamun=sheet('Gwanghwamun Gate','光化门',
 'M300 74 H412 L426 55 L438 64 L432 80 Q466 122 519 104 L499 138 L462 148 V211 Q524 242 558 212 L536 252 L491 263 V331 H517 V353 H540 L562 512 H300',
 cut('Dancheong','丹青檐',bar(90,118,11),
  'M300 111 H430 L456 132 H300',slots(306,141,13,16,7,20)),
 cut('Upper hall','楼阁',
  box(307,169,37,35),slots(355,166,17,39,4,25),
  'M300 217 H438 L491 242 H300'),
 cut('Lower hall','下檐',bar(251,154,10),
  slots(307,272,21,46,6,30),slots(308,331,14,13,9,20)),
 cut('Arches','三拱门',vault(373,50,128),arch(448,390,72,108),
  bar(354,196,9),box(493,377,37,12),box(498,405,31,10))
);
exports.taj=sheet('Taj Mahal','泰姬陵',
 'M300 28 Q327 47 306 63 L318 81 C381 123 413 146 380 221 L374 244 H400 L401 204 Q380 175 419 148 L423 127 L430 148 Q469 175 449 204 L450 246 H462 V440 H500 L508 353 L494 346 V335 H510 L515 265 L502 259 V250 H517 L521 186 L512 181 L512 171 H519 V152 Q503 132 532 104 Q560 133 545 152 V171 H553 V181 L544 186 L550 250 H565 V259 L551 265 L557 335 H573 V346 L558 353 L564 440 H578 V490 H300',
 cut('Marble dome','穹顶',
  'M300 91 Q368 135 341 209 H300',
  'M331 109 Q391 140 370 205 L353 209 Q365 148 331 109Z',
  bar(223,61,10),disk(47,6)),
 cut('Pavilions','凉亭',
  'M424 158 Q451 179 435 195 H413 Q399 180 424 158Z',
  slots(409,211,10,26,2,15),'M532 117 Q550 134 536 145 L527 145 Q516 132 532 117Z',
  box(528,155,9,15)),
 cut('Minarets','宣礼塔',
  box(529,191,8,49),box(526,269,12,56),box(520,359,21,73)),
 cut('Great iwan','中央拱廊',ogee(270,52,158),
  bar(250,64,8),box(364,272,11,154),
  arcade(397,270,22,68,2,33,pointed),arcade(397,354,22,72,2,33,pointed)),
 cut('Platform','月台',bar(451,250,8),slots(309,468,15,12,13,20))
);
exports.gateway=sheet('Gateway of India','印度门拱楼',
 'M300 132 H393 V160 H422 V137 H444 V108 Q420 83 470 43 L478 20 L483 43 Q533 83 509 108 V137 H529 V172 H549 V196 H527 V406 H538 V477 H555 V512 H300',
 cut('Corner turrets','角楼', 'M476 54 Q504 79 496 97 H453 Q445 80 476 54Z',
  slots(453,113,10,19,3,17),slots(430,148,14,16,5,19)),
 cut('Frieze','檐饰',bar(147,79,13),bar(174,213,12),
  slots(306,199,11,15,12,18),bar(225,213,7)),
 cut('Central arch','主拱',ogee(252,80,222),
  star(388,272,27,7,.53)),
 cut('Side passages','边门',
  pointed(468,352,63,120),arcade(442,249,17,59,3,26,pointed),
  box(435,326,71,11),bar(485,231,12))
);
exports.indiaGate=sheet('India Gate','新德里印度门',
 'M300 55 H389 V84 H449 V126 H485 V158 H467 V236 H449 V392 H477 V489 H506 V542 H300',
 cut('Crown','檐冠',bar(69,75,10),bar(99,130,12),bar(137,167,10),
  slots(306,170,11,11,9,17)),
 cut('Cornice','花饰',
  bar(192,142,14),disk(226,8),
  rosette(415,279,27,6),bar(249,25,7)),
 cut('Arc','拱顶',vault(279,86,209),
  'M323 266 Q416 273 411 372 H400 Q399 293 323 266Z',
  box(421,324,12,112)),
 cut('Pedestals','基座',box(440,414,24,61),bar(502,191,16))
);
exports.angkor=sheet('Angkor Wat','吴哥窟',
 'M300 22 L311 63 L325 60 L322 86 L341 85 L335 114 L354 110 L346 147 L370 140 L362 179 H381 V211 H359 V302 L387 333 L392 281 H381 V255 L402 221 L395 191 L411 193 L406 166 H425 L444 97 L456 161 L473 158 L470 197 L491 187 L488 230 L507 255 V280 H495 V368 L542 360 L569 410 V474 H586 V510 H300',
 cut('Lotus bud','莲苞',
  'M300 72 L327 158 L322 174 H300',
  bar(191,55,10),slots(307,215,11,66,3,16)),
 cut('Side towers','侧塔',
  'M441 167 L471 241 H417Z',box(403,259,84,8),
  slots(411,281,11,54,4,19)),
 cut('Central stairs','阶梯',
  'M300 301 L367 391 H300',bar(401,67,11),bar(424,84,11),
  bar(447,104,11),bar(470,125,10),bar(490,153,10)),
 cut('Galleries','长廊',
  'M406 353 H471 V385 H397Z',slots(408,396,14,27,7,20),
  slots(443,438,18,25,5,25),box(473,482,84,10))
);

exports.petronas=sheet('Petronas Towers','双子塔',
 'M300 310 H348 V238 H355 V187 H365 V143 H373 V106 H384 V81 H395 L405 19 L414 81 H424 V106 H436 V143 H447 V187 H457 V238 H468 V368 H479 V518 H505 V553 H300',
 cut('Twin spires','双塔尖',box(399,91,11,44),
  row(3,i=>box(384,150+i*11,41,6)),
  row(4,i=>box(372,192+i*11,65,6))),
 cut('Steel bands','塔楼横带',
  row(5,i=>box(364,246+i*12,83,7)),
  row(4,i=>box(362,317+i*12,87,7))),
 cut('Skybridge','空中走廊',
  bar(318,45,8),bar(336,45,9),
  'M300 359 L338 416 V514 H300','M325 357 H346 V390Z'),
 cut('Facade','楼面',
  slots(369,380,11,123,6,18),bar(524,182,14))
);
exports.nationalMonument=sheet('National Monument','印尼国家纪念塔',
 'M300 23 Q340 51 322 93 H355 V126 H326 L335 396 Q410 415 508 376 L480 435 H409 V486 L523 519 V546 H300',
 cut('Flame','火焰','M300 50 Q324 73 300 87',bar(103,43,11)),
 cut('Obelisk','塔身','M300 132 L314 133 L324 391 H300'),
 cut('Independence hall','纪念馆',
  'M300 407 Q417 427 486 398 L473 421 H300',slots(307,441,16,39,4,25)),
 cut('Park','广场','M300 496 H389 L469 522 H300')
);
