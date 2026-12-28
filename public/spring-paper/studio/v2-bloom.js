// Each path is one physical cut on the folded top-right quarter.
// Reflection over its diagonal lets the two creased edges align.
window.foldBloom=(()=>{
  const num=v=>Math.round(v*10)/10;
  const transform=(d,fn)=>d.replace(/(-?[\d.]+) (-?[\d.]+)/g,(_,x,y)=>fn(+x,+y).map(num).join(' '));
  const turn=(d,a)=>transform(d,(x,y)=>[300+(x-300)*Math.cos(a)-(y-300)*Math.sin(a),300+(x-300)*Math.sin(a)+(y-300)*Math.cos(a)]);
  const flip=d=>transform(d,(x,y)=>[600-y,600-x]);
  const cut=(name,en,d)=>({name,en,d});
  const plumRim='C335 12 396 33 390 92 Q386 121 366.3 140';
  const plumEdge='M300 80 C327 28 393 66 356 110 Q354 111 354 108 C371 74 314 68 319 103 C320 118 344 114 339 101 Q340 99 342 101 C360 117 332 144 314 155 L300 190';
  const plumMid=turn('M300 190 L286 155 C268 144 240 117 258 101 Q260 99 261 101 C256 114 280 118 281 103 C286 68 229 74 246 108 Q246 111 244 110 C207 66 273 28 300 80 C327 28 393 66 356 110 Q354 111 354 108 C371 74 314 68 319 103 C320 118 344 114 339 101 Q340 99 342 101 C360 117 332 144 314 155 Z',Math.PI/4);
  const plumLeaf=turn('M300 244 C280 218 287 196 300 150 C314 200 320 218 300 244 Z',Math.PI/8);
  const plum={
    outline:'M300 47 '+plumRim+' '+turn('Q214 121 210 92 C204 33 265 12 300 47 '+plumRim,Math.PI/4)+' '+flip('Q386 121 390 92 C396 33 335 12 300 47'),
    cuts:[
      cut('花蕊','Stamen',turn('M300 273 C291 260 278 226 300 211 C322 226 309 260 300 273 Z',Math.PI/4)),
      cut('柳叶','Willow leaf',plumLeaf),
      cut('对叶','Twin leaf',flip(plumLeaf)),
      cut('花心','Heart',plumMid),
      cut('上花瓣','Top petal',plumEdge),
      cut('侧花瓣','Side petal',flip(plumEdge))
    ]
  };
  const snowRim='L332 63 L329 64 L312 53 L312 122 L355 78 L361 105 L312 154 L312 195 L365.9 141';
  const snowEdge='M300 69 L302 69 L305 79 L305 148 L300 156';
  const snowLeaf=turn('M298 252 L284 201 L300 172 L316 201 L302 252 Z',Math.PI/8);
  const snow={
    outline:'M300 14 '+snowRim+' '+turn('L288 195 L288 154 L239 105 L245 78 L288 122 L288 53 L271 64 L268 63 L300 14 '+snowRim,Math.PI/4)+' '+flip('L312 195 L312 154 L361 105 L355 78 L312 122 L312 53 L329 64 L332 63 L300 14'),
    cuts:[
      cut('冰晶','Ice crystal',turn('M298 267 L286 228 L298 198 L302 198 L314 228 L302 267 Z',Math.PI/4)),
      cut('霜叶','Frost',snowLeaf),
      cut('对叶','Fern',flip(snowLeaf)),
      cut('冰针','Icicle',turn('M298 69 L302 69 L305 79 L305 148 L300 156 L295 148 L295 79 Z',Math.PI/4)),
      cut('上冰棱','Top cut',snowEdge),
      cut('侧冰棱','Side cut',flip(snowEdge))
    ]
  };
  return [plum,snow];
})();
