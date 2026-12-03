/* ============================================================
   dashboard.js  -  Dashboard logic (dashboard.html)
   ============================================================ */
const $=s=>document.querySelector(s);
const SESSION=Session.get()||{};
const NAME=SESSION.name||'User',FIRST=NAME.split(/\s+/)[0];
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const INITIALS=NAME.split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0].toUpperCase()).join('')||'U';
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const L=n=>n>=100000?(n/100000)+'L':(n/1000)+'k';
const NAV=[['dashboard','Dashboard','🏠'],['products','Products','📦'],['suppliers','Suppliers','🚚'],['purchases','Purchases','🛒'],['sales','Sales','🏷️'],['inventory','Inventory','🗄️'],['forecasting','Forecasting','📈'],['reports','Reports','📊'],['users','Users','👥'],['settings','Settings','⚙️']];
const DEF=()=>({kpi:{products:1248,sales:245680,purchases:198750,stock:872300},thr:20,theme:'auto',
 products:[
 {id:1,name:'Organic Wheat Flour',ic:'🌾',cat:'Grains',stock:5,price:48,cost:40,sold:1000,tr:20},
 {id:2,name:'Sunflower Oil 1L',ic:'🌻',cat:'Oils',stock:12,price:142,cost:120,sold:410,tr:15},
 {id:3,name:'Masoor Dal (1kg)',ic:'🫘',cat:'Pulses',stock:18,price:118,cost:98,sold:363,tr:12},
 {id:4,name:'Basmati Rice (5kg)',ic:'🍚',cat:'Grains',stock:140,price:620,cost:540,sold:117,tr:20}],
 plist:[],sales:[]});
let S;try{S=JSON.parse(localStorage.getItem('ip_state'))||DEF()}catch(e){S=DEF()}
const save=()=>{try{localStorage.setItem('ip_state',JSON.stringify(S))}catch(e){}};
let view='dashboard',range=30,filter='';
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2200)};
const P=id=>S.products.find(p=>p.id==id);
const low=()=>S.products.filter(p=>p.stock<=S.thr).sort((a,b)=>a.stock-b.stock);
const status=p=>p.stock<=5?['Critical','crit']:p.stock<=S.thr?['Low','low']:['In stock','ok'];
const demand=p=>Math.round(p.sold*(1+p.tr/100)/10)*10;
const rec=p=>{const r=Math.round((demand(p)*.68-p.stock)/50)*50;return Math.max(0,r)};
const rev=p=>p.sold*p.price;

