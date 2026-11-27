(function(){
const API=(window.MONARCH_API||'').replace(/\/$/,''),VER=window.MONARCH_VERSION||{code:1,name:'1.0.0'};
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=s=>String(s||'').charAt(0).toUpperCase()+String(s||'').slice(1);
const I={
home:'<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
library:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
market:'<path d="M6 7h12l1 13H5z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
heart:'<path d="M12 21s-8-5.5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 10c0 5.5-8 11-8 11z"/>',
flame:'<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z"/>',
star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
download:'<path d="M12 3v12m0 0l-4-4m4 4l4-4M4 21h16"/>',
lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
crown:'<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>',
support:'<path d="M4 5h16v11H9l-5 4z"/>',
logout:'<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>',
globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
back:'<path d="M15 5l-7 7 7 7"/>',chev:'<path d="M9 5l7 7-7 7"/>',check:'<path d="M5 12l5 5 9-10"/>',
pulse:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
refresh:'<path d="M20 11a8 8 0 0 0-14-4M4 4v4h4M4 13a8 8 0 0 0 14 4M20 20v-4h-4"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V6a2 2 0 0 1 2-2h10"/>',
signal:'<path d="M5 19v-3M10 19v-7M15 19V9M20 19V4"/>',bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>'};
const ic=(n,s=20)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${I[n]||I.globe}</svg>`;
const money=c=>'R'+(c/100).toFixed(2);
const size=b=>b>1e9?(b/1e9).toFixed(1)+' GB':b>1e6?(b/1e6).toFixed(1)+' MB':Math.max(1,Math.round(b/1e3))+' KB';
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){localStorage.setItem(k,JSON.stringify(v))}};
const P=Object.assign({reconnect:true,updates:true,alerts:true,optimizer:true,network:null,server:null},store.get('mp',{}));
const savePrefs=()=>store.set('mp',P);
const log=m=>store.set('ml',[{t:Date.now(),m},...store.get('ml',[])].slice(0,100));
const S={token:localStorage.getItem('mt')||'',tab:'home',sub:null,me:null,files:[],news:[],plans:[],tickets:[],srv:{servers:[],networks:[],note:'',revision:0},info:{},filter:'all',step:'email',email:'',diag:null,upd:null};
let toastT;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),3200)};

async function api(p,o={}){
  let r;try{r=await fetch(API+p,{method:o.method||'GET',headers:{'Content-Type':'application/json',...(S.token?{Authorization:'Bearer '+S.token}:{})},body:o.body?JSON.stringify(o.body):undefined})}
  catch{log('Network error on '+p);throw new Error('Cannot reach Monarch. Check your connection')}
  const j=await r.json().catch(()=>({}));
  if(r.status===401&&S.token&&p.indexOf('/auth/')<0)out(true);
  if(!r.ok)throw new Error(j.error||'Request failed');return j}
async function device(){
  const D=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Device;
  try{if(D){const[a,b]=await Promise.all([D.getId(),D.getInfo()]);return{id:a.identifier||a.uuid,model:b.model,manufacturer:b.manufacturer}}}catch{}
  let id=localStorage.getItem('mdev');if(!id){id=crypto.randomUUID();localStorage.setItem('mdev',id)}return{id,model:'web',manufacturer:'web'}}

/* ---------- data ---------- */
async function load(){
  try{const[me,files,news,plans,tickets,info]=await Promise.all([api('/api/me'),api('/api/files'),api('/api/announcements'),api('/api/plans'),api('/api/tickets'),api('/api/info')]);
    Object.assign(S,{me,files,news,plans,tickets,info});await loadServers(true);log('Synced account and library');alerts();render()}
  catch(e){toast(e.message)}}
async function loadServers(quiet){
  try{S.srv=await api('/api/v1/vpn/servers?all=1');
    const cur=S.srv.servers.find(s=>s.id===P.server&&!s.locked);
    if(!cur&&P.reconnect)autoPick();
    log('Server list revision '+S.srv.revision)}catch(e){if(!quiet)toast(e.message)}}
const pool=()=>S.srv.servers.filter(s=>!s.locked&&(!P.network||s.network_id===P.network));
function autoPick(){const l=pool().sort((a,b)=>P.optimizer?a.priority-b.priority:a.name.localeCompare(b.name));P.server=l[0]?l[0].id:null;savePrefs();return l[0]}
let alerted=false;
function alerts(){if(alerted||!P.alerts||!S.me)return;const ms=new Date(S.me.expires_at)-Date.now();
  if(ms<=0){toast('Your membership has ended. Choose a plan in Account');alerted=true}
  else if(ms<864e5){toast('Your membership ends in under 24 hours');alerted=true}}
function out(silent){S.token='';S.me=null;localStorage.removeItem('mt');alerted=false;if(!silent)log('Signed out');render()}

/* ---------- views ---------- */
const row=(icon,t,sub,right,attr='')=>`<div class="rw ${attr?'link':''}" ${attr}><span class="ri">${ic(icon,20)}</span><div class="rt"><b>${t}</b><span class="mut sm">${sub||''}</span></div>${right||''}</div>`;
const tgl=k=>`<button class="tgl ${P[k]?'on':''}" data-a="tg" data-k="${k}" aria-label="Toggle"><i></i></button>`;
const nav=(icon,t,sub,s)=>row(icon,t,sub,ic('chev',18),`data-a="sub" data-s="${s}"`);
const subTop=(t,back='')=>`<div class="top"><button class="ib" data-a="sub" data-s="${back}" aria-label="Back">${ic('back',20)}</button><span class="wm">${t}</span></div>`;
const welcome=()=>`<div class="veil"><div class="welcome"><div class="mark">${ic('crown',34)}</div><h2>Welcome to Monarch</h2><p class="free">Your first 3 days are free</p><p class="mut">Step inside and enjoy a full Standard membership, on us. Every library, every lane, every privilege. Taste the luxury, then decide.</p><button class="btn primary" data-a="wel">Enter Monarch</button><p class="foot" style="margin:6px 0 0">Creators: KanAIRY x sir yawti</p></div></div>`;
const authV=()=>`<div class="auth"><div class="mark">${ic('crown',34)}</div><h1 class="brand">Monarch</h1><p class="mut">${S.step==='email'?'Sign in with your email':'Enter the 6-digit code sent to '+esc(S.email)}</p>${S.step==='email'?'<input id="em" type="email" placeholder="you@email.com" autocomplete="email">':'<input id="cd" inputmode="numeric" maxlength="6" placeholder="000000">'}<button class="btn primary" data-a="${S.step==='email'?'send':'verify'}">${S.step==='email'?'Send code':'Verify and enter'}</button>${S.step==='code'?'<button class="link" data-a="back">Use a different email</button>':''}<p class="foot">Creators: KanAIRY x sir yawti</p></div>`;
const top=()=>`<div class="top">${ic('crown',26)}<span class="wm">Monarch</span></div>`;
const memCard=()=>`<div class="card mem"><div class="row"><span class="tag">${esc(S.me.tier)}</span><span class="mut sm">${S.me.active?'Active':'Expired'}</span></div><div class="timer tm" data-exp="${esc(S.me.expires_at)}"></div><div class="mut sm">Time left on your membership</div></div>`;
function fileCard(f){
  const R=['heart','flame','star'].map(k=>`<button class="react ${f.mine.includes(k)?'on':''}" data-a="react" data-id="${f.id}" data-k="${k}">${ic(k,16)}<span>${f.reacts[k]||0}</span></button>`).join('');
  const cta=f.can?`<button class="btn sm" data-a="dl" data-id="${f.id}">${ic('download',16)} Download</button>`:f.price_cents>0?`<button class="btn sm" data-a="buy" data-id="${f.id}">${ic('market',16)} Buy for ${money(f.price_cents)}</button>`:`<button class="btn sm" data-a="tab" data-t="account">${ic('lock',16)} ${cap(f.tier)} members only</button>`;
  return `<div class="card"><div class="row"><h3>${esc(f.title)}</h3><span class="tag">${esc(f.tier)}</span></div>${f.description?`<p class="mut sm">${esc(f.description)}</p>`:''}<div class="row"><span class="mut sm">${size(f.size)}</span><div class="reacts">${R}</div></div>${cta}</div>`}
const files=l=>l.length?l.map(fileCard).join(''):'<div class="empty">Nothing here yet. New drops appear as soon as they are released.</div>';
function srvCard(s){const sel=P.server===s.id,loc=[s.city,s.country].filter(Boolean).join(', ');
  return `<div class="card srv ${sel?'sel':''}"><div class="row"><div><h3>${esc(s.name)}</h3><span class="mut sm">${esc(loc)}${loc?' - ':''}${esc(s.protocol)}</span></div><span class="tag">${esc(s.package_id)}</span></div>${s.locked?`<button class="btn sm" data-a="tab" data-t="account">${ic('lock',16)} Upgrade to unlock</button>`:`<div class="btns"><button class="btn sm ${sel?'primary':''}" data-a="pick" data-id="${esc(s.id)}">${sel?ic('check',16)+' Selected':'Select'}</button><button class="btn sm" data-a="cp" data-id="${esc(s.id)}">${ic('copy',16)} Copy profile</button></div>`}</div>`}

const TAB={
home(){const sv=S.srv.servers.find(s=>s.id===P.server);
  return `${top()}<div class="scr">${S.info.maintenance?`<div class="banner">${esc(S.info.maintenance)}</div>`:''}${memCard()}${sv?`<div class="card"><div class="row"><div><span class="mut sm">Selected server</span><h3>${esc(sv.name)}</h3></div><button class="btn sm" style="width:auto" data-a="tab" data-t="servers">Change</button></div></div>`:''}
  ${S.news.length?'<h2 class="sec">Announcements</h2>'+S.news.slice(0,3).map(n=>`<div class="card"><h3>${esc(n.title)}</h3><p class="mut">${esc(n.body)}</p></div>`).join(''):''}
  <h2 class="sec">Latest drops</h2>${files(S.files.slice(0,5))}</div>`},
library(){const l=S.files.filter(f=>S.filter==='all'||f.tier===S.filter);
  return `${top()}<div class="scr"><div class="chips">${['all','standard','premium','diamond'].map(t=>`<button class="chip ${S.filter===t?'on':''}" data-a="filter" data-t="${t}">${t}</button>`).join('')}</div>${files(l)}</div>`},
market(){return `${top()}<div class="scr"><h2 class="sec">Marketplace</h2><p class="mut" style="padding:0 4px">Buy single files without a membership.</p>${files(S.files.filter(f=>f.price_cents>0))}</div>`},
servers(){const nets=S.srv.networks,l=S.srv.servers.filter(s=>!P.network||s.network_id===P.network);
  return `${top()}<div class="scr">${S.srv.note?`<div class="banner">${esc(S.srv.note)}</div>`:''}
  ${nets.length?`<div class="chips"><button class="chip ${!P.network?'on':''}" data-a="net" data-id="">All networks</button>${nets.map(n=>`<button class="chip ${P.network===n.id?'on':''}" data-a="net" data-id="${esc(n.id)}">${esc(n.name)}</button>`).join('')}</div>`:''}
  <div class="btns"><button class="btn primary" data-a="auto">${ic('bolt',18)} Auto select</button><button class="btn" data-a="refresh">${ic('refresh',18)} Refresh</button></div>
  ${l.length?l.map(srvCard).join(''):'<div class="empty">No servers are published for this network yet.</div>'}</div>`},
account(){return `${top()}<div class="scr">${memCard()}<div class="card list">${row('user','Signed in',esc(S.me.email))}${nav('gear','Settings','Reconnect, updates, network and diagnostics','settings')}</div>
  <h2 class="sec">Membership plans</h2>${S.plans.map(p=>`<div class="card plan ${p.tier==='diamond'?'dia':''}"><div class="row"><h3>${cap(p.tier)}</h3><b>${money(p.price_cents)} <span class="mut sm">for ${p.days} days</span></b></div><ul>${String(p.perks).split('|').filter(Boolean).map(x=>`<li>${ic('check',14)} ${esc(x)}</li>`).join('')}</ul><button class="btn" data-a="plan" data-t="${p.tier}">Choose ${p.tier}</button></div>`).join('')}
  <input id="cp" placeholder="Coupon code" autocapitalize="characters">
  <h2 class="sec">Support</h2><div class="card"><input id="ts" placeholder="Subject"><textarea id="tm" rows="3" placeholder="How can we help?"></textarea><button class="btn" data-a="ticket">${ic('support',18)} Send message</button></div>
  ${S.tickets.map(t=>`<div class="card"><div class="row"><h3>${esc(t.subject)}</h3><span class="tag">${esc(t.status)}</span></div><p class="mut sm">${esc(t.message)}</p>${t.reply?`<p>${esc(t.reply)}</p>`:''}</div>`).join('')}
  <button class="btn" data-a="out">${ic('logout',18)} Sign out</button></div>`}};
const SUB={
settings(){return `${subTop('Settings')}<div class="scr"><div class="card list">
  ${row('refresh','Auto reconnect','Keep your last server and re-pick the best one if it goes offline',tgl('reconnect'))}
  ${row('list','Profile updates','Refresh servers automatically when Monarch opens',tgl('updates'))}
  ${row('bell','Connection alerts','Warn me before my membership ends',tgl('alerts'))}
  ${row('bolt','Smart network optimizer','Auto select uses server priority instead of name order',tgl('optimizer'))}</div>
  <div class="card list">${nav('signal','Network options','Choose the network your servers are matched to','network')}${nav('pulse','Diagnostics','Check connection, session and server list','diagnostics')}${nav('list','Activity logs','Recent events on this device','logs')}${nav('download','Update center','Check for a newer version of Monarch','update')}${nav('info','About and support','Version, contact and credits','about')}</div>
  <p class="foot" style="text-align:center;margin:0">${esc(API.replace(/^https?:\/\//,''))}</p></div>`},
network(){const n=S.srv.networks,o=(id,t,d)=>`<div class="card opt ${(P.network||'')===id?'sel':''}" data-a="net" data-id="${esc(id)}" data-back="1"><div class="row"><div><h3>${esc(t)}</h3><span class="mut sm">${esc(d)}</span></div>${(P.network||'')===id?ic('check',20):''}</div></div>`;
  return `${subTop('Network options','settings')}<div class="scr"><p class="mut" style="padding:0 4px">Servers on the Servers tab are matched to the network you pick.</p>${o('','All networks','Show every published server')}${n.map(x=>o(x.id,x.name,x.detail||x.carrier)).join('')}${n.length?'':'<div class="empty">No networks are published yet. Check the Update center and try again.</div>'}</div>`},
diagnostics(){return `${subTop('Diagnostics','settings')}<div class="scr">${S.diag?`<div class="card list">${S.diag.map(([t,d,ok])=>row(ok?'check':'info',t,`<span class="${ok?'ok':'bad'}">${esc(d)}</span>`)).join('')}</div>`:'<div class="empty">Running checks...</div>'}<button class="btn" data-a="rundiag">${ic('refresh',18)} Run again</button></div>`},
logs(){const l=store.get('ml',[]);return `${subTop('Activity logs','settings')}<div class="scr"><div class="card list">${l.map(x=>`<div class="log"><span>${esc(x.m)}</span><span class="mut sm">${new Date(x.t).toLocaleString()}</span></div>`).join('')||'<div class="empty">No activity yet</div>'}</div><button class="btn" data-a="clrlog">Clear logs</button></div>`},
update(){const u=S.upd;let b='<div class="empty">Checking...</div>';
  if(u){if(u.error)b=`<div class="card"><p>${esc(u.error)}</p></div>`;else if(u.version_code>VER.code)b=`<div class="card"><div class="row"><h3>Version ${esc(u.version_name)}</h3><span class="tag">${u.required?'Required':'Available'}</span></div>${u.release_notes?`<p class="mut">${esc(u.release_notes)}</p>`:''}${u.size_bytes?`<p class="mut sm">${size(u.size_bytes)}</p>`:''}<button class="btn primary" data-a="getupd">${ic('download',18)} Download update</button></div>`;else b=`<div class="card"><p>You are on the latest version (${esc(VER.name)}).</p></div>`}
  return `${subTop('Update center','settings')}<div class="scr">${b}<button class="btn" data-a="chkupd">${ic('refresh',18)} Check again</button></div>`},
about(){return `${subTop('About and support','settings')}<div class="scr"><div class="card" style="text-align:center;justify-items:center">${ic('crown',34)}<h2 class="brand" style="font-size:32px">Monarch</h2><p class="mut sm">Version ${esc(VER.name)} (build ${VER.code})</p></div><div class="card"><p>${esc(S.info.about||'Monarch is a members club for premium files and servers.')}</p>${S.info.support_contact?`<p class="mut sm">Support: ${esc(S.info.support_contact)}</p>`:''}</div><p class="foot" style="text-align:center;margin:0">Creators: KanAIRY x sir yawti</p></div>`}};
const TABS=[['home','Home','home'],['library','Library','library'],['market','Market','market'],['servers','Servers','globe'],['account','Account','user']];
function render(){
  const root=$('#root');
  if(!S.token){root.innerHTML=(localStorage.getItem('mw')?'':welcome())+authV();return}
  if(!S.me){root.innerHTML='<div class="empty" style="padding-top:40vh">Opening Monarch...</div>';return}
  root.innerHTML=(S.sub?SUB[S.sub]():TAB[S.tab]())+`<nav class="tabs">${TABS.map(([k,l,i])=>`<button class="${!S.sub&&S.tab===k||S.sub&&k==='account'?'on':''}" data-a="tab" data-t="${k}">${ic(i,20)}<span>${l}</span></button>`).join('')}</nav>`;tick()}
function tick(){document.querySelectorAll('.tm').forEach(e=>{const ms=new Date(e.dataset.exp)-Date.now();if(ms<=0){e.textContent='Expired';return}const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.floor(ms%36e5/6e4),s=Math.floor(ms%6e4/1e3);e.textContent=`${d}d ${String(h).padStart(2,'0')}h ${String(m).padStart(2,'0')}m ${String(s).padStart(2,'0')}s`})}
setInterval(tick,1000);

/* ---------- actions ---------- */
async function diag(){S.diag=null;render();const r=[];let t=performance.now();
  try{await api('/api/health');r.push(['Server connection','Reachable in '+Math.round(performance.now()-t)+' ms',1])}catch(e){r.push(['Server connection',e.message,0])}
  try{const m=await api('/api/me');S.me=m;r.push(['Session','Signed in as '+m.email,1],['Device lock','This account is bound to this device',1],['Membership',m.active?cap(m.tier)+' is active':'Expired',m.active?1:0])}catch(e){r.push(['Session',e.message,0])}
  r.push(['Server list','Revision '+S.srv.revision+', '+S.srv.servers.length+' servers',S.srv.servers.length?1:0],['App version',VER.name+' (build '+VER.code+')',1]);S.diag=r;log('Ran diagnostics');render()}
async function chkupd(){S.upd=null;render();try{S.upd=await api('/api/v1/app/update');log('Checked for updates')}catch(e){S.upd={error:e.message}}render()}
async function pay(kind,ref,coupon){const r=await api('/api/pay',{method:'POST',body:{kind,ref,coupon}});if(r.done){toast('Applied. Enjoy Monarch');await load();return}log('Opened secure payment');window.open(r.url,'_system')}
const A={
 wel(){localStorage.setItem('mw','1');render()},
 tab(d){S.tab=d.t;S.sub=null;render()},
 sub(d){S.sub=d.s||null;if(d.s==='diagnostics')diag();else if(d.s==='update')chkupd();else render()},
 async send(){const email=$('#em').value.trim();await api('/api/auth/request',{method:'POST',body:{email}});S.email=email;S.step='code';render();toast('Code sent. Check your inbox')},
 async verify(){const r=await api('/api/auth/verify',{method:'POST',body:{email:S.email,code:$('#cd').value.trim(),device:await device()}});S.token=r.token;localStorage.setItem('mt',r.token);S.step='email';log('Signed in');S.me=r.user;render();load()},
 back(){S.step='email';render()},
 tg(d){P[d.k]=!P[d.k];savePrefs();if(d.k==='optimizer'&&P.server)autoPick();render()},
 net(d){P.network=d.id||null;const ok=S.srv.servers.find(s=>s.id===P.server&&!s.locked&&(!P.network||s.network_id===P.network));if(!ok)autoPick();savePrefs();log('Network set to '+(d.id||'all'));if(d.back)S.sub='settings';render()},
 pick(d){P.server=d.id;savePrefs();log('Selected server '+d.id);render()},
 auto(){const s=autoPick();toast(s?'Selected '+s.name:'No server available for your plan');render()},
 async refresh(){await loadServers();render();toast('Server list updated')},
 async cp(d){const s=S.srv.servers.find(x=>x.id===d.id);await navigator.clipboard.writeText(s.config_json);toast('Profile copied');log('Copied profile '+d.id)},
 filter(d){S.filter=d.t;render()},
 async react(d){await api(`/api/files/${d.id}/react`,{method:'POST',body:{kind:d.k}});S.files=await api('/api/files');render()},
 async dl(d){const r=await api(`/api/files/${d.id}/link`);log('Download started');window.open(r.url,'_system')},
 buy(d){return pay('file',d.id)},
 plan(d){return pay('plan',d.t,($('#cp')||{}).value)},
 async ticket(){await api('/api/tickets',{method:'POST',body:{subject:$('#ts').value,message:$('#tm').value}});S.tickets=await api('/api/tickets');render();toast('Message sent. We will reply here')},
 rundiag:diag,chkupd,getupd(){window.open(S.upd.apk_url,'_system')},
 clrlog(){store.set('ml',[]);render()},
 out(){out()}};
document.addEventListener('click',async e=>{const t=e.target.closest('[data-a]');if(!t||!A[t.dataset.a])return;try{await A[t.dataset.a](t.dataset,t)}catch(err){toast(err.message)}});
document.addEventListener('visibilitychange',async()=>{if(document.visibilityState!=='visible'||!S.token||!S.me)return;try{S.me=await api('/api/me');S.files=await api('/api/files');if(P.updates)await loadServers(true);render()}catch{}});
render();if(S.token)load();
})();
