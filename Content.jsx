import React from 'react';
import MessageForm from './MessageForm.jsx';
import Terminal from './Terminal.jsx';
import {Badges,Architecture} from './Catalog.jsx';
import {featured,github} from './data.mjs';
import LeetCodeHeatmap from './LeetCodeHeatmap.jsx';
export const names=['Home','About','Projects','Skills','Contact'];
export function Header(){
 const menu=React.useRef(null);
 React.useEffect(()=>{
   function dismiss(event){
     if(!menu.current?.open)return;
     if(event.type==='keydown'){
       if(event.key!=='Escape')return;
       menu.current.querySelector('summary').focus();
     }else if(menu.current.contains(event.target))return;
     menu.current.open=false;
   }
   document.addEventListener('pointerdown',dismiss);
   document.addEventListener('keydown',dismiss);
   return()=>{document.removeEventListener('pointerdown',dismiss);document.removeEventListener('keydown',dismiss)};
 },[]);
 const links=names.slice(1).map(n=><a key={n} href={['Projects','Skills'].includes(n)?'/'+n.toLowerCase()+'/':'/#'+n.toLowerCase()}>{n}</a>);
 return <header><a className="brand" href="/#home" aria-label="Monojoy Dey, home"><b>m<span>/</span>d</b><span>Monojoy Dey</span></a>
 <div className="header-actions"><nav className="wide-nav" aria-label="Primary">{links}</nav><a className="cv" href="/current-resume.pdf">Resume</a>
 <details className="mobile-menu" ref={menu}><summary>Menu</summary><nav aria-label="Mobile navigation" onClick={()=>{menu.current.open=false}}>{links}</nav></details></div></header>
}
export function Sections({prefix='',onClick}){return <main className="sections" onClick={onClick}>
<section id={prefix+'home'} className="home"><div className="homecopy"><p className="kicker">Software developer</p><h1>Monojoy <em>Dey.</em></h1><p className="brief">I build backend systems and machine learning tools.</p><div className="hero-actions"><a className="scroll" href="/projects/">Explore projects</a><a href="https://github.com/monojoycodes">GitHub</a></div></div><Terminal/></section>
<section id={prefix+'about'} className="about"><div><p className="kicker">About</p><h2>Behind the <em>work.</em></h2><p className="lead">I’m a software developer based in Nagpur, India. My projects span flight operations, document retrieval and deep learning.</p><p className="muted">I’m looking for internships and full-time software development roles.</p></div></section>
<LeetCodeHeatmap/>
<section id={prefix+'projects'} className="projects"><div><p className="kicker">Engineering notebook</p><h2>Selected <em>projects.</em></h2><div className="cards">{featured.map(p=><article key={p.slug}><p className="type">{p.category}</p><h3><a href={'/projects/'+p.slug+'/'}>{p.name}</a></h3><p>{p.outcome}</p><div className="trace" aria-label="Project stages">{p.steps.map(([name])=><span key={name}>{name}</span>)}</div><small>{p.stack}</small><div className="links"><a href={'/projects/'+p.slug+'/'}>Project details</a><a href={github+'/'+p.repo}>GitHub</a></div></article>)}</div></div></section>
<section id={prefix+'contact'} className="contact"><div><p className="kicker">Contact</p><h2>Get in <em>touch.</em></h2><a className="email" href="mailto:24deym@rbunagpur.in">24deym@rbunagpur.in</a><footer className="links"><a href="tel:+917448078739" style={{whiteSpace:"nowrap"}}>+91 7448078739</a><a href={github}>GitHub</a><a href="https://www.linkedin.com/in/monojoycodes/">LinkedIn</a><a href="/current-resume.pdf">Resume PDF</a></footer></div><MessageForm/></section></main>}
export function Detail({project:p}){return <main className="detail"><a className="back" href="/projects/">All projects</a><p className="kicker">{p.category}</p><h1 tabIndex={-1}>{p.name}<em>.</em></h1><p className="lead">{p.outcome}</p><Badges items={p.stack.split(' · ')}/><Architecture project={p}/><div className="notebook"><h2>How it works</h2>{p.steps.map(([name,desc])=><section key={name}><h3>{name}</h3><p>{desc}</p></section>)}</div><a className="scroll" href={github+'/'+p.repo}>View source on GitHub</a></main>}




