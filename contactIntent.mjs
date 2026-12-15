export function wantsContact(text) {
  const q = text.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  if (/\b(dont|not|never|no need|avoid|cant|do not)\b/.test(q)) return false;
  if (/^(contact|email|message|reach out|get in touch)( monojoy)?$/.test(q)) return true;
  return /\b(drop|send|leave|write|pass|deliver|share) (in |on )?((him|you|monojoy) )?(a |an |my |this |the )?(message|note|email|mail|msg|feedback|offer|invitation)\b/.test(q)
    || /\b(contact|reach out to|connect with|get in touch with|speak to|talk to|email|message|hire|interview) (you|him|monojoy)\b/.test(q)
    || /\b(id like to|i want to|can i|could i|let me|we want to|wed like to|lets) (reach out|get in touch|connect|discuss an opportunity|schedule an interview)\b/.test(q);
}
