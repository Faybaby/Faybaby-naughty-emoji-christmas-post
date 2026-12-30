const key='animated-xmas-theme';
// Use the operating system for a first visit. An explicit preference always wins.
const init='<script>(()=>{let mode;try{mode=localStorage.getItem("'+key+'")}catch{}const root=document.documentElement;if(mode==="day"||(!mode&&typeof matchMedia==="function"&&matchMedia("(prefers-color-scheme: light)").matches))root.dataset.xmasTheme="day";else delete root.dataset.xmasTheme})()</script>';
const glyph=(kind,d)=>'<svg class="xmas-theme-'+kind+'" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
const moon='<svg class="xmas-theme-moon" width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.5 2.7a9.3 9.3 0 1 0 8.8 12.35 7.45 7.45 0 0 1-8.8-12.35Z"/></svg>';
const button='<button type="button" class="xmas-theme-toggle" data-theme-switch aria-label="Day mode" aria-pressed="false" title="Switch to day mode" hidden>'+glyph('sun','M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z')+moon+'</button>';
module.exports={init,button};
