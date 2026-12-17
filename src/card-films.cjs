const sparkle='<svg viewBox="0 0 40 24" width="40" height="24" fill="currentColor" aria-hidden="true"><path d="M12 0Q13 11 22 12Q13 13 12 24Q11 13 2 12Q11 11 12 0ZM29 1Q29.6 6.5 35 7Q29.6 7.5 29 13Q28.4 7.5 23 7Q28.4 6.5 29 1ZM26 15L28 18L26 21L24 18Z"/></svg>';
const fan=`<svg class="ax-film-fan" width="100" height="58" viewBox="0 0 100 58" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
 <path d="M32 51 15 19Q14 17 16 16L31 8M68 51 85 19Q86 17 84 16L69 8M29 34 7 34M71 34H93M10 31V37M90 31V37"/>
 <rect x="34" y="4" width="32" height="46" rx="3"/>
 <rect x="37" y="7" width="26" height="40" rx="1" opacity=".6"/>
 <path d="M50 13Q51 26 60 27Q51 28 50 41Q49 28 40 27Q49 26 50 13Z" fill="currentColor"/>
</svg>`;
const play='<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M7.5 4.6a1.1 1.1 0 0 1 1.7-.9l11 7.4a1.1 1.1 0 0 1 0 1.8l-11 7.4a1.1 1.1 0 0 1-1.7-.9z"/></svg>';
function recording(id,label,width,height){
 const file='/gameplay/spring-'+id;
 return `<a class="ax-film ax-film--${id}" href="${file}.mp4" data-recording aria-labelledby="film-play film-${id}" aria-describedby="film-story">
  <img loading="lazy" decoding="async" width="${width}" height="${height}" src="${file}.webp" alt="">
  <span class="ax-film-duration" aria-hidden="true">10.5 s</span>
  <span class="ax-film-label"><span class="ax-film-play">${play}</span><span data-film-name id="film-${id}">${label}</span></span>
 </a>`;
}
module.exports=()=>`<section id="card-films" class="ax-section ax-films" aria-labelledby="film-title">
 <div class="ax-films-heading">
  <p>${sparkle}Easter egg</p>
  <h2 id="film-title">The secret shuffle</h2>
 </div>
 <div class="ax-films-note">${fan}<p id="film-story">The cards spring apart, fan out and fall like dominoes. Just one floats up for a tarot-style flip.</p></div>
 <span id="film-play" hidden>Play recording</span>
 ${recording('illustrated','Illustrated cover',1280,800)}
 ${recording('classic','Classic cover',720,1440)}
 <dialog class="ax-cinema">
  <form method="dialog"><button type="submit" autofocus><svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 4l12 12M16 4L4 16"/></svg>Close video</button></form>
  <video controls playsinline preload="none" aria-describedby="film-story"></video>
  <a data-film-fallback hidden>Open video file</a>
 </dialog>
</section>`.replace(/>\s+</g,'><');
