'use strict';
// Each animal is drawn as an open right-hand contour. A cut on the fold
// continues into its reflection. Enclosed ornaments each get their own lift.
const {sheet,cut,row,local,dot,leaf,drop,star,rosette,heart}=require('./tools.cjs');

// Short swept notches describe the growth of the horn. Keep the curled
// tip attached to its root and leave a solid channel between the ridges.
function ridges(x,y,r,begin,end,n,depth=.42){
 return row(n,i=>{
  const p=local(x,y,begin+(end-begin)*i/(n-1));
  const w=Math.min(1.65,Math.abs(end-begin)/n/10)*r*.078;
  return 'M'+p(r,-w)+' Q'+p(r*.95,w*1.45)+' '+p(r*(1-depth),w*1.65)+
   ' Q'+p(r*.89,-w*.75)+' '+p(r,-w)+'Z'
 })
}
exports.ramRuyi=sheet('Ruyi ram','如意瑞羊',
 'M300 49 C313 17 355 20 369 49 Q388 36 412 60 C489 22 582 84 569 179 C566 210 550 228 533 240 Q562 241 589 270 C560 327 499 363 460 340 Q460 385 432 409 Q418 452 388 456 Q374 483 343 484 Q356 515 389 542 Q358 580 300 567',
 cut('Ruyi crown','如意云头',
  'M300 78 C324 17 386 67 342 91 C358 59 317 59 317 91 Q321 115 357 103 C389 92 355 55 385 65 C441 101 370 162 334 132 Q311 121 300 147',
  'M300 171 C329 119 397 158 373 202 C350 242 307 194 340 182 Q332 203 354 198 C374 182 346 149 322 175 Q312 191 300 207',
  'M300 232 C314 208 345 231 300 256'),
 cut('Spiral','回旋角',
  'M393 183 C402 107 504 111 516 169 C526 233 438 259 424 205 C415 168 468 153 478 184 Q458 168 449 191 C441 224 500 220 501 180 C506 135 430 127 393 183 Z',
  'M387 203 Q407 226 435 244 Q389 241 387 203 Z',
  'M448 255 C495 252 511 238 527 216 Q506 261 448 255 Z'),
 cut('Horn ridges','羊角弦纹',ridges(466,166,96,-116,22,10,.35)[0],ridges(466,166,96,-116,22,10,.35).slice(1)),
 cut('Temple flower','鬓花',dot(386,145,4),leaf(380,154,382,168,6),
  leaf(374,216,360,238,7),leaf(380,222,387,239,7),leaf(353,227,339,230,6)),
 cut('Willow ears','柳叶耳',
  'M469 294 Q516 247 565 270 Q534 303 469 294 Z',
  leaf(480,305,527,303,7),
  'M464 317 Q505 343 544 311 Q511 353 464 317 Z'),
 cut('Eyes','杏眼',
  'M337 293 Q343 275 363 272 C342 315 404 310 381 271 Q396 271 412 276 Q384 333 337 293 Z',
  dot(369,286,4),
  'M329 260 Q378 229 426 259 Q383 241 332 272 Z',
  'M355 315 Q396 337 424 276 Q401 347 355 315 Z'),
 cut('Cheek blossom','梅花腮',dot(396,370,5),rosette(396,370,29,7,10).slice(1),
  drop(437,353,443,326,9),drop(424,343,431,322,7),leaf(444,360,426,390,9),
  'M361 392 Q395 434 416 400 C401 443 369 422 361 392 Z',
  leaf(362,358,352,333,11),leaf(372,345,366,336,7)),
 cut('Heart nose','心形鼻',
  'M300 358 Q325 344 343 368 Q329 365 300 392',
  'M300 406 Q336 378 352 409 C373 436 330 453 300 418',
  'M300 438 Q319 456 348 451 Q333 472 300 472',
  'M300 277 Q319 282 316 331 Q306 314 300 315',
  leaf(324,306,331,344,8), leaf(336,316,346,332,6)),
 cut('Beard','流苏',
  'M300 496 L307 535 Q306 554 300 556',
  row(3,i=>leaf(311+9*i,490,320+21*i,555-5*i,7)))
);


