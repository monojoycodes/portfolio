import React,{useEffect} from 'react';
import {featured as ordered,github} from './data.mjs';

const skills=[
 ['Languages',['Java','Python','JavaScript','SQL']],
 ['Backend engineering',['Node.js','Express.js','FastAPI','REST APIs','JWT authentication','RBAC','Middleware']],
 ['Data & machine learning',['MongoDB','ChromaDB','PyTorch','Scikit-learn','Pandas','NumPy','LangChain','SentenceTransformers']],
 ['Frontend',['React','Vite']],
 ['Delivery & testing',['Docker','Git','GitHub Actions','Linux / Bash','Render','Jest','Morgan']]
];
const results={
 'ai-ticket':{label:'Ticket routing',items:[['Background jobs','Inngest'],['Priority & skill suggestions','Gemini'],['Assignment fallback','Admin']] },
 genomedl:{label:'Model evaluation',items:[['Hereditary cancer panel','130 genes'],['Out-of-gene ROC AUC','0.9919'],['Inference framework','PyTorch']]},
 'camp-fire':{label:'Authentication coverage',items:[['Account lifecycle','Register & verify'],['Sessions','Login & refresh'],['Recovery','Reset password']]},
 'rag-assistant':{label:'Evaluation against single-query retrieval',items:[['Retrieval failures','60% reduction'],['Semantic similarity','5.7% improvement']],demo:'https://huggingface.co/spaces/monojoycodes/multi-query-RAG'},
 skyboard:{label:'Deployment & performance',items:[['p95 latency','Under 300 ms'],['Deployment','Render'],['Delivery','GitHub Actions']],demo:'https://skyboard-frontend.onrender.com/'}
};
const related=['genomedl','camp-fire','rag-assistant','skyboard','skyboard'];
const symbols=['{ }','/api','Σ','< >','$'];
const iconAliases={Express:"express-js",Chroma:"chromadb"};
export function Badges({items}){
 return <ul className="badges">{items.map(item=>{
   const slug=iconAliases[item]??item.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
   return <li key={item}><img className="skill-logo" src={'/skills/'+slug+(slug==='inngest'?'.png':'.svg')} alt="" width="20" height="20"/>{item}</li>
 })}</ul>
}
function usePage(title){useEffect(()=>{window.scrollTo(0,0)},[title])}

// Each cover is a small plot drawn from the project's theme. No image downloads.
function Plot({slug}){
 const strokes=Array.from({length:24},(_,row)=>{
   const points=Array.from({length:85},(_,col)=>{
     const t=col/84;
     let y;
     if(slug==='genomedl')y=45+Math.sin(t*11+row*.14)*(12+8*Math.sin(t*3))+row*.42;
     else if(slug==='ai-ticket')y=45+(row-11.5)*.65+(Math.floor(row/8)-1)*25*(1+Math.tanh(7*(t-.5)))/2;
     else if(slug==='camp-fire')y=71-row*.48-(40-row*.8)*Math.max(0,1-Math.abs(t-.54)*3.3);
     else if(slug==='rag-assistant')y=12+row*2.6+(44-(12+row*2.6))*Math.exp(-Math.pow((t-.67)*3.8,2));
     else y=75-row*.65-44*t+Math.sin(t*6+row*.045)*8;
     return (t*240).toFixed(1)+','+y.toFixed(1)
   }).join(' ');
   return <polyline key={row} points={points}/>
 });
 return <div className={'plot plot-'+slug} aria-hidden="true"><svg viewBox="0 0 240 90" preserveAspectRatio="none">{strokes}</svg></div>
}
const flows={
 'ai-ticket':[['Express API'],['MongoDB ticket','ticket/created event'],['Inngest worker','Gemini triage'],['Skill match','Email notification']],
 genomedl:[['Variant features','Syndrome embedding','Protein embedding'],['FusionResNet'],['Calibrated score']],
 'camp-fire':[['Client'],['Express auth routes'],['Account controller'],['MongoDB user record']],
 'rag-assistant':[['Question'],['Query expansion'],['Chroma retrieval'],['Grounded answer']],
 skyboard:[['Flight update'],['JWT & ownership checks'],['Schedule controller'],['MongoDB']]
};
export function Architecture({project}){
 return <figure className="arch-flow"><figcaption>{project.name} architecture</figcaption><ol>{flows[project.slug].map(nodes=><li key={nodes[0]}>{nodes.map(node=><span key={node}>{node}</span>)}</li>)}</ol></figure>
}
export function ProjectsPage(){
 usePage('Projects');
 function jump(event,slug){if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();const el=document.getElementById(slug);el.open=true;el.scrollIntoView({block:'start'});el.querySelector('summary').focus({preventScroll:true})}
 return <main className="catalog projectbook"><div className="bookrail"><h1>Projects<em>.</em></h1><nav aria-label="Jump to a project">{ordered.map(p=><a key={p.slug} onClick={event=>jump(event,p.slug)} href={'/projects/#'+p.slug}>{p.name}</a>)}</nav></div><div className="bookentries">{ordered.map((p,i)=>{
 const extra=results[p.slug];return <details className="projectrow" key={p.slug} id={p.slug} open={i===0}><summary><div className="projectintro"><p className="catalogtype">{p.category}</p><h2>{p.name}</h2><p>{p.outcome}</p></div><Plot slug={p.slug}/><div className="rowfoot"><Badges items={p.stack.split(' · ')}/><span className="toggle">Details</span></div></summary><div className="projectpanel"><Architecture project={p}/><div className="findings"><h3>{extra.label}</h3><dl>{extra.items.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div><div className="method"><h3>Technical architecture</h3><ol>{p.steps.map(([k,v])=><li key={k}><strong>{k}</strong><p>{v}</p></li>)}</ol></div><div className="cataloglinks"><a href={'/projects/'+p.slug+'/'}>Explore project</a><a href={github+'/'+p.repo}>Repository</a>{extra.demo&&<a href={extra.demo}>Live demo</a>}</div></div></details>
 })}</div></main>
}
export function SkillsPage(){
 usePage('Skills');
 return <main className="catalog skillbook"><h1>Skills<em>.</em></h1><div className="skillgrid">{skills.map(([group,items],i)=>{
 const project=ordered.find(p=>p.slug===related[i]);
 return <section key={group} className="skillgroup"><div className="skillmeta"><b aria-hidden="true">{symbols[i]}</b><small>{items.length} skills</small></div><h2>{group}</h2><Badges items={items}/><a className="related" href={'/projects/'+project.slug+'/'}>In practice · {project.name}</a></section>
 })}</div></main>
}



