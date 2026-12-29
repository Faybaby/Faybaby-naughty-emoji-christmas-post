'use strict';
const fs=require('fs'),vm=require('vm');
const zodiac=require('./spring-zodiac.cjs');
const root='https://animatedxmascards.com',publicRoot='/spring-paper/',P=publicRoot+'print/',S=publicRoot+'studio/',A=publicRoot+'steps/';
const routes=['/chinese-new-year-cards/','/chinese-new-year-crafts/','/chinese-paper-cutting/','/chinese-paper-cutting/templates/'];
const titles=['Free Chinese New Year Cards 2027 – Interactive Paper Cutting Ecards','Easy Chinese New Year Crafts for Kids – Paper Cutting & Printable Templates','Chinese Paper Cutting Online – Fold, Cut & Unfold Your Own Design','Free Chinese Paper Cutting Templates – Printable PDF & SVG Patterns'];
const heads=['Free Chinese New Year Cards','Chinese New Year Crafts for Kids','Chinese Paper Cutting Online','Free Chinese Paper Cutting Templates'];
const zh=['免费春节剪纸贺卡','孩子也能做的春节手工','在线中国剪纸','免费中国剪纸模板'];
const descriptions=['Fold, cut and unfold a traditional Chinese paper design, add your Lunar New Year wishes, and send a free interactive card to friends and family.','Try easy Chinese New Year crafts for kids with printable patterns, age guidance, supplies and step-by-step instructions for families and classrooms.','Play a free Chinese paper cutting game. Trace a pattern or draw your own with 2, 4, 6 or 8 sections, then unfold, save a PNG or make a Lunar New Year card.','Download 14 free Chinese paper cutting patterns as A4 or US Letter PDFs and SVGs. Choose a difficulty, preview the finished design or try it online.'];
const slugs='butterfly plum rabbit lantern happiness koi hearts snow lotus wings goat fu peony window'.split(' ');
const names=['Spring butterfly','Plum blossom','Jade rabbit','Red lantern','Double happiness','Lucky koi','Joined hearts','Snowflake','Lotus flower','Butterfly dance','Year of the Goat','Good fortune · 福','Peony blossom','Window flower'];
const cn='春蝶 梅花 玉兔 红灯笼 双喜 锦鲤 同心 瑞雪 莲花 蝶舞 瑞羊 福字 牡丹 窗花'.split(' ');
const motifs=[['A new chapter for a friend starting over.','送给即将开启新生活的朋友。'],['A winter bloom for someone who kept going.','送给熬过寒冬、依然努力的人。'],['A little companion for a child far from home.','给在远方的小朋友送个小伙伴。'],['Light for a family gathering, even from afar.','为异地家人点亮一盏团圆灯。'],['Two joys together for a couple celebrating a first.','双喜相伴，送给新婚的朋友。'],['Fish and surplus sound alike in Chinese. Wish a household plenty.','鱼与余谐音，祝福一家人年年有余。'],['Two hearts meet across the crease. For a partner.','红心在折痕相遇，送给爱人。'],['A winter keepsake for a classmate.','把冬日的回忆送给同窗。'],['A quiet moment for a teacher or mentor.','一朵清莲，谢师长的耐心指点。'],['Four butterflies lift off together for a reunion.','四只蝴蝶振翅相聚，送给快要团聚的家人。'],['A 2027 zodiac greeting for someone born in a Goat year.','2027 生肖贺礼，送给属羊的亲友。'],['Fú means good fortune. Send it to a new neighbor.','福字寄托好运，送给乔迁的邻居。'],['A peony wishes a flourishing year to a business partner.','牡丹寓意富贵兴旺，祝合作伙伴新年顺遂。'],['Open this lattice like a bright window for your grandparents.','像推开一扇花窗，给长辈拜年。']];
const wishes=[
 ['Family','家人','Save me a seat at the table. I’ll bring the dumplings.','过年给我留个位子，我带饺子回家。'],
 ['Friends','朋友','Here’s to more long walks and late dinners together.','新的一年，想和你多散几次步，多吃几顿夜宵。'],
 ['Colleagues','同事','Happy New Year! Thanks for always making time to help.','新春快乐！谢谢你总愿意腾出时间帮我。'],
 ['Teachers','老师','Thank you for helping me try again. Happy Lunar New Year!','谢谢您让我有勇气再试一次。老师，新春快乐！'],
 ['Business partners','合作伙伴','May our work together flourish in the Year of the Goat.','愿我们羊年合作顺利，携手开花结果。']
];
const e=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const t=(en,zh)=>'<span data-cn="'+e(zh)+'">'+e(en)+'</span>';
const tr=a=>t(...a);
const link=(url,en,zh)=>'<a href="'+url+'">'+t(en,zh)+'</a>';
const img=(url,alt,width=600,height=600,eager=false)=>'<img src="'+url+'" width="'+width+'" height="'+height+'" alt="'+e(alt)+'" '+(eager?'fetchpriority="high"':'loading="lazy"')+' decoding="async">';
const flower=i=>img(P+slugs[i]+'.webp','Unfolded red '+names[i].toLowerCase()+' Chinese paper cut');
const action=(a,b,data,cl='')=>'<button type="button" class="'+cl+'" '+data+'>'+t(a,b)+'</button>';
const small=(i)=>action('Try online','在线试剪','data-play="'+i+'"','play');
const sections=['Cards','Crafts','Cut online','Templates'],labels=['贺卡','手工','剪纸','模板'];
const k=['Online paper cutting','Family workshop','Paper cutting game','Print at home'];
const kzh=['一纸生花 · 春节贺卡','亲子手工','剪纸游戏','在家打印'];
const def=[0,3,0,10];
const goat=slugs.indexOf('goat');
const modified=id=>(id===0||id===2)?'2026-12-29':'2026-12-28';
const title=(en,zh)=>'<h2>'+t(en,zh)+'</h2>';
const faqPairs=[
 [['When is Chinese New Year in 2027?','2027 年春节是哪天？'],['Chinese New Year starts on Saturday, February 6, 2027. January 1 is a separate New Year celebration.','2027 年春节是 2 月 6 日，星期六。元旦是 1 月 1 日。']],
 [['Why a goat on this card?','为什么是羊？'],['The 2027 Chinese zodiac animal is 羊 (yáng), translated as goat, sheep or ram. This Year of the Goat design has curled horns.','2027 年是农历丁未羊年。英语里常用 Goat、Sheep 或 Ram 表示羊。我们的剪纸羊有一对卷角。']],
 [['Is making a card free?','做一张贺卡需要付费吗？'],['Yes. All 14 guided designs, free cutting, printing and card links are free.','全部 14 款引导剪纸、自由剪、打印和贺卡链接都免费。']],
 [['Does it work on a phone?','手机上能玩吗？'],['Yes. Drag from the dot along the dashed line or hold the cut button. Lift your finger to pause. Tap or pull each fold to open it.','可以。从亮点沿虚线拖动，或长按跟剪按钮，松开暂停。展开时可以拖动纸张，也可以轻点。']],
 [['How do I send an interactive card?','怎么送出能动的贺卡？'],['Unfold the last layer, stamp the card, write your message and use Copy card link or Share. Send the entire link. A saved picture is still and cannot unfold.','展开最后一层，盖章、写祝福，再复制贺卡链接或分享。请发送完整链接。保存的静态图片无法逐层展开。']],
 [['Can I print a design?','怎样打印图案？'],['Choose US Letter or A4 on the templates page. Print at actual size. Check that the test line measures one inch before cutting the square.','去模板页选 US Letter 或 A4，按实际尺寸打印。先核对校准线长 1 英寸，再剪出正方形。']],
 [['Do I need an account? Who can see my wish?','需要注册吗？谁能看见祝福？'],['No login is needed to create, open or reply. The link carries the card and its message. Anyone who has it can read them. Leave out private details. Saved cards stay in this browser.','制作、收卡、回赠都不需要登录。内容保存在链接里，拿到链接的人都能阅读，请勿填写敏感信息。作品集只在当前浏览器保存。']]
];
const book=[
 [['Fold the paper','折纸'],['Start with a whole sheet. Pull the left edge to the right, then fold again for a quarter pattern.','从整张纸开始，左边对齐右边。选四折时，再沿横线折一次。']],
 [['Follow the line','沿线剪'],['Pick up the scissors and trace from the dot. Each piece falls away as you finish a cut.','拿起剪刀从亮点沿虚线剪，每剪完一刀，纸屑就会掉下来。']],
 [['Open each fold','逐层展开'],['Pull in the arrow’s direction. The next fold waits for you. Watch the petals open.','顺着箭头一次拉开一层，直到花瓣在手中绽放。']],
 [['Press the seal','盖上印章'],['When the paper settles, press Stamp card to leave your mark.','等花瓣落定，轻点盖章，落下新春印记。']],
 [['Write a wish','写下祝福'],['Add a name, a short wish in either language and your signature. Preview the opening.','写上称呼、中英文祝福和署名。先替朋友拆一次看看。']],
 [['Send the link','送出贺卡'],['Share the complete card link. Your friend opens each layer and can cut a card in return.','把完整链接发给朋友。朋友亲手展开每一折，读完祝福还能回赠一张。']]
];
function steps(){
 return '<section id="steps">'+title('From a red square to a letter','一张红纸，六步成笺')+'<ol class="steps">'+book.map(([a,b],i)=>'<li>'+img(A+['fold','cut','unfold','stamp','wish','envelope'][i]+'.webp','Paper Bloom studio step '+(i+1)+' · '+a[0])+'<div><h3><i>0'+(i+1)+'</i> '+tr(a)+'</h3><p>'+tr(b)+'</p></div></li>').join('')+'</ol></section>'
}
function cards(){
 const list=[9,1,10,11,3,5,12,13,0,6];
 return '<section id="collection">'+title('Choose a paper wish','选一份心意')+'<div class="gallery">'+list.map(i=>'<button class="motif" data-play="'+i+'">'+flower(i)+'<b>'+t(names[i],cn[i])+'</b><span>'+tr(motifs[i])+'</span></button>').join('')+'</div></section>'+
 '<section class="teaser" id="open">'+title('A surprise in every fold','让收卡人亲手打开')+'<p>'+t('The envelope opens first. The wish waits until the wings have flown.','先拆开信封，展开最后一折。等蝶翼飞起又落下，才读到祝福。')+'</p><div class="samples">'+[['Folded','折好'],['Half open','展开一层'],['Revealed','完整贺卡']].map(([a,b],i)=>'<figure>'+img(A+['closed','half','opened'][i]+'.webp','Interactive paper card · '+a,600,750)+'<figcaption>'+t(a,b)+'</figcaption></figure>').join('')+'</div><div class="actions">'+action('Open the butterfly card','亲手拆开蝶舞贺卡','data-sample="9"','red')+action('See the flowers bloom','看花朵逐层绽放','data-sample="1"','cream')+'</div></section>'+
 '<section id="wishes">'+title('Lunar New Year wishes','春节祝福语')+'<p>'+t('Pick a line now. It will be waiting in your card after you stamp it.','选一句祝福，盖章后会自动填入贺卡，你还可以再修改。')+'</p>'+wishes.map(([a,b,u,v],j)=>'<article class="wish"><h3>'+t(a,b)+'</h3><div><p lang="en">'+e(u)+'</p><p lang="zh-CN">'+e(v)+'</p></div><div class="pair">'+action('Use English','选英文','data-msg="'+j+'-en"','cream')+action('Use Chinese','选中文','data-msg="'+j+'-zh"','cream')+'</div></article>').join('')+'</section>'+steps();
}
const diff=['Starter','Intermediate','Detailed'],dzh=['入门','进阶','精细'];
function downloads(i){
 return '<div class="files">'+[['-letter.pdf','US Letter PDF'],['-a4.pdf','A4 PDF'],['.svg','SVG']].map(([ext,label])=>'<a href="'+P+slugs[i]+ext+'" download aria-label="'+names[i]+' '+label+'">'+label+'</a>').join('')+'</div>'
}
function kits(){
 const data={window:{}};for(const f of ['v2-garden','v2-bloom','v2-rabbit','v2-koi','v3-motifs','festival'])vm.runInNewContext(fs.readFileSync('public/spring-paper/studio/'+f+'.js','utf8'),data);
 const {foldGarden:g,foldBloom:b,foldRabbit:r,foldKoi:fish,foldSpecial:x,foldFestival:y}=data.window;
 const catalog=[g[0],b[0],r[0],r[1],g[1],fish,g[2],b[1],...x,...y];
 return '<section id="patterns">'+title('Pick a printable pattern','挑选纸样')+'<div class="filters"><label>'+t('Difficulty','难度')+'<select id="level"><option value="">All · 全部</option>'+diff.map((s,i)=>'<option value="'+i+'">'+s+' · '+dzh[i]+'</option>').join('')+'</select></label><label>'+t('Fold','折法')+'<select id="fold"><option value="">All · 全部</option><option value="2">Half · 两折</option><option value="4">Quarter · 四折</option></select></label><output aria-live="polite">14</output>'+action('Clear','重置','id="clear"')+'</div><div class="kits">'+[10,11,5,3,1,12,0,13,6,8,9,2,4,7].map(i=>{
 const n=[1,6,7,8,9,12,13].includes(i)?4:2,d=[0,0,0,1,2,2,0,2,1,1,1,1,2,1][i],cuts=catalog[i].cuts.length+1;
 return '<article data-n="'+n+'" data-level="'+d+'">'+flower(i)+'<h3>'+t(names[i],cn[i])+'</h3><p>'+t(diff[d]+' · '+(n===2?'Half':'Quarter')+' · '+cuts+' cuts',dzh[d]+' · '+n+' 折 · '+cuts+' 刀')+'</p>'+downloads(i)+small(i)+'</article>'}).join('')+'</div></section><section class="narrow">'+title('How to print a pattern','打印和用纸')+'<p>'+t('Use light paper and select Actual size (100%). Both PDFs give you an 18 cm square. Check the one-inch scale, trim the square and fold on the dashed lines. Keep the marked side visible. Cut the inner shapes first, then the outside. An adult should handle the inner holes.','用薄纸按实际大小打印，两种纸型都能裁出 18 厘米的正方形。核对一英寸校准线，裁下正方形，沿虚线折叠，让剪线朝外。请成人先完成内部镂空，再剪外缘。')+'</p><p>'+t('Use SVG for the full flat outline. On the Fú design, trace the gold character after unfolding. Keep that layer out of the cut.','SVG 提供展开的完整轮廓。福字款在展开后描金，保留金色字层，不要剪掉。')+'</p></section>'
}
function crafts(){
 const list=require('./spring-crafts.json');
 return '<section id="projects">'+title('Choose a project for your table','挑一款适合你的手工')+'<p>'+t('These are our suggested ages and times for paper projects with an adult. Supervise all cutting. Adults should start and cut the inner holes. For younger children, use the online scissors.','年龄和用时是有人陪同的手工建议。所有裁剪均需成人看护，内部镂空请由成人完成。幼儿可用线上剪刀。')+'</p><div class="crafts">'+list.map((c,j)=>'<article><div class="spec">'+flower(c.i)+'<span>'+c.age+' · '+t(c.time,c.time.replace(/min/,'分钟'))+'</span></div><div><h3>'+tr(c.title)+'</h3><p>'+tr(c.use)+'</p><p><b>'+t('Supplies','材料')+'</b> '+tr(c.materials)+'</p><ol>'+c.steps.map(a=>'<li>'+tr(a)+'</li>').join('')+'</ol><p>'+tr(c.safety)+'</p>'+small(c.i)+downloads(c.i)+'</div></article>').join('')+'</div></section>'
}
function tool(){
 return '<section id="symmetry">'+title('Choose your symmetry','选择折法')+'<div class="modes">'+[2,4,6,8].map((x,i)=>'<button data-free="'+x+'"><span class="diagram d'+x+'"></span><b>'+t(x+' sections',x+' 等分')+'</b>'+tr([['One fold for wings and faces.','对折一次，剪翅膀和脸。'],['Two folds for a window flower.','折两次，试试四方窗花。'],['A round sheet for a six-point star.','用圆纸剪六角星。'],['Three folds for a rosette.','折叠三次，做八瓣团花。']][i])+'</button>').join('')+'</div><p>'+t('In DIY mode, draw a shape to remove it, or tap to punch a tiny hole. Undo removes your last cut. Redo restores it. For a connected piece, keep small bridges between openings and avoid cutting all the way across the fold.','选择自由剪，画出要剪掉的区域，或轻点打孔。可撤销和重做。剪口间留一点连接，避免一刀剪断整条折痕。')+'</p><p>'+t('When the paper unfolds, save a transparent PNG or stamp the design to make a card.','作品展开后可保存透明 PNG，也可以盖章做成贺卡。')+'</p>'+
 '<p>'+t('For a guided half fold, try the curled horns in our ','想跟着纸样练习对折？试试卷角小羊，看看')+link(routes[0]+'#zodiac','2027 Year of the Goat pattern and wishes','2027 羊年剪纸和中英文祝福')+t('.','。')+'</p></section>'+steps()
}
function hero(i,featured){
 const intro=[['Fold a red square, cut out a secret pattern and write a wish. Send a free Lunar New Year card your friend opens one fold at a time.','一张红纸，剪出藏起来的花样。写好祝福，免费送给朋友，让对方亲手展开每一折。'],['Eight easy Chinese New Year crafts for families and classrooms. Pick a project by age and time, then print the pattern or use the online scissors.','八款适合家庭与课堂的春节手工。按年龄和时间挑选，打印纸样或用在线剪刀完成。'],['Draw a cut on folded paper and watch it repeat. Start with a guide or try your own pattern. Save the result as a transparent PNG.','在折好的红纸上剪一刀，展开看它如何对称。跟着剪或自由创作，完成后保存透明 PNG。'],['Fourteen original patterns, from a little goat to a layered peony. Each comes with two printable PDFs, a flat SVG and an online version.','从卷角小羊到层层牡丹，14 款原创剪纸。每款提供两种打印 PDF、展开版 SVG 和在线体验。']][i];
 const lead=featured
  ? t('Celebrate the ','2027 年 2 月 6 日，迎来')+link('#zodiac','Year of the Fire Goat','丁未羊年')+t(' on February 6, 2027. Cut a red paper design and send a wish that opens one fold at a time.','。剪一张红纸，藏一句祝福，让朋友一折一折亲手展开。')
  : tr(intro);
 const more=[action('Try a Sample Card','拆一张样卡','data-sample="9"','cream'),link('#projects','Browse crafts','挑选手工'),action('Try free cutting','自由剪','data-free="2"','cream'),link('#patterns','See all 14 patterns','查看全部纸样')][i];
 return '<section id="start" class="hero"><div class="intro"><div class="eyebrow"><i></i>'+t(k[i],kzh[i])+'</div><h1>'+t(heads[i],zh[i])+'</h1><p>'+lead+'</p><div class="actions">'+(i===3?more:'')+action(i===3?'Try online':'Start Cutting',i===3?'在线试剪':'开始剪纸','data-play="'+def[i]+'"',i===3?'cream':'red')+(i===3?'':more)+'</div><small>'+t(i===3?'A4 and US Letter · No login required':'Free to use · No account required',i===3?'A4 与美式信纸 · 无需登录':'免费使用 · 无需注册')+'</small></div>'+
 '<div class="stage">'+img(S+'plum.svg','',400,360,true)+'<button class="desk" data-play="'+def[i]+'" '+(i===0||i===2?'data-first':'')+'><span class="paper">'+(i===3?img(P+'goat.webp','Year of the Goat paper cut on a printed sheet',600,600,true):i===1?img(P+'lantern.webp','Red lantern paper craft',600,600,true):'<span class="redsheet"><svg viewBox="0 0 300 300" aria-hidden="true"><path d="M150 0v300" stroke-dasharray="5 6"/><path d="M48 156Q149 63 251 156l-19-2M251 156l-4-20"/><circle cx="48" cy="156" r="5" fill="#ffeab2"/><circle cx="48" cy="156" r="14" class="pulse"/></svg></span>')+'<span class="tip">'+(i===3||i===1?t('Try this pattern','试剪这个花样'):t('Tap the paper to fold','轻点纸面，对折红纸'))+'</span></span>'+img(S+'shears.svg','',300,160,true)+'</button></div></section>'
}
// The workshop and the seasonal home share controls, never article content.
const prefs='<div class="prefs">'+require('./site-theme.cjs').button+'<button id="lang">简体中文</button></div>';
const boot='<script>try{if(localStorage.getItem("animated-xmas-theme")==="night")delete document.documentElement.dataset.xmasTheme}catch{}if(/^#(gift=|demo-|start)/.test(location.hash))document.documentElement.classList.add("opening")</script><script defer src="'+publicRoot+'paper.js"></script>';
const studio='<dialog id="studio" aria-label="Paper Bloom"><div class="framebar"><button id="return">'+t('← Back','← 返回')+'</button><span>'+t('Paper Bloom','一纸生花')+'</span><button id="close" aria-label="Close">×</button></div><div id="workspace"></div></dialog>';
function article(id){
 const featured=id===0;
 const description=featured?'Make a free Chinese New Year paper-cut card. Find the 2027 Chinese zodiac animal, print a goat pattern and send a wish in English or Chinese.':descriptions[id];
 const questions=featured?[faqPairs[0],...zodiac.questions,...faqPairs.slice(2)]:faqPairs.filter((_,n)=>[1,3,6].includes(n)||n===(id===2?4:5));
 const nav=routes.map((u,j)=>'<a href="'+u+'" '+(id===j?'aria-current="page"':'')+'>'+t(sections[j],labels[j])+'</a>').join('');
 const url=root+routes[id],pic=root+P+slugs[featured?goat:def[id]]+'.webp';
 const graph=[{'@type':'BreadcrumbList','@id':url+'#breadcrumbs',itemListElement:[['Home','/'],...(id===3?[[heads[2],routes[2]]]:[]),[heads[id],routes[id]]].map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:root+path}))},{'@type':'WebPage','@id':url+'#page',url,name:titles[id],description,inLanguage:'en-US',breadcrumb:{'@id':url+'#breadcrumbs'},image:pic,dateModified:modified(id)}];
 if(id===2||id===0)graph.push({'@type':'WebApplication',name:'Paper Bloom',url,applicationCategory:'DesignApplication',operatingSystem:'Web browser',isAccessibleForFree:true,inLanguage:['en-US','zh-Hans'],offers:{'@type':'Offer',price:'0',priceCurrency:'USD'},featureList:['Interactive paper folding','Guided and free cutting','PNG export','Interactive greeting card links']});
 if(id===3)graph.push({'@type':'ItemList',name:heads[id],numberOfItems:14,itemListElement:names.map((name,j)=>({'@type':'ListItem',position:j+1,name,url:root+P+slugs[j]+'-letter.pdf'}))});
 return '<!doctype html><html lang="en-US" data-xmas-theme="day"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>'+e(titles[id])+'</title><meta name="description" content="'+e(description)+'"><link rel="canonical" href="'+url+'"><meta property="og:title" content="'+e(titles[id])+'"><meta property="og:url" content="'+url+'"><meta property="og:type" content="website"><meta property="og:description" content="'+e(description)+'"><meta property="og:image" content="'+pic+'"><meta name="twitter:card" content="summary"><meta name="theme-color" content="#faf2df"><meta name="referrer" content="no-referrer"><link rel="stylesheet" href="'+publicRoot+'paper.css">'+(featured?'<link rel="stylesheet" href="/spring-paper/zodiac.css">':'')+'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':graph})+'</script>'+boot+'</head><body data-page="'+id+'">'+
 '<header><div class="shell"><a class="brand" href="'+routes[0]+'">'+img(S+'mark.svg','',36,36,true)+'Paper Bloom<small lang="zh-CN">剪<br>纸</small></a><nav>'+nav+'</nav>'+prefs+'</div></header>'+
 '<main><div class="shell">'+hero(id,featured)+'</div><div class="below"><div class="shell">'+
 (featured?zodiac.render({t,e,downloads,pattern:goat}):'')+[cards,crafts,tool,kits][id]()+
 '<section class="narrow essay"><p class="eyebrow">剪纸 · Jiǎnzhǐ</p>'+title('Why cut paper for the New Year?','过年为什么剪纸？')+'<p>'+t('In Chinese paper cutting, a single folded sheet can become a repeating shape. A window decoration is called a chuānghuā, literally a “window flower.” Designs differ from region to region and from one occasion to the next. These patterns are original interpretations for our studio.','中国剪纸可以将一张折好的纸变成对称纹样。贴在窗上的剪纸常叫窗花。不同地区和节庆的花样各有特色，这里的纸样都是工坊原创设计。')+'</p>'+
 (featured?'<p>'+t('For a paper window decoration, print the goat at actual size. Keep the center fold intact between cuts so the bell and the two halves stay connected.','想把小羊贴成窗花，可以按实际尺寸打印纸样。下剪时留意折线上的连接处，别把小铃铛和左右两半剪断。')+'</p>'+zodiac.sources(t):
 '<p>'+t('The Year of the Goat begins on ','羊年的第一天是 ')+'<time datetime="2027-02-06">'+t('February 6, 2027','2027 年 2 月 6 日')+'</time>. '+t('Try the curled horns on our goat design or send two fish as a wish for abundance.','可以剪一对卷角，或者用双鱼祝愿年年有余。')+'</p>')+
 '<p class="cite">'+link('https://ich.unesco.org/en/RL/chinese-paper-cutting-00219','UNESCO · Chinese paper-cut','联合国教科文组织 · 中国剪纸')+' · '+link('https://www.si.edu/spotlight/lunar-year-goat','Smithsonian · Year of the Goat','史密森学会 · 羊年')+' · '+link('https://www.metmuseum.org/art/collection/search/754013','The Met · Lotus and fish','大都会艺术博物馆 · 红莲双鱼')+' · '+link('https://www.metmuseum.org/art/collection/search/36161','The Met · Peony','大都会艺术博物馆 · 牡丹')+'</p></section>'+
 '<section class="narrow faq">'+title('Questions before you start','动手前的小问题')+questions.map(([a,b])=>'<details><summary>'+tr(a)+'</summary><p>'+tr(b)+'</p></details>').join('')+'</section>'+
 '<section class="related">'+title('Keep making','继续创作')+'<div>'+routes.map((route,i)=>i===id?'':link(route,heads[i],zh[i])).join('')+'</div>'+action('Back to the studio','回到创作','data-play="'+def[id]+'"','red')+'</section></div></div></main>'+
 '<footer class="shell"><div>'+link('/','Animated Xmas Cards','圣诞贺卡')+' · '+link('/animated-new-year-cards/','New Year cards','元旦贺卡')+' · '+link('/easter-cards/','Easter cards','复活节贺卡')+' · '+link('/lunar-new-year-cards/','Ready-made Lunar New Year cards','生肖贺卡')+'</div><div>'+link('/about/','About','关于我们')+' · '+link('/contact/','Contact','联系')+' · '+link('/privacy/','Privacy','隐私')+' · '+link('/terms/','Terms','条款')+'</div></footer>'+
 studio+'</body></html>'
}
function build(output,themedPage){
 for(let i=0;i<routes.length;i++){const dir=output+routes[i].slice(1);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+'index.html',themedPage(article(i)))}
 return routes.map((path,i)=>({path,images:(i===0?[goat,def[i]]:[def[i]]).map(j=>P+slugs[j]+'.webp'),lastmod:modified(i)}))
}
module.exports={routes,build,titles,heads,descriptions,ui:{t,link,img,prefs,boot,studio}};
