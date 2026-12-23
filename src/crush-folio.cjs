const {renderWritingHelp}=require('./card-writing-help.cjs');
const coverAlt='A blue Christmas card with a Mona Lisa-inspired portrait.';
const mark=(name)=>'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(name==='letter'?'<path d="M3 6h18v12H3zM3 7l9 7 9-7"/>':name==='arrow'?'<path d="M5 12h14m-6-6 6 6-6 6"/>':'<path d="M7 19 4 20l1-3 11-11 2 2L7 19ZM15 7l2 2"/>')+'</svg>';
function renderCrush(page,faq,related,e,exampleLink){
 const open=n=>exampleLink('crush',n,true);
 const group=(title,name,nums)=>'<section id="'+name+'" class="crush-note-group" aria-labelledby="'+name+'-title"><h3 id="'+name+'-title">'+title+'</h3><ul>'+nums.map(i=>'<li><p>'+e(page.examples[i])+'</p><a href="'+open(i)+'" aria-label="Use message '+(i+1)+'">'+mark('pen')+'<span>Use this line</span></a></li>').join('')+'</ul></section>';
 return '<article class="crush-page">'+
  '<header class="crush-header"><p class="crush-kicker">'+mark('letter')+' North Pole Post</p><h1>A Christmas card<br>for your crush</h1><p class="crush-tip">A little flirty. Easy to reply to.</p></header>'+
  '<section class="crush-letter" aria-labelledby="crush-first-note"><div class="crush-letter-art"><img src="/art/'+page.art+'.webp" width="540" height="720" alt="'+coverAlt+'" decoding="async"></div><div class="crush-note"><h2 id="crush-first-note">Start here</h2><blockquote>“'+e(page.examples[0])+'”</blockquote></div><div class="crush-ctas"><a class="crush-primary" href="'+open(0)+'">'+mark('pen')+' Make this card '+mark('arrow')+'</a><a class="crush-secondary" href="#examples">Pick another line</a></div></section>'+
  '<section id="examples" class="crush-examples" aria-labelledby="examples-title"><p class="crush-kicker">Write a note</p><h2 id="examples-title">What do you want to say?</h2><p>Pick a line. Add an inside joke if you have one.</p>'+
  '<nav aria-label="Message styles"><a href="#crush-playful">Keep it playful</a><a href="#crush-invite">Make a plan</a></nav>'+
  group('Keep it playful','crush-playful',[1,3,4,5])+group('Make a plan','crush-invite',[2,6,7])+'</section>'+
  renderWritingHelp(page.key,true)+'<section class="crush-help"><h2>Before you send it</h2>'+faq.map(([q,a])=>'<details><summary>'+e(q)+'</summary><p>'+e(a)+'</p></details>').join('')+'</section>'+
  '<section class="crush-related"><h2>More card ideas</h2><nav aria-label="Related card ideas">'+related.map(q=>'<a href="'+q.path+'">'+e(q.title)+'</a>').join('')+'</nav></section></article>';
}
module.exports={renderCrush};
