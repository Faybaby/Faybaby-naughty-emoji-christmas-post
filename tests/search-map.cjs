const a=require('node:assert/strict');
const fs=require('node:fs');
const map=require('../seo/search-map.json');
const {snapshots}=require('../seo/observations.json');
const read=f=>fs.readFileSync(f,'utf8');
const publicUrls=new Set([...read('dist/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,url])=>url));
const mappedUrls=new Set(map.pages.map(p=>map.site+p.path));
a.deepEqual(publicUrls,mappedUrls,'Each sitemap URL needs an internal owner');
a.equal(map.pages.length,mappedUrls.size,'Duplicate page');
a.equal(map.status,'target_unverified','Target map is not observed search data');
const allQueries=new Set();
const pageGraph=new Map();
for(const p of map.pages){
 const self=map.site+p.path;
 const html=read('dist'+p.path+'index.html');
 a(html.includes('rel="canonical" href="'+self+'"'),p.path+' canonical drift');
 a(p.topic&&p.mappings.length,p.path+' has no topic or search mapping');
 pageGraph.set(self,new Set([...html.matchAll(/<a\b[^>]*href="([^"]+)"/gi)].flatMap(([,href])=>{
  try{const u=new URL(href,self);return publicUrls.has(u.origin+u.pathname)?[u.origin+u.pathname]:[]}catch{return []}
 })));
 for(const q of p.mappings){
  const k=q.query.toLowerCase().trim().replace(/\s+/g,' ');
  a(k&&!allQueries.has(k),'Competing target or duplicate: '+k);
  allQueries.add(k);
  a(q.intent&&q.component&&Object.hasOwn(map.sources,q.source),'Missing evidence/provenance: '+k);
  a(!['position','volume','clicks','impressions'].some(key=>Object.hasOwn(q,key)),'Targets cannot carry observed metrics: '+k);
  const {start,end,answer}=q.within;
  const from=html.indexOf(start),to=html.indexOf(end,from+start.length);
  a(from>=0&&to>from,p.path+' '+q.component+' block not found');
  a(html.slice(from,to).includes(answer),p.path+' '+q.component+' is missing the stated answer');
 }
}
const seen=new Set(),frontier=[map.site+'/'];
while(frontier.length){const v=frontier.pop();if(seen.has(v))continue;seen.add(v);frontier.push(...pageGraph.get(v));}
a.deepEqual(seen,publicUrls,'Orphan pages: '+[...publicUrls].filter(u=>!seen.has(u)).join(', '));
for(const item of snapshots){
 a(Number.isFinite(Date.parse(item.checkedAt))&&item.source&&item.evidence);
 if(item.performanceStatus==='processing')a(item.clicks===null&&item.impressions===null&&item.queries.length===0,'Processing metrics must not be imputed');
 if(item.siteIndexReport==='processing')a.equal(item.indexedPageCount,null);
}
a(!fs.existsSync('dist/seo'),'Internal search map must never be public');
console.log('SEO engineering baseline:',mappedUrls.size,'reachable pages,',allQueries.size,'targets, raw HTML answer blocks and honest measurement states verified.');
