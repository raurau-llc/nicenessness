import {readdirSync,readFileSync,existsSync} from 'node:fs';import {join,dirname,resolve} from 'node:path';import assert from 'node:assert/strict';
const root=resolve('dist');function walk(p){return readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(p,e.name)):[join(p,e.name)])}const files=walk(root),html=files.filter(f=>f.endsWith('.html'));let jsonCount=0;for(const file of html){const source=readFileSync(file,'utf8');assert(source.includes('lang="ja"'));assert(/<title>[^<]+<\/title>/.test(source));assert(source.includes('name="description"'));assert(source.includes('name="robots"'));assert(source.includes('非公式'));assert(!/sources\/photos|official-corpus|description_sentences|scan-\w+|\/Users\//.test(source));for(const [,j]of source.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)){JSON.parse(j);jsonCount++;}for(const [,href]of source.matchAll(/(?:href|src)="([^"#]+)"/g)){if(/^(https?:|data:|mailto:|\?)/.test(href))continue;let clean=decodeURIComponent(href.split(/[?#]/)[0]);let target=clean.startsWith('/')?join(root,clean):resolve(dirname(file),clean);if(clean.endsWith('/'))target=join(target,'index.html');assert(existsSync(target),`Broken local link ${href} in ${file}`);}}
const t015=readFileSync(join(root,'stories/long-bill-use-loess-cap/index.html'),'utf8');
assert(t015.includes('<h3>販売店の商品説明</h3>'),'T015 retailer source kind is visible');
assert(t015.includes('<a href="https://www.villagehatshop.com/products/vhs-long-bill-adjustable-baseball-cap" rel="external">VHS Long Bill Adjustable Baseball Cap, Style 222440 ↗</a>'),'T015 Village Hat Shop citation is linked in generated page');
assert(t015.includes('<span class="small">Village Hat Shop</span>'),'T015 retailer publisher is visible');
assert(html.length>=10);assert(existsSync(join(root,'robots.txt')));assert(existsSync(join(root,'sitemap.xml')));console.log(`Built ${html.length} HTML pages; ${jsonCount} valid JSON-LD blocks; local links and data exposure checks passed.`);
const season=JSON.parse(readFileSync('content/articles.ss27.json','utf8'));
const feature=readFileSync(join(root,'ss27/index.html'),'utf8');
assert(readFileSync(join(root,'index.html'),'utf8').includes('href="/ss27/"'),'27SS feature is reachable from the home page');
assert(readFileSync(join(root,'sitemap.xml'),'utf8').includes('/ss27/'),'27SS feature is on the sitemap');
for(const a of season){
 const route='/stories/'+a.slug+'/';
 assert(feature.includes('href="'+route+'"'),'27SS feature links to '+route);
 const story=readFileSync(join(root,route,'index.html'),'utf8');
 assert(story.includes('href="/ss27/"'),'Story links back to 27SS feature');
 assert(!story.includes('cdn.shopify.com')&&!story.includes('images.microcms-assets.io'),'No official photo hotlinks');
 for(const s of a.sources){assert(story.includes(s.url),'Published story cites '+s.title);}
}
console.log('SS27 feature, article links, source links, and no official-photo embeds checked.');

for(const group of JSON.parse(readFileSync('content/ss27-archive.json','utf8'))){
 for(const ref of group.links){
  const escaped=ref.url.replaceAll('&','&amp;');
  assert(feature.includes(escaped),'Missing reference in feature: '+ref.url);
  if(group.storySlug){
    const story=readFileSync(join(root,'stories',group.storySlug,'index.html'),'utf8');
    assert(story.includes(escaped),'Missing reference in related story: '+ref.url);
  }
 }
}
