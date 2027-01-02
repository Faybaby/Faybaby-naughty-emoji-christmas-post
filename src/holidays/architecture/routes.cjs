'use strict';
const {sheet,cut,row,dot,oval,leaf,arc,drop,star,rosette,local,f,box,bar,slots,arch,pointed,arcade,vault,ogee,disk}=require('./tools.cjs');

// North face. The joints are stylised lithographic courses, not a maze
// or a fictitious doorway through the centre of the pyramid.
exports.giza=sheet('Great Pyramid of Giza','吉萨大金字塔',
 'M300 89 L578 479 V499 H300',
 cut('Capstone','塔尖','M300 111 L328 154 H300',bar(167,38,8),box(307,185,41,11)),
 cut('Upper courses','上层砌石',
  bar(211,30,12),box(342,211,28,12),
  box(311,236,53,12),box(373,236,17,12),
  bar(262,65,10),box(376,262,30,10)),
 cut('Basalt lines','砌石缝',
  slots(307,288,38,11,3,45),bar(318,22,11),slots(332,318,46,11,2,54),
  slots(307,345,41,12,3,50),bar(375,65,11),box(377,375,64,11),box(451,375,37,11)),
 cut('Foot of the pyramid','基石',slots(308,406,59,15,3,68),
  bar(440,27,14),slots(337,440,55,14,3,67),bar(470,230,11))
);
exports.fez=sheet('Bab Bou Jeloud','布日卢蓝门',
 'M300 100 H322 L336 75 L351 100 H373 L387 75 L402 100 H424 L438 75 L453 100 H475 L489 75 L504 100 H526 L540 75 L555 100 V470 H566 V513 H300',
 cut('Tile frieze','马赛克砖',
  bar(110,237,9),row(8,i=>star(318+i*30,139,12,8,.66)),bar(160,232,10)),
 cut('Horseshoe arch','马蹄形门洞',
  'M300 203 C381 245 418 289 367 375 V481 H300',
  'M333 185 Q395 224 405 280 Q379 233 333 185Z'),
 cut('Side arches','边拱',
  'M478 293 Q559 331 511 404 V481 H443 V404 Q392 331 478 293Z',
  row(3,i=>star(403+i*58,202,19,8,.6)),
  star(478,257,24,8,.6),bar(492,244,8))
);
exports.petra=sheet('Al-Khazneh, Petra','佩特拉卡兹尼神殿',
 'M300 29 Q331 63 310 82 L365 128 H389 L401 142 L490 94 L523 135 H509 V245 H536 V278 H504 V481 H532 V523 H300',
 cut('Urn and tholos','陶罐与圆亭',
  disk(58,9),'M300 97 L341 123 H300',
  bar(146,29,88),box(342,151,18,83)),
 cut('Broken pediment','断山墙',
  'M425 147 L487 115 L498 139 L423 172Z',
  slots(396,184,21,48,3,33),bar(256,208,9)),
 cut('Portico','石柱廊',
  bar(293,50,13),bar(321,44,151),
  box(362,309,15,162),box(399,296,22,175),box(440,296,38,175)),
 cut('Steps','石阶',bar(488,192,8),bar(504,211,9))
);
exports.frameDubai=sheet('Dubai Frame','迪拜画框',
 'M300 44 H508 V534 H528 V561 H300',
 cut('Upper rail','横框',bar(55,191,8),
  row(6,i=>star(317+i*32,79,11,6,.62))),
 cut('City view','城市取景框',bar(104,150,411)),
 cut('Gold fretwork','金色镂纹',
  row(10,i=>star(478,124+i*41,16,6,.6)),bar(529,180,13))
);
exports.zayed=sheet('Sheikh Zayed Grand Mosque','谢赫扎耶德大清真寺',
 'M300 36 L309 91 C368 112 430 174 388 255 L387 322 L404 311 Q388 256 441 231 L446 193 L453 230 Q503 255 487 316 H515 L526 197 H516 V182 H527 V113 H520 V101 H529 V70 Q510 46 539 31 Q569 46 550 70 V101 H559 V113 H551 V181 H562 V197 H553 L570 455 H582 V510 H300',
 cut('Crescent and dome','穹顶',
  'M300 105 Q378 168 336 238 H300',
  'M337 126 Q406 182 373 239 H351 Q372 192 337 126Z',bar(251,70,9)),
 cut('Small domes','副穹顶',
  'M446 245 Q480 257 475 304 H420 Q413 267 446 245Z',
  box(537,124,6,45),box(533,223,11,87)),
 cut('Main portal','主拱',ogee(280,65,188),box(379,333,13,135)),
 cut('Arcade','拱廊',arcade(423,347,31,121,4,39,pointed),bar(483,257,12))
);
exports.harbour=sheet('Sydney Harbour Bridge','悉尼海港大桥',
 'M300 166 Q400 162 502 292 L507 213 H567 L576 470 H300',
 cut('Steel arch','钢拱',
  'M300 180 Q386 180 493 305 Q373 210 300 213',
  'M300 227 Q327 227 349 237 V358 H300'),
 cut('Hangers','吊杆',
  'M360 243 L390 259 V358 H360Z','M402 268 L430 285 V358 H402Z',
  'M441 297 L488 338 V358 H441Z'),
 cut('Granite pylons','石桥头堡',
  box(518,225,38,19),slots(519,260,8,97,3,14),box(523,404,31,41)),
 cut('Road deck','桥面',slots(308,372,15,12,9,21),bar(397,196,55))
);
exports.auckland=sheet('Sky Tower','奥克兰天空塔',
 'M300 14 L306 59 H312 V104 H318 V162 H343 V184 L362 193 L336 244 H318 L334 436 L358 472 H395 V413 H426 V382 H466 V483 H486 V443 H521 V470 H554 V551 H300',
 cut('Mast','天线',bar(78,5,18),bar(112,10,44)),
 cut('Observation pod','观景台',bar(169,33,9),slots(304,196,10,15,3,16),
  'M300 220 H338 L330 234 H300'),
 cut('Shaft','塔身','M300 252 L308 252 L318 445 H300'),
 cut('Struts','支撑架','M300 461 H320 L360 520 H300',box(374,490,33,30),box(410,423,12,49),box(437,398,16,111),box(493,456,14,62),box(519,482,19,35),bar(532,225,9))
);
