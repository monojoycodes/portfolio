import React,{useState,useEffect,useRef} from 'react';
import profile from './profile.json';
import {projects,github} from './data.mjs';

const entries=[
 ['skills languages stack technology programming tools',profile.skills.join(', ')+'.'],
 ['education university college degree study cgpa grade',profile.education+'. CGPA: '+profile.cgpa+'.'],
 ['achievements awards hackathon robotics',profile.achievements.join(' · ')],
 ['contact email linkedin reach hire availability roles','Monojoy is seeking software development internships and full-time roles. Email 24deym@rbunagpur.in.'],
 ['background introduction who about yourself','Monojoy Dey is a software developer based in Nagpur, India. His work spans backend engineering, information retrieval and deep learning.'],
 ...projects.map(p=>[p.name+' '+p.repo+' '+p.category,p.name+' — '+p.outcome+' Stack: '+p.stack+'. '+p.steps.map(s=>s[1]).join(' ')])
];
const words=s=>s.toLowerCase().match(/[a-z0-9]+/g)||[];
function search(q){
 const tokens=words(q).filter(t=>t.length>2&&!['the','his','does','what','monojoy','about','which','are','tell','with','has','use','your','can','how'].includes(t));
 const ranked=entries.map(([tags,body])=>({body,score:tokens.reduce((v,t)=>v+(words(tags).includes(t)?5:words(body).includes(t)?1:0),0)})).sort((a,b)=>b.score-a.score);
 if(/projects?|built|portfolio/i.test(q)&&ranked[0].score<5)return projects.map(p=>p.name+' — '+p.outcome).join('\n\n');
 if(ranked[0].score)return ranked[0].body;
 return 'I couldn’t find that in the resume. Try a project name, skills, education or achievements.';
}
const api=import.meta.env.VITE_RESUME_CHAT_API?.replace(/\/$/,'');
export default function Chat(){
 const [open,setOpen]=useState(false),[messages,setMessages]=useState([]),[input,setInput]=useState(''),[busy,setBusy]=useState(false);
 const log=useRef(null),field=useRef(null),launcher=useRef(null),model=useRef(null),abort=useRef(null);
 useEffect(()=>{const show=()=>setOpen(true);window.addEventListener('resume-chat',show);return()=>{window.removeEventListener('resume-chat',show);abort.current?.abort();model.current?.destroy()}},[]);
 useEffect(()=>{if(open)field.current?.focus({preventScroll:true})},[open]);
 useEffect(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight},[messages,open]);
 function close(){setOpen(false);launcher.current?.focus({preventScroll:true})}
 async function ask(value){
   const q=value.trim();if(!q||busy)return;
   const history=messages.filter(m=>m.content).slice(-8).map(({role,content})=>({role,content}));
   setInput('');setBusy(true);setMessages(prev=>[...prev,{role:'user',content:q},{role:'model',content:'Searching…',source:''}]);
   function show(content,source){setMessages(prev=>[...prev.slice(0,-1),{role:'model',content,source}])}
   const controller=new AbortController();abort.current=controller;
   const timeout=setTimeout(()=>controller.abort(),45000);
   try{
     if(api){
       const r=await fetch(api+'/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:q,history}),signal:controller.signal});
       if(!r.ok||!r.body||!r.headers.get('content-type')?.includes('text/event-stream'))throw Error('Service unavailable');
       const reader=r.body.getReader(),decoder=new TextDecoder();let answer='';
       while(true){const {value,done}=await reader.read();if(done)break;answer+=decoder.decode(value,{stream:true});if(answer.includes('[Error generating response:'))throw Error('Model unavailable');show(answer,'AI resume chat')}
       answer+=decoder.decode();if(!answer.trim())throw Error('Empty reply');show(answer,'AI resume chat');
     }else if(window.LanguageModel&&await window.LanguageModel.availability()==='available'){
       if(!model.current)model.current=await window.LanguageModel.create({initialPrompts:[{role:'system',content:'Answer only from this resume. Say when it does not contain the answer. '+JSON.stringify(entries)}]});
       show(await model.current.prompt(q,{signal:controller.signal}),'On-device AI');
     }else show(search(q),'Resume search');
   }catch{show(search(q),'Assistant unavailable · Resume search')}
   finally{clearTimeout(timeout);setBusy(false)}
 }
 return <div className="chatwidget">{open&&<section className="chatbox" role="dialog" aria-labelledby="chat-title" onKeyDown={e=>{if(e.key==='Escape')close()}}><div className="chathead"><div><small>monojoy / assistant</small><h2 id="chat-title">Resume chat</h2></div><button aria-label="Close resume chat" onClick={close}>×</button></div><div className="chatlog" ref={log} role="log" aria-label="Conversation">{messages.length===0?<><p>What would you like to know about my work?</p><div className="prompts">{['What are your skills?','Tell me about Camp Fire','What is your education?'].map(s=><button key={s} onClick={()=>ask(s)}>{s}</button>)}</div></>:messages.map((m,i)=><div className={'bubble '+m.role} key={i}>{m.source&&<small>{m.source}</small>}{m.content}</div>)}</div><form onSubmit={e=>{e.preventDefault();ask(input)}}><input ref={field} aria-label="Resume question" placeholder="Ask about my resume…" maxLength={1000} value={input} onChange={e=>setInput(e.target.value)}/><button disabled={busy||!input.trim()}>Send</button></form><a className="chatsource" href={github+'/AI-resume-chat'}>Assistant source</a></section>}<button className="chatlaunch" aria-label="Resume chat" title="Resume chat" ref={launcher} aria-expanded={open} onClick={()=>open?close():setOpen(true)}><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 4h16v12H9l-5 4z"/><path d="M8 9h8m-8 3h5"/></svg><span className="launcher-label">Resume chat</span></button></div>
}

