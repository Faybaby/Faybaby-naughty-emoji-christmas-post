'use strict';
const {presets,moods,makePreset}=require('./new-year-choice.js');
const {e,origin}=require('./seo-pages.cjs');
const defaultCard=makePreset('en',0);
const q=(tag,cls,label,initial,other='')=>'<'+tag+(cls?' class="'+cls+'"':'')+' data-ny-label="'+label+'" '+other+'>'+initial+'</'+tag+'>';
const modes=()=>'<div class="ny-modes" role="group" aria-label="Question style">'+presets.en.map((p,i)=>'<button type="button" data-ny-style="'+i+'" aria-pressed="'+(i===0)+'"><i aria-hidden="true">'+p.icon+'</i><span>'+e(p.label)+'</span></button>').join('')+'</div>';
const sticker=(k)=>{const v=moods[k];return '<div class="ny-sticker" data-tone="'+v.tone+'" data-motion="'+v.motion+'" aria-hidden="true"><span class="ny-face">'+v.face+'</span>'+v.extra.map((s,i)=>'<span class="ny-float float-'+(i+1)+'">'+s+'</span>').join('')+'</div>'};
const stage=(receive=false)=>`<div class="ny-stage" data-ny-stage data-state="question" aria-label="New Year challenge">
 <div class="ny-ticket-trim"><span>01 JAN</span><strong>2027</strong><span>A · B · C</span></div>
 <div class="ny-question-panel" data-ny-prompt ${receive?'hidden':''}>
  <p class="ny-ticket-kicker" data-ny-label="game">THE MIDNIGHT GAME</p>
  <h2 data-ny-question tabindex="-1">${receive?'':e(defaultCard.question)}</h2>
  <p class="ny-pick" data-ny-label="pick">Choose just one. No pressure…</p>
  <div class="ny-answers" data-ny-answers>${receive?'':defaultCard.answers.map((a,i)=>'<button type="button" class="ny-option" data-choice="'+i+'"><span class="ny-letter">'+'ABC'[i]+'</span><span>'+e(a.answer)+'</span></button>').join('')}</div>
  <p class="ny-secret" data-ny-label="info">The surprise is revealed after you choose. No right or wrong answer.</p>
 </div>
 <div class="ny-ending" data-ny-result hidden>
  <div class="ny-answer-strip"><span data-ny-chosen></span></div>
  <div class="ny-result-sticker" data-ny-sticker></div>
  <div class="ny-outcome" data-ny-outcome-label aria-live="polite"></div>
  <h2 data-ny-result-heading tabindex="-1">Happy 2027!</h2>
  <p class="ny-wish" data-ny-wish></p><p class="ny-sender" data-ny-sender></p>
  <div class="ny-end-actions"><button type="button" data-ny-again data-ny-label="replay">Try another answer</button><button type="button" data-ny-save data-ny-label="save">Download card</button></div>
 </div>
 <div class="ny-bad" data-ny-bad hidden><h2 data-ny-error-text>Card not found</h2><a href="/animated-new-year-cards/" data-ny-label="return">Back to New Year cards</a></div>
 <div class="ny-ticket-foot"><span data-ny-label="edition">NEW YEAR POST</span><span aria-hidden="true" class="ny-barcode"></span><span>2027</span></div>
</div>`;
function editor(){return `<section class="ny-editor" id="ny-editor" aria-labelledby="ny-editor-title">
 <div class="ny-builder-heading"><div><p class="ny-subtitle">YOUR TURN</p><h2 id="ny-editor-title" data-ny-label="draft">Make a question card</h2><p data-ny-label="info">The surprise is revealed after your friend chooses. No right or wrong answer.</p></div></div>
 <form class="ny-compose">
  <label class="ny-field ny-question-field"><span data-ny-label="question">Your question</span><input id="ny-question-input" type="text" maxlength="100" required value="${e(defaultCard.question)}"></label>
  <div class="ny-branch-grid">${defaultCard.answers.map((a,i)=>`<article data-ny-branch class="ny-branch"><div class="ny-branch-top"><span class="ny-branch-letter">${'ABC'[i]}</span><div data-ny-mini>${sticker(a.mood)}</div></div>
   <label class="ny-field"><span data-ny-label="answer">Answer</span><input data-ny-answer maxlength="64" required value="${e(a.answer)}"></label>
   <label class="ny-field"><span data-ny-label="reaction">Reaction</span><select data-ny-mood required>${Object.entries(moods).map(([k,m])=>'<option value="'+k+'"'+(k===a.mood?' selected':'')+'>'+m.face+' '+e(m.en)+'</option>').join('')}</select></label>
   <label class="ny-field"><span data-ny-label="wish">Wish</span><textarea data-ny-wish-input maxlength="200" required rows="4">${e(a.wish)}</textarea></label>
  </article>`).join('')}</div>
  <label class="ny-field ny-from"><span data-ny-label="from">Your name (optional)</span><input id="ny-from" maxlength="30" autocomplete="off"></label>
  <div class="ny-builder-actions"><button type="button" class="ny-secondary" data-ny-preview><span data-ny-label="preview">Preview as a friend</span></button><button type="submit" class="ny-gold" data-ny-label="copy">Copy card link</button><button type="button" class="ny-secondary" data-ny-share data-ny-label="share">Share card</button></div>
  <p data-ny-status class="ny-status" role="status" aria-live="polite"></p><input id="ny-link-manual" type="text" readonly aria-label="Card link" hidden>
  <p class="ny-disclaimer" data-ny-label="tell">Only share the link with people you want to see your question and wishes.</p>
 </form></section>`}