/* ---------- forecasting + chart ---------- */
function rnd(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function series(r){
  const [n,m]=r==7?[7,3]:r==30?[21,9]:[12,4],step=r==90?7:1,[lo,hi]=r==7?[95000,125000]:r==30?[50000,125000]:[40000,125000];
  const R=rnd(r*7+3),a=[];for(let i=0;i<n;i++)a.push(Math.round((lo+(hi-lo)*i/(n-1)+(R()-.5)*(hi-lo)*.12)/500)*500);a[n-1]=hi;
  const k=Math.min(n,7),w=a.slice(-k);let sl=0;for(let i=1;i<k;i++)sl+=w[i]-w[i-1];sl/=(k-1);
  const f=[];for(let j=0;j<m;j++)f.push(Math.round((hi+sl*(j+1)*.85)/500)*500);
  const d=new Date(),lab=i=>{const x=new Date(d);x.setDate(d.getDate()+i*step);return x.toLocaleDateString('en-US',{month:'short',day:'numeric'})};
  return{a,f,labels:[...a.map((_,i)=>lab(i-(n-1))),...f.map((_,j)=>lab(j+1))],n};
}
function chart(){
  const s=series(range),W=640,H=250,l=44,r=14,t=14,b=28,all=[...s.a,...s.f],mx=Math.ceil(Math.max(...all)*1.1/25000)*25000,N=all.length;
  const X=i=>l+i*(W-l-r)/(N-1),Y=v=>t+(H-t-b)*(1-v/mx);
  let g='';for(let i=0;i<=4;i++){const v=mx*i/4;g+=`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${l-6}" y="${Y(v)+4}" text-anchor="end" font-size="10" fill="var(--mut)">${v?L(v):0}</text>`}
  const step=Math.ceil(N/6);for(let i=0;i<N;i+=step)g+=`<text x="${X(i)}" y="${H-8}" text-anchor="middle" font-size="10" fill="var(--mut)">${s.labels[i]}</text>`;
  const pa=s.a.map((v,i)=>(i?'L':'M')+X(i)+' '+Y(v)).join(''),pf=[s.a[s.n-1],...s.f].map((v,i)=>(i?'L':'M')+X(s.n-1+i)+' '+Y(v)).join('');
  const area=pa+pf.replace('M','L')+`L${X(N-1)} ${H-b}L${l} ${H-b}Z`;
  const dots=s.a.map((v,i)=>`<circle cx="${X(i)}" cy="${Y(v)}" r="3" fill="var(--pri)"/>`).join('');
  $('#chart').innerHTML=`<svg viewBox="0 0 ${W} ${H}" id="svg"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2563eb" stop-opacity=".18"/><stop offset="1" stop-color="#2563eb" stop-opacity="0"/></linearGradient></defs>${g}<path d="${area}" fill="url(#ag)"/><path d="${pa}" fill="none" stroke="var(--pri)" stroke-width="2.2"/><path d="${pf}" fill="none" stroke="var(--pur)" stroke-width="2.2" stroke-dasharray="5 4"/>${dots}<line id="vl" x1="0" x2="0" y1="${t}" y2="${H-b}" stroke="var(--pur)" stroke-dasharray="3 3"/><circle id="hd" r="5" fill="var(--pur)" stroke="#fff" stroke-width="2"/></svg><div class="tip" id="tip"></div>`;
  const show=i=>{const v=all[i],fc=i>=s.n;$('#vl').setAttribute('x1',X(i));$('#vl').setAttribute('x2',X(i));$('#hd').setAttribute('cx',X(i));$('#hd').setAttribute('cy',Y(v));
    const tp=$('#tip');tp.innerHTML=`${fc?'Forecast':'Actual'}: ${inr(v)}<br><small style="color:var(--mut);font-weight:500">${s.labels[i]}</small>`;tp.style.left=(X(i)/W*100)+'%';tp.style.top=(Y(v)/H*100)+'%'};
  show(s.n-1);
  $('#svg').addEventListener('mousemove',e=>{const bb=e.currentTarget.getBoundingClientRect(),x=(e.clientX-bb.left)/bb.width*W;show(Math.max(0,Math.min(N-1,Math.round((x-l)/((W-l-r)/(N-1))))))});
}
function spark(seed,c){const R=rnd(seed);let v=20,p='';for(let i=0;i<12;i++){v+=R()*8-2;p+=(i?'L':'M')+(i*10)+' '+(34-v*.7)}return`<svg viewBox="0 0 110 34" preserveAspectRatio="none"><path d="${p}" fill="none" stroke="${c}" stroke-width="2"/></svg>`}

/* ---------- views ---------- */
function kpi(c,ic,lab,val,pct,seed){return`<div class="kpi" style="--c:${c}"><div class="row"><div class="ico">${ic}</div><div><small>${lab}</small><strong>${val}</strong></div></div><em>▲ ${pct}%</em>${spark(seed,c)}</div>`}
function dash(){
  const top=[...S.products].sort((a,b)=>rev(b)-rev(a)).slice(0,3),mx=rev(top[0]),best=[...S.products].sort((a,b)=>rec(b)-rec(a))[0],k=S.kpi;
  return`<div class="head"><div><h1>Welcome back, ${esc(FIRST)}! 👋</h1><p class="sub">Here’s your business overview for today.</p></div><div class="date">📅 ${new Date().toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'})}</div></div>
  <div class="kpis">${kpi('#2563eb','📦','Total Products',k.products.toLocaleString('en-IN'),12,1)}${kpi('#16a34a','🛒','Total Sales',inr(k.sales),18,2)}${kpi('#f97316','🛍️','Total Purchases',inr(k.purchases),10,3)}${kpi('#7c3aed','💎','Current Stock Value',inr(k.stock),14,4)}</div>
  <div class="mid"><div class="card"><div class="ch"><h2>📊 Sales &amp; Demand Forecast</h2><div class="seg" id="seg">${[[7,'7 Days'],[30,'30 Days'],[90,'3 Months']].map(([v,t])=>`<button data-act="range" data-v="${v}" class="${range==v?'on':''}">${t}</button>`).join('')}</div></div>
   <div class="leg"><span><i style="background:var(--pri)"></i>Actual Sales</span><span><i style="background:var(--pur)"></i>Forecasted Sales</span></div><div class="cw" id="chart"></div></div>
  <div class="card"><div class="ch"><h2>⚠️ Low Stock Alerts</h2><button class="link" data-act="go" data-v="inventory">View All →</button></div>${low().slice(0,3).map(p=>{const[s,c]=status(p);return`<div class="al"><div class="th">${p.ic}</div><div class="t"><b>${p.name}</b><small>Stock: ${p.stock} units</small></div><span class="pill ${c}">${s}</span></div>`}).join('')||'<p class="sub">All items are above the reorder level.</p>'}</div></div>
  <div class="bot"><div class="card"><div class="ch"><h2>🏆 Top Selling Products</h2><button class="link" data-act="go" data-v="sales">View All →</button></div>${top.map(p=>`<div class="al"><div class="th">${p.ic}</div><div class="t"><b>${p.name}</b><div style="display:flex;justify-content:space-between"><span>${inr(rev(p))}</span><span class="up">▲ ${p.tr}%</span></div><div class="bar"><i style="width:${rev(p)/mx*100}%"></i></div></div></div>`).join('')}</div>
  <div class="card"><div class="ch"><h2>✨ Purchase Recommendations</h2><button class="link" data-act="go" data-v="forecasting">View All →</button></div>
   <div class="rec"><div class="th">${best.ic}</div><div><b>Consider purchasing<br>${best.name.replace('Organic ','')}</b><p class="sub">Predicted Demand: ${demand(best).toLocaleString('en-IN')} units<br>Recommended Quantity: ${rec(best)} units</p></div></div>
   <button class="btn" style="width:100%;margin-top:12px" data-act="addpo" data-id="${best.id}" data-q="${rec(best)}">＋ Add to Purchase List</button></div>
  <div class="card promo"><h2 style="font-size:20px;line-height:1.25">Smarter Decisions<br>with AI Insights</h2><p>Get accurate demand forecasts and optimal purchase suggestions.</p><button class="btn" data-act="go" data-v="forecasting">Explore Forecasting →</button></div></div>`;
}
const tbl=(h,rows)=>`<div class="card scroll"><table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.join('')||`<tr><td colspan="${h.length}" class="sub">Nothing here yet.</td></tr>`}</table></div>`;
const hd=(t,s)=>`<div class="head"><div><h1>${t}</h1><p class="sub">${s}</p></div></div>`;
function products(){
  const f=filter.toLowerCase(),list=S.products.filter(p=>(p.name+p.cat).toLowerCase().includes(f));
  return hd('Products',filter?`Showing results for “${filter}”`:'Everything you stock, with live status.')+`<div class="card" style="margin-bottom:14px"><div class="fm"><input id="np" placeholder="Product name"><input id="ns" type="number" min="0" placeholder="Stock" style="width:90px"><input id="npr" type="number" min="0" placeholder="Price ₹" style="width:100px"><button class="btn" data-act="newp">Add product</button></div></div>`+
  tbl(['Product','Category','Stock','Price','Status',''],list.map(p=>{const[s,c]=status(p);return`<tr><td>${p.ic} ${p.name}</td><td>${p.cat}</td><td>${p.stock}</td><td>${inr(p.price)}</td><td><span class="pill ${c}">${s}</span></td><td><button class="btn alt sm" data-act="addpo" data-id="${p.id}" data-q="${rec(p)||100}">Reorder</button></td></tr>`}))}
function suppliers(){const d=[['Sharma Agro Traders','Indore','Wheat Flour, Rice','Weekly'],['Malwa Oils Pvt Ltd','Ujjain','Sunflower Oil','Fortnightly'],['Bharat Pulses Co.','Dewas','Masoor Dal','Weekly']];return hd('Suppliers','Who you buy from.')+tbl(['Supplier','City','Supplies','Delivery'],d.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`))}
function purchases(){
  const tot=S.plist.reduce((a,o)=>a+o.q*P(o.id).cost,0);
  return hd('Purchases',`${S.plist.length} item(s) on your purchase list · estimated ${inr(tot)}`)+tbl(['Product','Quantity','Est. cost','',''],S.plist.map((o,i)=>{const p=P(o.id);return`<tr><td>${p.ic} ${p.name}</td><td><input type="number" min="1" value="${o.q}" data-act="qty" data-i="${i}" style="width:90px;border:1px solid var(--line);background:var(--card);border-radius:8px;padding:5px"></td><td>${inr(o.q*p.cost)}</td><td><button class="btn sm" data-act="recv" data-i="${i}">Mark received</button></td><td><button class="btn alt sm" data-act="rm" data-i="${i}">Remove</button></td></tr>`}))}
function sales(){
  return hd('Sales','Record a sale and stock updates instantly.')+`<div class="card" style="margin-bottom:14px"><div class="fm"><select id="sp">${S.products.map(p=>`<option value="${p.id}">${p.name} (${p.stock} left)</option>`).join('')}</select><input id="sq" type="number" min="1" value="1" style="width:90px"><button class="btn" data-act="sell">Record sale</button></div></div>`+
  tbl(['Time','Product','Qty','Amount'],S.sales.slice().reverse().slice(0,12).map(x=>`<tr><td>${x.t}</td><td>${x.n}</td><td>${x.q}</td><td>${inr(x.a)}</td></tr>`))}
function inventory(){return hd('Inventory','Stock level against your reorder point ('+S.thr+' units).')+tbl(['Product','Stock','Level','Status'],S.products.map(p=>{const[s,c]=status(p);return`<tr><td>${p.ic} ${p.name}</td><td>${p.stock}</td><td style="width:40%"><div class="bar" style="height:8px"><i style="width:${Math.min(100,p.stock/(S.thr*4)*100)}%;background:${c=='ok'?'var(--grn)':c=='low'?'var(--org)':'var(--red)'}"></i></div></td><td><span class="pill ${c}">${s}</span></td></tr>`}))}
function forecasting(){return hd('AI Forecasting','Next 30 days of demand, based on recent sales and trend.')+tbl(['Product','Trend','Predicted demand','In stock','Recommended buy',''],S.products.map(p=>`<tr><td>${p.ic} ${p.name}</td><td class="up">▲ ${p.tr}%</td><td>${demand(p).toLocaleString('en-IN')}</td><td>${p.stock}</td><td><b>${rec(p)}</b></td><td>${rec(p)?`<button class="btn sm" data-act="addpo" data-id="${p.id}" data-q="${rec(p)}">Add to list</button>`:''}</td></tr>`))}
function reports(){const csv='Product,Category,Stock,Price,Units sold\n'+S.products.map(p=>[p.name,p.cat,p.stock,p.price,p.sold].join(',')).join('\n');
  return hd('Reports','Export your product summary.')+`<div class="card"><p>Total sales <b>${inr(S.kpi.sales)}</b> · Purchases <b>${inr(S.kpi.purchases)}</b> · Stock value <b>${inr(S.kpi.stock)}</b></p><textarea id="csv" readonly>${csv}</textarea><p><button class="btn" data-act="copy">Copy CSV</button></p></div>`}
function users(){return hd('Users','People with access.')+tbl(['Name','Role'],[[NAME,'Administrator'],['Priya Verma','Manager'],['Rahul Jain','Staff']].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`))}
function settings(){return hd('Settings','Make AI Powered Inventory and Sales Forecasting work your way.')+`<div class="card"><div class="fm"><label>Theme <select id="th"><option value="auto">Match system</option><option value="light">Light</option><option value="dark">Dark</option></select></label><label>Low stock at or below <input id="thr" type="number" min="1" value="${S.thr}" style="width:80px"></label></div><button class="btn alt" data-act="reset">Reset demo data</button></div>`}
const VIEWS={dashboard:dash,products,suppliers,purchases,sales,inventory,forecasting,reports,users,settings};

