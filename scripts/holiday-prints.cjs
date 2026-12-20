// Optional print layout export. Run from the repo root with Playwright and Chromium installed.
// The website uses the checked-in WebP prints, no browser required at build time.
const fs=require("node:fs");
const {chromium}=require("playwright");
const prints=[
 [97,'Homeward','CHRISTMAS EVE','#862331'],
 [102,'Moonlight','WINTER WISHES','#213654'],
 [103,'Woodland','SILENT NIGHT','#214d40'],
 [106,'Evergreen','PEACE ON EARTH','#254933'],
 [63,'Dear Santa','LETTERS TO LAPLAND','#982839'],
 [64,'Jingle Bells','SLEIGH TEAM','#194938'],
 [65,'Sweet Noel','THE COOKIE SHOP','#933521'],
 [143,'Ahoy!','CHRISTMAS PIRATE','#233955'],
 [144,'Snow Bunny','CHRISTMAS CREW','#842951'],
 [148,'Midnight','A ZOMBIE CHRISTMAS','#113839']
];
const data=(file,type)=>'data:'+type+';base64,'+fs.readFileSync('src/'+file).toString('base64');
const page=`<!doctype html><style>@font-face{font-family:Script;src:url(${data('fonts/great-vibes.ttf','font/ttf')})}</style>
<body><canvas width="750" height="1000"></canvas><script>
const sources=${JSON.stringify(prints.map(([id])=>data('art/'+id+'.webp','image/webp')))};
window.onload=async()=>{
 const canvas=document.querySelector('canvas'), c=canvas.getContext('2d');
 await document.fonts.load('120px Script');
 for(const [i,[id,title,sub,ink]] of ${JSON.stringify(prints)}.entries()){
  const img=new Image(); img.src=sources[i]; await img.decode();
  c.fillStyle=ink; c.fillRect(0,0,750,1000);
  c.strokeStyle='#ffdb91';c.lineWidth=3;c.strokeRect(16,16,718,968);
  c.fillStyle='#fff6dc';c.fillRect(32,32,686,936);
  c.fillStyle=ink;c.textAlign='center';
  c.font='bold 25px Georgia';c.fillText('✦    N O R T H   P O L E   P O S T    ✦',375,94);
  c.font='139px Script';c.fillText(title,368,231,595);
  const h=586,w=h*img.width/img.height;
  c.globalCompositeOperation='multiply';
  c.drawImage(img,(750-w)/2,279,w,h);
  c.globalCompositeOperation='source-over';
  c.font='bold 29px Georgia';c.fillText(sub.split('').join(' '),375,927,594);
  for(const x of [69,681])for(const y of [78,912])c.fillText('✦',x,y+10);
  c.strokeStyle='#ba8640';c.lineWidth=2;c.strokeRect(44,44,662,912);
  const output=document.createElement('output');output.textContent=canvas.toDataURL('image/webp',.93).split(',')[1];document.body.append(output);
 }
};
</script>`;
async function exportCards(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium'});
 try{
  const tab=await browser.newPage();
  await tab.setContent(page);
  await tab.locator('output').nth(prints.length-1).waitFor({state:'attached'});
  const files=await tab.locator('output').allTextContents();
  files.forEach((data,i)=>fs.writeFileSync('src/art/'+(151+i)+'.webp',Buffer.from(data,'base64')));
 }finally{await browser.close()}
}
exportCards();
