import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {build,createServer} from 'vite';
await build();
const server=await createServer({server:{middlewareMode:true},appType:'custom'});
try{
 const {render,projects}=await server.ssrLoadModule('/prerender.jsx');
 const template=await readFile('dist/index.html','utf8');
 for(const p of [null,{page:'Projects',name:'Projects'},{page:'Skills',name:'Skills'},...projects]){
   const dir=p?.page?'dist/'+p.page.toLowerCase():p?'dist/projects/'+p.slug:'dist';await mkdir(dir,{recursive:true});
   const html=template.replace('<!--portfolio-->',()=>render(p)).replace('<title>Monojoy Dey · Software developer</title>',p?'<title>'+p.name+' · Monojoy Dey</title>':'<title>Monojoy Dey · Software developer</title>');
   await writeFile(dir+'/index.html',html);
 }
}finally{await server.close()}


