import React,{useState,useEffect,useRef} from 'react';
export default function Chat(){
 const [open,setOpen]=useState(false),[messages,setMessages]=useState([]),[input,setInput]=useState(''),[busy,setBusy]=useState(false);
 const log=useRef(null),field=useRef(null),launcher=useRef(null),abort=useRef(null);
 useEffect(()=>{const show=()=>setOpen(true);window.addEventListener('resume-chat',show);return()=>{window.removeEventListener('resume-chat',show);abort.current?.abort()}},[]);
 useEffect(()=>{if(open)field.current?.focus({preventScroll:true})},[open]);
 useEffect(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight},[messages,open]);
 function close(){setOpen(false);launcher.current?.focus({preventScroll:true})}
 async function ask(value){
   const q=value.trim();if(!q||busy)return;
   setInput('');setBusy(true);setMessages(prev=>[...prev,{role:'user',content:q},{role:'model',content:'Searching…',source:''}]);
   function show(content,source){setMessages(prev=>[...prev.slice(0,-1),{role:'model',content,source}])}
   const controller=new AbortController();abort.current=controller;
   const timeout=setTimeout(()=>controller.abort(),45000);
   try{
     const response=await fetch('/api/resume',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:q}),signal:controller.signal});
     if(!response.ok)throw Error();
     show(await response.text(),'AI resume chat');
   }catch{show('The assistant is temporarily unavailable. Please try again.','')}
   finally{clearTimeout(timeout);setBusy(false)}
 }
 return <div className="chatwidget"><section className="chatbox" data-open={open} inert={!open} aria-hidden={!open} role="dialog" aria-labelledby="chat-title" onKeyDown={e=>{if(e.key==='Escape')close()}}><div className="chathead"><div><small>monojoy / assistant</small><h2 id="chat-title">Resume chat</h2></div><button aria-label="Close resume chat" onClick={close}>×</button></div><div className="chatlog" ref={log} role="log" aria-label="Conversation">{messages.length===0?<><p>What would you like to know about my work?</p><div className="prompts">{['What are your skills?','Tell me about Camp Fire','What is your education?'].map(s=><button key={s} onClick={()=>ask(s)}>{s}</button>)}</div></>:messages.map((m,i)=><div className={'bubble '+m.role} key={i}>{m.source&&<small>{m.source}</small>}{m.content}</div>)}</div><form onSubmit={e=>{e.preventDefault();ask(input)}}><input ref={field} aria-label="Resume question" placeholder="Ask about my resume…" maxLength={1000} value={input} onChange={e=>setInput(e.target.value)}/><button disabled={busy||!input.trim()}>Send</button></form><a className="chatsource" href='https://github.com/monojoycodes/portfolio'>Assistant source</a></section><button className="chatlaunch" aria-label="Resume chat" title="Resume chat" ref={launcher} aria-expanded={open} onClick={()=>open?close():setOpen(true)}><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 4h16v12H9l-5 4z"/><path d="M8 9h8m-8 3h5"/></svg><span className="launcher-label">Resume chat</span></button></div>
}