function renderSide(){$('#side').innerHTML=`<div class="logo"><i>📦</i><div><b>AI Powered Inventory and Sales Forecasting</b><small>Smart Stock. Smarter Business.</small></div></div>`+NAV.map(([id,t,ic])=>`<button class="nav ${view==id?'on':''}" data-act="go" data-v="${id}" title="${t}"><span class="ic">${ic}</span><span>${t}</span>${id=='forecasting'?'<span class="ai">AI</span>':''}</button>`).join('')+`<div class="sp"></div><button class="nav" data-act="logout"><span class="ic">↩️</span><span>Logout</span></button><div class="aibox"><div>🧠</div><b style="color:#fff">AI Forecasting</b><br><span>● Active</span></div>`}
function bellUpdate(){const l=low();$('#bcount').textContent=l.length;$('#bcount').style.display=l.length?'':'none';$('#pop').innerHTML='<b style="padding:6px 8px;display:block">Low stock</b>'+(l.map(p=>`<div class="it"><span>${p.ic} ${p.name}</span><span class="pill ${status(p)[1]}">${p.stock} left</span></div>`).join('')||'<p class="sub" style="padding:8px">No alerts right now.</p>')}
function render(){$('#uname').textContent=NAME;$('#uav').textContent=INITIALS;document.documentElement.dataset.theme=S.theme;renderSide();$('#view').innerHTML=VIEWS[view]();if(view=='dashboard')chart();bellUpdate();if(view=='settings'){$('#th').value=S.theme}}

