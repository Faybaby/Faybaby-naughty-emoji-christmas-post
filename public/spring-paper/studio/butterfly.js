window.springButterfly=(()=>{
 const mirror=d=>d.replace(/(-?[0-9.]+) (-?[0-9.]+)/g,(_,x,y)=>(600-Number(x)).toFixed(2)+' '+y);
 const both=d=>d+mirror(d);
 const stamp=(d,x,y,s=1,a=0,v=s)=>d.replace(/(-?[0-9.]+) (-?[0-9.]+)/g,(_,u,w)=>(x+u*s*Math.cos(a)-w*v*Math.sin(a)).toFixed(2)+' '+(y+u*s*Math.sin(a)+w*v*Math.cos(a)).toFixed(2));
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*2*Math.PI/n,i)).join('');
 const disk='M0 -1 C0.552 -1 1 -0.552 1 0 C1 0.552 0.552 1 0 1 C-0.552 1 -1 0.552 -1 0 C-1 -0.552 -0.552 -1 0 -1 Z';
 const ring=(x,y,w,h=w,a=0)=>stamp(disk,x,y,w,a,h);
 const leaf='M0 0 Q-28 -18 -6 -52 L0 -64 L6 -52 Q28 -18 0 0 Z';
 const love='M0 29 C-3 23 -35 2 -32 -16 Q-26 -37 -7 -26 L0 -18 L7 -26 Q26 -37 32 -16 C35 2 3 23 0 29 Z';
 const tear='M0 0 C-21 -15 -14 -37 0 -57 C14 -37 21 -15 0 0 Z';
 const bloom=(x,y,r,n=6)=>ring(x,y,r*6.7)+repeat(n,t=>stamp('M0 -12 C-22 -32 -5 -45 0 -38 C5 -45 22 -32 0 -12 Z',x,y,r,t));
 const wing='M300 251 C325 208 397 107 535 61 Q591 42 581 98 Q577 112 563 123 Q587 145 558 175 Q576 204 544 225 Q548 252 518 263 Q510 289 471 294 C544 301 558 364 526 399 Q535 424 495 443 Q501 468 460 474 C448 505 497 544 463 554 C436 562 417 501 397 484 Q351 503 334 456 Q307 441 305 372 L300 352 Z';
 const antenna='M299 220 Q318 116 363 85 C401 57 425 106 390 123 C365 135 352 102 373 97 C384 93 390 108 379 112 C397 110 393 81 371 93 Q326 121 305 223 Z';
 // Mirror the contour in reverse so overlapping wing and body segments stay solid.
 const outline=d=>{
   const pts=mirror(d).match(/[MQLC][^MQLCZ]*/g).map(cmd=>[cmd[0],cmd.match(/-?[0-9.]+ -?[0-9.]+/g)]);
   let flipped='M'+pts.at(-1)[1].at(-1);
   for(let k=pts.length-1;k>0;k--){
     const [op,coords]=pts[k];
     flipped+=op+[...coords.slice(0,-1).reverse(),pts[k-1][1].at(-1)].join(' ');
   }
   return d+flipped+' Z';
 };
 const base=outline(wing)+outline(antenna)+ring(300,302,20,95)+ring(300,220,16.35,18)+'M300 469 Q277 428 285 336 L315 336 Q323 428 300 469 Z';
 let upper='M326 228 Q412 99 553 69 Q560 69 553 72 Q430 109 326 228 Z M322 303 Q410 298 504 264 Q431 312 322 312 Z';
 upper+='M351 228 Q393 157 478 114 Q391 173 351 228 Z M346 240 Q385 192 415 181 Q376 210 346 240 Z';
 upper+='M492 114 C534 83 572 76 557 114 Q545 134 527 144 Q547 110 533 110 Q520 106 492 114 Z';
 upper+=ring(508,132,9)+ring(541,155,9,15,.52)+ring(528,194,9,14,.64)+ring(509,232,8,14,.74);
 upper+='M504 165 Q516 161 525 150 Q524 165 511 176 Z M503 207 Q508 201 513 185 Q519 206 482 232 Z M450 261 Q470 243 496 228 Q480 254 450 261 Z';
 upper+='M340 275 Q423 270 456 246 Q424 284 340 284 Z M338 261 Q372 235 392 239 Q381 263 338 261 Z';
 const petal=t=>stamp(tear,461+Math.sin(t)*14,184-Math.cos(t)*14,t===0 ? .57 : .515,t);
 upper+=ring(461,184,8.5)+repeat(4,t=>petal(t+Math.PI/4));
 upper+=ring(338,248,5.5)+ring(329,264,5)+ring(331,285,4);
 let lower='M337 320 Q389 320 447 310 Q426 330 337 330 Z M334 343 Q373 352 382 411 Q354 388 334 343 Z M332 376 Q371 415 359 440 Q334 418 332 376 Z';
 lower+='M365 452 C382 480 406 468 405 451 C404 431 380 436 386 448 Q389 453 394 448 C395 462 372 460 375 442 C378 416 415 416 416 448 Q412 488 369 465 Q362 455 365 452 Z';
 lower+='M427 450 Q436 486 459 529 Q425 506 427 450 Z M446 444 C471 430 507 403 487 396 Q480 394 475 411 Q464 391 485 383 C521 374 512 423 447 447 Q439 449 446 444 Z';
 lower+=ring(465,450,5.7)+ring(507,366,7)+ring(496,346,5.3)+ring(478,333,3.2);
 lower+='M425 344 Q448 328 480 343 Q462 345 447 351 Z M382 350 Q383 337 396 336 L416 336 L405 345 Z';
 lower+='M384 416 Q430 403 433 432 Q400 415 384 416 Z M443 420 Q447 382 479 371 Q467 392 443 420 Z';
 const holes=both(upper+lower)+[273,302,332,359,384,405,426].map((y,i)=>'M'+(288+i)+' '+y+'Q300 '+(y+7)+' '+(312-i)+' '+y+'Q300 '+(y+19)+' '+(288+i)+' '+y+'Z').join('')+ring(300,227,5);
 const pairs=(name,g,other='')=>({name,guide:g,others:mirror(g)+both(other)});
 return {name:'春蝶翩翩',base,holes,steps:[
 pairs('桃心',stamp(love,422,382,.89,.18)),
 pairs('花瓣',petal(0),repeat(4,(a,i)=>i===0?'':petal(a))),
 pairs('柳叶','M359 266 Q386 263 404 234 Q429 260 359 268 Q353 268 359 266 Z','M384 287 Q406 288 433 276 Q407 293 384 287 Z'),
 pairs('翎羽','M451 315 Q478 302 505 316 Q480 335 451 315 Z','M496 329 Q527 327 522 363 Q508 341 496 329 Z M384 382 Q391 370 379 354 Q364 347 384 382 Z')
 ]};
})();
