'use strict';
// A cached <img src="…svg"> can keep the last SMIL frame when a card is
// reopened in WebKit. Cache the source, then mount a fresh timeline per view.
const loadHolidayLayer=(()=>{
 const cache=new Map();
 return async function(still){
  const url=still.src.replace(/\.webp$/,'-motion.svg');
  if(!cache.has(url))cache.set(url,fetch(url,{mode:'same-origin',redirect:'error'}).then(r=>{
   if(!r.ok||!r.headers.get('Content-Type')?.includes('image/svg+xml'))throw Error('Expected a print');
   return r.text();
  }));
  const source=cache.get(url);
  try{
   const [xml]=await Promise.all([source,still.decode?.()]);
   const svg=new DOMParser().parseFromString(xml,'image/svg+xml').documentElement;
   if(svg.localName!=='svg')throw Error('Unavailable cover');
   svg.setAttribute('width','100%');svg.setAttribute('height','100%');
   return document.importNode(svg,true);
  }catch(error){
   if(cache.get(url)===source)cache.delete(url);
   throw error;
  }
 };
})();