// The four families have different faces. Levels build on a recognisable
// silhouette so the same ear and horn cuts can be practised on wider stock.
const fan=exports.ramRuyi;
const base=fan.cuts;
function group(en,zh,paths){
 const [first,...rest]=paths.flat(Infinity);
 return cut(en,zh,first,...rest)
}
const almond='M331 294 Q341 277 359 274 C351 307 394 306 380 272 Q399 271 416 278 Q381 341 331 294 Z';
const snout='M300 351 C341 339 362 368 314 387 Q333 419 366 392 Q352 448 300 418';
const grin='M300 443 Q326 465 357 446 Q332 479 300 475';
const lotus='M300 75 C337 111 332 149 300 198';
const flame='M340 100 Q397 110 389 156 Q369 182 325 201 Q355 145 340 100 Z';
const simpleSpiral='M391 179 C406 59 548 81 537 183 C529 252 412 261 419 190 C428 145 478 150 480 186 C452 160 434 211 473 209 C552 192 491 69 391 179 Z';
const leafEar='M464 297 Q515 242 561 275 Q528 326 464 297 Z';
const longBrow='M338 268 Q367 219 429 251 Q384 241 338 268 Z';
const throat='M300 502 Q334 498 351 543 Q330 557 300 546';
exports.ramLotus=sheet('Lotus crown','莲心羊',
 'M300 34 Q343 62 355 87 Q382 65 406 84 C512 -20 638 150 520 240 Q565 239 582 271 Q549 354 459 335 Q444 454 340 476 Q350 525 385 548 Q358 576 300 565',
 cut('Petals','莲瓣',lotus,flame),
 cut('Spiral','回旋角',simpleSpiral),
 cut('Ear','叶耳',leafEar),
 cut('Eyes','杏眼',almond,longBrow),
 cut('Smile','笑脸',snout),
 cut('Pendant','小铃',throat)
);
exports.ramPeach=sheet('Peach blossom','桃花羊',
 'M300 59 C305 12 368 20 372 55 Q392 40 418 69 C512 4 617 143 527 238 Q558 240 589 272 Q542 371 455 333 Q473 403 409 432 Q363 496 338 487 Q357 518 389 535 Q371 567 300 574',
 group('Crown','云头',[base[0].d,heart(176,43,66)]),
 cut('Spiral','羊角',simpleSpiral),
 cut('Ears','耳廓',leafEar,leaf(484,321,536,312,9)),
 group('Blossom','桃花',rosette(397,365,34,5,-20)),
 cut('Eyes','杏眼',base[5].d,longBrow,dot(369,286,4)),
 cut('Smile','笑脸',snout,grin),
 cut('Tassel','流苏',base[8].d,base[8].lace)
);

