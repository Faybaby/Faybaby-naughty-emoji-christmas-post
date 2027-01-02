'use strict';
// Regional letters, like the original painted cards, travel only in the
// fragment. Never accept a path, markup, CSS, or an artwork URL from a letter.
const RegionalLetter=(()=>{
 function valid(v){
  return Array.isArray(v)&&v.length===7&&[1,2].includes(v[0])&&typeof v[1]==='string'&&v[1].length<=106&&
   typeof v[2]==='string'&&/^[a-z]{2,16}$/.test(v[2])&&['en','zh'].includes(v[3])&&
   [42,450,42].every((limit,i)=>typeof v[i+4]==='string'&&v[i+4].length<=limit)&&!!v[5].trim()
 }
 function encode(v){
  if(!valid(v))throw new TypeError('Invalid card');
  return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(v))))
   .replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
 }
 function decode(token,resolve,art){
  if(typeof token!=='string'||!/^[\w-]{1,4800}$/.test(token))return null;
  try{
   const bytes=Uint8Array.from(atob(token.replaceAll('-','+').replaceAll('_','/')),s=>s.charCodeAt(0));
   const v=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
   if(!valid(v)||!Object.hasOwn(art,v[2]))return null;
   const item=resolve(v[1]);
   return item?{item,key:v[2],printed:v[0]===1,language:v[3],to:v[4],msg:v[5],from:v[6]}:null
  }catch{return null}
 }
 return {encode,decode}
})();
if(typeof module!=='undefined')module.exports=RegionalLetter;