function hero(page){
 return `<section class="ny-game" data-ny-game="create">
 <header class="ny-game-hero">
  <div class="ny-intro"><p class="midnight-edition"><span>01 JAN</span><span>NEW YEAR · 2027</span></p>
   <h1>Free Animated <em>New Year Cards</em></h1>
   <p id="occasion-intro">One question, three answers, three surprise endings. Make a playful New Year greeting that changes depending on your friend's choice.</p>
   <div class="ny-primary-row"><a class="ny-gold" href="#ny-editor" data-ny-own data-ny-label="edit">Make your own</a><a href="#occasion-wishes" class="ny-wishes-link">Browse New Year wishes</a></div>
   <p class="ny-assurance">Free · No sign-up · Send by text</p>
  </div>
  <div class="ny-interaction"><div class="ny-trial-heading"><span data-ny-label="demo">Try the three endings</span><span class="ny-trial-controls"><small data-ny-round>01 / 03</small><div class="ny-language" role="group" aria-label="Template language"><button type="button" data-ny-language="en" aria-pressed="true">EN</button><button type="button" data-ny-language="zh" aria-pressed="false">中文</button></div></span></div>${modes()}${stage()}</div>
 </header>
 ${editor()}
 </section>`;
}
function receivePage(assets){
 const url=origin+'/new-year-card/';
 return `<!doctype html><html lang="en" data-xmas-theme="night"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#a73740"><title>A tiny New Year challenge for you · Animated Xmas Cards</title><meta name="description" content="Choose an answer and uncover your New Year surprise."><meta property="og:title" content="A tiny New Year challenge for you"><meta property="og:description" content="One question. Three choices. A little surprise for 2027."><meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:image" content="${origin}/new-year-game-share.jpg"><link rel="icon" href="/favicon-96x96.png"><link rel="stylesheet" href="${assets.gameCss}"><script defer src="${assets.gameJs}"></script></head><body class="ny-receiver"><main class="ny-game ny-receiver-shell" data-ny-game="receive"><a class="ny-receiver-brand" href="/animated-new-year-cards/">Animated Xmas Cards</a><p class="ny-receiver-title" data-ny-label="round">2027 · YOUR NEW YEAR CHALLENGE</p>${stage(true)}<button type="button" class="ny-gold ny-own-receiver" data-ny-own data-ny-label="made">Make your own New Year card</button></main></body></html>`;
}
module.exports={hero,receivePage};
