// Run from the repository root with Node.js 18 or later. No network or package install needed.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const output='dist/';
const read=file=>fs.readFileSync('src/'+file,'utf8');
const asBase64=file=>fs.readFileSync('src/'+file).toString('base64');
fs.mkdirSync(output+'art',{recursive:true});
const template=read('index.html')
 .replace(/<script src="([\w./-]+)"><\/script>/g,(_,file)=>{
  const script=read(file)
   .replace('/* @embed readings.json */{}',()=>read('readings.json').trim())
   .replace('/* @embed pencils.js */\n',()=>read('pencils.js'));
  return '<script>'+script+'</script>';
 })
 .replace(/fonts\/[\w-]+\.ttf/g,file=>'data:font/woff2;base64,'+asBase64(file));
const assets=new Set();
const raw=template.replace(/art\/\d+\.webp/g,file=>{
 assets.add(file);
 fs.copyFileSync('src/'+file,output+file);
 return 'data:image/webp;base64,'+asBase64(file);
});
assert.equal(assets.size,53);
assert(!raw.includes('/* @embed'));
fs.writeFileSync('index.html',raw);
fs.writeFileSync(output+'card-source.txt',raw);
// The online build fetches its portable card file only when requested.
let site=template;
site=site.replace("const originalDocument='<!DOCTYPE html>\\n'+document.documentElement.outerHTML;",'let originalDocument=null;');
assert(site.includes('let originalDocument=null;'));
site=site.replace('function shareCard(offline){','async function shareCard(offline){');
site=site.replace(' const html=originalDocument.replace(',` const payload=encodePayload(cardData());
 if(!originalDocument){
   try{
    const control=document.querySelector('.offlineGift');
    if(control){control.disabled=true;control.textContent='Preparing…'}
    const response=await fetch('card-source.txt',{credentials:'same-origin'});
    if(!response.ok)throw new Error('Unavailable');
    const source=await response.text();
    if(!source.startsWith('<!DOCTYPE html>')||!source.includes('<meta name="gift" content="">'))throw new Error('Invalid template');
    originalDocument=source;
   }catch(e){showToast('Could not load the card file. Check your connection and try again.');return}
   finally{const control=document.querySelector('.offlineGift');if(control){control.disabled=false;control.textContent='Save card file'}}
 }
 const html=originalDocument.replace(`).replace(`content="'+encodePayload(cardData())+'">`,`content="'+payload+'">`);
assert(site.includes('const payload=encodePayload(cardData());'));
assert(site.includes(`content="'+payload+'">`));
const originalCovers=JSON.parse(raw.match(/const covers=(\[.*?\]);/)[1]);
const hostedCovers=JSON.parse(site.match(/const covers=(\[.*?\]);/)[1]);
assert.equal(hostedCovers.length,20);
assert.equal(new Set(originalCovers).size,20);
for(const [i,src] of hostedCovers.entries()){
 assert.equal('data:image/webp;base64,'+fs.readFileSync(output+src).toString('base64'),originalCovers[i]);
}
for(const match of site.matchAll(/<script(?:\s.*?)?>([\s\S]*?)<\/script>/g))new vm.Script(match[1]);
fs.writeFileSync(output+'index.html',site);
console.log('Site with',assets.size,'lazy-loaded local illustrations, full downloadable template and',site.length,'character entry file.');