// The crown of the cloud lamb meets the first bend of each curled horn.
const woolHorn='M423 140 C481 61 563 139 540 207 C522 262 434 256 439 193 C447 148 501 163 495 197 C477 171 453 208 483 217 C539 227 534 106 423 140 Z';
const woolSmile='M300 328 C362 322 352 353 315 369 Q338 400 369 373 Q354 430 300 397';
const woolEar='M459 302 Q504 270 553 292 Q517 337 459 302 Z';
const woolEye='M341 284 Q342 261 364 254 C347 298 395 297 386 254 C438 299 355 340 341 284 Z';
const woolBell='M300 499 Q325 494 335 533 H300';
const woolBrow='M337 237 Q369 181 409 230 Q375 212 337 237 Z';
const woolCollar='M300 441 Q341 453 393 424 Q370 463 300 466';
const woolCurl='M300 94 C325 42 404 89 347 129 C374 88 312 86 324 122 C346 161 397 135 392 92 C440 150 375 186 341 162 Q318 158 300 196';
exports.ramBloom=sheet('Flower bell','花铃羊',
 'M300 55 Q362 8 384 63 Q430 32 442 83 C546 57 602 181 539 263 Q573 259 588 289 Q538 373 450 335 Q435 422 394 451 Q374 481 337 481 Q377 526 364 554 Q321 573 300 565',
 cut('Bloom','花冠',woolCurl,leaf(325,176,351,187,11),dot(366,185,6)),
 cut('Horn','盘角',woolHorn),
 cut('Ear','耳朵',woolEar),
 cut('Eyes','眼睛',woolEye,woolBrow,dot(376,270,5)),
 group('Flowers','小花',rosette(398,346,30,5,18)),
 cut('Smile','笑脸',woolSmile),
 cut('Bell','花铃',woolCollar,woolBell,dot(346,518,4))
);
exports.ramPearl=sheet('Pearl collar','珠花瑞羊',
 'M300 50 Q327 18 355 42 C388 9 437 37 440 80 C552 47 618 177 530 258 Q564 256 587 284 Q546 365 450 337 Q449 419 405 443 Q393 471 359 480 Q377 517 399 539 L350 551 Q336 584 300 569',
 cut('Clouds','卷云',woolCurl,leaf(323,180,338,204,10),leaf(338,174,369,190,13),dot(387,184,5)),
 cut('Horn','盘角',woolHorn,leaf(412,198,445,248,15),leaf(422,181,443,155,10)),
 group('Ridges','弦纹',ridges(477,165,84,-106,-5,6,.157)),
 cut('Ears','耳朵',woolEar,leaf(459,317,520,331,8),leaf(458,284,496,270,9)),
 cut('Eyes','眉眼',woolBrow,'M338 289 Q351 264 366 264 C353 303 404 303 389 263 Q411 269 418 291 Q377 335 338 289 Z',dot(380,279,5),leaf(353,316,384,322,5)),
 group('Blossoms','花颊',[rosette(405,365,32,7,12),drop(424,409,410,423,9),leaf(354,357,368,341,8),leaf(370,330,348,326,7)]),
 cut('Smile','笑脸',woolSmile,'M300 410 Q324 431 354 419 Q335 441 300 433'),
 cut('Pearls','串珠',woolCollar,row(5,i=>dot(307+i*14,478-i*i*.98,4))),
 cut('Bell','铜铃',woolBell,'M300 543 H334 Q320 563 300 556',leaf(342,492,371,527,10))
);


