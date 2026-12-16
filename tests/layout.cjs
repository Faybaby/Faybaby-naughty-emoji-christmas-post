const a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const root='dist/';
const html=fs.readFileSync(root+'index.html','utf8');
const offline=fs.readFileSync(root+'card-source.txt','utf8');
const part=(s,e)=>{let b=html.indexOf(s),t=html.indexOf(e,b+1);a(b>=0&&t>b);return html.slice(b,t)};
const ids=Array.from(html.matchAll(/art\/(\d+)\.webp/g),m=>Number(m[1]));
a.equal(ids.length,62);a.deepEqual([...ids].sort((x,y)=>x-y),Array.from({length:71},(_,i)=>i+1).filter(x=>x!==1&&(x<35||x>42)));
a.equal(fs.readdirSync(root+'art').length,62);
let index=0;
for(const m of offline.matchAll(/data:image\/webp;base64,([\w+/=]+)/g)){
 const file=root+'art/'+String(ids[index++]).padStart(2,'0')+'.webp';
 a(fs.readFileSync(file).equals(Buffer.from(m[1],'base64')));
}
a.equal(index,62);
for(const page of [html,offline]){
 a(!/PANO_NIGHT|PANO_SNOW|PAW_IMGS| Paws| Hooves|Snowy Cabin|Starry Village|\.pawCard|const side=dw|folioQuiz.style.left|\bqx=|\bqy=/.test(page));
 a(page.includes('inset:50% auto auto 50%; margin:0;\n transform:translate(-50%,-50%)'));
 a(page.includes('position:fixed;inset:0;margin:auto;width:min(394px,calc(100% - 30px))'));
}
const resolver=vm.runInNewContext(part('const deckNames=', 'let applied=null')+';printableDesign');
for(let n=0;n<=22;n++){
 a.equal(resolver(n),n===0?7:n<15?n:n-8);
 for(const s of ['panoramic-night','panoramic-snow'])a.equal(resolver(n,s),7);
}
for(let n=1;n<=14;n++)a(html.includes('body[data-deck="'+n+'"]:not(.customPhoto) .village{background-image:url(art/'+String(n+1).padStart(2,'0')+'.webp)'));
for(const id of [23,24,25]){
 a.equal(resolver(id),id);
 a(html.includes('body[data-deck="'+id+'"]:not(.customPhoto) .village{background-image:url(art/'+(id+40)+'.webp)'));
}
for(const id of [26,27]){
 a.equal(resolver(id),id);
 a(html.includes('body[data-deck="'+id+'"]:not(.customPhoto) .village{background-image:url(art/'+(id+44)+'.webp)'));
}
a.equal(resolver(28),7);
console.log('PASS 19 illustrations, 9 retired files, both retired vector scenes, 69 old IDs/style pairs, 62 inline and hosted images.');
const resizer=part("  function size(){\n   if(run!==foldRun)return;",'  const viewport=window.visualViewport;');
let geometries=0;
for(const [width,height] of [[320,568],[375,667],[390,844],[430,932],[768,1024],[1024,768],[844,390],[667,375],[568,320],[1366,768],[1440,900],[2014,1240]]){
 for(const foldWide of [true,false]){
 const dw=width-24,dh=height-102;
 const x={W:1200,H:foldWide?811:1589,folioDesk:{clientWidth:dw,clientHeight:dh},sheet:{style:{}},run:1,foldRun:1,foldWide};
 vm.runInNewContext(resizer+';size()',x);
 const style=x.sheet.style;
 a(Math.abs(parseFloat(style.left)*2+parseFloat(style.width)-dw)<.001);
 a(Math.abs(parseFloat(style.top)*2+parseFloat(style.height)-dh)<.001);
 a(parseFloat(style.top)>=0&&parseFloat(style.left)>=0);
 geometries++;
 }
}
console.log('PASS center calculations on '+geometries+' card sizes, modal aligned by CSS independent of card.');
class Node{
 constructor(name){
  this.name=name;this.list=[];this.style={setProperty(){}};this.dataset={};this.scrollTop=0;this.offsetWidth=330;this.isConnected=true;this.evt={};
  const set=new Set();this.classList={contains:k=>set.has(k),add:(...x)=>x.forEach(k=>set.add(k)),remove:(...x)=>x.forEach(k=>set.delete(k))};
 }
 addEventListener(k,f){this.evt[k]=f}
 removeEventListener(k){delete this.evt[k]}
 querySelector(sel){return this.list.find(n=>n.name===sel)}
 insertAdjacentHTML(_,markup){const button=new Node('button');button.className=markup.match(/class="([^"]+)"/)[1];this.append(button)}
 append(...args){this.list.push(...args);args.forEach(n=>n.parent=this)}
 prepend(n){this.list.unshift(n);n.parent=this}
 after(n){this.parent.append(n)}
 before(n){this.parent.prepend(n)}
 replaceChildren(...args){this.list=[];this.append(...args)}
 closest(q){return q===this.name?this:null}
 remove(){this.isConnected=false;this.parent.list=this.parent.list.filter(e=>e!==this)}
 setAttribute(){} removeAttribute(){} focus(){} animate(){}
 showModal(){this.open=true} close(){this.open=false}
 contains(n){return this.list.includes(n)}
 getBoundingClientRect(){const top=this.name==='button'?305-this.parent.parent.scrollTop:100;return {top,bottom:top+(this.name==='button'?41:180),left:50,right:370,width:320,height:41}}
 click(){this.parent.evt.click?.({target:this});this.onclick?.()}
}
const quizStart="const scratchQuiz=document.getElementById('scratchQuiz');";
const quizEnd='const useNote=document.createElement';
const testLogic=offline.slice(offline.indexOf(quizStart),offline.indexOf(quizEnd));
const liveQuiz=part(quizStart,quizEnd);
for(const authored of [true,false]){
 const dialog=new Node('dialog'),card=new Node('card'),screen=new Node('screen');
 card.append(new Node('.scratch-wrap'));
 let reveals=0,correctSounds=0;
 const c=vm.createContext({document:{getElementById:()=>dialog,createElement:n=>new Node(n)},resultCard:card,screenResult:screen,window:{},state:{role:'bestie',message:'Test',emojis:['🎅','🎄']},
   xmasSfx:{refresh(){},play(kind){a.equal(kind,'correct');correctSounds++}},paintLocalizedInterface(){},uiPhrase:x=>x,questionFor:()=>({question:'What do these emojis mean?',answer:authored?'ok':'winter',answers:authored?['x','y','ok']:['x','winter','z']}),
   reduced:{matches:true},scratchMode:true,fitText(){},resultScratch:{paintFoil(){reveals++}},ROLES:{bestie:{foilColors:[]}}});
 vm.runInContext(liveQuiz,c);
 c.quiz(false);
 const box=dialog.list[0];
 a(dialog.open);
 a.equal(reveals,0);
 a.equal(box.list.filter(n=>n.className==='pick').length,3);
 const action=box.list.find(n=>n.textContent===(authored?'ok':'winter'));
 a(action);
 action.click();
 a(!dialog.open);
 a.equal(reveals,1);
 a.equal(correctSounds,1);
}
a(!html.includes('Which emoji comes first?')&&!html.includes('Auto-pick in')&&!html.includes('animateQuestion('));
a(html.includes('authoredMeanings.get(meaningKey(msg,icons))'));
a(html.includes('seasonalMessages.forEach((item,i)=>authoredMeanings.set'));
const customLogic=part('function questionFor(msg,icons){','const scratchQuiz=');
const meaningTest=vm.runInNewContext(customLogic+';questionFor',{activeLanguage:'en',authoredMeanings:new Map(),meaningKey:()=>'',uiPhrase:x=>x});
for(const [icons,expected] of [[['🍕','🥧','🎄'],'Getting together for holiday food'],[['🎮','🏆','🎅'],'A wish for good luck in a game'],[['🎄','✨'],'A festive greeting']]){
 const {answer,answers}=meaningTest('private wish',icons);
 a.equal(answer,expected);
 a.equal(new Set(answers).size,3);
 a.equal(answers.filter(x=>x===answer).length,1);
 a(!answers.includes('private wish'));
}
console.log('PASS online semantic quiz, three semantic choices with one correct answer, optional skip, no auto-guess.');
for(const modal of [false,true]){
 for(const mode of ['auto','manual','late','reduced','cancel']){
  let t=0,frames=new Map(),id=0,clicked=0,correct,container;
  const scratch=new Node('dialog'),folio=new Node('folio'),folioQuiz=new Node('panel'),resultCard=new Node('card');
  folio.open=modal;resultCard.append(new Node('.scratch-wrap'));
  const unboxOverlay=new Node('envelope');unboxOverlay.classList.add('hidden');
  const c=vm.createContext({innerWidth:414,innerHeight:580,requestAnimationFrame:f=>{frames.set(++id,f);return id},cancelAnimationFrame:n=>frames.delete(n),
    document:{getElementById:()=>scratch,createElement:n=>new Node(n)},resultCard,screenResult:new Node('screen'),window:{},state:{role:'bestie',message:'Test',emojis:['🎅','🎄']},
    questionFor:()=>({question:'Guess!',answer:'ok',answers:['x','y','ok']}),isUnboxing:false,unboxOverlay,reduced:{matches:mode==='reduced'},getComputedStyle:()=>({transform:'none'}),folio,folioQuiz,
    scratchMode:true,fitText(){},resultScratch:{paintFoil(){clicked++}},ROLES:{bestie:{foilColors:[]}}});
  vm.runInContext(testLogic,c);
  if(!modal){
   c.quiz(false);container=scratch.list[0];a(scratch.open);a.equal(container.list.filter(n=>n.className==='pick').length,3);correct=container.list.find(n=>n.textContent==='ok');
  }else{
   container=new Node('box');correct=new Node('button');correct.onclick=()=>clicked++;
   container.append(new Node('strong'),correct);folioQuiz.append(container);c.animateQuestion(container,correct,true);
  }
  const step=ms=>{for(let j=0;j<ms;j+=10){let f=[...frames.values()];frames.clear();t+=10;f.forEach(fn=>fn(t))}};
  step(110);c.document.hidden=true;step(4400);a.equal(clicked,0);c.document.hidden=false;
  if(mode==='manual')correct.click();
  if(mode==='cancel'){if(modal){folio.open=false}else scratch.oncancel({preventDefault(){}})}
  step(2820);
  if(mode==='auto'||mode==='late'||mode==='reduced')a.equal(clicked,0);
  if(mode==='late'){step(760);a.equal(clicked,0);correct.click()}
  step(2100);
  a.equal(clicked,mode==='cancel'&&modal?0:1);
  if(!modal)a(!scratch.open);
  a.equal(frames.size,0);
  a.equal(!!correct.dataset.autoPicked,mode==='auto'||mode==='reduced');
 }
}
console.log('PASS legacy offline quiz regression checks.');

