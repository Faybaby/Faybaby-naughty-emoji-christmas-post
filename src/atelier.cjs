'use strict';
// Static destinations for the two hands-on activities. A visitor’s artwork
// lives exclusively in the fragment, so each collection has one canonical.
const vm=require('node:vm');
const fs=require('node:fs');
const {paperHeader,paperFooter}=require('./site-frame.cjs');
const {ui:{boot,studio}}=require('./spring.cjs');
const origin='https://animatedxmascards.com';
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
function build(output,{themedPage,read,writeHash}){
 const activities=[require('./window/view.cjs'),require('./landmarks/view.cjs')];
 const base=writeHash('atelier','css',read('atelier.css'));
 return activities.map(activity=>{
  const {path,title,description,slug,images,type,content,extra={},dialog=studio}=activity;
  const url=origin+path;
  const js=activity.script(read);
  new vm.Script(js);
  const css=writeHash(slug,'css',read(slug+'/style.css')+(slug==='window'?fs.readFileSync('public/spring-paper/studio/sheep.css','utf8'):''));
  const script=writeHash(slug,'js',js);
  const photo=origin+images[0],name=escape(title),intro=escape(description);
  const graph={'@context':'https://schema.org','@graph':[
   {'@type':'WebPage','@id':url+'#page',name:title,url,description,image:photo,mainEntity:{'@id':url+'#activity'},
    breadcrumb:{'@id':url+'#crumbs'},inLanguage:['en-US','zh-Hans'],dateModified:'2027-01-02'},
   {'@type':'BreadcrumbList','@id':url+'#crumbs',itemListElement:[['Home','/'],[title,path]].map(([name,href],i)=>({'@type':'ListItem',position:i+1,name,item:origin+href}))},
   {'@type':type,'@id':url+'#activity',url,name:title,description,image:photo,inLanguage:['en-US','zh-Hans'],
    isAccessibleForFree:true,operatingSystem:'Web browser',offers:{'@type':'Offer',price:'0',priceCurrency:'USD'},...extra}
  ]};
  const html=`<!doctype html><html lang="en-US" data-xmas-theme="day"><head><meta charset="utf-8">
   <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
   <meta name="theme-color" data-mast-color content="#faf7ee">
   <title>${name}</title><meta name="description" content="${intro}"><link rel="canonical" href="${url}">
   <meta property="og:type" content="website"><meta property="og:title" content="${name}">
   <meta property="og:url" content="${url}"><meta property="og:description" content="${intro}">
   <meta property="og:image" content="${photo}"><meta name="twitter:card" content="summary_large_image">
   <script type="application/ld+json">${JSON.stringify(graph).replaceAll('<','\\u003c')}</script>
   ${boot}<link rel="stylesheet" href="${base}"><link rel="stylesheet" href="${css}">
  </head><body data-page="${slug}">${paperHeader(path)}
  <main class="atelier">${content()}</main>${paperFooter()}${dialog}
  <script defer src="${script}"></script></body></html>`;
  fs.mkdirSync(output+path.slice(1),{recursive:true});
  fs.writeFileSync(output+path.slice(1)+'index.html',themedPage(html));
  return {path,title,images,lastmod:'2027-01-02'}
 })
}
module.exports={build};
