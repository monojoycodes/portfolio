ADMIN = r"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Resume manager · Monojoy Dey</title>
<style>
*{box-sizing:border-box}body{background:#0c100d;color:#eaf3e4;font:16px/1.5 system-ui;margin:0}
main{max-width:920px;margin:auto;padding:32px 5vw 90px}nav,footer,.row{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
nav{justify-content:space-between}a,em{color:#bcf792}nav a:first-child{font:bold 36px Georgia;text-decoration:none}
h1{font-size:clamp(36px,6vw,64px);letter-spacing:-.06em;margin:36px 0 12px}
h2{font-size:24px;letter-spacing:-.04em;margin:0 0 12px}p,small,summary,time{color:#b2c2af}
section{padding:26px 0;border-top:1px solid #354634;margin-top:18px}
input,textarea,button,select{color:inherit;border:1px solid #435440;background:#151e16;font:inherit;border-radius:7px;padding:10px;max-width:100%}
textarea{display:block;width:100%;resize:vertical;margin:8px 0 14px;line-height:1.5}
button,summary{cursor:pointer}button:hover,summary:hover{border-color:#c1ff92;color:#c1ff92}
button:disabled{opacity:.55;cursor:default}button.primary{background:#bff494;color:#10200e;font-weight:600}
fieldset{margin:0;padding:0;border:0;min-width:0}label{display:block;font-weight:600;margin-top:20px}
label input{margin-left:1em;width:110px}label textarea{font-weight:400}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.5 monospace}
details{padding:10px 0}footer{position:sticky;bottom:0;padding:14px 0;background:#0c100dfc;border-top:1px solid #40553f}
#status{flex:1;min-width:140px;font-size:14px}#review{color:#bcf792}#history .row{padding:12px 0;border-bottom:1px solid #253827}
</style></head><body><main>
<nav><a href="/">m/d</a><a href="/monitor">Visitor questions</a></nav>
<h1>Resume <em>manager.</em></h1>
<p>Upload a PDF to review changes, or edit the chatbot’s facts directly. Editing facts leaves the PDF as uploaded.</p>
<form id="manager"><fieldset disabled>
<section><h2>Public resume</h2>
<div class="row"><input id="file" type="file" accept="application/pdf" aria-label="Choose resume PDF">
<a href="/current-resume.pdf" target="_blank">View current PDF</a></div>
<p>Text-based PDF, up to 2 MB. Check the extracted fields before publishing. Missing sections retain their previous values.</p>
<strong id="review"></strong></section>
<section><h2>Chatbot knowledge</h2>
<p>Use blank lines between projects and achievements. Delete outdated entries here. [CGPA] uses the current grade.</p>
<div id="fields"></div></section>
<section><h2>Public profiles</h2>
<p>Relevant questions refresh public data automatically. A saved snapshot is used if a service is unavailable.</p>
<button type="button" id="sync">Sync profiles</button><div id="stats"></div></section>
<section><h2>Version history</h2><p>Review a previous version before publishing. The last ten versions are available.</p><div id="history"></div></section>
</fieldset>
<footer><button class="primary" disabled id="save">Publish changes</button><button type="button" id="reset">Discard</button><span id="status" role="status"></span></footer>
</form></main>
<script>
const byId=id=>document.getElementById(id);
const labels={cgpa:'CGPA out of 10',profile:'Profile',education:'Education',skills:'Skills',experience:'Experience',projects:'Projects',achievements:'Achievements',certifications:'Certifications',notes:'Additional knowledge'};
let state, pdf='', restore='', busy=false;
function element(tag,text){
 const node=document.createElement(tag);
 node.textContent=text;
 return node;
}
async function call(action,body={}){
 const response=await fetch(location.pathname+'?admin='+action,{
  method:'POST',headers:{'X-Resume-Admin':'1','Content-Type':body instanceof File?'application/pdf':'application/json'},
  body:body instanceof File?body:JSON.stringify(body)
 });
 if(!response.ok)throw Error((await response.text()).slice(0,160));
 return response.json();
}
function changed(){
 return !!state && (!!pdf || !!restore || Object.keys(labels).some(key=>byId(key).value!==state.fields[key]));
}
function discard(){return !changed()||confirm('Discard your unpublished changes?')}
function controls(){
 document.querySelector('fieldset').disabled=busy||!state;
 byId('save').disabled=busy||!changed();
 byId('reset').disabled=busy;
}
async function run(task){
 if(busy)return;
 busy=true; controls(); byId('status').textContent='Working…';
 try{byId('status').textContent=await task()}
 catch(error){byId('status').textContent=error.message}
 finally{busy=false;controls()}
}
function render(fields,title){
 byId('review').textContent=title;
 byId('fields').replaceChildren();
 for(const [key,name] of Object.entries(labels)){
  const label=element('label',name);
  const input=document.createElement(key==='cgpa'?'input':'textarea');
  input.id=key; input.value=fields[key];
  if(key==='cgpa'){input.type='number';input.step='0.001';input.min=0;input.max=10}
  else input.rows=Math.min(12,Math.max(2,Math.ceil(fields[key].length/76)));
  label.append(input);
  const before=document.createElement('details');
  before.append(element('summary','Changed · Compare with current value'),element('pre',state.fields[key]||'Empty'));
  before.hidden=input.value===state.fields[key];
  input.oninput=()=>{before.hidden=input.value===state.fields[key];controls()};
  byId('fields').append(label,before);
 }
}
function display(next){
 state=next;pdf='';restore='';byId('file').value='';
 render(state.fields,'Active version · '+state.date);
 const list=byId('history');
 list.replaceChildren();
 if(!state.history.length)list.textContent='Your first save will archive the current resume.';
 for(const version of state.history){
  const row=document.createElement('div');row.className='row';
  row.append(element('time',version.date));
  for(const onlyPdf of [true,false]){
   const button=element('button',onlyPdf?'Use PDF only':'Use PDF and facts');
   button.type='button';
   button.onclick=()=>discard()&&run(async()=>{
    const old=await call('review',{revision:state.revision,restore:version.revision});
    pdf='';restore=version.revision;byId('file').value='';
    render(onlyPdf?state.fields:old.fields,'Preview · '+version.date+(onlyPdf?' · Keeping current facts':' · Restoring archived facts'));
    byId('review').scrollIntoView();
    return 'Review and publish to restore.';
   });
   row.append(button);
  }
  list.append(row);
 }
}
byId('file').onchange=event=>{
 const file=event.target.files[0];
 event.target.value='';
 if(!file||!discard())return;
 run(async()=>{
  if(file.size>2000000)throw Error('Choose a PDF smaller than 2 MB.');
  const result=await call('preview',file);
  if(result.revision!==state.revision)throw Error('Reload to see the latest saved version.');
  const reader=new FileReader();
  const encoded=await new Promise((resolve,reject)=>{
    reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(file);
  });
  pdf=encoded;restore='';
  render(result.fields,'Preview · '+file.name+(result.gradeDetected?'':' · Check CGPA manually before publishing.'));
  return 'Review the highlighted changes.';
 });
};
byId('manager').onsubmit=event=>{
 event.preventDefault();
 run(async()=>{
  const fields=Object.fromEntries(Object.keys(labels).map(key=>[key,byId(key).value]));
  display(await call('save',{revision:state.revision,fields,pdf,restore}));
  return 'Published. The chatbot uses the saved facts.';
 });
};
byId('sync').onclick=()=>run(async()=>{
 const sources=await call('sync');
 byId('stats').replaceChildren();
 for(const [name,source] of Object.entries(sources)){
  const data=source.data;
  const value=source.error || (Array.isArray(data)?data.length+' repositories':data.solved?data.solved.All+' solved':data.profile||data.contributions+' contributions');
  byId('stats').append(element('p',name+' · '+value+(source.stale?' · cached':'')+(source.uncached?' · could not save':'')+(source.updated?' · '+new Date(source.updated).toLocaleString():'')));
 }
 return 'Profile check complete.';
});
function load(){run(async()=>{display(await call('state'));return 'Ready.'})}
byId('reset').onclick=()=>discard()&&load();
load();
</script></body></html>"""
