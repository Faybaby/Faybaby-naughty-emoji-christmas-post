const assert=require('node:assert/strict'),fs=require('node:fs');
const pages=require('../src/seo-pages.cjs').pages;
const guides=require('../src/play-guides.cjs').pages;
const get=p=>fs.readFileSync('dist'+p+'index.html','utf8');
const home=get('/');
const id=home.match(/name="google-adsense-account" content="ca-(pub-\d+)"/)?.[1];
assert(id);
assert.equal(fs.readFileSync('dist/ads.txt','utf8').trim(),'google.com, '+id+', DIRECT, f08c47fec0942fa0');
assert(!home.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'),'No ad-serving script before approval');
assert(get('/christmas-cards/').includes('Yes. Send Back starts a new card.'));
for(const {path} of pages){
 const html=get(path);
 assert(html.includes('id="writing-guide"')&&html.includes('/guides/sharing-help/'),path+' editorial help missing');
 assert.equal((html.match(/<h1[ >]/g)||[]).length,1);
}
for(const {path} of guides){
 const html=get(path);assert(html.includes('id="practical-help"'),path+' practical help missing');
 assert(!html.includes('press Open blind box')&&!html.includes('open Draw for someone')&&!html.includes('Open a Blind Box Back'),path+' obsolete UI instructions');
}
assert(get('/about/').includes('Feedback and credits'));
for(const {path} of require('../src/watch-pilot.cjs').videos) assert(/not a live|not your personal card/.test(get(path)));
console.log('Ad-readiness: correct publisher file, no ad-serving script, unique writing help, current guide labels and contextual links verified.');
