const paths={
 envelope:'M3 8h18v12H3z M3 8l9 7 9-7 M7 5h10',
 edit:'M5 19l.9-4L16 4.9a1.5 1.5 0 0 1 2.1 0l1 1a1.5 1.5 0 0 1 0 2.1L9 18z M14.5 6.5l3 3 M12 20h7',
 send:'M3 11l18-7-5 16-4-6-9-3Z M12 14l9-10',
 gift:'M4 10h16v4H4z M5.5 14v6h13v-6 M12 10v10 M12 10c-5.5.2-7-3-4.5-4.3C9 5 11 7 12 10zm0 0c5.5.2 7-3 4.5-4.3C15 5 13 7 12 10z',
 foil:'M9 3l1.7 5.3L16 10l-5.3 1.7L9 17l-1.7-5.3L2 10l5.3-1.7L9 3z M18 12l1.2 3.8L23 17l-3.8 1.2L18 22l-1.2-3.8L13 17l3.8-1.2L18 12z',
 voice:'M4 10h4l5-4v12l-5-4H4z M16 9a4 4 0 0 1 0 6 M18.5 6.5a8 8 0 0 1 0 11',
 match:'M12 20s-8-4.7-8-10a4.3 4.3 0 0 1 8-2 4.3 4.3 0 0 1 8 2c0 5.3-8 10-8 10z M2 13h6l2-2.5 2.5 4 2-1.5H22',
 link:'M10 15l4-4 M9 16l-1 1a3.5 3.5 0 0 1-5-5l4-4a3.5 3.5 0 0 1 5 0 M15 8l1-1a3.5 3.5 0 1 1 5 5l-4 4a3.5 3.5 0 0 1-5 0',
 photo:'M4 5h16v14H4z M4 16l5-5 4 4 2-2 5 5 M14 9h.01',
 wink:'M20 11.5A8 8 0 1 1 4 11.5a8 8 0 0 1 16 0Z M8 10h.01 M13.5 10l2-1 M8.5 13.5q3.5 3 7 0',
 friends:'M6 10a3 3 0 1 1 5 0m4 0a3 3 0 1 1 5 0 M3 19v-1a4 4 0 0 1 4-4h1a4 4 0 0 1 4 4v1 M14 15a5 5 0 0 1 7 3v1',
 heart:'M12 20s-8-5-8-10a4.4 4.4 0 0 1 8-2.1A4.4 4.4 0 0 1 20 10c0 5-8 10-8 10z',
 case:'M3 8h18v11H3z M9 8V5h6v3 M3 12q9 4 18 0 M12 13v2',
 flower:'M12 18v3 M12 19c-2.3-3-5.3-3-6-3m6 3c2.3-3 5.3-3 6-3 M12 12c-8 1-6-5-2.8-4.2C7 4 12 2.5 12 6c0-3.5 5-2 2.8 1.8C18 7 20 13 12 12z',
 mug:'M4 10h13v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z M17 11h2a2 2 0 1 1 0 4h-2 M8 4v3m4-3v3',
 star:'M12 3l2.5 6 6.5.5-5 4.2 1.5 6.3-5.5-3.3-5.5 3.3L8 13.7 3 9.5 9.5 9 12 3z',
 home:'M3 11l9-7 9 7 M6 10v10h12V10 M10 20v-5h4v5',
 book:'M12 7v13 M12 7C9.5 5 6 5 3 6v12c3-1 6.5-1 9 2 2.5-3 6-3 9-2V6c-3-1-6.5-1-9 1Z',
 question:'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18Z M10 9a2.2 2.2 0 1 1 3.4 1.9c-.9.6-1.4 1-1.4 2.1 M12 16h.01'
};
function icon(name,tone='gold'){
 if(!paths[name])throw Error('Missing guide icon: '+name);
 return '<span class="ax-art-icon ax-ink-'+tone+'" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" focusable="false" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg></span>';
}
module.exports=icon;
