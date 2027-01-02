'use strict';
const wishes=[
 ['愿新年的每一天，都有小小的好事，轻轻落在你身边。','May small, lovely surprises find you every day of 2027.'],
 ['把好运剪成花，贴在你新一年的窗上。新年快乐！','A little paper flower for a year filled with luck.'],
 ['愿你走过的路都有花开，想念的人常在身边。','May your path bloom and your favorite people stay close.'],
 ['这一刀剪去烦恼，下一刀剪来欢喜。祝你岁岁平安！','One snip for joy, one for peace. Happy New Year!'],
 ['愿我们在 2027 年，多见几次面，多吃几顿饭。','Here’s to more time together and more meals shared in 2027.'],
 ['新年第一份想念，折进这张小小的纸里，送给你。','My first wish of the year, folded into a little paper gift.']
];
const paperWishes=()=>paperTheme().wishes||wishes;
function defaultPaperWish(){
 const slot=paperTheme().paired?patterns[index].slot:0;
 return paperWishes()[slot][+en]
}
const receive=$('#receive'),popup=$('#popup'),opening=$('#opening'),opened=$('#opened');
let greeting=0,draftArt,composition,received,isTest=false,openTimer;
function newLanguage(){
 $('#to').placeholder=t('收卡人的名字（选填）','Name (optional)');
 $('#from').placeholder=t('你的名字（选填）','Your name (optional)');
}
newLanguage();
function safeData(v){
 const okInt=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
 if(!v||![1,2].includes(v.v)||!okInt(v.c,colors.length-1)||typeof v.en!=='boolean')return false;
 if(v.o!==undefined&&!knownOccasion(v.o))return false;
 if(v.front!==undefined&&(v.front!==1||(v.v===1?v.i!==6:patterns[v.i]?.portrait)))return false;
 const occasion=paperSeasons[v.o];
 if(v.v===2){
  if(!okInt(v.i,patterns.length-1)||v.s!==patterns[v.i].paths.length||v.b!==undefined)return false;
  if(patterns[v.i].contextual&&!occasion)return false;
  if(occasion&&(!occasion.edition||occasion.paired||!acceptsSheet(occasion,v.i)))return false;
 }else{
  if(!okInt(v.i,6)||!okInt(v.s,v.i===6?1:drawings[v.i].steps.length))return false;
  if(occasion?.edition&&v.i!==6)return false;
  if(occasion?.paired?!acceptsSheet(occasion,v.b):v.b!==undefined)return false;
 }
 const edition=paperSeasons[paperThemeFor(v)].edition;
 for(const key of ['to','from','msg']){
  const max=key==='msg'?(edition?450:64):(edition?42:16);
  if(typeof v[key]!=='string'||v[key].length>max)return false;
 }
 if(v.v===2)return true;
 if(v.i===6){
  if(![2,4,6,8].includes(v.n)||!Array.isArray(v.p)||v.p.length>32)return false;
  for(let path of v.p){
   if(!Array.isArray(path)||!path.length||path.length>54)return false;
   if(!path.every(pt=>Array.isArray(pt)&&pt.length===2&&pt.every(x=>typeof x==='number'&&x>=0&&x<=600)))return false;
  }
 }
 return true;
}
function encodeCard(v){
 let info={...v};
 let points=[];
 if(info.v===1&&info.i===6){
  info.p=v.p.map(list=>{for(let pt of list)points.push(...pt.map(x=>Math.round(x*255/600)));return list.length});
 }
 const meta=new TextEncoder().encode(JSON.stringify(info));
 return btoa(String.fromCharCode(meta.length>>8,meta.length%256,...meta,...points)).replaceAll('/','_').replaceAll('+','-').replace(/=+$/,'');
}
function decodeCard(raw){
 if(raw.length>10240||!/^[A-Za-z0-9_-]+$/.test(raw))throw Error('invalid link');
 let bytes=Uint8Array.from(atob(raw.replaceAll('_','/').replaceAll('-','+')),s=>s.charCodeAt(0));
 let j=2+bytes[0]*256+bytes[1],o=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.slice(2,j)));
 if(o.v===1&&o.i===6){
  if(!Array.isArray(o.p)||o.p.length>32)throw Error('invalid paths');
  o.p=o.p.map(n=>{
   if(!Number.isInteger(n)||n<1||n>54||j+n*2>bytes.length)throw Error('invalid path');
   let points=[];for(let i=0;i<n;i++)points.push([bytes[j++]*600/255,bytes[j++]*600/255]);return points;
  });
 }
 if(j!==bytes.length||!safeData(o))throw Error('invalid card');return o;
}
function urlFor(v){return location.origin+paperSeasons[paperThemeFor(v)].route+'#gift='+encodeCard(v)}
function matchFor(v){
 return patterns[v.v===2?v.i:v.b]
}
const seasonOf=v=>paperSeasons[paperThemeFor(v)];
function infoNow(){
 let v={...composition,to:$('#to').value.trim(),from:$('#from').value.trim(),msg:$('#msg').value.trim()};
 const lines=seasonOf(v).wishes||wishes;
 if(!v.msg)v.msg=lines[greeting%lines.length][+v.en];
 return v;
}
function refreshPreview(){
 $('#manual').hidden=true;
 window.paintPostcard($('#preview'),draftArt,infoNow());
}
function editor(v){
 const season=seasonOf(v);
 $('#compose h2').textContent=t('写一封'+season.zh+'贺卡','Your '+season.en+' card');
 $('#to').maxLength=$('#from').maxLength=season.edition?42:16;
 $('#msg').maxLength=season.edition?450:64;
 $('#another').hidden=season.wishes?.length===1;
 composition=v;draftArt=paint(canvas(1200),v);$('#to').value=v.to;$('#msg').value=v.msg;$('#from').value=v.from;
 refreshPreview();show('compose')
}
let draftNote;
function rememberNote(){
 if(!composition||paperThemeFor(composition)!==paperOccasion)return;
 draftNote=infoNow();
 if(window.frameElement&&paperTheme().edition){
  const {to,msg,from}=draftNote;
  parent.postMessage({kind:'paperNote',value:{to,msg,from}},location.origin)
 }
}
popup.addEventListener('close',()=>{if(!$('#compose').hidden&&composition)rememberNote()});
function freshCard(){
 if(phase!=='shown'||busy)return;
 if(!studioStamped){pressPaperSeal();return}
 // Translate built-in suggestions, but keep the author's names and custom text.
 const note=draftNote&&{...draftNote};
 if(note&&note.en!==en){
  const suggestion=paperWishes().find(pair=>pair[+note.en]===note.msg);
  if(suggestion)note.msg=suggestion[+en];
 }
 // Follow a changed illustration only while the suggested wish is untouched.
 const paired=paperTheme().paired;
 if(paired&&(!note||note.auto))greeting=patterns[index].slot;
 const custom=note&&(!paired||!note.auto)?note.msg:'';
 editor({v:1,...current(),seal:1,en,to:note?.to||'',from:note?.from||'',msg:custom||paperWishes()[greeting%paperWishes().length][+en]})
}
function pressPaperSeal(){
 if(phase!=='shown'||studioStamped||busy)return;
 freeze(true);
 const seal=$('#imprint'),handle=document.createElement('div');
 handle.className='lacquer-seal';
 handle.setAttribute('aria-hidden','true');
 handle.innerHTML='<i></i><b></b><em></em>';
 seal.parentElement.append(handle);
 const finish=()=>{
  handle.remove();
  freeze(false);draw();
  if(!receive.open&&!popup.open)freshCard()
 };
 const press=()=>{
  seal.hidden=false;studioStamped=true;snip(.27);
  const r=seal.getBoundingClientRect();
  bits(r.left+r.width/2,r.top+r.height/2,'#bd2015',11)
 };
 if(reduce.matches){press();finish();return}
 setTimeout(press,420);setTimeout(finish,1250)
}
$('#make').onclick=freshCard;
$('#another').onclick=()=>{
 const lines=seasonOf(composition).wishes||wishes;
 const i=lines.findIndex(pair=>pair[+composition.en]===$('#msg').value);
 greeting=(i+1)%lines.length;
 $('#msg').value=lines[greeting][+composition.en];refreshPreview();rememberNote()
};
['to','from','msg'].forEach(id=>$('#'+id).oninput=()=>{refreshPreview();rememberNote()});
function collection(){const items=storage.get('album',[]);return Array.isArray(items)?items.filter(safeData).slice(0,18):[]}
function keep(v){
 const k=encodeCard(v),s=collection().filter(w=>encodeCard(w)!==k);
 if(!storage.set('album',[v,...s].slice(0,18)))toast(t('浏览器无法保存作品，请保留链接','Storage unavailable. Keep the link.'))
}
function album(){
 let shelf=$('#shelf');shelf.replaceChildren();
 let list=collection();
 if(!list.length){
  let d=document.createElement('p');d.textContent=t('还没有贺卡。把剪纸做成贺卡，保存图片或分享后就能在这里找到。','No cards yet. Save or share a card to keep it here.');shelf.append(d);
  button('#shelf','primary',()=>{popup.close();if(phase==='shown')freshCard()}).textContent=phase==='shown'?(studioStamped?t('写祝福','Add a wish'):t('盖上印章','Stamp card')):t('回到剪纸','Back to paper')
 }
 list.forEach((v,i)=>{
  let box=document.createElement('div'),b=document.createElement('button'),cc=canvas(300);
  title(b,t('打开贺卡','Open card')+' '+(i+1));cc.height=375;
  const sheet=matchFor(v);
  function previewCard(){
   if(!shelf.contains(box))return;
   const art=paint(canvas(600),v),preview=window.paintPostcard(canvas(1200),art,v);cc.getContext('2d').drawImage(preview,0,0,300,375);
   b.disabled=false
  }
  b.append(cc);b.onclick=()=>editor(v);box.append(b);let del=document.createElement('button');del.textContent=t('移除','Remove');box.append(del);
  del.onclick=()=>{ask(t('从作品集移除？','Remove this card?'),t('已发出的链接仍然有效。','Shared links will still work.'),()=>{list.splice(i,1);storage.set('album',list);album()});$('#no').onclick=album};
  shelf.append(box);
  if(sheet?.portrait&&!sheet.print){
   const load=()=>{
    b.disabled=true;
    Portraits.prepare(sheet).then(()=>{previewCard();b.replaceChildren(cc);b.onclick=()=>editor(v)},()=>{
     b.textContent=t('重试','Retry');b.disabled=false;b.onclick=load
    })
   };
   load()
  }else previewCard()
 });
 show('collection')
}
$('#album').onclick=album;
async function copyLink(v){
 const url=urlFor(v);
 try{
  await navigator.clipboard.writeText(url);keep(v);toast(t('已复制，发给朋友就能开信','Link copied. Send it to a friend!'))
 }catch{
  const field=$('#manual');field.hidden=false;field.value=url;field.focus();field.select();field.setSelectionRange(0,url.length);let done=false;
  try{done=document.execCommand('copy')}catch{}
  if(done)field.hidden=true;
  keep(v);toast(done?t('已复制贺卡链接','Card link copied'):t('请长按选中的链接，复制后发送','Touch and hold the selected link to copy'))
 }
}
$('#copy').onclick=()=>copyLink(infoNow());
$('#share').onclick=async()=>{
 const v=infoNow(),url=urlFor(v);
 if(navigator.share){
  try{await navigator.share({title:t('给你的'+seasonOf(v).zh+'剪纸贺卡','Your '+seasonOf(v).en+' card'),url});keep(v);return}
  catch(e){if(e.name==='AbortError')return}
 }
 copyLink(v);
};
function download(cc){
 cc.toBlob(blob=>{
 if(!blob){toast(t('图片暂时无法生成，请稍后再试','Please try saving again'));return}
 const url=URL.createObjectURL(blob);
 const touch=navigator.maxTouchPoints>0;
 $('#cardfile').src=url;$('#pngDownload').href=url;
 const theme=cc===gift?seasonOf(received):cc===$('#preview')?seasonOf(composition):paperTheme();
 $('#cardfile').alt=theme.greeting[+en];
 $('#pngDownload').download='PaperBloom-'+theme.year+'.png';
 $('#saving').textContent=touch?t('长按图片保存到相册','Touch and hold to save this image'):t('也可以右键点击图片，选择「图片另存为」','You can also right-click the image to save it.');
 const box=$('#imagebox');if(!box.open)box.showModal();
 box.onclose=()=>{setTimeout(()=>URL.revokeObjectURL(url),30000)};
 },'image/png');
}
$('#save').onclick=()=>{keep(infoNow());download($('#preview'))};
const gift=$('#gift'),giftArea=$('#giftArea'),turn=$('#turnGift'),mat=$('#cardMat'),actions=$('#lastActions');
let giftSession=null,giftArt=null,stageReady=false,finishTimer=0;
const readNote=$('#readNote'),noteSheet=$('#noteSheet');
readNote.onclick=()=>{
 if(!stageReady||!received)return;
 const {en,to,msg,from}=received;
 $('#noteSubject').textContent=seasonOf(received).greeting[+en];
 $('#noteSheet b').textContent=to?(en?'To ':'致 ')+to:'';
 $('#noteSheet p').textContent=msg;
 $('#noteSheet em').textContent=from?(en?'From ':'')+from:'';
 noteSheet.showModal();noteSheet.scrollTop=0
};
function clearGift(){
 if(noteSheet.open)noteSheet.close();
 readNote.hidden=true;
 clearTimeout(openTimer);clearTimeout(finishTimer);giftSession?.destroy();giftSession=null;
 giftArea.classList.remove('petal-arrival','turning-leaf');
 mat.classList.remove('unsealed','turning','reveal','complete','watching');
 mat.querySelector('.wish-ink')?.remove();mat.style.removeProperty('--ink-floor');
 giftArea.removeAttribute('style');giftArea.removeAttribute('aria-label');
 giftArea.tabIndex=-1;giftArea.setAttribute('aria-hidden','true');
 $('#giftStill').getContext('2d').clearRect(0,0,1200,1200);
 $('#giftLeaf').getContext('2d').clearRect(0,0,1200,1200);
 gift.hidden=true;gift.removeAttribute('aria-label');gift.getContext('2d').clearRect(0,0,1200,1500);
 giftArt=null;stageReady=false;turn.hidden=true;actions.hidden=true;turn.disabled=false;
}
function openEnvelope(v,test){
 clearGift();received=v;isTest=test;
 const sheet=matchFor(v),season=seasonOf(v);
 if(!test){
  calendarFront=v.front===1;
  setPaperTheme(paperThemeFor(v));
  const chosen=v.v===2?v.i:v.b;
  index=activeSheet(season,chosen);
  color=season.edition?v.c:patterns[index].color??0;
  en=v.en;localize();controls();draw();newLanguage()
 }
 const jacket=$('#jacket'),regional=$('#worldJacket');
 const hasDie=v.front===1;
 jacket.hidden=hasDie||!season.paired||!sheet?.cover;
 if(!jacket.hidden){jacket.src=sheet.cover;jacket.alt=sheet.title[v.en?0:1]}
 else jacket.removeAttribute('src');
 // Older regional mail used the painted jacket. Its original design is
 // determined by the sending calendar, independently of today's edition.
 const printed=season.item;
 const view=season.landmarks&&season.views[sheet?.id];
 regional.hidden=!hasDie&&!printed&&!view;
 regional.replaceChildren();
 regional.classList.toggle('travel-jacket',!!view);
 regional.classList.toggle('cut-jacket',hasDie&&!view);
 if(hasDie&&!view){
  regional.append(paint(canvas(600),v))
 }else if(view){
  // The seal and paper use the same plate, color and city as the sender.
  const [cell,city,local]=view;
  const miniature=paper(canvas(500),v,true);
  const label=document.createElement('span');
  label.textContent=v.en?city:local;
  regional.style.setProperty('--paper-x',1.4+48.6*(cell%3)+'%');
  regional.style.setProperty('--paper-y',1+32.66*Math.floor(cell/3)+'%');
  regional.append(miniature,label)
 }else if(printed){
  regional.lang=v.en?'en':'zh';
  const key=WorldCards.originalScene(printed);
  regional.append(WorldCards.cover(printed,printed.name[v.en?0:1],key))
 }
 $('#opening h2').textContent=t('轻触花印，拆开这封信','Tap the seal to open your letter');
 opening.hidden=false;opened.hidden=true;opening.classList.remove('tearing');
 $('#back').hidden=!test;
 $('#envname').textContent=v.to?(v.en?'To '+v.to:'致 '+v.to):(v.en?'For you':'给你的一封信');
 title($('#envelope'),t('打开'+season.zh+'贺卡','Open '+season.en+' card'));
 label($('#reply'),test?'undo':'cut',test?t('返回编辑','Edit card'):t('我也剪一张','Make my own'));
 if(!receive.open)receive.showModal();
 $('#envelope').focus({preventScroll:true})
}
function giftStep({left,total,no,arc}){
 const lang=received.en,buttonText=Leaf.labelStep(left,total,lang);
 const cue=Leaf.direction(arc,lang);
 label(turn,'fold',buttonText);
 $('#foldHeading b').textContent=lang?(left===total?'A paper surprise':'One fold closer'):(left===total?'一纸心意':left===1?'还差一折':'再开一折');
 $('#giftPrompt p').textContent=lang?cue+' or tap the paper':cue+'，或轻点纸面';
 $('#petalSteps').replaceChildren();
 for(let i=1;i<=total;i++){
  const step=document.createElement('i');
  step.className=i===no?'here':i<no?'past':'';
  $('#petalSteps').append(step)
 }
 $('#petalSteps').setAttribute('aria-label',lang?'Fold '+no+' of '+total:'第 '+no+' 折，共 '+total+' 折');
 title(giftArea,buttonText);
 $('#pullDot').style.setProperty('--cue',(arc-180)+'deg');
 mat.classList.remove('turning');
 turn.disabled=false;
 giftArea.tabIndex=0;
 giftArea.removeAttribute('aria-hidden');
}
function giftFinal(){
 if(!receive.open||!giftArt)return;
 turn.hidden=true;giftArea.tabIndex=-1;giftArea.setAttribute('aria-hidden','true');
 // Only after the final hinge is fully open do we paint any of the wish or signature.
 window.paintPostcard(gift,giftArt,received);
 const [x,y,size]=gift.dataset.artBox.split(',').map(Number);
 const scaled=size/view(360)[2],offset=(size-scaled)/2;
 giftArea.style.width=scaled/12+'%';
 giftArea.style.left=(x+offset)/12+'%';
 giftArea.style.top=(y+offset)/15+'%';
 // Let the salutation settle first. Float just the recipient's message and
 // signature upward from the paper, leaving both the design and frame in place.
 const ink=document.createElement('canvas'),start=Math.ceil(y+size+6);
 ink.className='wish-ink';ink.setAttribute('aria-hidden','true');
 ink.width=946;ink.height=1500-start;
 ink.getContext('2d').drawImage(gift,127,start,946,ink.height,0,0,946,ink.height);
 ink.style.top=start/15+'%';ink.style.height=ink.height/15+'%';
 mat.style.setProperty('--ink-floor',ink.height/15+'%');
 mat.append(ink);
 mat.classList.add('reveal');
 gift.hidden=false;
 finishTimer=setTimeout(()=>{
  if(!receive.open)return;
  gift.setAttribute('aria-label',[received.to,received.msg,received.from].filter(Boolean).join(' · '));
  mat.classList.add('complete');ink.remove();stageReady=true;
  actions.hidden=false;
  readNote.hidden=!(seasonOf(received).edition&&(received.msg.length>94||received.to.length>16||received.from.length>16||received.msg.includes('\n')));
  $('#reply').focus({preventScroll:true})
 },reduce.matches?0:2570)
}
function unwrap(){
 if(!receive.open)return;
 opening.hidden=true;opened.hidden=false;turn.hidden=false;
 mat.classList.add('unsealed');
 const seq=Leaf.layers(Leaf.sidesOf(received));
 giftSession=Leaf.create({
  stage:giftArea,holder:$('#giftBoard'),still:$('#giftStill'),flipping:$('#giftLeaf'),source:giftArt,
  steps:seq,level:seq.length-1,host:receive,color:colors[received.c],design:received,
  lift(){
   mat.classList.add('watching');turn.hidden=true;
   giftArea.tabIndex=-1;giftArea.setAttribute('aria-hidden','true')
  },
  before(){turn.disabled=true;mat.classList.add('turning')},
  change:giftStep,final:giftFinal
 });
 turn.focus({preventScroll:true});
}
$('#try').onclick=()=>openEnvelope(infoNow(),true);
$('#back').onclick=()=>receive.close();
$('#envelope').onclick=async()=>{
 if(opening.classList.contains('tearing'))return;
 const v=received,sheet=matchFor(v);
 if(sheet?.portrait&&!sheet.print){
  $('#opening h2').textContent=t('正在准备剪纸…','Preparing your paper cut…');
  try{await Portraits.prepare(sheet)}catch{
   $('#opening h2').textContent=t('图案加载失败，轻触重试','Pattern unavailable. Tap to retry.');return
  }
  if(v!==received||!receive.open||opening.classList.contains('tearing'))return
 }
 opening.classList.add('tearing');snip(.12);noise(.67);
 window.paintStationery($('#stationery'),received);giftArt=paint(canvas(1200),received);
 openTimer=setTimeout(unwrap,reduce.matches?0:690)
};
$('#again').onclick=()=>{if(stageReady)openEnvelope(received,isTest)};
$('#get').onclick=()=>{if(stageReady)download(gift)};
turn.onclick=()=>giftSession?.open();
turn.onkeydown=e=>{if(e.repeat)e.preventDefault()};
giftArea.addEventListener('pointerdown',e=>{
 if(giftSession?.grab(e)){e.preventDefault();giftArea.setPointerCapture(e.pointerId)}
});
giftArea.addEventListener('pointermove',e=>giftSession?.move(e));
for(const evt of ['pointerup','lostpointercapture','pointercancel'])giftArea.addEventListener(evt,e=>giftSession?.release(e));
giftArea.onkeydown=e=>{
 if(e.key==='Enter'||e.code==='Space'){e.preventDefault();if(!e.repeat)giftSession?.open()}
};
giftArea.onclick=e=>{if(e.detail===0)giftSession?.open()};
receive.addEventListener('close',()=>{
 if(receive.open)return;
 clearGift();
 if(!isTest&&location.hash.startsWith('#gift='))history.replaceState(null,'',location.pathname+location.search);
});
$('#reply').onclick=()=>{
 if(!stageReady)return;
 if(!isTest){
  // A sender preview is not an incoming letter. Keep the original direction.
  if(!new URLSearchParams(location.hash.slice(1)).has('sample')){
   draftNote={en,to:received.from,from:received.to,msg:defaultPaperWish(),auto:true}
  }
  resetStudio();
 }
 receive.close()
};
function parseGift(){
 if(!location.hash.startsWith('#gift=')){
  if(receive.open&&!isTest)receive.close();
  return
 }
 try{
  const item=decodeCard(location.hash.slice(6));
  if($('#imagebox').open)$('#imagebox').close();
  if(popup.open)popup.close();
  openEnvelope(item,false)
 }catch{toast(t('链接不完整，请让朋友重新发送完整链接','Incomplete link. Ask for the full card link.'))}
}
parseGift();window.addEventListener('hashchange',parseGift);
