const sparkle='<svg viewBox="0 0 40 24" width="40" height="24" fill="currentColor" aria-hidden="true"><path d="M12 0Q13 11 22 12Q13 13 12 24Q11 13 2 12Q11 11 12 0ZM29 1Q29.6 6.5 35 7Q29.6 7.5 29 13Q28.4 7.5 23 7Q28.4 6.5 29 1ZM26 15L28 18L26 21L24 18Z"/></svg>';
const play='<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M7.5 4.6a1.1 1.1 0 0 1 1.7-.9l11 7.4a1.1 1.1 0 0 1 0 1.8l-11 7.4a1.1 1.1 0 0 1-1.7-.9z"/></svg>';
const star='<path d="M50 13Q51 26 60 27Q51 28 50 41Q49 28 40 27Q49 26 50 13Z" fill="currentColor"/>';
const ornaments={
 box:`<path d="M18 18h64v34H18zM18 30h64M39 18v34M61 18v34M18 18V5h64v13M9 26h6m70 0h6"/>
 <path d="M24 24h10m10 0h12m10 0h10M24 41h10m10 0h12m10 0h10M29 36v10m21-10v10m21-10v10"/>
 <path d="M50 2v13M40 9h20"/>`,
 spring:`<path d="M32 51 15 19Q14 17 16 16L31 8M68 51 85 19Q86 17 84 16L69 8M29 34 7 34M71 34H93M10 31V37M90 31V37"/>
 <rect x="34" y="4" width="32" height="46" rx="3"/>
 <rect x="37" y="7" width="26" height="40" rx="1" opacity=".6"/>${star}`,
 ring:`<circle cx="50" cy="28" r="23" stroke-width="8" stroke-linecap="butt" stroke-dasharray="4 2.57"/>
 <path d="M12 28h9m58 0h9M16.5 24v8m67-8v8"/>${star}`,
 envelope:`<path d="M21 20 48 3q2-1 4 0l27 17v31H21zM21 20l21 15m16 0 21-15M21 51l22-17q7-5 14 0l22 17M8 14h10m-5-5v10m69-5h10m-5-5v10"/>
 <path d="M33 25V12h34v13" fill="none"/><g transform="translate(25 7) scale(.5)">${star}</g>`
};
const films=[
 {id:'ring',title:'The 68-card ring',duration:'7.3 s',
  story:'Sixty-eight cards sweep into a circle. Watch the top card slip into the center and turn over.'},
 {id:'spring',title:'The secret shuffle',duration:'8.7 s',
  story:'The cards spring apart, fan out and fall like dominoes. Just one floats up for a tarot-style flip.'},
 {id:'envelope',title:'A burst of confetti',duration:'4.9 s',
  story:'The seal pops and confetti flies. A card rises from the envelope and turns in a halo of stars.'},
 {id:'box',title:'Open a full set',duration:'3.5 s',
  story:'Write six different wishes, save the links together, then send each friend their own card.'}
];
const posterAlt={
 'box-illustrated':'Six Little Cow Winter Ballet boxes opening to reveal their Christmas cards',
 'box-classic':'Christmas Cats cards emerging from their matching red cartons',
 'spring-illustrated':'Four Christmas cards fanned across a dark green background',
 'spring-classic':'Pink, gold, blue and red Christmas cards tumbling vertically',
 'ring-illustrated':'A circle of colorful Christmas cards around a gold compass rose',
 'ring-classic':'A green Christmas card rising at the center of a ring of cards',
 'envelope-illustrated':'A teal card rising from a blue envelope amid confetti',
 'envelope-classic':'A red Christmas card rising from a red envelope amid confetti'
};
function recording({id,duration},edition,label,width,height){
 const name=id+'-'+edition,file='/gameplay/'+name;
 return `<a class="ax-film ax-film--${edition}" href="${file}.mp4" draggable="false" data-recording aria-labelledby="film-play film-title-${id} film-${name}" aria-describedby="film-story-${id}">
  <img loading="lazy" decoding="async" draggable="false" width="${width}" height="${height}" src="${file}.webp" alt="${posterAlt[name]}">
  <span class="ax-film-duration" aria-hidden="true">${duration}</span>
  <span class="ax-film-label"><span class="ax-film-play">${play}</span><span data-film-name id="film-${name}">${label}</span></span>
 </a>`;
}
function slide(film){
 const {id,title,story}=film;
 return `<article class="ax-film-set" aria-labelledby="film-title-${id}">
  <h2 id="film-title-${id}">${title}</h2>
  <div class="ax-films-note">
   <svg width="100" height="58" viewBox="0 0 100 58" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ornaments[id]}</svg>
   <p id="film-story-${id}">${story}</p>
   ${id==='box'?`<div class="ax-set-actions">
    <a class="ax-set-guide" data-recording data-poster="/gameplay/box-sharing.webp" href="/gameplay/box-sharing.mp4" aria-labelledby="film-play film-box-sharing" aria-describedby="film-story-box">
     ${play}<span data-film-name id="film-box-sharing">How to share</span><span class="ax-set-duration">24 s</span>
    </a>
    <a class="ax-try-box" href="/?hero=box#card-maker">Try a box set</a>
   </div>`:''}
  </div>
  ${recording(film,'illustrated',id==='box'?'Winter Ballet':'Illustrated cover',1280,800)}
  ${recording(film,'classic',id==='box'?'Christmas Cats':'Classic cover',720,1440)}
 </article>`;
}
function arrow(direction,label){
 return `<button type="button" data-film-${direction} aria-labelledby="film-${direction}" aria-controls="film-track">
  <span hidden id="film-${direction}">${label}</span>
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
   <path d="${direction==='prev'?'M20 12H4m7-7-7 7 7 7':'M4 12h16m-7-7 7 7-7 7'}"/>
  </svg>
 </button>`;
}
module.exports=()=>`<section id="card-films" class="ax-section ax-films" aria-labelledby="film-series">
 <div class="ax-films-heading">
  <p id="film-series">${sparkle}Easter egg</p>
  <div class="ax-films-controls" hidden>
   ${arrow('prev','Previous animation')}
   <span data-film-count aria-live="polite" aria-atomic="true"></span>
   ${arrow('next','Next animation')}
  </div>
 </div>
 <span id="film-play" hidden>Play recording</span>
 <div class="ax-film-track" id="film-track" tabindex="0" role="group" aria-labelledby="film-series">${films.map(slide).join('')}</div>
 <dialog class="ax-cinema">
  <form method="dialog"><button type="submit" autofocus><svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 4l12 12M16 4L4 16"/></svg>Close video</button></form>
  <video controls playsinline preload="none"></video>
  <a data-film-fallback hidden>Open video file</a>
 </dialog>
</section>`.replace(/>\s+</g,'><');
