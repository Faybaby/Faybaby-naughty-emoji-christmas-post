const icon=require('./guide-icons.cjs');
const preview=(variant)=>variant==='link'
 ?'<div class="delivery-mini delivery-mini--link" aria-hidden="true"><div class="delivery-envelope"><i>❄</i></div><div class="delivery-seal">'+icon('link')+'</div></div>'
 :'<div class="delivery-mini delivery-mini--png" aria-hidden="true"><img class="delivery-mini-img" src="/art/108.webp" width="540" height="720" alt="" loading="lazy" decoding="async"><span>PNG</span></div>';
const parts=[
 ['link','An envelope they can open','Use a link for the animation, Emoji clue, or scratch-off reveal. Anyone with the full link can open it.','See the opening','/guides/christmas-blind-box/'],
 ['png','A picture they can keep','Save a PNG to include your selected photo. It’s a still picture, so it doesn’t play the opening animation.','See the PNG steps','/guides/sharing-help/#steps']
];
module.exports=()=>'<div class="delivery-compare"><p class="delivery-intro">Make a free animated Christmas eCard. Pick how you want it to arrive.</p><fieldset class="delivery-switch"><legend class="delivery-visually-hidden">Choose a card format</legend><input id="delivery-live" type="radio" name="delivery-format" checked><label for="delivery-live">'+icon('link','mint')+'<span>Interactive link</span></label><input id="delivery-png" type="radio" name="delivery-format"><label for="delivery-png">'+icon('photo','rose')+'<span>Still image (PNG)</span></label><div class="delivery-results">'+parts.map(([id,title,description,cta,path])=>'<article class="delivery-result delivery-result--'+id+'">'+preview(id)+'<div class="delivery-copy"><h3>'+title+'</h3><p>'+description+'</p><a href="'+path+'">'+cta+' <span aria-hidden="true">↗</span></a></div></article>').join('')+'</div></fieldset></div>';