// Exercise the hosted sound engine without browser-specific audio hardware.
{
 const soundCode=part('const xmasSfx=', '\n})();')+'\n})();';
 const listeners={},prefs=new Map(),hits=[];
 const button={dataset:{},setAttribute(k,v){this[k]=v}};
 const knob={value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
 const node=()=>({gain:{...knob},frequency:{...knob},Q:{},connect(){},disconnect(){},start(){hits.push(this.type||'noise')},stop(){}});
 let instance,opens=0;
 class Audio {
  constructor(){instance=this;opens++;this.currentTime=0;this.sampleRate=8000;this.state='running'}
  createGain(){return node()}
  createOscillator(){return node()}
  createBiquadFilter(){return node()}
  createBufferSource(){return node()}
  createBuffer(_,n){return {getChannelData:()=>new Float32Array(n)}}
 }
 const document={hidden:false,addEventListener:(e,fn)=>listeners[e]=fn,querySelectorAll:()=>[button]};
 const localStorage={getItem:k=>prefs.get(k),setItem:(k,v)=>prefs.set(k,v)};
 const run=()=>vm.runInNewContext(soundCode+'\nxmasSfx',{window:{AudioContext:Audio},document,localStorage});
 let sound=run();
 a.equal(opens,0);
 sound.play('envelope',{isTrusted:false});a.equal(opens,0);
 sound.play('envelope',{isTrusted:true});a.deepEqual(hits,['noise','triangle']);
 sound.play('scratch',{isTrusted:true});sound.play('scratch',{isTrusted:true});
 a.equal(hits.length,3);
 instance.currentTime+=.11;
 sound.play('scratch',{isTrusted:true});a.equal(hits.length,4);
 sound.play('correct',{isTrusted:true});a.deepEqual(hits.slice(-2),['sine','triangle']);
 listeners.click({isTrusted:true,target:{closest:()=>button}});
 a.equal(button['aria-pressed'],'false');
 sound.play('correct',{isTrusted:true});a.equal(hits.length,6);
 sound=run();sound.refresh();a.equal(button.dataset.enabled,'false');
 a.equal(opens,1);
 a.equal((html.match(/xmasSfx\.play\('correct',e\)/g)||[]).length,2);
 a.equal((html.match(/xmasSfx\.play\('scratch',e\)/g)||[]).length,2);
 a(!offline.includes('xmas-sound-effects'));
 console.log('Trusted gestures, sound switch, noise rate limit, and three sound cues verified.');
}
