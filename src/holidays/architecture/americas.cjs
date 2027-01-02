'use strict';
const {sheet,cut,row,dot,oval,leaf,arc,drop,star,rosette,local,f,box,bar,slots,arch,pointed,arcade,vault,ogee,disk}=require('./tools.cjs');

exports.empire=sheet('Empire State Building','帝国大厦',
 'M300 17 H306 V70 H314 V90 H323 V140 H337 V163 H357 V188 H369 V366 H389 V431 H417 V477 H445 V515 H470 V558 H300',
 cut('Mooring mast','天线与系泊塔',bar(97,12,37),bar(149,24,8),slots(305,170,11,24,3,16)),
 cut('Central ribs','中央竖肋',slots(304,203,8,203,4,16)),
 cut('Setbacks','阶梯收分',box(379,445,25,64),box(371,377,9,52),slots(308,417,11,92,4,16)),
 cut('Art Deco base','装饰艺术基座',slots(305,521,11,24,10,16),box(417,486,15,23))
);
exports.capitolHill=sheet('United States Capitol','美国国会大厦',
 'M300 30 L307 42 L307 68 H318 V91 H327 V114 Q391 141 396 230 H408 V248 H394 V301 H416 L440 337 H556 V360 H576 V392 H563 V454 H580 V504 H300',
 cut('Lantern','圆顶灯亭',bar(82,8,20),
  'M300 120 Q335 153 335 222 H300',
  'M331 133 Q378 162 384 222 H352 Q347 170 331 133Z'),
 cut('Drum','柱廊鼓座',bar(234,92,7),slots(305,255,12,40,5,17)),
 cut('Pediment','三角门楣',
  'M300 310 L425 355 H300',bar(367,161,10),slots(465,348,12,11,5,16)),
 cut('Portico','门廊与侧翼',bar(389,15,63),slots(331,389,23,63,3,38),
  slots(454,398,20,50,4,28)),
 cut('Steps','台阶',bar(461,130,8),bar(477,143,6),bar(490,156,6),slots(474,465,15,27,5,20))
);
exports.golden=sheet('Golden Gate Bridge','金门大桥',
 'M300 117 H396 V91 H413 V120 H425 V147 H411 Q446 385 574 438 V478 H491 V520 H529 V541 H300',
 cut('Cable saddle','缆鞍',bar(126,81,13),box(391,129,13,11)),
 cut('Rectangular bays','塔门',
  bar(154,73,42),bar(213,75,45),bar(276,79,48),bar(342,82,85),
  'M421 260 L447 354 L447 433 H431Z',
  'M458 372 L479 397 L479 433 H458Z','M490 405 L532 433 H490Z'),
 cut('Steelwork','钢梁',
  slots(310,450,19,16,10,25),
  'M300 480 H430 L450 508 H300'),
 cut('Footing','桥墩',box(456,482,23,24),bar(524,189,8))
);
exports.peaceTower=sheet('Peace Tower','和平塔',
 'M300 21 L307 66 L360 165 L373 139 L386 184 L373 208 V346 H381 V391 L430 337 L468 389 L494 362 L532 405 V481 H552 V526 H300',
 cut('Roof','铜顶', 'M300 74 L345 169 H300',slots(305,185,12,26,3,18)),
 cut('Clock','钟盘',
  'M300 225 C359 225 370 275 351 306 L300 281',
  'M300 299 L343 317 Q320 338 300 334',
  dot(355,231,6),bar(349,61,11)),
 cut('Gothic arches','拱门',
  ogee(410,40,95),slots(306,370,13,23,4,17),
  box(351,418,12,72),arcade(399,410,18,61,5,27,pointed),
  pointed(429,366,22,37)),
 cut('East and west wings','两翼',box(380,487,137,13))
);
exports.kukulkan=sheet('El Castillo, Chichén Itzá','库库尔坎金字塔',
 'M300 71 H371 V96 H361 V153 H377 V177 '+
 row(9,i=>'H'+(400+i*22)+'V'+(216+i*39)).join('')+' H575 V541 H300',
 cut('Temple','顶庙',bar(81,60,7),bar(104,23,47),box(336,108,14,38)),
 cut('Temple staircase','中央石阶',row(18,i=>bar(165+i*19,39+3.75*i,11))),
 cut('Nine terraces','九层台基',row(9,i=>{
  const x=360+7.55*i,y=188+i*39,w=390+i*22;
  return `M${f(x)} ${y} H${w} V${y+17} H${f(x+4)}Z`
 })),cut('Foot of the stair','阶前石台',bar(523,246,9))
);
exports.brasilia=sheet('Cathedral of Brasília','巴西利亚大教堂',
 'M300 43 H306 V65 H326 V77 H306 V216 Q338 219 351 196 Q362 152 360 91 L374 83 L386 186 Q428 143 445 74 L464 70 Q386 277 527 440 L578 468 V523 H300',
 cut('Crown','光冠',
  'M321 235 Q349 223 355 213 Q357 266 340 321Z',
  'M376 205 L398 189 Q386 259 414 334 Q380 290 376 205Z'),
 cut('Concrete ribs','曲面肋柱',
  'M300 245 Q334 330 349 458 H300',
  'M367 294 Q393 381 439 455 H383Z',
  'M423 353 L530 456 H464Z'),
 cut('Circular base','圆形基座',bar(474,236,10),bar(494,248,13))
);
