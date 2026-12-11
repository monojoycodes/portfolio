import React,{useEffect,useRef,useState} from 'react';
import {github,projects} from './data.mjs';

function Signal(){
 const ref=useRef(null);
 useEffect(()=>{
   const canvas=ref.current, ctx=canvas.getContext('2d');if(!ctx)return;
   const motion=matchMedia('(prefers-reduced-motion: reduce)');
   let frame=0, visible=false;
   function draw(now){
     frame=0;
     const w=canvas.clientWidth,h=canvas.clientHeight;
     if(!w||!h)return;
     const ratio=Math.min(devicePixelRatio||1,2);
     if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
     ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
     const t=motion.matches?0:Math.min(1,scrollY/Math.max(innerHeight,1));
     const drift=motion.matches?0:0.48*Math.sin(now/5800);
     for(let row=0;row<37;row++){
       const z=row/36;ctx.beginPath();
       for(let col=0;col<=94;col++){
         const x=col/94;
         const ridge=Math.exp(-Math.pow((x-.52)*3.5,2))*Math.exp(-Math.pow((z-.56)*2.7,2));
         const wave=(Math.sin(x*15-z*6+t*3+drift)*.42+.52)*ridge;
         const sx=w*(.04+x*.82+z*.1),sy=h*(.23+z*.62-wave*.57);
         if(col)ctx.lineTo(sx,sy);else ctx.moveTo(sx,sy)
       }
       ctx.strokeStyle='rgba(182,248,119,'+(.18+.65*z)+')';ctx.lineWidth=.85;ctx.stroke();
     }
     if(!motion.matches && visible && !document.hidden)schedule();
   }
   function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
   const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)schedule()});
   observer.observe(canvas);
   document.addEventListener('visibilitychange',schedule);
   const resize=new ResizeObserver(schedule);resize.observe(canvas);
   addEventListener('scroll',schedule,{passive:true});motion.addEventListener('change',schedule);schedule();
   return()=>{observer.disconnect();document.removeEventListener('visibilitychange',schedule);resize.disconnect();removeEventListener('scroll',schedule);motion.removeEventListener('change',schedule);cancelAnimationFrame(frame)}
 },[]);
 return <canvas ref={ref} className="signal" aria-hidden="true"/>
}
export default function Terminal(){
 const [expanded,setExpanded]=useState(false);
 const [lines,setLines]=useState([]),[input,setInput]=useState('');
 const output=useRef(null),command=useRef(null);
 const [pending,setPending]=useState('');
 const timer=useRef(null);
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 useEffect(()=>{if(output.current)output.current.scrollTop=output.current.scrollHeight},[lines,pending]);
 function run(value){
   const raw=value.trim();
   if(!raw || timer.current!==null)return;
   const cmd=raw.toLowerCase();
   const commands={
     whoami:'Monojoy Dey — software developer based in Nagpur, India.',
     projects:<a href="/projects/">Browse {projects.length} projects</a>,
     skills:<a href="/skills/">Explore my technical skills</a>,
     github:<a href={github}>Visit my GitHub profile</a>,
     contact:<a href="mailto:24deym@rbunagpur.in">24deym@rbunagpur.in</a>,
     roles:'Open to software development internships and full-time roles.',
     resume:<a href="/current-resume.pdf">Open Resume PDF</a>,
     chat:'Opened Resume chat.'
   };
   setInput('');
   setPending(raw);
   timer.current=setTimeout(()=>{
     timer.current=null;
     if(cmd==='clear')setLines([]);
     else{
       const reply=cmd==='help'?['help',...Object.keys(commands),'clear'].join(' · '):Object.hasOwn(commands,cmd)?commands[cmd]:'Unknown command. Type help for a list.';
       setLines(prev=>[...prev.slice(-19),[raw,reply]]);
       if(cmd==='chat')window.dispatchEvent(new Event('resume-chat'));
     }
     setPending('');
   },1000);
 }
 return <div className="terminal-shell" data-expanded={expanded}><button className="terminal-switch" aria-expanded={expanded} aria-controls="portfolio-terminal" onClick={()=>{setExpanded(!expanded)}}><b aria-hidden="true">&gt;_</b><span>{expanded?"Close terminal":"Open terminal"}</span><i aria-hidden="true">{expanded?"−":"+"}</i></button><div className="terminal" id="portfolio-terminal" tabIndex={-1}><div className="terminalbar"><span className="lights" aria-hidden="true">● ● ●</span><span>monojoy@portfolio: ~</span><span aria-hidden="true">⌘</span></div><Signal/><div className="termout" ref={output} role="log" aria-label="Terminal output"><div><b>~ $</b> whoami{!pending && !lines.length && <span className="prompt-cursor" aria-hidden="true"/>}</div><p>Monojoy Dey · Software developer</p>{lines.map(([q,a],i)=><div key={i}><b>~ $</b> {q}<p>{a}</p></div>)}{pending&&<div role="status"><b>~ $</b> {pending}<p className="term-loading">Running…</p></div>}</div><form onSubmit={e=>{e.preventDefault();run(input)}}><label htmlFor="shellcmd">~ $</label><input id="shellcmd" ref={command} value={input} onChange={e=>setInput(e.target.value)} placeholder="Type help" aria-label="Terminal command" autoComplete="off" maxLength={120}/><button disabled={!!pending}>Run</button></form><div className="cmds">{['help','projects','skills','chat'].map(c=><button disabled={!!pending} key={c} onClick={()=>run(c)}>{c}</button>)}</div></div></div>
}


