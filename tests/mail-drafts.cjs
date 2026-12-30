'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const api=vm.createContext({Blob,TextEncoder});
for(const file of ['mail-drafts','set-delivery']){
 vm.runInContext(fs.readFileSync('src/'+file+'.js','utf8'),api);
}
const {addressOK,contactsFor,draftURL,makeSetArchive}=api;
const deal=[2,4,6,8,10,12];
const first=contactsFor(deal);
first[0].email='qa+1@example.net';
assert.equal(contactsFor(deal)[0].email,first[0].email);
assert.equal(first[1].email,'');
assert.equal(contactsFor([...deal])[0].email,'','No addresses from a previous set');
const url='https://animatedxmascards.com/c/#card=example_'+'a'.repeat(245)+'=';
for(const bad of ['abc','x@domain','a,..b@foo.net','x@a.b,second@a.b','a;b@c.co','test?bcc=a@b.org',
 'x%0Abcc=a@b.org','a@c.net\r\nBcc: x@c.net','a@-bad.com','a..b@c.co','a+b@d..co','<test@example.com>']){
 assert(!addressOK(bad),bad);
 assert(!draftURL(bad,url));
 assert.throws(()=>makeSetArchive([{email:bad,url,slot:1}]),/Invalid draft/);
}
for(const bad of ['','data:fake','file:///tmp/card',url+'\nTo: b@example.net',undefined]){
 assert(!draftURL(first[0].email,bad));
 assert.throws(()=>makeSetArchive([{email:first[0].email,url:bad,slot:1}]),/Invalid draft/);
}
for(const [occasion,expected] of [['thanks','Thank you!'],['new-year','Happy New Year!'],['','Merry Christmas!']]){
 const mail=new URL(draftURL(first[0].email,url,occasion));
 assert.equal(mail.protocol,'mailto:');
 assert.equal(decodeURIComponent(mail.pathname),first[0].email);
 assert.equal(mail.searchParams.get('subject'),expected);
 assert.equal(mail.searchParams.get('body'),url);
 assert.equal([...mail.searchParams].length,2);
}
assert(draftURL('',url).startsWith('mailto:?'));
assert.equal(draftURL('',url.repeat(10)),'');
const cases=deal.map((id,i)=>({
 email:'guest+'+i+'@example.org',slot:i+1,
 url:'https://animatedxmascards.com/c/#card='+id+'_'+'b'.repeat(25+i)+'='+String(id).repeat(310)+'='
}));
async function verifyArchive(){
 const blob=makeSetArchive(cases);
 assert.equal(blob.type,'application/zip');
 const data=Buffer.from(await blob.arrayBuffer());
 const eocd=data.length-22;
 assert.equal(data.readUInt32LE(eocd),0x06054b50);
 assert.equal(data.readUInt16LE(eocd+10),cases.length);
 let entry=data.readUInt32LE(eocd+16);
 for(const [i,expected] of cases.entries()){
  assert.equal(data.readUInt32LE(entry),0x02014b50);
  const offset=data.readUInt32LE(entry+42);
  assert.equal(data.readUInt32LE(offset),0x04034b50);
  const len=data.readUInt16LE(offset+26);
  assert.equal(data.toString('utf8',offset+30,offset+30+len),'card-0'+(i+1)+'.eml');
  const start=offset+30+len,size=data.readUInt32LE(offset+18);
  const text=data.toString('utf8',start,start+size);
  assert.equal(text.match(/^To: .*$/gm).length,1);
  assert(text.includes('To: '+expected.email+'\r\n'));
  assert(text.startsWith('X-Unsent: 1\r\n'));
  assert(!/^(Bcc|Cc):/mi.test(text));
  const body=text.slice(text.indexOf('\r\n\r\n')+4);
  for(const line of body.split('\r\n'))assert(line.length<=76);
  const decoded=body.replaceAll('=\r\n','').replaceAll('=3D','=');
  assert.equal(decoded.trim().split('\r\n').at(-1),expected.url);
  for(const other of cases)if(other!==expected){
   assert(!text.includes(other.email));
   assert(!decoded.includes(other.url));
  }
  entry+=46+data.readUInt16LE(entry+28);
 }
 assert.equal(entry,eocd);
 console.log('PASS local address isolation, per-occasion mail handoff, six private unsent drafts and exact links.');
}
verifyArchive().catch(err=>{console.error(err);process.exitCode=1;});
