import { randomBytes, randomUUID, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { cookie, getCookie, issue, verify, sessionName } from './auth.mjs';
import { readState, mutate } from './store.mjs';
const session = '__Host-bricklix-support';
const managers = new Set(['anas@bricklix.com','kashif@bricklix.com']);
const statuses = ['Open','In progress','Waiting for customer','Resolved','Closed'];
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function required(value, max=200) {
  if (typeof value !== 'string' || !value.trim() || value.length > max) throw Error('Complete all required fields within the stated limits.');
  return value.trim();
}
function init(state) {
  return state.support ??= {users:{},organizations:{afta:{id:'afta',name:'AFTA',alias:'AMF'}},assets:{},tickets:{},audit:[],attempts:{}};
}
export function hashPassword(password, salt=randomBytes(16).toString('hex')) {
  if(typeof password !== 'string' || password.length < 12 || password.length > 128) throw Error('Use a password between 12 and 128 characters.');
  return salt + ':' + scryptSync(password,salt,64).toString('hex');
}
export function checkPassword(password, encoded) {
  if(typeof password !== 'string' || password.length > 128 || !encoded) return false;
  const [salt, digest] = encoded.split(':');
  const actual = scryptSync(password,salt,64);
  const expected = Buffer.from(digest,'hex');
  return actual.length === expected.length && timingSafeEqual(actual,expected);
}
function principal(state, staff, token) {
  if(staff && managers.has(staff.email)) return {id:staff.email,email:staff.email,role:'Administrator',name:staff.name || staff.email};
  if(staff) return {id:staff.email,email:staff.email,role:'Agent',name:staff.name||staff.email};
  const user = init(state).users[token?.id];
  return user && user.active && user.version===token.version ? user : null;
}
export function supportView(state, actor) {
  const data=init(state), customer=actor.role==='Customer';
  const tickets=Object.values(data.tickets).filter(t=>!customer||t.organization===actor.organization).map(t=>({...t,messages:t.messages.filter(m=>!customer||!m.internal)}));
  return {organizations:Object.values(data.organizations).filter(o=>!customer||o.id===actor.organization),assets:Object.values(data.assets).filter(a=>!customer||a.organization===actor.organization),tickets,
    users:actor.role==='Administrator'?Object.values(data.users).map(({password,...u})=>u):[],staff:customer?[]:Object.values(data.users).filter(u=>u.active&&u.role==='Agent').map(u=>({id:u.id,name:u.name})),audit:actor.role==='Administrator'?data.audit.slice(-100):[]};
}
export function applySupport(state, actor, action, input, now=new Date().toISOString()) {
  const data=init(state), admin=actor.role==='Administrator', customer=actor.role==='Customer';
  const id=String(input.id||'');
  if(action==='organization') {
    if(!admin) throw Error('Administrator access required.');
    const key=randomUUID(); data.organizations[key]={id:key,name:required(input.name),alias:''};
  } else if(action==='user') {
    if(!admin) throw Error('Administrator access required.');
    const email=required(input.email).toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||managers.has(email)) throw Error('Enter a valid customer or employee email.');
    const old=data.users[id];
    if(id&&!old) throw Error('Account not found.');
    if(Object.values(data.users).some(u=>u.email===email&&u.id!==id))throw Error('That email already has an account.');
    if(!['Customer','Agent'].includes(input.role))throw Error('Choose a valid role.');
    if(input.role==='Customer'&&!data.organizations[input.organization])throw Error('Choose a customer organization.');
    const key=old?.id||randomUUID();
    data.users[key]={id:key,email,name:required(input.name),role:input.role,organization:input.role==='Customer'?input.organization:'',active:input.active!=='no',password:input.password?hashPassword(input.password):old?.password,version:(old?.version||0)+1,mustChange:input.password?true:old?.mustChange};
    if(!data.users[key].password)throw Error('Enter an initial password.');
  } else if(action==='password') {
    const user=data.users[actor.id];
    if(!user||!checkPassword(input.current,user.password))throw Error('Current password is incorrect.');
    user.password=hashPassword(input.password);user.mustChange=false;user.version++;
  } else if(action==='asset') {
    if(!admin)throw Error('Administrator access required.');
    if(!data.organizations[input.organization])throw Error('Choose a customer organization.');
    const serial=required(input.serial),date=required(input.delivered);
    if(!/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date)))throw Error('Enter a valid delivery date.');
    if(Object.values(data.assets).some(a=>a.serial===serial))throw Error('That serial number is already registered.');
    const key=randomUUID();data.assets[key]={id:key,organization:input.organization,name:required(input.name),serial,delivered:date,warranty: String(input.warranty||'').slice(0,200),reference:required(input.reference)};
  } else if(action==='ticket') {
    const asset=data.assets[input.asset];
    if(!asset||(customer&&asset.organization!==actor.organization))throw Error('Choose equipment available to your account.');
    if(!['Normal','High','Critical'].includes(input.priority))throw Error('Choose a priority.');
    const key=randomUUID();data.tickets[key]={id:key,number:'BRX-'+String(Object.keys(data.tickets).length+1).padStart(6,'0'),organization:asset.organization,asset:asset.id,title:required(input.title),errorCode:String(input.errorCode||'').slice(0,200),priority:input.priority,status:'Open',assigned:'',version:1,created:now,updated:now,messages:[{id:randomUUID(),author:actor.email,body:required(input.message,6000),internal:false,at:now}]};
  } else if(['reply','status'].includes(action)) {
    const ticket=data.tickets[id];
    if(!ticket||(customer&&ticket.organization!==actor.organization))throw Error('Ticket not found.');
    if(ticket.version!==Number(input.version))throw Error('This ticket changed. Refresh before saving.');
    if(action==='reply') {
      ticket.messages.push({id:randomUUID(),author:actor.email,body:required(input.message,6000),internal:!customer&&input.internal==='yes',at:now});
      if(customer)ticket.status='Open';
    } else {
      if(customer)throw Error('Staff access required.');
      if(!statuses.includes(input.status))throw Error('Choose a valid status.');
      if(input.assigned && (!data.users[input.assigned]?.active||data.users[input.assigned]?.role!=='Agent'))throw Error('Choose an active support employee.');
      ticket.status=input.status;ticket.assigned=input.assigned||'';
    }
    ticket.version++;ticket.updated=now;
  } else throw Error('Unknown action.');
  data.audit.push({id:randomUUID(),at:now,actor:actor.email,action,record:id});
}
const field=(label,name,type='text',value='',required=true)=>`<label>${escape(label)}<input name="${name}" type="${type}" value="${escape(value)}" ${required?'required':''} maxlength="${type==='password'?128:200}" ${type==='password'?'minlength="12" autocomplete="new-password"':''}></label>`;
const select=(label,name,values)=>`<label>${escape(label)}<select name="${name}">${values.map(([id,title])=>`<option value="${escape(id)}">${escape(title)}</option>`).join('')}</select></label>`;
const textarea='<label>Description / message<textarea required name="message" maxlength="6000" rows="5"></textarea></label>';
const form=(action,content,button='Save')=>`<form method="post" action="/api/portal"><input type="hidden" name="action" value="${action}">${content}<button>${button}</button></form>`;
function page(body,notice='') {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bricklix | Equipment & Support</title><style>*{box-sizing:border-box}body{margin:0;background:#f5f4ef;color:#242521;font:16px system-ui}header{background:#242521;color:white;padding:24px 5%;display:flex;align-items:center;justify-content:space-between}header a{color:white}main{max-width:1200px;margin:auto;padding:32px 24px}h1{font-size:36px;letter-spacing:-1px}h2{font-size:22px}section,details{background:white;border:1px solid #dddcd5;border-radius:14px;padding:22px;margin:18px 0}summary{cursor:pointer;font-weight:650}label{display:block;margin:14px 0;font-size:14px;font-weight:600}input,select,textarea{display:block;width:100%;padding:11px;border:1px solid #b8b8b2;border-radius:7px;margin-top:6px;font:inherit}button,.button{background:#b92c16;color:white;border:0;border-radius:7px;padding:11px 18px;cursor:pointer;display:inline-block;text-decoration:none}a{color:#a32d1a}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:18px}.notice{background:#fff1d9;padding:16px;border-left:4px solid #b92c16}small{color:#65655f}pre{white-space:pre-wrap;font:inherit;overflow-wrap:anywhere}.message{border-left:3px solid #d6d4cb;padding:8px 16px;margin:16px 0}.internal{background:#fff1d9}nav{display:flex;gap:18px;margin:20px 0;flex-wrap:wrap}table{width:100%;border-collapse:collapse}td,th{text-align:left;padding:12px;border-bottom:1px solid #eee}form{max-width:700px}input:focus,textarea:focus,select:focus{outline:2px solid #b92c16;outline-offset:2px}header{background:#242521}main{max-width:1440px;padding:32px clamp(18px,4vw,60px)}.mast{background:#242521;color:#fff;border:0;padding:28px 32px}.mast h1{margin:0 0 10px}.mast p{color:#ddd;margin:0}.metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:14px}.metric{margin:0;border-top:3px solid #b92c16}.metric strong{display:block;font-size:32px;line-height:1.2;margin:7px 0}.metric span{color:#555}.queue{overflow:auto}.queue table{min-width:620px}.queue th{font-size:13px;color:#5c5d57}.queue a{font-weight:650}.queue form{display:flex;gap:12px;align-items:end;flex-wrap:wrap;margin-bottom:18px}.queue form label{margin:0}.dashboard-nav a{padding:9px 14px;background:white;border:1px solid #dddcd5;border-radius:8px;text-decoration:none;font-weight:600}.dashboard-nav a:hover{background:#fff1e9}</style></head><body><header><strong>bricklix - Equipment & Support</strong><a href="/">Commercial CRM</a></header><main>${notice?`<p role="alert" class="notice">${escape(notice)}</p>`:''}${body}</main></body></html>`;
}
function render(state,actor,query,notice) {
  if(!actor)return page('<h1>Customer & employee sign in</h1><p>Use the account provided by Bricklix.</p>'+form('login',field('Email','email','email')+field('Password','password','password'),'Sign in')+'<p>For a password reset, contact your Bricklix administrator.</p>',notice);
  if(actor.mustChange)return page('<h1>Set your personal password</h1>'+form('password',field('Current password','current','password')+field('New password','password','password'),'Change password'),notice);
  const view=supportView(state,actor),admin=actor.role==='Administrator',customer=actor.role==='Customer';
  const organizations=view.organizations.map(o=>[o.id,o.name]);
  let body=`<section class="mast"><h1>${customer?'Your equipment & support':'Support workspace'}</h1><p>${escape(actor.name)} - ${escape(actor.role)}</p></section><nav class="dashboard-nav"><a href="/api/portal">Tickets</a><a href="/api/portal?view=equipment">Equipment</a>${admin?'<a href="/api/portal?view=users">Users & customers</a>':''}<a href="/api/portal?view=password">Password</a></nav>`;
  if(query.get('view')==='password')body+=form('password',field('Current password','current','password')+field('New password','password','password'),'Change password');
  else if(query.get('view')==='users'&&admin){
    body+='<h2>Customer organizations</h2>'+view.organizations.map(o=>`<p>${escape(o.name)} ${o.alias?'(historical reference '+escape(o.alias)+')':''}</p>`).join('')+form('organization',field('Customer organization name','name'),'Add customer');
    body+='<h2>Accounts</h2><p>Initial and reset passwords must be changed on first sign-in. Saving an account revokes its existing sessions.</p>';
    const userForm=u=>form('user',`<input type="hidden" name="id" value="${escape(u.id||'')}">`+field('Full name','name','text',u.name)+field('Email','email','email',u.email)+select('Role','role',[[u.role||'Customer',u.role||'Customer'],...[['Customer','Customer'],['Agent','Support employee']].filter(x=>x[0]!==u.role)])+select('Customer','organization',[...organizations.filter(o=>o[0]===u.organization),...organizations.filter(o=>o[0]!==u.organization)])+select('Account status','active',u.active===false?[['no','Disabled'],['yes','Active']]:[['yes','Active'],['no','Disabled']])+field(u.id?'Reset password (leave blank to retain)':'Initial password','password','password','',!u.id));
    body+='<details><summary>Create account</summary>'+userForm({})+'</details>'+view.users.map(u=>`<details><summary>${escape(u.name)} - ${escape(u.email)} - ${u.active?'Active':'Disabled'}</summary>${userForm(u)}</details>`).join('');
    body+='<details><summary>Recent activity</summary>'+view.audit.reverse().map(a=>`<p>${escape(a.at)} - ${escape(a.actor)} - ${escape(a.action)}</p>`).join('')+'</details>';
  } else if(query.get('view')==='equipment') {
    body+='<h2>Registered equipment</h2><div class="grid">'+view.assets.map(a=>`<section><h2>${escape(a.name)}</h2><p>Serial ${escape(a.serial)}</p><p>Delivered ${escape(a.delivered)}</p><p>Warranty ${escape(a.warranty||'Not recorded')}</p><small>Reference ${escape(a.reference)}</small></section>`).join('')+'</div>';
    if(!view.assets.length)body+='<p>No delivered equipment has been registered yet.</p>';
    if(admin)body+='<details><summary>Register delivered equipment</summary>'+form('asset',select('Customer','organization',organizations)+field('Machine / printer model','name')+field('Serial number','serial')+field('Delivery date','delivered','date')+field('Contract or delivery reference','reference')+field('Warranty coverage','warranty','text','',false),'Register equipment')+'</details>';
  } else {
    const ticket=view.tickets.find(t=>t.id===query.get('ticket'));
    if(ticket){const asset=view.assets.find(a=>a.id===ticket.asset);body+=`<section><h2>${escape(ticket.number)} - ${escape(ticket.title)}</h2><p>${escape(asset?.name)} - ${escape(asset?.serial)} - ${escape(ticket.status)} - ${escape(ticket.priority)}</p><p>Error code ${escape(ticket.errorCode||'Not supplied')}</p>`+ticket.messages.map(m=>`<article class="message ${m.internal?'internal':''}"><small>${escape(m.author)} - ${escape(m.at)} ${m.internal?'- Internal note':''}</small><pre>${escape(m.body)}</pre></article>`).join('');
      const hidden=`<input type="hidden" name="id" value="${ticket.id}"><input type="hidden" name="version" value="${ticket.version}">`;
      body+=form('reply',hidden+textarea+(!customer?select('Visibility','internal',[['no','Customer-visible reply'],['yes','Internal note']]):''),'Send reply');
      if(!customer)body+=form('status',hidden+select('Status','status',[[ticket.status,ticket.status],...statuses.filter(s=>s!==ticket.status).map(s=>[s,s])])+select('Assigned employee','assigned',[[ticket.assigned,view.staff.find(s=>s.id===ticket.assigned)?.name||'Unassigned'],...view.staff.filter(s=>s.id!==ticket.assigned).map(s=>[s.id,s.name]),...(ticket.assigned?[['','Unassigned']]:[])]),'Update ticket');body+='</section>';
    }
    const active = view.tickets.filter(t => !['Resolved','Closed'].includes(t.status));
    const metrics = [
      ['Active tickets',active.length],
      [customer?'Waiting for you':'Unassigned',active.filter(t => customer?t.status==='Waiting for customer':!t.assigned).length],
      ['Resolved or closed',view.tickets.length-active.length],
      ['Registered machines',view.assets.length],
    ];
    const filter = query.get('status') || '';
    const search = (query.get('q') || '').slice(0,200);
    const matching = view.tickets.filter(t => (!filter||t.status===filter) &&
      [t.title,t.number,t.errorCode,view.assets.find(a=>a.id===t.asset)?.name].join(' ').toLowerCase().includes(search.toLowerCase()));
    body += '<div class="metrics">'+metrics.map(([label,count])=>`<section class="metric"><span>${label}</span><strong>${count}</strong></section>`).join('')+'</div>';
    body += '<section class="queue"><h2>Ticket queue</h2><form method="get" action="/api/portal">'+field('Search tickets','q','search',search,false)+
      select('Status','status',[[filter,filter||'All statuses'],...([['','All statuses'],...statuses.map(s=>[s,s])].filter(([s])=>s!==filter))])+'<button>Filter</button></form>';
    body += matching.length ? '<table><thead><tr><th>Ticket</th><th>Equipment</th><th>Status</th><th>Priority</th><th>Updated</th></tr></thead><tbody>'+
      matching.sort((a,b)=>b.updated.localeCompare(a.updated)).map(t=>`<tr><td><a href="/api/portal?ticket=${escape(t.id)}">${escape(t.title)}</a><br><small>${escape(t.number)}</small></td><td>${escape(view.assets.find(a=>a.id===t.asset)?.name)}</td><td>${escape(t.status)}</td><td>${escape(t.priority)}</td><td>${escape(t.updated.slice(0,10))}</td></tr>`).join('')+'</tbody></table>' : '<p>No tickets match this view.</p>';
    body += '</section>';
    if(view.assets.length)body+='<details><summary>Report a problem</summary>'+form('ticket',select('Equipment','asset',view.assets.map(a=>[a.id,a.name+' - '+a.serial]))+field('Issue title','title')+field('Error code (if shown)','errorCode','text','',false)+select('Priority','priority',[['Normal','Normal'],['High','High'],['Critical','Critical']])+textarea,'Create ticket')+'</details>';
    else body+='<p>Register delivered equipment before opening a machine-specific ticket.</p>';
  }
  body+=form('logout','','Sign out of support portal');return page(body,notice);
}
export async function portalRoute(req,cfg,staff) {
  const headers={'cache-control':'no-store','referrer-policy':'same-origin','x-content-type-options':'nosniff','x-frame-options':'DENY','content-security-policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"};
  const redirect=(target='/api/portal',value)=>new Response(null,{status:303,headers:{...headers,location:target,...(value?{'set-cookie':value}:{})}});
  const url=new URL(req.url), token=verify('support-session',getCookie(req,session));
  let state=(await readState()).state, actor=principal(state,staff,token), notice='';
  if(req.method==='POST') {
    if(req.headers.get('origin')!==cfg.origin)return new Response('Invalid request origin.',{status:403,headers});
    if(Number(req.headers.get('content-length')||0)>20000)return new Response('Request too large.',{status:413,headers});
    const reader=req.body?.getReader();let length=0;const parts=[];
    if(!reader)return new Response('Request required.',{status:400,headers});
    for(;;){const part=await reader.read();if(part.done)break;length+=part.value.length;if(length>20000){await reader.cancel();return new Response('Request too large.',{status:413,headers});}parts.push(part.value);}
    const input=Object.fromEntries(new URLSearchParams(Buffer.concat(parts).toString('utf8')));
    try {
      if(input.action==='login') {
        const email=String(input.email||'').toLowerCase().trim();
        const key=createHash('sha256').update(email).digest('hex');
        const allowed=await mutate(s=>{const d=init(s),now=Date.now();for(const [k,v]of Object.entries(d.attempts))if(now-v.start>900000)delete d.attempts[k];if(Object.keys(d.attempts).length>=2000)return {value:false};const attempt=d.attempts[key]??={start:now,count:0};attempt.count++;return {value:attempt.count<=5};});
        const user=Object.values(init((await readState()).state).users).find(u=>u.email===email);
        if(!allowed||!user?.active||!checkPassword(input.password,user.password))throw Error('Sign-in failed. Check your credentials or try again after 15 minutes.');
        return redirect('/api/portal',cookie(session,issue('support-session',{id:user.id,version:user.version},14400),14400));
      }
      if(input.action==='logout') {
        const response=redirect('/api/portal',cookie(session,'',0));
        if(staff)response.headers.append('set-cookie',cookie(sessionName,'',0));
        return response;
      }
      if(!actor)throw Error('Sign in to continue.');
      if(actor.mustChange&&input.action!=='password')throw Error('Change your initial password first.');
      await mutate(s=>{const current=principal(s,staff,token);if(!current)throw Error('Your session expired. Sign in again.');applySupport(s,current,input.action,input);});
      if(input.action==='password')return redirect('/api/portal',cookie(session,'',0));
      return redirect(input.action==='reply'||input.action==='status'?'/api/portal?ticket='+encodeURIComponent(input.id):'/api/portal');
    }catch(e){notice=e.message;}
    state=(await readState()).state;actor=principal(state,staff,token);
  }
  return new Response(render(state,actor,url.searchParams,notice),{headers:{...headers,'content-type':'text/html; charset=utf-8'}});
}
