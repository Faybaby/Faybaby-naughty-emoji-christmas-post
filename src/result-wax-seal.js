function styleWaxRedraw(button,label='Redraw',scope='resultDockWax'){
 button.className='dock-wax-slot';
 button.innerHTML=`<span class="dock-wax-seal" aria-hidden="true"><svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" focusable="false">
  <defs>
   <radialGradient id="${scope}Grad" cx="35%" cy="28%" r="70%">
    <stop offset="0%" stop-color="#E9503E"/><stop offset="55%" stop-color="#C4281D"/><stop offset="100%" stop-color="#7E140E"/>
   </radialGradient>
   <radialGradient id="${scope}Inner" cx="40%" cy="32%" r="65%">
    <stop offset="0%" stop-color="#D43225"/><stop offset="100%" stop-color="#961A12"/>
   </radialGradient>
  </defs>
  <path class="dock-wax-edge" d="M32 3 C39 2.5 45 5.5 50 9.5 C55.5 14 60.5 21 60 29 C61.5 36.5 58 45 53 50.5 C47.5 56.5 40 60.5 32 60 C23.5 61 16 57 11 51 C5.5 45 3 37.5 4 29.5 C3.5 21.5 7.5 14 13.5 9.5 C19 5 25 3.5 32 3 Z" fill="url(#${scope}Grad)" stroke-width="2.6"/>
  <circle cx="32" cy="32" r="21.5" fill="url(#${scope}Inner)" stroke="#F3D28B" stroke-opacity=".45" stroke-width="1.2"/>
  <circle cx="32" cy="32" r="18.5" fill="none" stroke="#6B100A" stroke-opacity=".55"/>
  <g transform="translate(20 20)" fill="none" stroke="#F8E2AA" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
   <rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>
  </g>
 </svg></span><span class="dock-wax-label"></span>`;
 quizLabel(button.lastElementChild,label);
}
