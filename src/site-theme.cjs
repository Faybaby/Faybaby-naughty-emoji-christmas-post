const key='animated-xmas-theme';
const init='<script>try{if(localStorage.getItem("'+key+'")==="day")document.documentElement.dataset.xmasTheme="day"}catch{}</script>';
const glyph=(kind,d)=>'<svg class="xmas-theme-'+kind+'" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
const button='<button type="button" class="xmas-theme-toggle" data-theme-switch aria-label="Day mode" aria-pressed="false" title="Switch to day mode" hidden>'+glyph('sun','M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z')+glyph('moon','M20 16.1A8.5 8.5 0 0 1 8 4a8.5 8.5 0 1 0 12 12.1Z')+'</button>';
module.exports={init,button};
