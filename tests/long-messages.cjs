const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
for(const htmlFile of ['dist/c/index.html','dist/card-source.txt']){
 const html=fs.readFileSync(htmlFile,'utf8');
 const src=htmlFile.endsWith('.txt')?html:fs.readFileSync('dist'+html.match(/src="(\/assets\/card-3\.[0-9a-f]+\.js)"/)[1],'utf8');
 a(!html.match(/<textarea id="wish-input"[^>]*maxlength=/));
 const codec=src.slice(src.indexOf('const maxPackedCardBytes='),src.indexOf('function textToEmojis('));
 const routes=src.slice(src.indexOf('function getCurrentCardUrl('),src.indexOf('function updateShareLabels('));
 const ctx={TextEncoder,TextDecoder,atob,btoa,ROLE_KEYS:['bestie'],ROLES:{bestie:{defaultSign:'From me'}},sharePresetIds:new Map(),postmarkCount:18,coverCount:61};
 const api=vm.runInNewContext(codec+routes+';({encodePayload,decodePayload,getCurrentCardUrl,readLongCard,needsCardFile})',ctx);
 const text='第一个句子。今天是写信的日子🎄。'.repeat(120)+'\n最后一行也要保留 ✨';
 const card={m:text,k:'bestie',to:'小兔子',e:['🎄','🎁','🌟','🐰','❤️'],foldFormat:'portrait'};
 const raw=api.encodePayload(card);
 a.equal(api.decodePayload(raw).m,text);a.equal(api.decodePayload(raw).foldFormat,'portrait');
 a.equal(api.decodePayload(raw).occasion,undefined);
 for(const occasion of ['thanks','new-year']){
  const parsed=api.decodePayload(api.encodePayload({...card,occasion}));
  a.equal(parsed.occasion,occasion);a.equal(parsed.m,text);a.equal(parsed.foldFormat,'portrait');
 }
 a.equal(api.encodePayload({...card,occasion:'invalid'}),raw);
 a.equal(api.decodePayload(Buffer.from(JSON.stringify({...card,occasion:'invalid'})).toString('base64url')).occasion,undefined);
 a(api.readLongCard(card));a(!api.readLongCard({...card,m:'Merry Christmas'}));
 const massive=Array.from({length:24000},(_,i)=>String.fromCodePoint(0x4e00+i%17000)).join('')+text;
 const big={...card,m:massive};
 a(api.needsCardFile(api.getCurrentCardUrl(big)));
 const bigRaw=api.encodePayload(big);a(bigRaw.length>60000);
 a.equal(api.decodePayload(bigRaw),null);
 a.equal(api.decodePayload(bigRaw,true).m,massive);
 // The live editor also supports emoji-only cards. Reject an empty message
 // if it has no valid emoji, including when the legacy link is opened offline.
 a.equal(api.decodePayload(api.encodePayload({...card,m:''})).m,'');
 for(const e of [[],['not emoji'],['💌','not emoji']]){
  a.equal(api.decodePayload(api.encodePayload({...card,m:'',e})),null);
 }
 for(const id of ['sendPNG','savePictureCard','makeCardVideo','pictureCopyLink'])a(html.includes('id="'+id+'"'));
 const opener=src.slice(src.indexOf("button.className='photoAction'"),src.indexOf('const exportRow='));
 a(opener.includes('popup.showModal()')&&opener.includes('await makePicture(data)'));
 a(!opener.includes('readLongCard(data)'),'wide usage of the share menu must not be suppressed for long text');
 a(src.includes('decodePayload(packed,localFile&&packed===includedCard&&!hashMatch)'));
}
console.log('PASS 350+ character CJK and longer-than-link messages round-trip verbatim; old format is still supported.');
