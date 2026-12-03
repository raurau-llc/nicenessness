/** Article coverage requires a direct linked product. Archive references are separate. */
export function buildProductCatalog(manifest, articles, archive) {
  const direct=new Map(), references=new Map();
  const bySlug=new Map(articles.map(a=>[a.slug,a]));
  const add=(map,key,article)=>{
    const existing=map.get(key)??new Map();
    existing.set(article.slug,{slug:article.slug,title:article.title.replaceAll('\n',' ')});
    map.set(key,existing);
  };
  const key=(season,url)=>season+'|'+url;
  for(const a of articles) for(const p of a.products) add(direct,key(p.season,p.url),a);
  for(const section of archive){
    const a=bySlug.get(section.storySlug);
    if(a) for(const link of section.links) add(references,key(link.season,link.url),a);
  }
  return manifest.map(season=>{
    const products=season.products.map(p=>{
      const k=key(season.season,p.url);
      const stories=[...(direct.get(k)?.values()??[])];
      const related=[...(references.get(k)?.values()??[])].filter(a=>!stories.some(b=>a.slug===b.slug));
      return {...p,stories,related};
    });
    return {...season,products,verified:products.filter(p=>p.number).length,covered:products.filter(p=>p.stories.length).length,referenced:products.filter(p=>p.related.length).length};
  });
}

export function normalizeCatalogQuery(text){
  return text.normalize('NFKC').toUpperCase().replace(/[\s.\-]/gu,'');
}
