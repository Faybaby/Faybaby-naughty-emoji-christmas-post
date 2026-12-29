'use strict';
const fs=require('fs');
const {seasonalPatterns,paperSeasons}=require('../public/spring-paper/studio/seasonal-patterns.js');
const {paperHeader,paperFooter}=require('./site-frame.cjs');
const route='/easter-cards/',origin='https://animatedxmascards.com',url=origin+route;
const title='Free Animated Easter Cards – Fold, Cut and Send an Easter Wish';
const desc='Make a free interactive Easter card with a paper-cut bunny, decorated egg or spring garden. Add a wish, send a link and let your friend unfold the surprise.';
const motifs=seasonalPatterns.filter(p=>p.theme==='easter');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const t=(en,zh)=>'<span data-cn="'+esc(zh)+'">'+esc(en)+'</span>';

const labels=[['Painted egg','花纹彩蛋','A little Easter surprise','把惊喜藏在彩蛋里'],['Garden bunny','花园兔','Some bunny loves you','小兔给你送去爱'],['Spring garden','春日花园','Fresh little beginnings','又一个温柔的新开始']];
const card=(m,i)=>'<button class="easter-card" data-play="'+m.id+'" data-first aria-label="Fold '+m.en+'"><span class="card-label">'+t('EASTER POST','复活节邮局')+'<b aria-hidden="true">'+m.mark+'</b></span><img src="/spring-paper/seasonal/'+m.slug+'.webp" alt="'+m.en+' paper-cut card" width="600" height="600" '+(i===1?'fetchpriority="high"':'decoding="async"')+'><strong>'+t(...labels[i].slice(0,2))+'</strong><small>'+t(...labels[i].slice(2))+'</small></button>';
const faqs=[
 ['Is this an animated Easter ecard?','这是会动的复活节贺卡吗？','Yes. Your recipient opens the envelope and unfolds the shape one layer at a time before reading your wish.','是的，对方会先拆开信封，再逐层展开剪纸，最后看到祝福。'],
 ['Do I need to print anything?','需要打印吗？','No. Fold and cut directly in your browser; download a PNG if you prefer a still picture.','不用。在浏览器中折剪，也可以保存静态 PNG 图片。'],
 ['Can I send a card by WhatsApp?','可以用 WhatsApp 发送吗？','Yes. Copy the entire card link and paste it into a message. Anyone with the link can open the card.','可以，复制完整链接发给朋友。获得链接的人都可以打开。'],
 ['Is it free?','免费吗？','Yes. No account, purchase or app installation is needed.','免费，无需注册、付费或安装应用。']
];
function build(output,themedPage){
 const pic=origin+'/spring-paper/seasonal/easter-bunny.webp';
 const graph=[{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:origin+'/'},{'@type':'ListItem',position:2,name:'Easter cards',item:url}]},{'@type':'WebPage',url,name:title,description:desc,primaryImageOfPage:{'@type':'ImageObject',url:pic}},{'@type':'WebApplication',name:'Interactive Easter cards',url,applicationCategory:'DesignApplication',operatingSystem:'Web browser',isAccessibleForFree:true,offers:{'@type':'Offer',price:0,priceCurrency:'USD'}},{'@type':'FAQPage',mainEntity:faqs.map(([name,,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}];
 const html=`<!doctype html><html lang="en-US" data-xmas-theme="day"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>${title}</title><meta name="description" content="${desc}"><link rel="canonical" href="${url}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:image" content="${pic}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#e9edda"><meta name="referrer" content="no-referrer"><link rel="stylesheet" href="/spring-paper/paper.css"><link rel="stylesheet" href="/spring-paper/easter.css"><script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph})}</script>${require('./site-theme.cjs').init}<script>if(/^#(gift=|start)/.test(location.hash))document.documentElement.classList.add("opening")</script><script defer src="/spring-paper/paper.js"></script></head>
 <body data-page="easter">${paperHeader(route)}
 <main class="easter-main"><section class="easter-hero shell"><div class="easter-copy"><p class="easter-kicker">${t('A little parcel of spring','一封春日来信')}</p><h1>${t('Free Animated','免费动态')}<em>${t('Easter Cards','复活节贺卡')}</em></h1><p>${t('Hide a happy little wish in a patterned egg, a garden bunny or a spring bloom. Your friend opens every fold to find it.','把一句祝福藏在彩蛋、小兔或春日花园里，让朋友亲手逐折打开。')}</p><div class="actions"><button class="easter-primary" data-play="18" data-first><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="m8 8 12 12M8 16 20 4"/></svg>${t('Make an Easter card','制作复活节贺卡')}</button><button class="easter-secondary" data-sample="17">${t('Open a sample','拆开一张样卡')}</button></div><small>${t('Free · No sign-up · Opens on any phone','免费 · 无需注册 · 手机即可拆卡')}</small></div>
 <div class="easter-art"><div class="easter-fan">${motifs.map(card).join('')}</div><p>${t('Pick a design to fold & cut','点选喜欢的纸样，开始折剪')}</p></div></section>
 <section class="shell easter-wishes" id="occasion-wishes"><h2>${t('Little wishes for Easter','复活节小祝福')}</h2><p>${t('Choose a message now and make it your own after the last fold.','先挑一句喜欢的祝福，展开后还可以修改。')}</p><div class="easter-wish-grid">${paperSeasons.easter.wishes.map(([zh,en],i)=>`<article class="wish"><span class="wish-ornament" aria-hidden="true">${['✿','○','♡'][i]}</span><p lang="en">${esc(en)}</p><p lang="zh-CN" hidden>${esc(zh)}</p><button data-msg="${i}-en" class="wish-link">${t('Use this wish','使用英文祝福')}</button><button data-msg="${i}-zh" class="wish-link chinese">${t('Use Chinese','使用中文祝福')}</button></article>`).join('')}</div></section>
 <section class="shell easter-faq"><h2>${t('Before you send','寄出之前')}</h2>${faqs.map(([q,c,a,b])=>'<details><summary>'+t(q,c)+'</summary><p>'+t(a,b)+'</p></details>').join('')}</section></main>
 ${paperFooter()}
 <dialog id="studio" aria-label="Paper Bloom"><div class="framebar"><button id="return">${t('Back','返回')}</button><span>${t('Easter paper studio','复活节剪纸工坊')}</span><button id="close" aria-label="Close">×</button></div><div id="workspace"></div></dialog></body></html>`;
 const dir=output+'easter-cards/';fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+'index.html',themedPage(html));
 return {path:route,title,images:motifs.map(m=>'/spring-paper/seasonal/'+m.slug+'.webp'),lastmod:'2026-12-28'};
}
module.exports={build,route,title};
