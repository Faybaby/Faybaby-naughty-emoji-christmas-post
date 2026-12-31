'use strict';
// The paper collection is the single destination. Keep the old static path as
// a fragment-preserving redirect, including on hosts without redirect rules.
const path='/lunar-new-year-cards/';
const destination='/chinese-new-year-cards/';
function redirect(){
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="robots" content="noindex,follow"><meta name="referrer" content="no-referrer">
 <link rel="canonical" href="https://animatedxmascards.com${destination}">
 <title>Chinese New Year Cards | Animated Xmas Cards</title>
 <script>location.replace('${destination}'+location.search+location.hash)</script></head>
 <body><a href="${destination}">Open Chinese New Year Cards</a></body></html>`;
}
function withReceiver(html,{paper,ink}){
 // Existing #card links contain JSON encoded by the former zodiac maker.
 // Keep that optional bundle out of the critical path for new paper cuts.
 return html.replace('</body>',`<script>(()=>{
  function restore(){
   if(!location.hash.startsWith('#card='))return;
   window.removeEventListener('hashchange',restore);
   const css=document.createElement('link');css.rel='stylesheet';css.href='${paper}';document.head.append(css);
   const script=document.createElement('script');script.src='${ink}';document.body.append(script);
  }
  window.addEventListener('hashchange',restore);restore();
 })()</script></body>`);
}
module.exports={path,destination,redirect,withReceiver};