/* ---------- actions ---------- */
const A={
 go:d=>{view=d.v;if(view!='products'){filter='';$('#q').value=''}render();scrollTo(0,0)},
 range:d=>{range=+d.v;render()},
 addpo:d=>{const q=+d.q||100,o=S.plist.find(x=>x.id==d.id);if(o)o.q+=q;else S.plist.push({id:+d.id,q});save();toast(`Added ${q} × ${P(d.id).name} to purchase list`)},
 recv:d=>{const o=S.plist[d.i],p=P(o.id);p.stock+=o.q;S.kpi.purchases+=o.q*p.cost;S.kpi.stock+=o.q*p.cost;S.plist.splice(d.i,1);save();render();toast(`Received ${o.q} × ${p.name}`)},
 rm:d=>{S.plist.splice(d.i,1);save();render()},
 newp:()=>{const n=$('#np').value.trim(),s=+$('#ns').value,pr=+$('#npr').value;if(!n||s<0||!(pr>0))return toast('Enter a name, stock and price');S.products.push({id:Date.now(),name:n,ic:'📦',cat:'General',stock:s,price:pr,cost:Math.round(pr*.85),sold:0,tr:0});S.kpi.products++;S.kpi.stock+=s*pr*.85;save();render();toast('Product added')},
 sell:()=>{const p=P($('#sp').value),q=Math.floor(+$('#sq').value);if(!(q>0))return toast('Enter a quantity');if(q>p.stock)return toast(`Only ${p.stock} of ${p.name} in stock`);p.stock-=q;p.sold+=q;S.kpi.sales+=q*p.price;S.kpi.stock-=q*p.cost;S.sales.push({t:new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}),n:p.name,q,a:q*p.price});save();render();toast(`Sold ${q} × ${p.name}`)},
 copy:async()=>{const t=$('#csv');t.select();try{await navigator.clipboard.writeText(t.value);toast('CSV copied')}catch(e){toast('Press Ctrl+C to copy the selected text')}},
 reset:()=>{S=DEF();save();render();toast('Demo data reset')},
 logout:()=>{Session.clear();location.href='index.html'}
};
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(el&&el.tagName!='INPUT'&&A[el.dataset.act]){A[el.dataset.act](el.dataset);return}
  if(!e.target.closest('#pop,#bell'))$('#pop').classList.remove('show')});
document.addEventListener('change',e=>{const el=e.target;
  if(el.dataset.act=='qty'){S.plist[el.dataset.i].q=Math.max(1,Math.floor(+el.value)||1);save();render()}
  if(el.id=='th'){S.theme=el.value;save();render()}
  if(el.id=='thr'){S.thr=Math.max(1,+el.value||20);save();render()}});
$('#bell').onclick=()=>$('#pop').classList.toggle('show');
$('#q').addEventListener('input',e=>{filter=e.target.value.trim();view='products';render();$('#q').focus()});
render();