// Broad lateral horns curl downwards around the face. The three moons
// share a small hanging chin tuft and a much narrower muzzle.
const moonHorn='M402 134 C497 38 610 228 486 292 C382 333 381 165 474 177 C534 184 502 268 470 234 C517 208 437 181 433 230 C433 300 574 247 523 157 C493 110 437 120 402 134 Z';
const moonEar='M432 330 Q502 300 549 332 Q492 366 432 330 Z';
const moonEye='M322 297 Q336 278 350 274 C341 308 384 310 373 273 Q387 274 401 296 Q363 351 322 297 Z';
const moonBrow='M325 266 Q351 208 384 266 Q353 239 325 266 Z';
const moonChin='M300 403 Q330 394 352 408 L313 434 Q336 461 365 431 Q344 484 300 452';
const chinCurl='M300 504 Q338 513 324 548 L300 566';
const moonCoat='M300 50 C333 15 365 47 369 81 C480 -9 645 144 538 294 Q565 300 581 335 Q503 416 425 361 Q413 454 343 482 Q356 540 300 585';
exports.ramCrescent=sheet('Crescent horns','弯月羊',moonCoat,
 cut('Crescent','弦月','M300 104 C317 173 373 155 362 106 C402 182 344 223 300 180'),
 cut('Horn curl','弯月角',moonHorn),
 cut('Ears','耳朵',moonEar),
 cut('Eyes','眼睛',moonEye,moonBrow),
 cut('Muzzle','嘴巴',moonChin),
 cut('Tuft','小胡子',chinCurl)
);
exports.ramMoon=sheet('Moon & stars','星月羊',
 'M300 29 Q321 30 351 73 Q375 47 396 61 C525 -4 628 186 538 295 Q574 299 593 317 C551 392 482 399 420 354 Q414 443 344 477 Q348 544 300 587',
 cut('Stars','星光','M300 67 Q310 113 341 123 Q311 127 300 172',star(359,94,14),star(352,155,15)),
 cut('Moon','弯月','M300 188 Q351 209 380 140 Q383 201 300 215'),
 cut('Horns','盘角',moonHorn,leaf(426,154,474,138,12),leaf(433,168,478,151,9)),
 cut('Ears','耳朵',moonEar,leaf(465,358,523,358,11)),
 cut('Brow','弯眉',moonEye,moonBrow,dot(362,285,5)),
 group('Cheeks','小花',rosette(378,364,30,5,-90)),
 cut('Muzzle','嘴巴',moonChin,leaf(319,315,339,383,16)),
 cut('Chin','下巴',chinCurl,'M300 467 Q317 480 334 470 Q314 493 300 492')
);
exports.ramPlum=sheet('Plum moon','梅月瑞羊',
 'M300 43 Q319 7 343 46 Q366 29 387 61 C510 -4 635 163 542 288 C567 290 586 315 594 336 Q511 406 423 369 Q397 463 345 484 Q322 557 300 586',
 cut('Moon','额月','M300 127 C328 179 377 138 361 102 Q402 175 300 202',
  'M300 61 C326 38 359 63 346 97 Q320 130 300 95'),
 cut('Forehead','眉心','M300 219 Q343 213 364 203 Q342 224 300 237',drop(309,254,310,298,9)),
 cut('Horns','弯角',moonHorn,leaf(416,161,472,136,13),leaf(420,176,478,151,10),drop(509,171,487,141,10)),
 group('Ridges','角纹',ridges(453,175,111,-119,-33,6,.2)),
 cut('Ears','叶耳',moonEar,leaf(465,357,530,358,8),leaf(463,371,503,371,7)),
 cut('Eyes','眉眼',moonBrow,'M320 296 Q332 280 349 277 C332 315 394 311 375 273 Q394 278 405 297 Q367 349 320 296 Z',
  dot(361,289,4),leaf(359,334,403,329,7)),
 group('Plum','梅花',[rosette(379,365,29,5,18),dot(382,404,5),drop(342,373,357,396,10),leaf(351,355,346,341,6)]),
 cut('Smile','笑脸',moonChin,leaf(314,319,328,384,11),leaf(328,323,340,357,7)),
 cut('Goatee','长须','M300 473 Q322 478 342 468 Q327 489 300 493',
  'M300 508 Q321 511 300 563',leaf(324,497,318,538,9))
);


