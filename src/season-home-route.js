/* Keep public bookmarks made before the January home switch working. */
(()=>{
 const q=new URLSearchParams(location.search),h=location.hash;
 if(h.startsWith('#card=')){location.replace('/c/'+location.search+h);return}
 const fragment=new URLSearchParams(h.slice(1));
 if(fragment.get('stranger-write')==='1'||['collection','preset','hero','flight','edition','note','example','print'].some(k=>q.has(k))||
    /^#(?:stranger-reply(?:=|$)|card-maker$|card-ideas$|how-it-works$|guide$|faq$|film-title-box$)/.test(h))
  location.replace('/christmas-cards/'+location.search+h);
 // These sections used to be copied verbatim from the paper card page.
 else if(/^#(?:collection|open|wishes|steps)$/.test(h))
  location.replace('/chinese-new-year-cards/'+location.search+h);
})();
