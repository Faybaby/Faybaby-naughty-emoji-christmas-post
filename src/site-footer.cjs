const icon=require('./guide-icons.cjs');
const e=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const recipients=[['Crush','crush'],['Bestie','bestie'],['Partner','lover'],['Coworker','coworker'],['Mom','mom'],['Dad','dad'],['Sibling','sibling'],['Family','family']];
function renderFooter(home=false){
 const anchor=id=>(home?'':'/')+'#'+id;
 const groups=[
  ['Play','envelope',[['How to play',anchor('how-it-works')],['Game guides','/guides/'],['Card ideas',anchor('card-ideas')],['FAQ',anchor('faq')],['Funny messages','/funny-christmas-card-messages/'],['Funny cards','/funny-animated-christmas-cards/']]],
  ['Find a card','friends',recipients.map(([name,slug])=>[name,'/christmas-card-for-'+slug+'/'])],
  ['Site info','book',[['About','/about/'],['Contact','/contact/'],['Privacy','/privacy/'],['Terms','/terms/']]]
 ];
 return '<footer class="post-footer'+(home?' ax-footer-home':' seo-footer')+'" id="site-footer"><div class="post-footer-brand"><a class="post-footer-lockup" href="/" aria-label="Animated Xmas Cards, home">'+icon('envelope')+'<span><strong>Animated Xmas Cards</strong><small>North Pole Post</small></span></a>'+(home?'<a class="post-footer-top" href="#card-maker" aria-label="Back to top"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V4m-6 6 6-6 6 6"/></svg><span>Top</span></a>':'')+'</div><nav class="post-footer-nav" aria-label="Explore Animated Xmas Cards">'+groups.map(([title,name,links])=>'<section class="post-foot-group"><h2>'+icon(name)+'<span>'+e(title)+'</span></h2><ul>'+links.map(([label,href])=>'<li><a href="'+href+'">'+e(label)+'<span aria-hidden="true">↗</span></a></li>').join('')+'</ul></section>').join('')+'</nav></footer>';
}
module.exports={renderFooter};
