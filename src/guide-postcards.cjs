const e=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const marks={
  box:'<path d="M3 7h18v11H3zM3 7l9 7 9-7M3 18l6-6m12 6-6-6"/>',
  emoji:'<path d="M4 5h16v11h-8l-4 4v-4H4zM9 9h.01m6 0h.01m-5 3c1 1 3 1 4 0"/>',
  voice:'<path d="M3 10h3l5-4v12l-5-4H3zm12-1q4 3 0 6m3-9q7 6 0 12"/>',
  sharing:'<path d="M4 9v11h16V9m-8 6V3M8 7l4-4 4 4"/>'
};
const records=[
  ['box','01','Unseal','Christmas Blind Box','Open the envelope. See what you drew.','/guides/christmas-blind-box/',114,'Holiday card cover with a ballerina in a pink tutu'],
  ['emoji','02','Decipher','Emoji Quiz','Three choices. Three seconds to guess.','/guides/emoji-clues/',120,'Blue Christmas card cover with a yellow character'],
  ['voice','03','Listen','Talking Letter','Hear the wish in a different voice.','/guides/talking-letter/',112,'Holiday card cover with a character reading beside a laptop'],
  ['sharing','04','Send','Share a Card','Pick a link, PNG, or offline card file.','/guides/sharing-help/',125,'Cream-colored holiday card with a hand-drawn red tree']
];
const vector=(d,cls='')=>'<svg'+(cls?' class="'+cls+'"':'')+' viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const arrow=vector('<path d="M4 12h15m-6-6 6 6-6 6"/>','post-folio-arrow');
function gallery(){
  return '<ul class="post-folios" aria-label="Gameplay guides">'+records.map(([key,n,verb,title,description,path,art,alt])=>{
    const image='<img class="post-folio-image" src="/art/'+art+'.webp" width="540" height="720" alt="'+e(alt)+'" loading="lazy" decoding="async">';
    const cue=key==='emoji'?'<span class="post-folio-clue" aria-hidden="true">🎮 📡 🎄</span>':key==='voice'?'<span class="post-folio-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>':'';
    return '<li><a class="post-folio post-folio--'+key+'" href="'+path+'" aria-labelledby="post-title-'+key+'"><div class="post-folio-stage"><span class="post-folio-stamp" aria-hidden="true">'+vector(marks[key])+'</span><span class="post-folio-art">'+image+'</span>'+cue+'</div><div class="post-folio-copy"><span class="post-folio-kicker">'+n+' <span aria-hidden="true">/</span> '+e(verb)+'</span><h3 id="post-title-'+key+'">'+e(title)+'</h3><p>'+e(description)+'</p><span class="post-folio-action" aria-hidden="true">'+arrow+'</span></div></a></li>';
  }).join('')+'</ul>';
}
const homeSection=()=>'<section id="features" class="ax-section post-desk" aria-labelledby="features-title"><div class="post-desk-head"><div><p>North Pole Post Office</p><h2 id="features-title">The Playbook</h2></div><a class="post-desk-all" href="/guides/">All guides '+arrow+'</a></div>'+gallery()+'</section>';
module.exports={records,gallery,homeSection};