// A high ribbed horn, a long outward ear and a flared beard. Each level
// adds another traditional cut: the sun, a row of wheat and a goldfish tail.
const sunHorn='M386 155 C436 27 551 70 539 155 C534 229 420 248 432 166 C442 130 482 134 481 166 Q464 144 454 173 C459 220 543 158 501 123 Q469 82 386 155 Z';
const sunEyes='M331 279 Q349 252 364 251 C354 285 394 285 387 248 Q408 248 430 270 Q386 307 331 279 Z';
const sunEars='M444 258 Q512 267 560 225 Q533 305 444 258 Z';
const sunSmile='M300 362 C324 345 372 365 313 394 Q327 420 375 390 Q355 438 300 408';
const sunRays='M300 87 Q334 69 349 122 L300 178';
const sunTuft='M300 486 L331 530 Q321 547 300 542';
const sunFace='M300 43 Q332 50 373 88 Q470 -2 538 71 C581 113 571 182 531 208 Q556 204 587 168 C585 244 541 317 457 300 Q438 417 340 459 Q364 515 409 516 Q363 570 300 559';
exports.ramDawn=sheet('First light','迎春羊',sunFace,
 cut('Sunrise','初阳',sunRays),
 cut('Curled horn','羊角',sunHorn),
 cut('Ear','长耳',sunEars),
 cut('Bright eye','眼睛',sunEyes),
 cut('Dimple','脸颊',leaf(414,308,359,350,32)),
 cut('Smile','微笑',sunSmile),
 cut('Tuft','胡须',sunTuft)
);
exports.ramStar=sheet('Wishing star','福星羊',
 'M300 38 Q319 59 349 57 L374 86 C487 -32 627 83 537 204 Q561 200 586 159 C589 240 547 317 453 300 C441 386 382 442 333 457 C357 472 353 499 398 510 Q371 567 300 569',
 cut('Wishing star','福星','M300 69 L318 108 L357 110 L331 137 L340 179 L300 160',
  'M300 189 Q344 196 379 172 Q344 222 300 207'),
 cut('Spiral','盘角',sunHorn,leaf(396,179,431,223,15),leaf(403,156,431,132,8)),
 cut('Ear','长耳',sunEars,leaf(439,241,512,224,15)),
 cut('Eye','杏眼',sunEyes,dot(377,261,4),'M335 240 Q373 182 416 229 Q366 207 335 240 Z'),
 cut('Cheek','桃心腮','M388 318 C395 280 456 300 384 366 C310 317 374 286 388 318 Z',
  leaf(342,304,329,348,11),leaf(350,355,357,370,8)),
 cut('Smile','微笑',sunSmile,'M300 424 Q326 436 351 423 Q327 449 300 449'),
 cut('Tassel','胡须',sunTuft,leaf(320,469,357,526,13))
);
exports.ramSun=sheet('Golden sun','朝阳瑞羊',
 'M300 31 Q344 45 364 86 C427 -9 588 33 566 151 Q561 176 541 203 Q580 186 592 156 C593 234 565 323 458 305 Q442 425 335 460 C356 492 384 505 420 503 C394 556 351 567 300 578',
 cut('Rising sun','朝阳','M300 92 C359 89 359 170 300 174',
  'M300 49 L309 79 H300',row(5,i=>{
   const p=local(300,133,-69+32*i);
   return 'M'+p(50,-6)+' L'+p(i===1?68:82,0)+' L'+p(50,6)+' Z'
  })),
 cut('Spiral','盘角',sunHorn,leaf(389,180,423,219,15),leaf(402,157,430,131,8)),
 group('Horn markings','弦纹',ridges(470,133,91,-138,-10,7,.17)),
 cut('Leaves','叶耳',sunEars,leaf(441,244,510,227,16),leaf(472,285,535,286,8)),
 cut('Eyes','杏眼','M333 277 Q350 253 365 253 C355 286 396 283 390 251 Q417 252 427 270 Q387 311 333 277 Z',
  dot(377,261,4),'M330 252 Q363 192 412 232 Q374 218 330 252 Z',leaf(353,303,421,296,6)),
 group('Sunflowers','向阳花',[rosette(389,345,36,8,22),leaf(441,321,432,365,12),
  leaf(379,390,410,387,6),drop(364,380,349,366,8),leaf(360,311,340,328,8)]),
 cut('Nose','鼻梁',sunSmile,'M300 221 Q337 247 300 322',leaf(319,301,337,354,10),
  'M300 426 Q324 441 345 426 Q327 444 300 450'),
 cut('Beard','胡须','M300 473 Q324 522 300 560',leaf(316,476,325,552,9),leaf(330,486,351,548,11),leaf(348,500,387,526,11))
);
