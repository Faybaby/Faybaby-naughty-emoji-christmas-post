const icon=require('./guide-icons.cjs');
const {renderWritingHelp}=require('./card-writing-help.cjs');
const covers=require('./covers.json');
const stamp={
 bestie:['A Christmas card for your bestie','A roast with a little love.','friends','berry'],
 lover:['A Christmas card for your partner','Make it sound like the two of you.','heart','berry'],
 coworker:['A Christmas card for a coworker','An out-of-office wish worth opening.','case','blue'],
 mom:['A Christmas card for Mom','A little thank-you from your favorite child.','flower','berry'],
 dad:['A Christmas card for Dad','Best opened from the good chair.','mug','blue'],
 sibling:['A Christmas card for your sibling','A roast only your sibling could get away with.','wink','berry'],
 family:['A Christmas card for the whole family','One greeting for the whole group chat.','home','pine'],
 funny:['Funny animated Christmas cards','Hide the punch line inside the card.','wink','berry'],
 messages:['Funny Christmas card messages','50 notes, from gamer jokes to family greetings.','edit','blue']
};
const shortNames={crush:'Crush',bestie:'Bestie',lover:'Partner',coworker:'Coworkers',mom:'Mom',dad:'Dad',sibling:'Siblings',family:'Family',funny:'Funny cards',messages:'Funny messages',hub:'Game guides',box:'Blind Box',emoji:'Emoji Quiz',voice:'Talking Letter',sharing:'Share a Card'};
const arrow='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
const groupNames=['Friends','Bestie','Crush & Lover','Work','Family'];
function renderCard(page,seasonal,faq,related,exampleLink,e){
 const [heading,sub,mark,tone]=stamp[page.key];
 const collection=page.key==='messages';
 const note=(line,role,n)=>({line,url:exampleLink(role,n)});
 const notes=collection?seasonal.map((entry,i)=>({...note(entry.message,entry.keys[0],'s'+i),group:entry.group})):
 page.examples.map((line,n)=>note(line,page.key==='funny'?'bestie':page.key,n));
 const [lead,...rest]=notes;
 const cover=covers.find(item=>item.image===page.art);
 if(!cover)throw Error('Card cover missing: '+page.key);
 const tile=({line,url})=>'<li><p>'+e(line)+'</p><a href="'+url+'" class="inner-note-link">Use in card '+arrow+'</a></li>';
 const groups=collection?'<nav class="inner-jumps" aria-label="Message categories">'+groupNames.map((g,i)=>'<a href="#messages-'+i+'">'+e(g)+'</a>').join('')+'</nav>'+groupNames.map((g,i)=>'<section id="messages-'+i+'" class="inner-note-group"><h3>'+e(g)+'</h3><ul class="inner-notes">'+notes.filter(n=>n.group===g&&n!==lead).map(tile).join('')+'</ul></section>').join(''):'<ul class="inner-notes">'+rest.map(tile).join('')+'</ul>';
 return '<article class="inner-card inner-tone-'+tone+'"><header class="inner-heading"><p class="inner-kicker">'+icon(mark)+' North Pole Post <span> / </span> '+shortNames[page.key]+'</p><h1>'+e(heading)+'</h1><p>'+e(sub)+'</p></header>'+
 '<section class="inner-postcard" aria-labelledby="sample-title"><div class="inner-art"><img src="/art/'+page.art+'.webp" width="540" height="720" alt="'+e(page.artAlt||cover.name+' Christmas card cover')+'" decoding="async"></div>'+
 '<div class="inner-sample"><h2 id="sample-title">Start with this line</h2><blockquote>“'+e(lead.line)+'”</blockquote></div>'+
 '<div class="inner-actions"><a class="inner-primary" href="'+lead.url+'">'+icon('edit')+' Make this card '+arrow+'</a><a class="inner-secondary" href="#examples">'+(collection?'Browse all categories':'See more lines')+'</a></div></section>'+
 '<section class="inner-section" id="examples"><h2>'+(collection?'Messages by recipient':'More messages to try')+'</h2><p class="inner-section-note" id="writing-tip">'+e(page.tip)+'</p>'+groups+'</section>'+
 renderWritingHelp(page.key)+'<section class="inner-section"><h2>Before you send it</h2>'+faq.map(([q,a])=>'<details><summary>'+e(q)+'</summary><p>'+e(a)+'</p></details>').join('')+'</section>'+
 '<section class="inner-section"><h2>More card ideas</h2><nav class="inner-jumps" aria-label="Related card ideas">'+related.map(q=>'<a href="'+q.path+'">'+e(shortNames[q.key])+arrow+'</a>').join('')+'</nav></section></article>';
}
const utilityMark={about:'book',privacy:'link',terms:'book',contact:'envelope',missing:'gift'};
function utility(key,body){
 const main=body.replace(/^\s*<a href="\/">← Back to the card maker<\/a>\s*/,'').trim();
 const match=main.match(/^<h1>([\s\S]*?)<\/h1>/);
 if(!match)throw Error('Utility heading missing: '+key);
 const copy=main.slice(match[0].length);
 return '<article class="inner-utility"><header class="inner-heading"><p class="inner-kicker">'+icon(utilityMark[key])+' North Pole Post <span> / </span> '+(key==='missing'?'Lost mail':'Site information')+'</p><h1>'+match[1]+'</h1></header><div class="inner-document">'+copy+'</div>'+
 (key==='missing'?'<nav class="inner-jumps" aria-label="Find your way"><a href="/#card-maker">Open the card maker '+arrow+'</a><a href="/guides/">Game guides '+arrow+'</a><a href="/funny-christmas-card-messages/">Funny messages '+arrow+'</a></nav>':'')+'</article>';
}
module.exports={renderCard,utility,arrow,shortNames};
