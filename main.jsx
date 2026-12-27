import {head,pages} from './seo.mjs';
import {ProjectsPage,SkillsPage} from './Catalog.jsx';
import React,{useCallback,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,Routes,Route,useLocation,useNavigate,useParams} from 'react-router-dom';
import {Header,Sections,Detail} from './Content.jsx';
import Chat from './Chat.jsx';
import {projects} from './data.mjs';
function Home(){
 const location=useLocation();
 useEffect(()=>{
   const node=document.getElementById(location.hash.slice(1)||'home');
   node?.scrollIntoView({behavior:'instant'});
 },[location.key]);
 useEffect(()=>{
   const reduced=matchMedia('(prefers-reduced-motion: reduce)');
   let frame=0;
   const hero=document.querySelector('.terminal-shell');
   const cards=[...document.querySelectorAll('.cards article')];
   function paint(){
     frame=0;
     const p=reduced.matches?0:Math.min(1,Math.max(0,scrollY/innerHeight));
     hero?.style.setProperty('--travel',p);
     for(const card of cards){
       const top=card.getBoundingClientRect().top;
       const v=reduced.matches?1:Math.min(1,Math.max(0,(innerHeight-top)/(innerHeight*.46)));
       card.style.setProperty('--reveal',v);
     }
     const range=document.documentElement.scrollHeight-innerHeight;
     document.documentElement.style.setProperty('--read',range>0?scrollY/range:0);
   }
   const schedule=()=>{if(!frame)frame=requestAnimationFrame(paint)};
   paint();addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);reduced.addEventListener('change',schedule);
   return()=>{removeEventListener('scroll',schedule);removeEventListener('resize',schedule);reduced.removeEventListener('change',schedule);cancelAnimationFrame(frame);document.documentElement.style.setProperty('--read',0)}
 },[]);
 return <Sections/>
}function Project(){const {slug}=useParams();const p=projects.find(v=>v.slug===slug);useEffect(()=>{window.scrollTo(0,0);document.querySelector('.detail h1')?.focus()},[slug]);return p?<Detail project={p}/>:<main className="detail"><h1>Project unavailable</h1><a href="/#projects">All projects</a></main>}
function App(){
 const {pathname}=useLocation();
 useEffect(()=>{
   const page=pages.find(item=>item.path===pathname || item.path===pathname+'/');
   if(!page)return;
   const metadata=document.createElement('template');
   metadata.innerHTML=head(page);
   document.head.querySelectorAll('[data-seo]').forEach(node=>node.remove());
   document.head.append(metadata.content);
 },[pathname]);
 const navigate=useNavigate();
 const routeClick=useCallback(event=>{const a=event.target.closest('a');if(!a||a.target==="_blank"||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 const u=new URL(a.href);if(u.origin!==location.origin||!(u.pathname==='/'||u.pathname.startsWith('/projects/')||u.pathname==='/skills/'))return;
 event.preventDefault();navigate(u.pathname+u.hash);},[navigate]);
 return <div onClick={routeClick}><a className="skip" href="/#projects">Skip to projects</a><Header/><Routes><Route path="/" element={<Home routeClick={routeClick}/>}/><Route path="/projects/" element={<ProjectsPage/>}/><Route path="/skills/" element={<SkillsPage/>}/><Route path="/projects/:slug" element={<Project/>}/></Routes><Chat/></div>
}
createRoot(document.getElementById('root')).render(<BrowserRouter><App/></BrowserRouter>);


