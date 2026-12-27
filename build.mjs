import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {build,createServer} from 'vite';
import {pages,origin,head} from './seo.mjs';

await build();
const server=await createServer({server:{middlewareMode:true},appType:'custom'});
try {
  const {render}=await server.ssrLoadModule('/prerender.jsx');
  const template=await readFile('dist/index.html','utf8');
  for(const page of pages){
    const dir='dist'+page.path;
    await mkdir(dir,{recursive:true});
    const html=template.replace('<!--portfolio-->',()=>render(page.project || (page.page ? page : null)))
      .replace('<!--seo-->',()=>head(page));
    await writeFile(dir+'index.html',html);
  }
  const urls=pages.map(page=>'  <url><loc>'+origin+page.path+'</loc></url>');
  await writeFile('dist/sitemap.xml', ['<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',...urls,'</urlset>',''].join('\n'));
  await writeFile('dist/robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /monitor\nDisallow: /add-resume\n\nSitemap: '+origin+'/sitemap.xml\n');
} finally {
  await server.close();
}
