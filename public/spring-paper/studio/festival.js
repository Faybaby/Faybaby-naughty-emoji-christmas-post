// One path is one stroke of the scissors. Open strokes start and end on a fold.
// The folded panel is the right half (n = 2) or the top right quarter (n = 4).
window.foldFestival=(()=>{
 const cut=(name,en,d)=>({name,en,d});
 const goat={
  n:2,
  outline:'M300 63 C312 31 359 25 379 65 C400 53 424 61 432 82 C553 58 607 196 534 265 Q564 264 586 285 C571 342 503 378 458 341 C462 390 436 441 379 462 Q395 487 351 497 Q375 529 377 554 Q351 558 334 556 Q323 573 300 573',
  cuts:[
   cut('星眸','Twinkling eye','M357 290 C357 262 390 259 397 280 L383 289 L399 292 C400 327 353 330 357 290 Z'),
   cut('笑窝','Smile','M300 353 C337 338 343 366 312 380 C320 399 342 398 359 381 C351 414 329 422 300 401'),
   cut('桃花腮','Dimple','M394 346 C400 319 428 326 418 351 Q408 374 377 377 Q362 339 394 346 Z'),
   cut('铃铛','Bell','M300 512 Q327 503 343 535 L300 535'),
   cut('红绳','Silk collar','M300 458 Q327 462 357 451 Q363 477 300 482'),
   cut('小耳朵','Ear','M458 305 Q508 266 557 291 Q513 346 458 305 Z'),
   cut('如意卷角','Curled horn','M435 106 C540 84 590 245 482 253 C411 258 412 157 470 156 C503 155 516 200 483 210 C489 188 457 182 454 204 C450 228 494 241 514 209 C542 163 484 115 431 138 Q441 123 435 106 Z'),
   cut('卷云','Cloud curl','M300 98 C332 42 391 98 349 125 C368 91 322 83 320 115 C315 164 404 142 392 90 C438 116 404 197 334 169 Q311 160 300 177'),
   cut('云眉','Brow','M335 244 C345 195 393 192 412 241 Q375 218 335 244 Z')
  ]
 };
 // The unsymmetrical character is a separate gilding stencil for the flat sheet.
 // The cuts stay strictly symmetrical so neither side contains a backwards glyph.
 const fortune={
  n:2,
  outline:'M300 12 Q333 45 349 76 Q378 60 395 93 Q429 90 428 123 Q469 110 482 146 Q510 152 503 183 Q552 182 540 234 Q554 279 588 300 Q554 321 540 366 Q552 418 503 417 Q510 448 482 454 Q469 490 428 477 Q429 510 395 507 Q378 540 349 524 Q333 555 300 588',
  cuts:[],
  sealPaths:[
   'M196 189 Q223 192 245 218 L222 239 Q214 220 191 201 Z',
   'M175 245 L233 245 L244 236 L266 253 L252 266 Q242 291 228 307 L228 309 Q246 312 260 340 L246 359 L228 329 L228 414 L201 414 L201 337 L169 359 L160 348 Q201 307 221 267 L175 267 Z',
   'M263 195 L397 195 L414 180 L439 201 L431 216 L263 216 Z',
   'M280 228 L307 236 L388 236 L403 225 L424 241 L416 250 L416 295 L389 295 L389 289 L307 289 L307 296 L280 296 Z M307 253 L307 271 L389 271 L389 253 Z',
   'M269 301 L295 308 L399 308 L413 297 L437 314 L428 324 L428 414 L401 414 L401 405 L295 405 L295 414 L269 414 Z M295 327 L295 347 L336 347 L336 327 Z M360 327 L360 347 L401 347 L401 327 Z M295 365 L295 386 L336 386 L336 365 Z M360 365 L360 386 L401 386 L401 365 Z'
  ]
 };
 const reflect=(d,fn)=>d.replace(/(-?[\d.]+) (-?[\d.]+)/g,(_,x,y)=>fn(+x,+y).map(n=>Math.round(n*10)/10).join(' '));
 const twin=d=>reflect(d,(x,y)=>[600-y,600-x]);
 const lower=d=>reflect(d,(x,y)=>[x,600-y]);
 const top='M300 54 Q341 103 300 128';
 const scroll='M324 154 Q348 136 360 96 C395 110 377 145 360 131 Q357 151 399 145 Q430 141 459 168 Q413 152 388 163 Q358 173 324 154 Z';
 const edge='M453 186 Q529 199 502 234 C484 251 462 219 486 217 Q472 199 453 186 Z';
 fortune.cuts=[
  cut('菱花','Diamond bud',top),cut('祥云','Auspicious cloud',scroll),
  cut('如意纹','Scroll',edge),cut('侧花','Side bud','M491 300 Q519 260 550 300 Q519 340 491 300 Z'),
  cut('下如意','Lower scroll',lower(edge)),cut('下祥云','Lower cloud',lower(scroll)),cut('菱蕊','Lower bud',lower(top))
 ];
 const radial=(d,degrees,sign=1)=>{
  const a=degrees*Math.PI/180,s=Math.sin(a),c=Math.cos(a);
  return reflect(d,(x,r)=>[300+r*s+x*c*sign,300-r*c+x*s*sign]);
 };
 const bud='M0 32 C-27 60 -28 94 0 77 C28 94 27 60 0 32 Z';
 const foldBud='M0 32 C27 60 28 94 0 77';
 const fine='M0 82 Q16 113 35 116 C32 157 -30 153 -35 116 Q-14 108 0 82 Z';
 const inner='M0 120 C16 159 50 152 44 188 C39 207 19 204 0 185';
 const outer='M0 171 Q8 202 27 207 C62 220 69 244 33 247 Q6 249 0 221 Q-6 249 -33 247 C-69 244 -62 220 -27 207 Q-8 202 0 171 Z';
 const contour='C44 309 102 288 93 233';
 const lace='M0 214 Q23 208 24 251 Q13 237 0 242';
 const peony={
  n:4,
  outline:radial('M0 267 '+contour,0)+' '+radial('C-101 282 -57 315 -23 287 Q-23 264 0 269 Q23 264 23 287 C57 315 101 282 93 233',45)+' '+radial('C102 288 44 309 0 267',90,-1),
  cuts:[
   cut('花芯','Center petal',radial(bud,45)),
   cut('嫩蕊','Stamen',radial(foldBud,0)),cut('金蕊','Twin stamen',radial(foldBud,90,-1)),
   cut('内瓣','Inner petal',radial(fine,22.5)),cut('对瓣','Matching petal',radial(fine,67.5,-1)),
   cut('上花瓣','Top petal',radial(inner,0)),cut('侧花瓣','Side petal',radial(inner,90,-1)),
   cut('重瓣','Ruffled petal',radial(inner,45)+' '+radial('C-19 204 -39 207 -44 188 C-50 152 -16 159 0 120 Z',45)),
   cut('花裙','Outer blossom',radial(outer,22.5)),cut('花边','Outer edge petal',radial(outer,67.5,-1)),
   cut('花影','Top furl',radial(lace,0)),cut('叠翠','Side furl',radial(lace,90,-1)),
   cut('花冠','Crown',radial(lace+' Q-13 237 -24 251 Q-23 208 0 214 Z',45))
  ]
 };
 const trellis='M300 50 L448 50 L448 96 L416 96 L416 74 L386 74 L386 102 L363 102 L363 74 L300 74';
 const frame='M300 119 L425 119 L425 141 L378 141 Q339 143 300 182';
 const budleaf='M300 211 Q329 242 300 278';
 const lattice={
  n:4,
  outline:'M300 19 L461 19 L461 35 L482 35 L482 19 L581 19 L581 118 L565 118 L565 139 L581 139 L581 300',
  cuts:[
   cut('花心','Petal heart',budleaf),cut('花叶','Side heart',twin(budleaf)),
   cut('双叶','Lotus leaf','M324 277 C335 234 363 195 403 197 C405 237 366 265 324 277 Z'),
   cut('如意','Wave','M330 214 C358 154 430 136 439 162 Q462 173 436 220 Q424 244 386 270 C441 190 418 163 360 196 Q343 205 330 214 Z'),
   cut('横棂','Cross rail',frame),cut('直棂','Upright rail',twin(frame)),
   cut('折角','Corner key','M468 53 L548 53 L548 133 L468 133 L468 102 L492 102 L492 113 L526 113 L526 74 L493 74 L493 86 L468 86 Z'),
   cut('上回纹','Top fret',trellis),cut('侧回纹','Side fret',twin(trellis))
  ]
 };
 return [goat,fortune,peony,lattice];
})();
