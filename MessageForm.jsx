import React, {useState} from 'react';

export default function MessageForm({compact=false}){
  const [status,setStatus]=useState('');
  const [draft,setDraft]=useState('');
  async function send(event){
    event.preventDefault();
    const form=event.currentTarget;
    const fields=Object.fromEntries(new FormData(form));
    setDraft('');
    setStatus('Sending…');
    try {
      const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(fields)});
      if(!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw Error();
      form.reset();
      setStatus('Message sent.');
    } catch {
      setDraft('mailto:24deym@rbunagpur.in?subject=Portfolio%20inquiry&body='+encodeURIComponent(fields.message+'\n\n'+fields.name+' · '+fields.email));
      setStatus('Direct delivery unavailable.');
    }
  }
  return <form className="message-form" onSubmit={send}>
    {!compact && <h3>Drop me a message</h3>}
    <label>Name<input name="name" autoComplete="name" required maxLength={80}/></label>
    <label>Email<input type="email" name="email" autoComplete="email" required maxLength={254}/></label>
    <label>Message<textarea rows={compact?3:4} name="message" required maxLength={3000}/></label>
    <button className="scroll" disabled={status==='Sending…'}>Send message</button>
    <span role="status">{status}</span>
    {draft&&<a href={draft}>Open this message in your email app</a>}
  </form>;
}
