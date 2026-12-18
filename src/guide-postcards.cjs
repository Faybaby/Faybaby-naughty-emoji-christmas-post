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
  ['sharing','04','Send','Share a Card','Pick a link, PNG, or offline card file.','/guides/sharing-help/',62,'Christmas Express steam train in the snow']
];
const screenshots={
 box:{name:'box',width:593,height:582,alt:'Three illustrated cards inside the red blind-box envelope',caption:'The red envelope on the homepage holds the current set of covers. Open blind box draws your card.'},
 emoji:{name:'emoji',width:480,height:372,alt:'A five-emoji clue, three answer buttons and the three-second timer',caption:'Read all five emojis together. Pick one of the three meanings before the timer finishes.'},
 voice:{name:'voice-letter',width:871,height:936,alt:'A curled, animated talking letter above Tiny Voice, Secret Whisper, Elf Courier and Share voice card',caption:'The paper moves as it reads the wish. Pick a voice below the letter, or use Share voice card to copy the interactive version.'},
 sharing:{name:'sharing',width:600,height:338,alt:'Export menu showing Save PNG, Share image, and Save card file',caption:'Open More actions, then Save or share. Choose Save PNG for a still or Save card file for offline interaction.'}
};
const shotPath=key=>screenshots[key]?'/gameplay/'+screenshots[key].name+'.jpg':null;
const clipSizes={box:[640,650],emoji:[540,490],voice:[390,768],sharing:[640,550]};
const clipPath=key=>clipSizes[key]?'/gameplay/'+key+'-demo-clear.mp4':null;
const video=(key)=>{const d=clipSizes[key];return d?'<video class="post-demo-video" data-demo-src="'+clipPath(key)+'" width="'+d[0]+'" height="'+d[1]+'" muted playsinline loop preload="none" aria-hidden="true" disablepictureinpicture disableremoteplayback></video>':'';};
const toggle='<button class="post-demo-toggle" type="button" data-demo-toggle hidden>Pause previews</button>';
const vector=(d,cls='')=>'<svg'+(cls?' class="'+cls+'"':'')+' viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const arrow=vector('<path d="M4 12h15m-6-6 6 6-6 6"/>','post-folio-arrow');
// The gallery is shared by the home page and /guides/. Keep the entire gesture
// inside a single viewBox so the paper keeps its proportions on narrow cards.
const snowflake='<path d="M0 -11V11M-9.53 -5.5L9.53 5.5M-9.53 5.5L9.53 -5.5M-3 -9L0 -6L3 -9M-3 9L0 6L3 9M-9.3 -2L-5.2 -3L-6.2 -7M9.3 2L5.2 3L6.2 7M-9.3 2L-5.2 3L-6.2 7M9.3 -2L5.2 -3L6.2 -7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/>';
const unseal=()=>`<div class="post-mini post-mini--box" data-demo-motion="box" aria-hidden="true">
 <svg class="post-vignette" viewBox="0 0 260 200" fill="none">
  <defs>
   <linearGradient id="post-envelope" x2=".25" y2="1"><stop stop-color="#ed6350"/><stop offset="1" stop-color="#b62d2c"/></linearGradient>
   <linearGradient id="post-fold" x2=".3" y2="1"><stop stop-color="#8e2329"/><stop offset="1" stop-color="#4b141e"/></linearGradient>
   <radialGradient id="post-wax" cx=".35" cy=".22" r=".8"><stop stop-color="#e45634"/><stop offset="1" stop-color="#8c1f19"/></radialGradient>
  </defs>
  <g class="post-envelope">
   <path d="M42 83L123 29Q130 24 137 29L218 83V166Q218 171 213 171H47Q42 171 42 166Z" fill="url(#post-fold)" stroke="#f28f61" stroke-width="1.5"/>
   <path d="M45 84L130 30L215 84" stroke="#fbbd79" stroke-opacity=".62" stroke-width="3"/>
   <g class="post-insert">
    <rect x="55" y="26" width="150" height="120" rx="5" fill="#fff2d5" stroke="#e6ba79" stroke-width="2"/>
    <rect x="60" y="31" width="140" height="110" rx="2" stroke="#c69254"/>
    <path d="M103 48H120M140 48H157M103 99H157" stroke="#c69254" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M130 41L132 46L137 48L132 50L130 55L128 50L123 48L128 46Z" fill="#b88a42"/>
    <text x="129" y="84" text-anchor="middle" fill="#952938" class="post-script" font-size="34" textLength="98" lengthAdjust="spacingAndGlyphs">For you</text>
   </g>
   <path d="M42 83L130 130L218 83V166Q218 171 213 171H47Q42 171 42 166Z" fill="url(#post-envelope)"/>
   <path d="M42 83L130 130L218 83" stroke="#ff9972" stroke-width="1.4"/>
   <path d="M44 170L130 116L216 170" fill="#912023"/>
   <path d="M43 169L124 120Q130 116 136 120L217 169Q216 172 211 172H49Q44 172 43 169" fill="url(#post-envelope)"/>
   <g transform="translate(130 125)">
    <circle cy="3" r="18" fill="#611320" opacity=".46"/>
    <circle r="18" fill="url(#post-wax)" stroke="#9a2722"/>
    <circle r="14.5" stroke="#f4b56b" stroke-width="1.2"/>
    <g color="#ffe0a0">${snowflake}</g>
   </g>
  </g>
 </svg>
</div>`;
const voiceBars=[7,15,22,11,18,26,14,8,16,23,11,19,8,12,6].map((height,i)=>
 `<rect x="${123+i*6}" y="${143-height/2}" width="3.5" height="${height}" rx="1.75" style="animation-delay:-${(i*113)%930}ms"/>`).join('');
