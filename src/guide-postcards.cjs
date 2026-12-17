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
const screenshots={
 box:{name:'box',width:593,height:582,alt:'Three illustrated cards inside the red blind-box envelope',caption:'The red envelope on the homepage holds the current set of covers. Open blind box draws your card.'},
 emoji:{name:'emoji',width:480,height:372,alt:'A five-emoji clue, three answer buttons and the three-second timer',caption:'Read all five emojis together. Pick one of the three meanings before the timer finishes.'},
 voice:{name:'voice-letter',width:871,height:936,alt:'A curled, animated talking letter above Tiny Voice, Secret Whisper, Elf Courier and Share voice card',caption:'The paper moves as it reads the wish. Pick a voice below the letter, or use Share voice card to copy the interactive version.',preview:{name:'voice-letter-preview',width:871,height:826,alt:'The whole animated talking letter, with curled paper and a gold ribbon'}},
 sharing:{name:'sharing',width:600,height:338,alt:'Export menu showing Save PNG, Share image, and Save card file',caption:'Open More actions, then Save or share. Choose Save PNG for a still or Save card file for offline interaction.'}
};
const shotPath=(key,preview=false)=>screenshots[key]?'/gameplay/'+((preview&&screenshots[key].preview)||screenshots[key]).name+'.jpg':null;
const clipSizes={box:[640,650],emoji:[540,490],voice:[390,768],sharing:[640,550]};
const clipPath=key=>clipSizes[key]?'/gameplay/'+key+'-demo-clear.mp4':null;
const video=(key)=>{const d=clipSizes[key];return d?'<video class="post-demo-video" data-demo-src="'+clipPath(key)+'" width="'+d[0]+'" height="'+d[1]+'" muted playsinline loop preload="none" aria-hidden="true" disablepictureinpicture disableremoteplayback></video>':'';};
const toggle='<button class="post-demo-toggle" type="button" data-demo-toggle hidden>Pause previews</button>';
const vector=(d,cls='')=>'<svg'+(cls?' class="'+cls+'"':'')+' viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const arrow=vector('<path d="M4 12h15m-6-6 6 6-6 6"/>','post-folio-arrow');
const miniArt={
 emoji:()=>'<div class="post-mini post-mini--emoji" data-demo-motion="emoji" aria-hidden="true"><div class="post-mini-quiz"><div class="post-quiz-clue"><span>💻 ☕ 🎄 🗓️ 🎉</span></div><div class="post-quiz-timer"><i></i></div><div class="post-quiz-options"><span><b>A</b> Work break <i>✓</i></span><span><b>B</b> Pet lover</span><span><b>C</b> Cozy wish</span></div></div></div>',
 sharing:()=>'<div class="post-mini post-mini--sharing" data-demo-motion="sharing" aria-hidden="true"><div class="post-share-orbit">'+vector('<path d="M3 12h16m-6-6 6 6-6 6"/>')+'</div><div class="post-share-cover"><img class="post-folio-image" src="/art/125.webp" width="540" height="720" alt="" loading="lazy" decoding="async"></div><div class="post-share-actions"><span>'+vector('<path d="M9 15l6-6M8 16l-1 1a3 3 0 0 1-4-4l4-4a3 3 0 0 1 4 0m2 6a3 3 0 0 0 4 0l4-4a3 3 0 0 0-4-4l-1 1"/>')+'Link</span><span>'+vector('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m3 16 6-5 4 4 3-3 5 4"/>')+'PNG</span><span>'+vector('<path d="M6 3h8l4 4v14H6zM14 3v5h4m-9 5h6m-6 4h6"/>')+'Card file</span></div></div>'
};
function gallery(){
  return '<ul class="post-folios" aria-label="Gameplay guides">'+records.map(([key,n,verb,title,description,path,art,alt])=>{
    const shot=screenshots[key].preview||screenshots[key];
    const media=miniArt[key]?miniArt[key]():'<span class="post-folio-art"><img class="post-folio-image" src="'+shotPath(key,true)+'" width="'+shot.width+'" height="'+shot.height+'" alt="'+e(shot.alt)+'" loading="lazy" decoding="async">'+video(key)+'</span>';
    return '<li><a class="post-folio post-folio--'+key+'" href="'+path+'" aria-labelledby="post-title-'+key+'"><div class="post-folio-stage post-folio-stage--capture">'+media+'<span class="post-folio-stamp" aria-hidden="true">'+vector(marks[key])+'</span></div><div class="post-folio-copy"><span class="post-folio-kicker">'+n+' <span aria-hidden="true">/</span> '+e(verb)+'</span><h3 id="post-title-'+key+'">'+e(title)+'</h3><p>'+e(description)+'</p><span class="post-folio-action" aria-hidden="true">'+arrow+'</span></div></a></li>';
  }).join('')+'</ul>';
}
const homeSection=()=>'<section id="features" class="ax-section post-desk" data-demo-group aria-labelledby="features-title"><div class="post-desk-head"><div><p>North Pole Post Office</p><h2 id="features-title">The Playbook</h2></div><div class="post-desk-actions">'+toggle+'<a class="post-desk-all" href="/guides/">All guides '+arrow+'</a></div></div>'+gallery()+'</section>';
module.exports={records,gallery,homeSection,screenshots,shotPath,video,toggle,clipPath};
