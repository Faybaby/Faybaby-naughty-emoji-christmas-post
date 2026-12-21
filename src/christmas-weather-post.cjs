const {weatherCities,weatherWink}=require('./christmas-weather-core.cjs');
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
module.exports=(art,issue,cardHref)=>`
<section class="wx-post" id="weather-post" aria-labelledby="wx-title" data-last-edition="${escape(issue?.edition||'')}">
 <div class="wx-tool-head" id="wx-tool-head">
  <h1 id="wx-title">Will it snow on Christmas?</h1>
  <p id="wx-quick-answer">Choose one of six U.S. cities to check the Christmas Day snow forecast.</p>
 </div>
 <div class="wx-lower">
  <div class="wx-desk">
   <h2><label for="wx-city">Christmas Day Snow Forecast by City</label></h2>
   <select id="wx-city">${weatherCities.map(([key,name])=>'<option value="'+key+'">'+name+'</option>').join('')}</select>
   <div class="wx-forecast" role="status" aria-atomic="true">
    <p id="wx-christmas">Checking the Christmas Day forecast…</p>
    <p id="wx-target" class="wx-small"></p>
    <p id="wx-coverage" class="wx-small" hidden></p>
    <p id="wx-stamp" class="wx-small"></p>
   </div>
   <div class="wx-update">
    <button type="button" id="wx-refresh" aria-controls="wx-christmas wx-live">
     <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10a8 8 0 1 0-1.4 6.5M20 4v6h-6"/></svg>
     <span id="wx-refresh-label">Refresh live weather</span>
    </button>
    <p id="wx-refresh-note" class="wx-small" role="status"></p>
   </div>
   <div id="wx-live" hidden>
    <p id="wx-condition"></p>
    <p class="wx-small" id="wx-observed"></p>
    <div id="wx-hourly" hidden>
     <div class="wx-range" role="group" aria-label="Hourly forecast period">
      <button type="button" id="wx-next-day" aria-pressed="false">Next 24 hours</button>
      <button type="button" id="wx-dec-25" aria-pressed="false">December 25</button>
     </div>
     <div class="wx-hour-head">
      <p id="wx-timing" class="wx-small" aria-live="polite"></p>
      <div id="wx-hour-nav">
       <button type="button" id="wx-earlier" aria-controls="wx-hours" aria-label="Earlier hours">‹</button>
       <button type="button" id="wx-later" aria-controls="wx-hours" aria-label="Later hours">›</button>
      </div>
     </div>
     <ol id="wx-hours" tabindex="0" aria-label="Hourly forecast in local time"></ol>
     <p id="wx-hour-stamp" class="wx-small"></p>
    </div>
   </div>
   <details class="wx-details">
    <summary>Forecast details and source</summary>
    <p class="wx-small" id="wx-today"></p>
    <p class="wx-small">A white Christmas forecast usually refers to snow on the ground. This outlook checks for new snowfall on December 25. It doesn’t measure snow depth.</p>
    <a class="wx-source" id="wx-source" href="https://forecast.weather.gov/MapClick.php?lat=40.7829&amp;lon=-73.9654">Official National Weather Service forecast</a>
   </details>
   <noscript><p>Turn on JavaScript to switch cities and see the countdown. Use the official link above for New York.</p></noscript>
   <a href="${escape(cardHref)}" id="wx-open">Send a Snowy Christmas Card</a>
  </div>
  <div class="wx-count">
   <h2>Countdown to Christmas</h2>
   <p class="wx-small" id="wx-clock-guide">Counts down to midnight on December 25 in your selected city.</p>
   <p class="wx-small" id="wx-clock-zone">December 25 · New York, NY local time</p>
   <div class="wx-clock" id="wx-clock" aria-live="off"><span><b>–</b>Days</span><span><b>–</b>Hours</span><span><b>–</b>Minutes</span><span><b>–</b>Seconds</span></div>
   <p id="wx-holiday" hidden>It’s Christmas!</p>
   <p class="wx-clock-note">Santa has not responded to our requests for an extension.</p>
  </div>
 </div>
 <article class="wx-newspaper" id="daily-edition" aria-labelledby="wx-paper-title">
 <div class="wx-dateline"><span>December dispatch</span><time id="wx-date">${escape(issue?.edition||'U.S. Edition')}</time><span>North Pole Post</span></div>
 <h2 class="wx-masthead" id="wx-paper-title">The North Pole Weather Post</h2>
 <div class="wx-edition-bar"><span class="wx-edition-slogan">All the news that’s fit to flurry.</span><div class="wx-ink-switch" id="wx-ink-switch" role="group" aria-label="Newspaper ink edition" hidden><button type="button" data-wx-ink="mono" aria-pressed="true">Black &amp; white</button><button type="button" data-wx-ink="color" aria-pressed="false">Holiday color</button></div></div>
 <div class="wx-top">
  <figure class="wx-photo"><img src="${art.large}" srcset="${art.small} 640w, ${art.large} 1152w" sizes="(max-width: 700px) 86vw, 540px" loading="lazy" decoding="async" width="1152" height="768" alt="A giant goose glares into the lens while a line of scarf-wearing geese marches past a snowy carousel"><figcaption>Illustration · We asked one goose about the snow. The whole queue insisted on giving a statement.</figcaption></figure>
  <div class="wx-headline">
   <p class="wx-label" id="wx-edition-label">${issue?.edition?'Last verified edition':'The Christmas outlook'}</p>
   <h3 id="wx-joke">${escape(weatherWink(issue))}</h3>
   <p class="wx-factline" id="wx-heading">${escape(issue?.heading||'Somewhere, someone is watching the sky.')}</p>
   <p id="wx-lead">${escape(issue?.lead||'Will it snow where you live? Pick a city for the latest available outlook. December 25 only appears once it is in the forecast; until then, the answer is still open.')}</p>
   <p class="wx-small"><a href="https://www.climate.gov/news-features/understanding-climate/interactive-map-are-you-dreaming-white-christmas">NOAA’s historical white Christmas map</a>. Historical odds, not this year’s forecast.</p>
  </div>
 </div>
  <div class="wx-brief" id="wx-brief" ${issue?.briefs?.length?'':'hidden'}>
   <h3>Around the cities</h3>
   <ul id="wx-shorts">${(issue?.briefs||[]).map(b=>'<li><strong>'+escape(b.city)+':</strong> '+escape(b.summary)+'</li>').join('')}</ul>
  </div>
 </article>
</section>`;
