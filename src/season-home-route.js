/* Keep public bookmarks made before the January home switch working. */
(()=>{
 const q=new URLSearchParams(location.search),h=location.hash;
 if(h.startsWith('#card=')){location.replace('/c/'+location.search+h);return}
 if(['collection','preset','hero','flight','edition','note','example','print'].some(k=>q.has(k))||
    /^#(?:stranger-reply(?:=|$)|card-maker$|card-ideas$|how-it-works$|guide$|faq$|film-title-box$)/.test(h))
  location.replace('/christmas-cards/'+location.search+h);
})();