const listen=()=>`<div class="post-mini post-mini--voice" data-demo-motion="voice" aria-hidden="true">
 <svg class="post-vignette" viewBox="0 0 260 200" fill="none">
  <defs>
   <pattern id="post-airmail" patternUnits="userSpaceOnUse" width="26" height="26" patternTransform="rotate(35)">
    <rect width="7" height="26" fill="#b93e3c"/><rect x="13" width="7" height="26" fill="#245951"/>
   </pattern>
  </defs>
  <g class="post-note">
   <rect x="44" y="31" width="155" height="134" rx="5" fill="#ebce94"/>
   <rect x="44" y="28" width="155" height="134" rx="5" fill="#fff3da"/>
   <rect x="49" y="33" width="145" height="124" rx="2" stroke="url(#post-airmail)" stroke-width="3.2"/>
   <rect x="157" y="43" width="26" height="29" fill="#a23e39" stroke="#fff3da" stroke-width="3" stroke-dasharray="2 2"/>
   <g color="#ffe5ad" transform="translate(170 57) scale(.85)">${snowflake}</g>
   <g stroke="#895f41" opacity=".6" stroke-width="1.25">
    <circle cx="138" cy="56" r="12"/><circle cx="138" cy="56" r="9"/>
    <path d="M142 52q7 -3 14 0t14 0M142 56q7 -3 14 0t14 0M142 60q7 -3 14 0t14 0"/>
   </g>
   <path d="M62 49H102M62 56H90" stroke="#d8bb86" stroke-width="2.5" stroke-linecap="round"/>
   <text class="post-script" x="122" y="96" text-anchor="middle" fill="#622f36" font-size="20" textLength="119" lengthAdjust="spacingAndGlyphs">Merry Christmas</text>
   <path d="M62 109H172M62 117H144M62 125H102" stroke="#d8bb86" stroke-width="2.5" stroke-linecap="round"/>
  </g>
  <g class="post-audio">
   <rect x="77" y="121" width="147" height="44" rx="22" fill="#372749" stroke="#edcd8a" stroke-width="1.7"/>
   <circle cx="100" cy="143" r="15" fill="#ffe6ad"/>
   <g transform="translate(90 133) scale(.83)" stroke="#483059" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${marks.voice}</g>
   <g class="post-waveform" fill="#ffe6ad">${voiceBars}</g>
  </g>
 </svg>
</div>`;
const miniArt={
 box:unseal,voice:listen,
 emoji:()=>'<div class="post-mini post-mini--emoji" data-demo-motion="emoji" aria-hidden="true"><div class="post-mini-quiz"><div class="post-quiz-clue"><span>💻 ☕ 🎄 🗓️ 🎉</span></div><div class="post-quiz-timer"><i></i></div><div class="post-quiz-options"><span><b>A</b> Work break <i>✓</i></span><span><b>B</b> Pet lover</span><span><b>C</b> Cozy wish</span></div></div></div>',
 sharing:()=>'<div class="post-mini post-mini--sharing" data-demo-motion="sharing" aria-hidden="true"><div class="post-share-orbit">'+vector('<path d="M3 12h16m-6-6 6 6-6 6"/>')+'</div><div class="post-share-cover"><img class="post-folio-image" src="/art/62.webp" width="540" height="720" alt="Christmas Express steam train on snowy tracks" loading="lazy" decoding="async"></div><div class="post-share-actions"><span>'+vector('<path d="M9 15l6-6M8 16l-1 1a3 3 0 0 1-4-4l4-4a3 3 0 0 1 4 0m2 6a3 3 0 0 0 4 0l4-4a3 3 0 0 0-4-4l-1 1"/>')+'Link</span><span>'+vector('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m3 16 6-5 4 4 3-3 5 4"/>')+'PNG</span><span>'+vector('<path d="M6 3h8l4 4v14H6zM14 3v5h4m-9 5h6m-6 4h6"/>')+'Card file</span></div></div>'
};
function gallery(){
  return '<ul class="post-folios" aria-label="Gameplay guides">'+records.map(([key,n,verb,title,description,path])=>{
    const media=miniArt[key]().replace(/>\s+</g,'><');
    return '<li><a class="post-folio post-folio--'+key+'" href="'+path+'" aria-labelledby="post-title-'+key+'"><div class="post-folio-stage">'+media+'<span class="post-folio-stamp" aria-hidden="true">'+vector(marks[key])+'</span></div><div class="post-folio-copy"><span class="post-folio-kicker">'+n+' <span aria-hidden="true">/</span> '+e(verb)+'</span><h3 id="post-title-'+key+'">'+e(title)+'</h3><p>'+e(description)+'</p><span class="post-folio-action" aria-hidden="true">'+arrow+'</span></div></a></li>';
  }).join('')+'</ul>';
}
const homeSection=()=>'<section id="features" class="ax-section post-desk" data-demo-group aria-labelledby="features-title"><div class="post-desk-head"><div><p>North Pole Post Office</p><h2 id="features-title">The Playbook</h2></div><div class="post-desk-actions">'+toggle+'<a class="post-desk-all" href="/guides/">All guides '+arrow+'</a></div></div>'+gallery()+'</section>';
module.exports={records,gallery,homeSection,screenshots,shotPath,video,toggle,clipPath};
