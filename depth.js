const q=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const dialog=q('dialog'),video=q('dialog video'),preview=q('.reel video');
let manuallyPaused=matchMedia('(prefers-reduced-motion: reduce)').matches;
function openGuide(){
 preview?.pause();
 dialog.showModal();
 video.currentTime=0;
 video.muted=false;
 video.volume=1;
 video.play().catch(()=>{video.focus()});
}
all('.film,.expand,.listen').forEach(button=>button.onclick=openGuide);
q('dialog button').onclick=()=>dialog.close();
dialog.onclose=()=>{
 video.pause();
 video.muted=true;
 if(preview && !manuallyPaused) preview.play().catch(()=>{});
};
if(preview){
 const toggle=q('.toggle');
 preview.muted=true;
 if(manuallyPaused){preview.autoplay=false;preview.pause()}
 function showState(){
  toggle.setAttribute('aria-label',preview.paused?'Play muted preview':'Pause preview');
  toggle.textContent=preview.paused?'▶':'Ⅱ';
 }
 toggle.onclick=()=>{
  manuallyPaused=!preview.paused;
  if(manuallyPaused)preview.pause();
  else preview.play().catch(showState);
 };
 preview.onplay=preview.onpause=showState;
 showState();
}
const menu=q('.menu');
menu.onclick=()=>menu.setAttribute('aria-expanded',q('nav').classList.toggle('open'));
q('nav').onclick=()=>{if(q('nav.open'))menu.click()};
function filter(k){
 all('[data-key]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.key===k));
 all('article').forEach(a=>a.hidden=k!=='All'&&!a.dataset.filter.includes(k));
 q('output').textContent=all('article:not([hidden])').length+' models'
}
all('[data-key]').forEach(b=>b.onclick=()=>filter(b.dataset.key));
const params=new URLSearchParams(location.search);
const initialFilter=all('[data-key]').find(b=>b.dataset.key===params.get('filter'))?.dataset.key;
if(q('#models')&&initialFilter)filter(initialFilter);
const live=location.protocol==='https:'&&['pureflowut.com','www.pureflowut.com'].includes(location.hostname);
function connectForm(form, payload, success) {
 const status=form.querySelector('[role=status]');
 const submit=form.querySelector('button[type=submit]');
 if(!live){
  status.textContent='Requests are available at pureflowut.com or by phone at 801-928-3850.';
  return;
 }
 form.onsubmit=async event=>{
  event.preventDefault();
  if(submit.disabled)return;
  const fields=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)){
   status.textContent='Enter a complete email address.';
   return;
  }
  if(form.id==='contact-form'&&(!fields.name||!/^\+?\d{10,15}$/.test(fields.phone.replace(/[\s().-]/g,'')))){
   status.textContent='Enter your name and phone number with area code.';
   return;
  }
  submit.disabled=true;
  status.textContent='Sending…';
  try{
   const response=await fetch('https://pureflow-leads.ben-8b5.workers.dev/submit',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({...payload(fields),page:location.href})
   });
   if(!response.ok||(await response.json()).ok!==true)throw Error();
   form.reset();
   status.textContent=success;
  }catch{
   status.textContent='We couldn’t confirm your request. Try again or call 801-928-3850.';
  }finally{submit.disabled=false}
 };
 submit.disabled=false;
}
const book=q('#email-capture-form');
if(book)connectForm(book,({email})=>({form:'ebook',email}),'Thanks! We received your request and will follow up shortly.');
const f=q('#contact-form');
if(f){
 const fields=f.elements,prod=params.get('product'),city=params.get('city'),interest=params.get('interest');
 if(interest==='sparkling'||prod==='S4'){
  fields.service.value='sparkling';
  fields.product.value='Wellsys S4';
  q('#request h2').textContent='Ask about sparkling water.';
 }else if(interest==='careers'){
  fields.service.value='careers';
  q('#request h2').textContent='Tell us about yourself.';
  fields.message.placeholder='Your area and experience';
 }else{
  if(interest && [...fields.service.options].some(o=>o.value===interest))fields.service.value=interest;
  else if(prod)fields.service.value='free-trial';
  if(prod&&prod!=='free-trial')fields.product.value=prod.replaceAll('-',' ');
 }
 if(city)fields.message.value='Please confirm service in '+city.replaceAll('-',' ').replace(/\b[a-z]/g,c=>c.toUpperCase())+'.';
 connectForm(f,data=>({
  form:'contact',name:data.name,email:data.email,phone:data.phone,company:data.company,
  message:['Interest: '+data.service,data.product&&'Model: '+data.product,data.message].filter(Boolean).join('\n')
 }),'Thanks. We’ll contact you within one business day.');
}
// Respect the incoming filter on load. An explicit model link takes priority afterwards.
function revealModel(hash){
 if(hash==='#models'&&initialFilter&&q('#models')){filter(initialFilter);return}
 const target=document.getElementById(hash.slice(1));
 if(!target?.matches('article')||!q('#models'))return;
 if(target.hidden)filter('All');
 target.scrollIntoView({block:'start'});
}
all('table a[href^="#"]').forEach(link=>link.addEventListener('click',event=>{
 if(event.button===0&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey)revealModel(link.hash);
}));
addEventListener('hashchange',()=>revealModel(location.hash));
if(!initialFilter)revealModel(location.hash);
