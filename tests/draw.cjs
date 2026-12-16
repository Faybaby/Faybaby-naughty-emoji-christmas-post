const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
function portion(start,end){
 const a=html.indexOf(start),b=html.indexOf(end,a+1);
 assert(a>=0&&b>a,start);return html.slice(a,b)
}
const body=portion('const postmarkCount=18','function textToEmojis(')+portion('function cardData(){','function getCurrentCardUrl()')+
 'function restore(decoded){'+portion('state.unwrapData=decoded;','manualLayout=decoded.auto')+'}';

// Each complete shuffle must contain every value exactly once. Check the seam too.
function shuffled(label,size,previous){
 const seen=new Set();
 return value=>{
   assert(Number.isInteger(value)&&value>=0&&value<size,label+' outside range');
   assert.notEqual(value,previous,label+' repeated on consecutive draws');
   assert(!seen.has(value),label+' repeated before the bag was empty');
   seen.add(value);previous=value;
   if(seen.size===size)seen.clear();
 };
}

for(const mode of ['random','alwaysFirst','alwaysLast']){
 const state={role:'bestie',message:'Hello',sender:'Santa',emojis:['🎁']};
 const dataset={};
 const script=vm.createContext({document:{body:{dataset}},state,ROLE_KEYS:['bestie'],ROLES:{bestie:{defaultSign:'Santa'}},
   wide:false,manualLayout:null,scratchMode:false,design:7,cardStyle:'editorial',selection:0,
   TextDecoder,TextEncoder,atob,btoa});
 if(mode!=='random')vm.runInContext('Math.random=()=>'+(mode==='alwaysFirst'?'0':'.9999999999'),script);
 vm.runInContext(body,script);
 const {cardData,encodePayload,decodePayload,drawStationery,restore}=script;
 const saved=(x=cardData())=>decodePayload(encodePayload(x));
 const checkStamp=shuffled('stamp',18,state.postmark);
 const checkCover=shuffled('cover',24,state.coverIndex);
 const family=n=>n<20?n%10:10+Math.floor((n-20)/2);
 assert.equal(script.pairedIllustration(22),26);
 assert.equal(script.pairedIllustration(23),27);
 for(let n=0;n<22;n++)assert.equal(script.pairedIllustration(n),null);
 const checkFamily=shuffled('cover family',12,family(state.coverIndex));
 function checkDraw(previous,expectedClassic){
   const {classic,coverIndex,postmark}=state;
   assert.equal(typeof classic,'boolean');
   if(expectedClassic!==undefined)assert.equal(classic,expectedClassic);
   assert.equal(dataset.postmark,String(postmark));
   assert.equal(dataset.coverIndex,String(coverIndex));
   checkStamp(postmark);
   if(classic)assert.equal(coverIndex,previous,'solid cover advanced the illustration');
   else {checkFamily(family(coverIndex));checkCover(coverIndex)}
 }
 function drawWithRoll(roll,expectedClassic){
   const previous=state.coverIndex;
   drawStationery(roll);
   checkDraw(previous,expectedClassic);
   const data=saved();
   for(const key of ['classic','postmark','coverIndex'])assert.equal(data[key],state[key]);
   assert.deepEqual(saved(),data);
 }
 for(let n=0;n<1800;n++)drawWithRoll(.15,false);

 for(const [coverIndex,deck] of [[22,26],[23,27]]){
   const data=saved({...cardData(),coverIndex,deck,classic:false});
   assert.equal(data.deck,deck);
   assert.equal(data.coverIndex,coverIndex);
   assert.equal(script.pairedIllustration(data.coverIndex),data.deck);
 }

 // Adjacent representable values on each side of 30%, with consecutive solids.
 const mixed=[[0,false],[.3,true],[.8,true],[.29999999999999993,false],[.30000000000000004,true],
              [.99,true],[.5,true],[.125,false],[.4,true],[.9999999999999999,true]];
 for(let n=0;n<180;n++)for(const [roll,classic] of mixed)drawWithRoll(roll,classic);

 // Exercise the unmodified, no-argument entry point independently of injected rolls.
 const total=mode==='random'?100000:180;
 let illustrated=0;
 for(let n=0;n<total;n++){
   const previous=state.coverIndex;
   drawStationery();
   checkDraw(previous,mode==='random'?undefined:mode==='alwaysLast');
   if(!state.classic)illustrated++;
 }
 if(mode==='random'){
   console.log('Random draws:',illustrated,'illustrated,',total-illustrated,'solid');
   assert(Math.abs(illustrated/total-.3)<.01,'illustrated share outside 29–31%');
 }

 for(const [key,size] of Object.entries({postmark:18,coverIndex:24})){
   for(const bad of [null,true,'1',-1,1.5,undefined,{},[],size,1e6])assert.equal(saved({...cardData(),[key]:bad})[key],0);
 }
 for(const classic of [false,true]){
   for(let postmark=0;postmark<18;postmark++){
     for(let coverIndex=0;coverIndex<24;coverIndex++){
       const data=saved({...cardData(),postmark,coverIndex,classic});
       state.classic=!classic;
       restore(data);
       assert.equal(dataset.coverIndex,String(coverIndex));
       assert.equal(dataset.postmark,String(postmark));
       assert.equal(cardData().coverIndex,coverIndex);
       assert.equal(cardData().postmark,postmark);
       assert.equal(state.classic,classic);
       assert.equal(saved().classic,classic);
     }
   }
 }
 for(const classic of [undefined,null,'true',1,{}]){
   state.classic=true;
   restore(saved({...cardData(),classic}));
   assert.equal(state.classic,false,'missing or invalid classic flag');
 }
 console.log(mode,'1800 illustrated + 1800 mixed draws, 864 shares, invalid and missing values passed');
}
