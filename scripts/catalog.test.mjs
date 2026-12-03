import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildProductCatalog,normalizeCatalogQuery} from '../src/lib/product-catalog.mjs';
const content=name=>JSON.parse(readFileSync(new URL(`../content/${name}.json`,import.meta.url)));
const manifest=content('catalog');
const articles=content('articles.ss27');
const archive=content('ss27-archive');
const seasons=buildProductCatalog(manifest,articles,archive);
test('catalog snapshots contain unique official product links and use exact season lists',()=>{
  const seen=new Set();
  for(const s of seasons){
    assert.match(s.season,/^(SS|AW)\d{2}$/);
    assert.equal(s.url,`https://www.niceness.jp/ja/products-season/${s.season.toLowerCase()}-collection`);
    for(const p of s.products){
      const expected=new RegExp('^https://www\\.niceness\\.jp/(?:ja/|en/)?products/'+p.slug+'$');
      assert.match(p.url,expected);
      assert.match(p.slug,/^[a-z0-9-]+$/);
      assert(!seen.has(p.url),`duplicate product URL: ${p.url}`);
      seen.add(p.url);
      if(p.number!==null)assert.match(p.number,/^NN-[0-9]{4}[A-Z][0-9]{2}$/);
    }
  }
  assert.equal(seasons[0].scope,'published-list-complete');
  assert.equal(seasons[0].products.length,131);
  assert.equal(seasons[0].verified,131);
  assert(seasons[0].products.every(p=>p.model));
  assert.equal(new Set(seasons[0].products.map(p=>p.number)).size,131);
  assert.equal(seasons[0].products.at(-1).slug,'irvine-ss27');
  assert(seasons.slice(1).every(s=>s.scope==='partial'));
});
test('all SS27 article products attach by official URL; archive references are not direct coverage',()=>{
  const s=seasons[0];
  const expected=new Set();
  for(const a of articles) for(const p of a.products){
    const row=s.products.find(x=>x.url===p.url);
    assert(row,`missing ${p.url}`);
    assert.equal(row.number,p.number);
    assert(row.stories.some(x=>x.slug===a.slug));
    expected.add(p.url);
  }
  assert.equal(s.covered,expected.size);
  assert.equal(s.verified,s.products.filter(p=>p.number).length);
  const aw25=seasons.find(s=>s.season==='AW25');
  const aw25Albarn=aw25.products.find(p=>p.model==='ALBARN');
  assert.equal(aw25Albarn.number,'NN-2302T16');
  assert.equal(aw25Albarn.stories.length,0);
  assert.equal(aw25Albarn.related.length,1);
  assert.notEqual(aw25Albarn.number,s.products.find(p=>p.model==='ALBARN').number);
});
test('query treats full-width punctuation and official product punctuation consistently',()=>{
  assert.equal(normalizeCatalogQuery('Ｐ．ＭＡＸＩＭ'),normalizeCatalogQuery('p-maxim'));
  assert.equal(normalizeCatalogQuery('ＮＮ－１２０１Ｔ１９'),normalizeCatalogQuery('nn-1201T19'));
});
