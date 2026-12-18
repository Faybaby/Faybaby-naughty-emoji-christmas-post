const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('src/download-animation.js','utf8');
const {cardVideoProgress:p,cardVideoFormats:f,cardVideoLength:duration}=vm.runInNewContext(source+';({cardVideoProgress,cardVideoFormats,cardVideoLength})');
a.equal(p(0).turn,0);a.equal(p(1340).turn,1);
a.equal(p(1400).sketch,-1);a(p(5900).sketch>4240);
a.equal(p(3000).reveal,0);a.equal(p(6400).reveal,1);a(duration-p(6400).sketch>2000);
a(f({isTypeSupported:t=>t==='video/mp4'||t==='video/webm'})[0]==='video/mp4');
a(f(null).length===0);a.deepEqual([...f({isTypeSupported:t=>t==='video/webm'})],['video/webm']);
for(const file of ['dist/index.html','dist/c/index.html','dist/card-source.txt']){
 const html=require('./hosted.cjs')(file);
 a(html.includes('id="makeCardVideo"')&&html.includes('id="saveCardVideo" download hidden'));
 a(html.includes('canvas.captureStream(30)')&&html.includes('releaseCardVideo();'));
}
console.log('PASS animation timeline, MP4 preference, WebM fallback, and video controls in all delivery modes.');
