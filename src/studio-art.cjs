'use strict';
// Tied to the existing envelope mark. Printed covers and cut patterns stay separate
// from the stationery so each one can be opened and read by assistive technology.
const paths={
 next:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4m6-6-6 6 6 6',
 down:'m6 9 6 6 6-6',close:'m6 6 12 12M6 18 18 6',
 heart:'M20.4 5.8c-2.4-2.6-6.1-2.4-8.4.5-2.3-2.9-6-3.1-8.4-.5C.8 8.7 1.5 12.7 4.5 15.4l7.5 6.2 7.5-6.2c3-2.7 3.7-6.7.9-9.6Z',
 shuffle:'M3 6h1.7c5.5 0 8.6 12 14 12H21m-3-3 3 3-3 3M3 18h1.7c1.9 0 3.6-1.6 5.1-3.9m4.4-4.6C15.6 7.4 17 6 18.9 6H21m-3-3 3 3-3 3',
 pencil:'m15.8 4.2 4 4M4 15.8 16.8 3a2.4 2.4 0 0 1 3.4 0l.8.8a2.4 2.4 0 0 1 0 3.4L8.2 20 3 21l1-5.2ZM4 15.8 8.2 20',
 sliders:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm7 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
 search:'M17.4 10a7.2 7.2 0 1 1-14.4 0 7.2 7.2 0 1 1 14.4 0Zm-2.1 5.2L21 21',
 person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm-12 14v-1a8 6 0 0 1 16 0v1',
 letter:'M3 7v12h18V7L12 2 3 7Zm0 0 9 6 9-6M3 19l7-7m11 7-7-7',
 cut:'M9 7a3.2 3.2 0 1 1-6.4 0A3.2 3.2 0 0 1 9 7Zm0 10a3.2 3.2 0 1 1-6.4 0A3.2 3.2 0 0 1 9 17ZM8.3 9 21 20M8.3 15 21 4M16.5 8 12 12',
 book:'M12 6c-3-2-7-2-10-2v14c3 0 7 0 10 2 3-2 7-2 10-2V4c-3 0-7 0-10 2Zm0 0v14',
 file:'M6 2h8l5 5v15H5V2h1Zm7 1v5h5M9 12h6m-6 4h6',
 gift:'M4 11h16v10H4zM2 7h20v4H2zM12 7v14m0-14C8-3 0 6 7 7h10c7-1-1-10-5 0Z',
 eye:'M1.5 12Q6 4 12 4t10.5 8Q18 20 12 20T1.5 12Zm14 0a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z'
};
const glyph=(name,width=20)=>`<svg class="ico-${name}" width="${width}" height="${width}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
// A postmark, cancelling waves, and a handful of gilded stars on the writing desk.
const postmark=`<svg class="postmark" viewBox="-64 -60 206 120" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75">
 <circle r="54"/><circle r="48.5" stroke-width="1"/><circle r="29" stroke-width="1.2"/>
 <defs><path id="postal-mark" d="M-35 0a35 35 0 1 1 70 0"/><path id="postal-delivery" d="M-42 0a42 42 0 1 0 84 0"/></defs>
 <g font-family="Georgia,serif" font-size="12" font-weight="bold" letter-spacing="2" text-anchor="middle" fill="currentColor" stroke="none">
  <text><textPath href="#postal-mark" startOffset="50%">AIR MAIL</textPath></text>
  <text><textPath href="#postal-delivery" startOffset="50%">WITH LOVE</textPath></text>
  <path d="M37-5 39-1 44 0 39 1 37 6 36 1 31 0 36-1ZM-37-5-39-1-44 0-39 1-37 6-36 1-31 0-36-1Z"/>
  <path d="M0 15-12 4C-24-9-7-19 0-9 7-19 24-9 12 4Z"/>
 </g>
 ${[0,10,20,30].map(y=>`<path d="M56 ${y-13}q19-14 40 0t44 0"/>`).join('')}
</svg>`;
const sparkles=`<svg class="gilt" viewBox="0 0 660 460" fill="currentColor" aria-hidden="true">
 <defs><path id="spark" d="M0-19C1-3 2-2 13 0 2 2 1 3 0 19-1 3-2 2-13 0-2-2-1-3 0-19"/></defs>
 <use href="#spark" transform="translate(96 67) rotate(9) scale(1.15)"/><use href="#spark" transform="translate(73 80) scale(.54)"/>
 <use href="#spark" transform="translate(592 342) rotate(10) scale(1.25)"/><use href="#spark" transform="translate(614 303) scale(.56)"/>
 <use href="#spark" transform="translate(29 268) scale(.76)"/><use href="#spark" transform="translate(449 33) scale(.46)"/>
</svg>`;
// A scarlet paper pocket, deliberately open so the three independent cover
// links are reachable. The tapered edges are folded paper, not a hit target.
const pocket=`<svg class="pocket" viewBox="0 0 460 200" fill="none" aria-hidden="true">
 <defs>
  <linearGradient id="foldleft" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="#e35638"/><stop offset=".5" stop-color="#c73224"/><stop offset="1" stop-color="#9c211d"/></linearGradient>
  <linearGradient id="foldright" x1=".8" y1="0" x2="0" y2=".9"><stop stop-color="#d5412c"/><stop offset="1" stop-color="#8e1d1a"/></linearGradient>
  <linearGradient id="foldfront" x1=".24" y1="0" x2=".66" y2="1"><stop stop-color="#e55837"/><stop offset=".45" stop-color="#ce3927"/><stop offset="1" stop-color="#ba271f"/></linearGradient>
  <radialGradient id="wax" fx=".27" fy=".17"><stop stop-color="#e34f34"/><stop offset=".8" stop-color="#b32118"/><stop offset=".95" stop-color="#8f1c15"/><stop offset="1" stop-color="#c2442a"/></radialGradient>
  <linearGradient id="foil" x1=".25" y1="0" x2=".75" y2="1"><stop stop-color="#fff4ad"/><stop offset=".6" stop-color="#ffc55b"/><stop offset="1" stop-color="#d48034"/></linearGradient>
 </defs>
 <path fill="url(#foldleft)" d="M0 1 256 95 2 199Q0 198 0 192Z"/><path fill="url(#foldright)" d="M460 1 211 96 457 199Q460 198 460 192Z"/>
 <path stroke="#f3865f" stroke-width="1.7" d="m1 1 229 86L459 1"/>
 <path fill="#73180d" opacity=".5" d="M0 195 219 68H241L460 195 457 200H2Z"/>
 <path fill="url(#foldfront)" d="M0 197 211 77q19-11 38 0L460 197q0 3-6 3H6q-6 0-6-3Z"/>
 <path stroke="#fe9166" opacity=".6" stroke-width="1.5" d="M3 196 211 77q19-11 38 0l208 119"/>
 <g transform="translate(230 83) rotate(-9)">
  <path fill="url(#wax)" stroke="#a3291e" stroke-width="2" d="M-3-43Q12-46 25-37T43-8Q47 6 40 20T17 41Q-1 48-17 42T-41 20Q-46 5-43-10T-30-33Q-19-44-3-43"/>
  <circle r="36" fill="#af281c" stroke="#e96241" stroke-width="2"/><circle r="31" stroke="url(#foil)" stroke-width="1.25"/>
  <circle r="27" stroke="url(#foil)" stroke-width="1.8" stroke-linecap="round" stroke-dasharray=".7 5.37"/>
  <path fill="url(#foil)" d="M0 17-13 5C-27-8-10-22 0-11 10-22 27-8 13 5Z"/>
 </g>
</svg>`;
module.exports={glyph,postmark,sparkles,pocket};
