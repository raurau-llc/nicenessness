import {readFileSync} from 'node:fs';import assert from 'node:assert/strict';
const read=name=>JSON.parse(readFileSync(new URL('../content/'+name,import.meta.url)));
const core=read('articles.json'), season=read('articles.ss27.json');
const articles=[...core,...season];
const release={articles:[...read('release.v23.json').articles,...read('release.ss27.json').articles]};
const seasonIds=new Set(season.map(a=>a.id));
const seasonSources=new Set(['brand','history','collection','reporting','maker','retailer']);
for (const a of season) {
 assert.equal(a.season,'SS27'); assert(a.tags.includes('SS27'));
 assert(a.sources.every(s=>s.url && seasonSources.has(s.kind)));
 const entry=release.articles.find(r=>r.topicId===a.id);
 assert(entry?.facts.every(f=>f.claim && f.sourceIds.length));
 assert.match(entry.sourceClaimsSha256,/^[a-f0-9]{64}$/);
 assert.match(entry.storySha256,/^[a-f0-9]{64}$/);
}
const ids=new Set(),slugs=new Set();const url=u=>{if(u)assert.equal(new URL(u).protocol,'https:','Sources must use HTTPS');};
for(const a of articles){assert(!ids.has(a.id),'duplicate ID');ids.add(a.id);assert(!slugs.has(a.slug),'duplicate slug');slugs.add(a.slug);assert(/^[a-z0-9-]+$/.test(a.slug));assert(['draft','review','ready'].includes(a.status));for(const k of ['title','deck','opening','closing','bridge','boundary'])assert(typeof a[k]==='string'&&a[k].trim());assert(a.regions.every(r=>r.id&&r.role));assert(a.eras.length);assert(a.tags.length);assert(a.sections.length);assert(a.products.length);assert(a.sources.length);const entry=release.articles.find(x=>x.topicId===a.id);assert(entry,'missing release provenance');if(!seasonIds.has(a.id))assert.equal(entry.sha256,entry.validationSha256);const facts=new Map(entry.facts.map(f=>[f.id,f]));const sources=new Set(a.sources.map(s=>s.id));for(const ref of [...a.opening_refs,...a.bridge_refs,...a.product_refs,...a.sections.flatMap(s=>s.fact_ids),...a.products.flatMap(p=>p.factRefs)]){assert(facts.has(ref),'missing fact');assert(facts.get(ref).sourceIds.every(id=>sources.has(id)),'missing source');}for(const s of a.sources)url(s.url);for(const p of a.products){url(p.url);assert(typeof p.id==='string'&&/^[a-z0-9-]+$/.test(p.id),'missing product id');assert(p.model);if(p.season)assert(typeof p.season==='string')}for(const key of ['publishedAt','modifiedAt'])if(a[key])assert(/^\d{4}-\d{2}-\d{2}$/.test(a[key]));}
const encoded=JSON.stringify(articles);assert(!/sources\/photos|scan-\w+|official-corpus|description_sentences|\/Users\//.test(encoded),'private research identifiers in public content');console.log(`Content validated: ${articles.length} articles, references and public-field boundary`);

const archive=read('ss27-archive.json');
for(const a of archive){
 assert(['same_model','reported','compare'].includes(a.relation));
 assert(a.note.trim()&&a.links.length>=2);
 assert(!a.storySlug || season.some(s=>s.slug===a.storySlug),'Missing season reference story: '+a.storySlug);
 for(const l of a.links) {url(l.url);assert(l.label.trim()&&/^(AW|SS)\d{2}$/.test(l.season));}
 if(a.relation==='same_model')assert(a.links.some(l=>l.season==='SS27')&&a.links.some(l=>l.season!=='SS27'));
}
console.log('Validated '+archive.length+' SS27 archive reference groups.');
