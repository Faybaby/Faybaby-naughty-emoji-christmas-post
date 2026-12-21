const {weatherCities,weatherWink}=require('./christmas-weather-core.cjs');
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
module.exports=(art,issue,cardHref)=>`
<section class="wx-post" id="weather-post" aria-labelledby="wx-title" data-last-edition="${escape(issue?.edition||'')}">
 <div class="wx-dateline"><span>December dispatch</span><time id="wx-date">${escape(issue?.edition||'U.S. Edition')}</time><span>North Pole Post</span></div>
 <h2 class="wx-masthead" id="wx-paper-title">The North Pole Weather Post</h2>
 <div class="wx-edition-bar"><span class="wx-edition-slogan">All the news that’s fit to flurry.</span><div class="wx-ink-switch" id="wx-ink-switch" role="group" aria-label="Newspaper ink edition" hidden><button type="button" data-wx-ink="mono" aria-pressed="true">Black &amp; white</button><button type="button" data-wx-ink="color" aria-pressed="false">Holiday color</button></div></div>
 <div class="wx-tool-head" id="wx-tool-head"><p class="wx-label">U.S. edition · Six city forecasts</p><h1 id="wx-title">Will it snow on Christmas?</h1><p id="wx-quick-answer">Choose one of six U.S. cities to check the latest available National Weather Service outlook for December 25. If Christmas Day is out of range, we show it as unknown.</p></div>
 <div class="wx-lower">
  <div class="wx-desk">
   <h2>City weather desk</h2>
   <label for="wx-city">Choose a U.S. city</label>
   <select id="wx-city">${weatherCities.map(([key,name])=>'<option value="'+key+'">'+name+'</option>').join('')}</select>
   <div class="wx-forecast" role="status" aria-atomic="true">
    <p id="wx-today">Today’s forecast is loading.</p>
    <p id="wx-christmas">Checking December 25 coverage.</p>
    <p id="wx-coverage" class="wx-small" hidden></p>
    <p class="wx-small" id="wx-stamp"></p>
   </div>
   <a class="wx-source" id="wx-source" href="https://forecast.weather.gov/MapClick.php?lat=40.7829&amp;lon=-73.9654">Official National Weather Service forecast</a>
   <noscript><p>Turn on JavaScript to switch cities and see the countdown. Use the official link above for New York.</p></noscript>
  </div>
  <div class="wx-count">
   <h2>Countdown to Christmas</h2>
   <p class="wx-small" id="wx-clock-zone">Midnight on December 25 · New York, NY</p>
   <div class="wx-clock" id="wx-clock" aria-live="off"><span><b>–</b>Days</span><span><b>–</b>Hours</span><span><b>–</b>Minutes</span><span><b>–</b>Seconds</span></div>
   <p id="wx-holiday" hidden>It’s Christmas!</p>
   <div class="wx-tools">
    <button id="wx-focus" type="button">Clock view</button>
    <button id="wx-copy" type="button">Copy city link</button>
    <button id="wx-print" type="button">Print edition</button>
   </div>
   <input id="wx-url" aria-label="City link" readonly hidden>
   <p id="wx-status" role="status"></p>
   <dialog id="wx-reader" aria-label="Christmas countdown"><form method="dialog"><button>Close ×</button></form>
    <p class="wx-label">The North Pole Weather Post</p><h2>Christmas countdown</h2>
    <p id="wx-local"></p><div id="wx-display" class="wx-clock"></div>
   </dialog>
  </div>
 </div>
 <article class="wx-newspaper" id="daily-edition" aria-labelledby="wx-paper-title">

 <div class="wx-top">
  <figure class="wx-photo">
   <div class="wx-scene" id="wx-scene" data-prints="${escape(JSON.stringify(art.prints))}">
    <img id="wx-print-art" src="${art.large}" loading="lazy" decoding="async" width="620" height="410" alt="${escape(art.prints[0].alt)}">
    <i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i>
   </div>
   <figcaption><strong id="wx-byline">Illustration</strong> · <span id="wx-caption">${escape(art.prints[0].caption)}</span></figcaption>
  </figure>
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
 <div class="wx-classified"><div><p class="wx-label">North Pole classifieds</p><h3>No snow outside? Send some.</h3></div><a href="${escape(cardHref)}" id="wx-open">Open the snowy card</a></div>
</section>`;
