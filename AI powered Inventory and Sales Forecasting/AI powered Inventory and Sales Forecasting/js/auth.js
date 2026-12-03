/* ============================================================
   auth.js  -  Login + Register page logic (index.html)
   ============================================================ */
const $=s=>document.querySelector(s);
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2600)};
const DASH='dashboard.html';
/* already signed in? go straight to the dashboard */
if(Session.get())location.replace(DASH);
let mode='register';

const P={user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-7 8-7s8 3 8 7"/>',userplus:'<circle cx="10" cy="8" r="4"/><path d="M2 21c0-4 3.5-7 8-7 2 0 3.800.6 5 1.600M19 8v6M16 11h6"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',phone:'<path d="M5 3h4l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',building:'<rect x="5" y="3" width="10" height="18"/><path d="M15 9h4v12h-4M8 7h4M8 11h4M8 15h4"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',home:'<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>',chart:'<path d="M5 21V11M12 21V4M19 21v-8"/>',cube:'<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/>',trend:'<path d="M3 17l6-6 4 4 8-9"/><path d="M15 6h6v6"/>',people:'<circle cx="9" cy="8" r="3.500"/><circle cx="17" cy="9" r="2.500"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6M16 14c3 0 6 1.500 6 5"/>'};
const M={'👤':'user','✉️':'mail','📞':'phone','🏢':'building','🔒':'lock'};
const ico=(n,s=18)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[n]}</svg>`;
const GG='<svg width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.500c3.500 0 6.600 1.200 9.100 3.600l6.800-6.800C35.800 2.400 30.300 0 24 0 14.600 0 6.500 5.400 2.600 13.200l7.900 6.100C12.400 13.600 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M46.500 24.500c0-1.600-.1-3.100-.4-4.500H24v9h12.700c-.6 3-2.300 5.500-4.800 7.200l7.500 5.800c4.400-4.100 7.100-10.100 7.100-17.500z"/><path fill="#FBBC05" d="M10.500 28.700a14.500 14.500 0 0 1 0-9.400l-7.900-6.100a24 24 0 0 0 0 21.600z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.500-5.800c-2.100 1.400-4.800 2.300-8.400 2.300-6.300 0-11.600-4.100-13.500-9.800l-7.900 6.100C6.500 42.600 14.600 48 24 48z"/></svg>';
const field=(id,ic,ph,type='text',eye=false,cls='')=>`<div class="f ${cls}" data-f="${id}"><span class="l">${ico(M[ic]||'user')}</span><input id="${id}" type="${type}" placeholder="${ph}" aria-label="${ph}" autocomplete="${type=='password'?'new-password':'on'}">${eye?'<button type="button" class="e" data-eye="'+id+'" aria-label="Show or hide password">'+ico('eye',20)+'</button>':''}<small></small></div>`;

function draw(){
  const reg=mode=='register';
  $('#card').innerHTML=`<div class="badge">${ico(reg?'userplus':'lock',32)}</div><h2>${reg?'Create Your Account':'Welcome Back'}</h2><p class="s">${reg?'Join us to manage your inventory smartly':'Log in to open your dashboard'}</p>
  <form id="fm" novalidate>
  ${reg?`<div class="g">${field('name','👤','Full Name')}${field('email','✉️','Email Address','email')}</div><div class="g">${field('phone','📞','Phone Number','tel')}${field('biz','🏢','Business Name (Optional)')}</div>`:field('email','✉️','Email Address','email')}
  ${field('pw','🔒',reg?'Create Password':'Password','password',true)}
  ${reg?`<div class="meter"><i id="mi"></i></div>${field('pw2','🔒','Confirm Password','password',true)}`:''}
  <button class="sub" type="submit">${reg?ico('userplus',20)+' Register':'Log in'}</button></form>
  <div class="or">OR</div><button class="goo" id="goo" type="button">${GG} Continue with Google</button>
  ${reg?'<p class="terms">By registering, you agree to our <a data-doc="terms">Terms of Service</a> and <a data-doc="privacy">Privacy Policy</a>.</p><p class="sw">Already registered? <a id="sw">Log in</a></p>':'<p class="sw">New here? <a id="sw">Create an account</a></p>'}`;
  $('#sw').onclick=()=>{mode=reg?'login':'register';draw()};
  $('#fm').onsubmit=submit;
  $('#goo').onclick=()=>toast('Google sign-in needs a real OAuth setup, so it is a demo button here');
  document.querySelectorAll('[data-doc]').forEach(a=>a.onclick=()=>openDoc(a.dataset.doc));
  document.querySelectorAll('[data-eye]').forEach(b=>b.onclick=()=>{const i=$('#'+b.dataset.eye);i.type=i.type=='password'?'text':'password'});
  if($('#pw')&&reg)$('#pw').oninput=meter;
  document.querySelectorAll('.f input').forEach(i=>i.addEventListener('input',()=>i.closest('.f').classList.remove('bad')));
}
function meter(){const v=$('#pw').value;let s=0;if(v.length>=8)s++;if(/[A-Z]/.test(v)&&/[a-z]/.test(v))s++;if(/\d/.test(v))s++;if(/[^A-Za-z0-9]/.test(v))s++;
  const m=$('#mi');m.style.width=(s*25)+'%';m.style.background=['#dc2626','#dc2626','#f59e0b','#84cc16','#16a34a'][s]}
function err(id,msg){const f=document.querySelector(`[data-f="${id}"]`);f.classList.add('bad');f.querySelector('small').textContent=msg;return false}
function check(){
  document.querySelectorAll('.f').forEach(f=>f.classList.remove('bad'));
  const v=id=>$('#'+id)?.value.trim()||'',reg=mode=='register';let ok=true;
  if(reg&&v('name').length<2)ok=err('name','Enter your full name');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email')))ok=err('email','Enter a valid email address');
  if(reg&&!/^(\+91[\s-]?)?[6-9]\d{9}$/.test(v('phone').replace(/\s/g,'')))ok=err('phone','Enter a 10-digit Indian mobile number');
  if(reg){if(v('pw').length<8||!/\d/.test(v('pw'))||!/[A-Za-z]/.test(v('pw')))ok=err('pw','Use 8+ characters with letters and numbers');
    if(v('pw2')!==v('pw')||!v('pw2'))ok=err('pw2','Passwords do not match')}
  else if(!v('pw'))ok=err('pw','Enter your password');
  return ok}
async function sha(t){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
async function submit(e){
  e.preventDefault();if(!check())return;
  const email=$('#email').value.trim().toLowerCase(),h=await sha($('#pw').value+email);let users={};
  try{users=JSON.parse(localStorage.getItem('ip_users'))||{}}catch(x){}
  if(mode=='register'){
    if(users[email])return err('email','This email is already registered. Try logging in.');
    users[email]={name:$('#name').value.trim(),phone:$('#phone').value.trim(),biz:$('#biz').value.trim(),h};
    try{localStorage.setItem('ip_users',JSON.stringify(users))}catch(x){}
    Session.set(email,users[email].name);success(users[email].name,'Your account is ready.');
  }else{
    const u=users[email];if(!u)return err('email','No account found for this email. Register first.');
    if(u.h!==h)return err('pw','Incorrect password');
    Session.set(email,u.name);success(u.name,'You are logged in.');}
}
function success(name,msg){$('#card').innerHTML=`<div class="done"><div class="ck">✓</div><h2>Welcome, ${name.replace(/[<>&]/g,'')}!</h2><p class="s" style="border:0">${msg} Opening your dashboard…</p><a href="${DASH}">Open dashboard</a></div>`;setTimeout(()=>{location.href=DASH},900)}
function openDoc(k){$('#mt').textContent=k=='terms'?'Terms of Service':'Privacy Policy';$('#mb').textContent=k=='terms'?'This is sample text. Add your own terms covering acceptable use, billing and liability before launch.':'This is sample text. Describe what data you collect, how you use it and how people can delete it before launch.';$('#modal').classList.add('show')}
$('#mc').onclick=()=>$('#modal').classList.remove('show');$('#modal').onclick=e=>{if(e.target.id=='modal')e.target.classList.remove('show')};
$('#loginTop').onclick=()=>{mode='login';draw();location.hash='home';$('#card').scrollIntoView({block:'center'});$('#email').focus()};
$('#cs').onclick=()=>{const n=$('#cn').value.trim(),e=$('#ce').value.trim(),m=$('#cm').value.trim();
  if(!n||!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)||!m)return toast('Add your name, a valid email and a message');
  $('#cn').value=$('#ce').value=$('#cm').value='';toast('Message sent. We will reply by email.')};
/* highlight nav tab for the section in view */
const secs=['home','about','features','contact'].map(id=>document.getElementById(id));
addEventListener('scroll',()=>{let cur='home';secs.forEach(s=>{if(s.getBoundingClientRect().top<140)cur=s.id});document.querySelectorAll('#links a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')=='#'+cur))},{passive:true});
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=ico(e.dataset.i,+e.dataset.s||18));
draw();
