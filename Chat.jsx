import React,{useState,useEffect,useRef} from 'react';
import MessageForm from './MessageForm.jsx';
import {wantsContact} from './contactIntent.mjs';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {FiMaximize2,FiMinimize2} from 'react-icons/fi';

const markdownComponents = {
  table: ({children}) => <div className="table-scroll"><table>{children}</table></div>,
  a: ({href,children}) => href && (href.startsWith('https://') || href.startsWith('/projects/'))
    ? <a href={href} target="_blank" rel="noopener noreferrer">{children}</a> : children,
  img: () => null
};

function Suggestions({ask}){
 const [questions,setQuestions]=useState(['What are your skills?','Tell me about Camp Fire','What is your education?','List projects','Tell me about GenomeDL']);
 const [index,setIndex]=useState(0);
 const [paused,setPaused]=useState(false);
 useEffect(()=>{
   const controller=new AbortController();
   async function refresh(){
     try{
       const response=await fetch('/api/resume?suggestions=1',{signal:controller.signal});
       if(!response.ok)return;
       const items=await response.json();
       if(items.length>=3)setQuestions(items);
     }catch{/* Keep the starter questions while offline. */}
   }
   refresh();
   const timer=setInterval(refresh,60000);
   return ()=>{clearInterval(timer);controller.abort()};
 },[]);
 useEffect(()=>{
   if(paused || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   const timer=setInterval(()=>setIndex(i=>i+1),12000);
   return ()=>clearInterval(timer);
 },[paused]);
 const rest=questions.slice(2);
 return <div className="prompts" onPointerEnter={()=>setPaused(true)} onPointerLeave={()=>setPaused(false)}
   onFocus={()=>setPaused(true)} onBlur={()=>setPaused(false)}>
   {[questions[0],questions[1],rest[index%rest.length]].map(q=>
     <button key={q} onClick={()=>ask(q)}>{q}</button>)}
 </div>;
}

export default function Chat(){
 const [writing,setWriting]=useState(false);
 const contact=useRef(null);
 function compose(){
   setWriting(true);
 }
 function returnToChat(){
   setWriting(false);
   requestAnimationFrame(()=>field.current?.focus({preventScroll:true}));
 }
 const [full,setFull]=useState(false);
 useEffect(()=>{
   if(!full)return;
   const previous=document.body.style.overflow;
   document.body.style.overflow='hidden';
   return ()=>{document.body.style.overflow=previous};
 },[full]);
 const [open,setOpen]=useState(false),[messages,setMessages]=useState([]),[input,setInput]=useState(''),[busy,setBusy]=useState(false);
 const log=useRef(null),field=useRef(null),launcher=useRef(null),abort=useRef(null);
 useEffect(()=>{const show=()=>setOpen(true);window.addEventListener('resume-chat',show);return()=>{window.removeEventListener('resume-chat',show);abort.current?.abort()}},[]);
 useEffect(()=>{if(!open)return;
   if(writing){
     contact.current.scrollTop=0;
     contact.current.querySelector('input')?.focus({preventScroll:true});
   }else field.current?.focus({preventScroll:true});
 },[open,writing]);
 useEffect(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight},[messages,open]);
 function close(){setFull(false);setOpen(false);launcher.current?.focus({preventScroll:true})}
 async function ask(value){
   const q=value.trim();if(!q||busy)return;
   setInput('');
   if(wantsContact(q)){
     setMessages(prev=>[...prev,{role:'user',content:q},{role:'model',content:'Use **Email Monojoy** to write a message.'}]);
     compose();
     return;
   }
   setBusy(true);setMessages(prev=>[...prev,{role:'user',content:q},{role:'model',content:'Searching…',source:''}]);
   function show(content,source){setMessages(prev=>[...prev.slice(0,-1),{role:'model',content,source}])}
   const controller=new AbortController();abort.current=controller;
   const timeout=setTimeout(()=>controller.abort(),45000);
   try{
     const response=await fetch('/api/resume',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:q,history:messages.filter(m=>m.role==="user").slice(-2).map(m=>m.content)}),signal:controller.signal});
     if(!response.ok)throw Error();
     show(await response.text(),'AI resume chat');
     if(response.headers.get('X-Chat-Action')==='contact')compose();
   }catch{show('The assistant is temporarily unavailable. Please try again.','')}
   finally{clearTimeout(timeout);setBusy(false)}
 }
 return <div className="chatwidget" data-full={full}><section className="chatbox" data-open={open} inert={!open} aria-hidden={!open} role="dialog" aria-labelledby="chat-title" onKeyDown={e=>{if(e.key==='Escape'){if(writing)returnToChat();else if(full)setFull(false);else close()}}}><div className="chathead"><div><small>monojoy / assistant</small><h2 id="chat-title">{writing?'Email Monojoy':'Resume chat'}</h2></div><button className="expand-chat" aria-label={full?'Restore chat':'Full screen'} onClick={()=>setFull(!full)}>{full?<FiMinimize2/>:<FiMaximize2/>}</button><button aria-label="Close resume chat"  onClick={close}>×</button></div><div className="chat-contact" hidden={!writing} ref={contact}>
   <button type="button" className="back-chat" onClick={returnToChat}>Back to chat</button>
   <MessageForm compact/>
 </div>
 <div className="chatlog" hidden={writing} ref={log} role="log" aria-label="Conversation">{messages.length===0?<><p>What would you like to know about my work?</p>{open && <Suggestions ask={ask}/>}</>:messages.map((m,i)=><div className={'bubble '+m.role} key={i}>{m.source&&<small>{m.source}</small>}{m.role==='model'?<Markdown remarkPlugins={[remarkGfm]} components={markdownComponents}>{m.content}</Markdown>:m.content}</div>)}</div><form className="composer" hidden={writing} onSubmit={e=>{e.preventDefault();ask(input)}}><input ref={field} aria-label="Resume question" placeholder="Ask about my resume…" maxLength={1000} value={input} onChange={e=>setInput(e.target.value)}/><button disabled={busy||!input.trim()}>Send</button></form><div hidden={writing} className="chatsource"><button type="button" onClick={compose}>Email Monojoy</button></div></section><button className="chatlaunch" aria-label="Resume chat" title="Resume chat" ref={launcher} aria-expanded={open} onClick={()=>open?close():setOpen(true)}><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 4h16v12H9l-5 4z"/><path d="M8 9h8m-8 3h5"/></svg></button></div>
}

