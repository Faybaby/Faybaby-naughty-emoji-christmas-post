/* All geometry here is in the 600-unit cut sheet. Repeated knife strokes share a tiny local pattern. */
window.artFolk = (() => {
 const PI=Math.PI, full=2*PI, round=x=>Math.round(x*100)/100;
 const pos=(x,y)=>round(x)+' '+round(y);
 const stamp=(d,x,y,s=1,a=0,sy=s)=>d.replace(/(-?[0-9.]+) (-?[0-9.]+)/g,(_,u,v)=>pos(x+u*s*Math.cos(a)-v*sy*Math.sin(a),y+u*s*Math.sin(a)+v*sy*Math.cos(a)));
 const ring=(n,fn)=>Array.from({length:n},(_,i)=>fn(full*i/n,i)).join('');
 const oval=(x,y,a,b=a)=>stamp('M0 -1 C0.552 -1 1 -0.552 1 0 C1 0.552 0.552 1 0 1 C-0.552 1 -1 0.552 -1 0 C-1 -0.552 -0.552 -1 0 -1 Z',x,y,a,0,b);
 const blade='M0 0 C-21 -15 -11 -41 0 -55 C11 -41 21 -15 0 0 Z';
 const bud='M0 -9 C-10 -14 -15 -29 -8 -35 Q0 -42 8 -35 C15 -29 10 -14 0 -9 Z';
 const heart='M0 25 C-6 13 -25 7 -25 -7 C-25 -22 -8 -26 0 -14 C8 -26 25 -22 25 -7 C25 7 6 13 0 25 Z';
 const sprig='M0 0 C27 -24 13 -47 54 -60 C28 -44 50 -13 0 0 Z';
 const curl='M0 0 C55 -1 79 -56 43 -69 C22 -77 4 -55 16 -40 C29 -24 48 -40 37 -51 Q31 -57 24 -50 C30 -69 57 -55 49 -36 C35 -8 -4 -27 5 -56 C16 -92 79 -85 74 -41 C70 -12 30 14 0 0 Z';
 const motif=(n,shape,x,y,s=1,t=0)=>ring(n,a=>stamp(shape,x,y,s,a+t));
 function rabbit(){
 const base='M144 490 Q124 469 120 446 C105 462 78 461 70 448 C41 445 35 428 37 413 C13 397 20 372 29 364 Q17 329 49 318 C62 287 105 286 129 314 C154 274 209 237 285 230 Q280 197 311 160 C215 192 91 151 77 92 C64 40 199 42 299 105 C269 57 279 21 309 20 C356 17 416 78 433 126 C485 123 530 146 548 196 Q587 217 569 246 Q564 260 548 265 C538 295 484 310 445 310 Q471 342 457 394 C452 430 428 462 417 492 C469 489 504 519 496 544 Q490 567 457 569 L135 569 Q91 568 87 546 Q81 511 144 490 Z';
 let holes=
 'M295 140 C238 140 198 152 127 105 C160 146 244 166 295 140 Z'+
 'M310 124 C247 72 146 64 112 82 Q187 73 236 95 Q275 108 310 124 Z'+
 'M318 48 C372 73 368 119 401 141 Q388 72 318 48 Z'+
 'M313 61 Q303 112 357 132 Q326 115 313 61 Z'+
 'M425 202 Q450 170 485 193 Q453 180 425 202 Z M430 205 Q448 191 454 193 C441 217 484 226 478 198 L493 210 C481 207 461 244 430 205 Z'+
 'M427 186 Q448 152 483 174 Q452 167 427 190 Z'+
 'M466 252 Q523 244 544 261 Q504 256 466 252 Z'+
 'M468 259 Q502 259 532 277 Q502 269 468 259 Z'+
 'M535 217 Q544 210 557 219 Q557 234 546 237 Q544 225 535 217 Z'+
 'M317 212 Q326 268 439 292 C389 299 315 268 317 212 Z'+
 'M354 242 C368 224 385 223 409 231 Q373 229 354 242 Z'+
 'M289 257 C313 306 387 339 430 336 C376 350 298 319 289 257 Z'+
 'M310 248 Q359 314 427 305 Q365 321 310 248 Z'+
 'M323 499 Q359 466 348 409 C371 430 355 472 347 485 Q375 483 391 500 Q354 490 323 499 Z'+
 'M154 491 Q228 477 275 511 Q216 486 154 491 Z'+
 'M139 321 Q108 356 132 429 Q116 364 139 321 Z'+
 'M382 548 C400 514 369 510 339 512 C379 501 416 520 382 548 Z'+
 'M161 454 Q112 364 165 326 Q128 377 161 454 Z'+
 'M408 472 Q393 442 438 403 Q423 445 408 472 Z';
 // Curling tail, whiskers and the five leaves at the ear.
 holes+=stamp(curl,95,329,.84,2.97)+stamp(sprig,97,401,.64,-2.84)+stamp(sprig,104,429,.44,-2.3);
 holes+=motif(5,bud,367,182,1.25,.25)+oval(367,182,7);
 holes+=stamp(sprig,399,161,.37,-.1)+stamp(sprig,399,215,.34,.24);
 holes+=oval(463,199,4.4)+oval(508,238,4)+oval(517,228,3)+oval(526,237,3);
 // Nested petals on the back.
 holes+=motif(8,'M0 -26 C-14 -36 -21 -63 -11 -73 Q-5 -78 0 -71 Q5 -78 11 -73 C21 -63 14 -36 0 -26 Z',244,383,1,.05);
 holes+=motif(8,'M0 -51 Q-11 -74 0 -93 Q11 -74 0 -51 Z',244,383,1,.05+PI/8);
 holes+=motif(8,'M0 -21 Q-6 -31 0 -41 Q6 -31 0 -21 Z',244,383,1,.05+PI/8);
 holes+=ring(8,a=>oval(244+84*Math.sin(a+.05),383-84*Math.cos(a+.05),4));
 holes+=stamp(sprig,165,306,.87,.28)+stamp(sprig,214,284,.69,.45)+stamp(sprig,238,286,.56,.5);
 holes+=stamp('M0 0 Q41 -53 76 -35 Q51 -42 0 0 Z',161,291);

 holes+=stamp(curl,395,436,.9,-.37);
 holes+=ring(7,(a,i)=>oval(324+13*i,290+8*i-.63*i*i,3.2));
 holes+=stamp(blade,476,549,.52,-.57)+stamp(blade,462,552,.43,-.6)+stamp(blade,362,550,.47,-.57)+stamp(blade,348,551,.37,-.64);
 holes+=stamp('M0 0 Q35 -16 48 0 Q34 -9 0 0 Z',106,546);
 holes+=stamp('M0 0 Q15 -34 42 -24 Q37 -6 0 0 Z',302,464);
 holes+=stamp('M0 0 Q24 -27 39 -13 Q27 4 0 0 Z',293,477);
 holes+=oval(370,398,4)+oval(378,416,4)+oval(365,376,4)+oval(391,430,3.6);
 holes+=stamp('M0 0 Q5 15 25 5 Q18 19 4 18 Q-8 16 0 0 Z',381,458);
 holes+=stamp('M0 0 C6 -31 31 -27 38 -17 Q20 -19 0 0 Z',407,538);
 holes+=stamp('M0 0 Q7 -27 32 -19 Q13 -17 0 0 Z',412,548);
 return {name:'玉兔衔春',base,holes,steps:[
  {name:'长耳',guide:'M181 96 Q217 91 251 128 Q209 133 181 96 Z',others:'M328 62 Q350 67 366 113 Q337 98 328 62 Z'},
  {name:'桃心',guide:stamp(heart,432,251,.78,-.25),others:''},
  {name:'花心',guide:oval(244,383,15),others:''},
  {name:'足印',guide:stamp(heart,290,535,.86,-.13),others:stamp(heart,228,530,.76,.09)+stamp(heart,178,530,.65,-.1)}
 ]};
 }
 function joy(){
   const base=oval(300,300,282);
   let holes='';
   // Twenty-four pairs of linked petals along the medallion rim.
   const rim='M-30 -249 Q-6 -247 0 -268 Q9 -247 30 -249 Q0 -230 -30 -249 Z';
   const ear='M-21 -267 Q-13 -271 -8 -267 Q-14 -253 -31 -255 Q-27 -264 -21 -267 Z';
   const pairs=(d)=>d+stamp(d,600,0,-1,0,1);
   holes+=motif(24,rim,300,300);
   holes+=motif(24,ear,300,300)+motif(24,stamp(ear,0,0,-1,0,1),300,300);
   // Fretwork directly draws the double-happiness character. Two strokes
   // bridge both characters to the rim, all red islands remain connected.
   const left=
    'M141 147 L204 147 L204 174 L141 174 Z'+
    'M230 147 L300 147 L300 174 L230 174 Z'+
    'M141 197 L204 197 L204 218 L151 218 L151 238 L204 238 L204 254 L159 254 L159 314 L181 314 L193 338 L141 338 Z'+
    'M230 197 L300 197 L300 338 L241 338 L253 314 L275 314 L275 254 L230 254 L230 238 L283 238 L283 218 L230 218 Z'+
    'M181 271 L253 271 L253 295 L181 295 Z'+
    'M203 314 L231 314 L223 338 L211 338 Z'+
    'M141 360 L204 360 L204 374 L164 374 L164 439 L204 439 L204 457 L141 457 Z'+
    'M230 360 L300 360 L300 457 L230 457 L230 439 L270 439 L270 374 L230 374 Z'+
    'M186 393 L248 393 L248 419 L186 419 Z';
   holes+=stamp(pairs(left),27,27,.91);
   // Camellia rosettes and scrolls in the four corners.
   holes+=ring(4,a=>stamp(motif(5,bud,0,0,1.04)+oval(0,0,5.8),300+188*Math.sin(a),300-188*Math.cos(a),1,a));
   const leaf='M0 0 Q-29 -21 -52 -3 Q-29 10 0 0 Z';
   const embellish=d=>pairs(d)+stamp(pairs(d),0,600,1,0,-1);
   holes+=embellish('M191 151 Q180 110 212 133 Q191 132 191 151 Z M224 133 Q236 129 240 150 Q243 122 224 133 Z');
   holes+=embellish('M165 111 Q199 117 188 92 Q185 108 165 111 Z');
   holes+=embellish(oval(196,91,3)+oval(237,84,4)+oval(215,79,3.5)+oval(137,150,2.4));
   holes+=embellish(oval(115,212,2.6)+oval(90,253,4)+oval(106,249,3));
   holes+=embellish('M78 270 Q75 263 86 263 Q77 258 78 270 Z');
   holes+=embellish('M254 149 Q263 137 274 149 Q265 145 254 149 Z');
   holes+=ring(4,a=>stamp('M-22 -233 Q0 -231 22 -233 Q0 -225 -22 -233 Z',300,300,1,a));


   holes+=embellish('M97 245 C57 229 102 172 110 199 Q114 218 93 217 Q107 203 96 204 Q79 226 97 245 Z');
   const steps=[];
   const quartet=(name,d,corner=0)=>{
     const right=stamp(d,600,0,-1,0,1);
     const cuts=[d,right,stamp(right,0,600,1,0,-1),stamp(d,0,600,1,0,-1)];
     const [guide]=cuts.splice(corner,1);
     steps.push({name,guide,others:cuts.join('')});
   };
   quartet('同心',stamp(heart,162,136,.77,-.56));
   quartet('双叶',stamp(leaf,250,134,.84,1.46),1);
   quartet('兰叶',stamp(blade,119,258,.98,.28),2);
   quartet('花苞',stamp(blade,128,156,.81,-2.95),3);
   steps.push({name:'连心',guide:stamp(heart,217,108,.7),others:stamp(heart,383,108,.7)+stamp(heart,217,492,.7)+stamp(heart,383,492,.7)});
   return {name:'双喜临门',base,holes,steps};
 }
 return [rabbit(),joy()];
})();
