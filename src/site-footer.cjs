const postmark=`<svg class="post-cancel" aria-hidden="true" viewBox="0 0 108 68" fill="none" stroke="currentColor" stroke-width="1.8">
 <circle cx="33" cy="34" r="30"/><circle cx="33" cy="34" r="25.5" stroke-dasharray="1.3 3.4"/>
 <path stroke-linecap="round" stroke-linejoin="round" d="M33 15V53M17 25L49 43M17 43L49 25M28 19L33 24L38 19M28 49L33 44L38 49M18 31L24 29L23 22M43 46L42 39L48 37M18 37L24 39L23 46M43 22L42 29L48 31"/>
 <path d="M56 20C75 30 86 10 106 20M57 28C76 38 87 18 107 28M57 36C76 46 87 26 107 36M56 44C75 54 86 34 106 44"/>
</svg>`;
const northStar=`<svg width="78" height="28" viewBox="0 0 78 28" aria-hidden="true" fill="currentColor">
 <path d="M39 0Q40.5 12 50 14Q40.5 16 39 28Q37.5 16 28 14Q37.5 12 39 0M15 10L18 14L15 18L12 14ZM63 10L66 14L63 18L60 14Z"/>
 <path d="M32 7L46 21M46 7L32 21" stroke="currentColor" stroke-width="1.3"/>
</svg>`;
const e=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const recipients=[['Santa Claus','santa'],['Myself','self'],['Partner','lover'],['Bestie','bestie'],['Crush','crush'],['Coworker','coworker'],['Mom','mom'],['Dad','dad'],['Sibling','sibling'],['Family','family']];
const rackOrder=recipients.map(([,slug])=>slug);
function renderFooter(home=false){
 const anchor=id=>(home?'':'/christmas-cards/')+'#'+id;
 const groups=[
  ['Play',[['How to play',anchor('how-it-works')],['Game guides','/guides/'],['Card ideas',anchor('card-ideas')],['FAQ',anchor('faq')],['Funny messages','/funny-christmas-card-messages/'],['Funny cards','/funny-animated-christmas-cards/'],['WhatsApp cards','/animated-christmas-cards-for-whatsapp/'],['Thank-you cards','/christmas-thank-you-cards/'],['New Year’s Day cards','/animated-new-year-cards/'],['All holidays','/holiday-cards/']]],
  ['Find a card',recipients.map(([name,slug])=>[name,slug==='santa'?'/letter-to-santa/':slug==='self'?'/christmas-card-for-myself/':'/christmas-card-for-'+slug+'/'])],
  ['Site info',[['About','/about/'],['Contact','/contact/'],['Privacy','/privacy/'],['Terms','/terms/']]]
 ];
 const top=home?`<a class="post-footer-top" href="#card-maker"><span>Back to top</span>
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V4m-7 7 7-7 7 7"/></svg>
 </a>`:'';
 return `<footer class="post-footer ${home?'ax-footer-home':'seo-footer'}" id="site-footer">
  <div class="post-footer-rule">${northStar}</div>
  <div class="post-footer-body">
   <a class="post-footer-lockup" href="/" aria-label="Animated Xmas Cards, home">
    <span class="post-stamp"><img loading="lazy" src="/north-pole-stamp.svg" width="168" height="126" alt="">${postmark}</span>
    <span><strong>Animated Xmas Cards</strong><small>North Pole Post</small></span>
   </a>
   ${top}
   <nav class="post-footer-nav" aria-label="Explore Animated Xmas Cards">
    ${groups.map(([title,links])=>`<section class="post-foot-group"><h2>${e(title)}</h2>
     <ul>${links.map(([label,href])=>`<li><a href="${href}">${e(label)}</a></li>`).join('')}</ul>
    </section>`).join('')}
   </nav>
  </div>
 </footer>`.replace(/>\s+</g,'><');
}
module.exports={renderFooter,rackOrder};
