'use strict';
const $=s=>document.querySelector(s), E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shapes={dash:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',brief:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12c6 3 12 3 18 0M10 13h4"/>',quotes:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h5"/>',task:'<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 5V3h8v2M8 12l3 3 5-6"/>',contact:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5"/>',settings:'<path d="M4 6h7m4 0h5M4 12h2m4 0h10M4 18h10m4 0h2"/><circle cx="13" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>',chart:'<path d="M3 19h18M5 15l5-6 4 3 6-8M16 4h4v4"/>',box:'<path d="m12 3 9 5-9 5-9-5zM3 8v9l9 5 9-5V8M12 13v9m-5-16 9 5"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/>',bell:'<path d="M5 17h14l-2-3V9a5 5 0 0 0-10 0v5zM10 20h4"/>',plus:'<path d="M12 5v14M5 12h14"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',home:'<path d="m3 10 9-7 9 7M6 9v12h12V9"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5m10-5v5M3 11h18"/>',grid:'<path d="m3 12 9-5 9 5-9 5zM3 16l9 5 9-5m-18-8 9-5 9 5"/>',print:'<path d="M7 8V3h10v5M7 17H3V9h18v8h-4m-10-3h10v7H7z"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',edit:'<path d="m4 16 12-12 4 4L8 20l-5 1zM14 6l4 4"/>',shield:'<path d="m12 3 8 3v6c0 5-4 8-8 10-4-2-8-5-8-10V6zM8 12l3 3 5-6"/>',factory:'<path d="M3 21V10l6 3V9l6 4V5h4l2 16zM7 17h1m4 0h1m4 0h1"/>',back:'<path d="m15 5-7 7 7 7"/>'};
const icon=k=>`<svg aria-hidden="true" class="ico" viewBox="0 0 24 24">${shapes[k]||shapes.box}</svg>`;
const brand='<a class="brand" href="/" aria-label="Bricklix overview" data-act="nav" data-to="overview"><img src="/bricklix.svg" width="166" height="39" alt="Bricklix"><span>Commercial workspace</span></a>';
const labels={overview:'Executive overview',opps:'Opportunities',vendors:'Vendor offers',sales:'Customer quotations',tasks:'Action items',directory:'Directory',commercial:'Inbox & documents',settings:'Connections',rfq:'RFQ worksheet',deal:'Opportunity'};
const menus=[['overview','dash','Overview'],['opps','brief','Opportunities'],['vendors','grid','Vendor offers'],['sales','quotes','Customer quotes'],['tasks','task','Action items'],['directory','contact','Directory'],['rfq','edit','Create RFQ'],['commercial','quotes','Inbox & documents'],['settings','settings','Connections']];
const teamNames={'anas@bricklix.com':'Anas Shahid','kashif@bricklix.com':'Kashif Awan','support@bricklix.com':'Bricklix Support'};
const name=e=>teamNames[e]||String(e||'Member').split('@')[0].replace(/[._-]+/g,' ').replace(/\b[a-z]/g,c=>c.toUpperCase());
const initials=e=>name(e).split(/[\s.]+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
const num=n=>new Intl.NumberFormat('en-PK',{maximumFractionDigits:2}).format(n||0);
const compact=n=>n>=1e6?(n/1e6).toLocaleString('en',{maximumFractionDigits:2})+'M':n>=1000?(n/1e3).toLocaleString('en',{maximumFractionDigits:1})+'K':num(n);
const today=()=>new Date(Date.now()+5*3600e3).toISOString().slice(0,10);
const shift=(days)=>new Date(Date.parse(today()+'T12:00:00Z')+days*864e5).toISOString().slice(0,10);
const shortDate=v=>v?new Date(v.slice(0,10)+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short'}):'-';
const uid=()=>crypto.randomUUID();
let real=[],demo=[],practice=false,route='overview',selected='',tab='Overview',scope='All routes',find='',filter='All stages',taskFilter='Open',loading=true,failure='',info={},pending=false,requestKey='',dialogMode='',editingTask='';
const records=()=>practice?demo:real;
const getDeal=()=>records().find(d=>d.id===selected);
const allTasks=()=>records().flatMap(d=>d.tasks.map(t=>({...t,d}))).sort((a,b)=>Number(a.done)-Number(b.done)||deadlineKey(a).localeCompare(deadlineKey(b)));
const pill=(s,extra='')=>`<span class="pill ${extra||'p'+STAGES.indexOf(s)}">${E(s)}</span>`;
const btn=(s,act,i='',p=false,more='')=>`<button class="btn ${p?'primary':''}" data-act="${act}" ${more}>${i?icon(i):''}${E(s)}</button>`;
const quiet=(s,act,more='')=>`<button class="quiet" data-act="${act}" ${more}>${E(s)}</button>`;
const opt=(a,v)=>a.map(s=>`<option ${s===v?'selected':''} value="${E(s)}">${E(s)}</option>`).join('');
const stage=s=>pill(s);
const dd=(t)=>t.done?pill('Done','p4'):taskOverdue(t)?pill('Overdue','late'):t.due===today()?pill('Today','p2'):pill(shortDate(t.due));
const blank=(s)=>`<div class="empty">${E(s)}</div>`;
const emptyButton=(s,a,label)=>`<div class="empty"><p>${E(s)}</p>${quiet(label,a)}</div>`;
const trow=(t)=>`<div class="taskwide ${t.done?'done':''}"><input aria-label="${E((t.done?'Reopen ':'Complete ')+t.title)}" type="checkbox" data-act="complete" data-id="${E(t.d.id)}" data-task="${E(t.id)}" ${t.done?'checked':''}><span class="qtext"><strong>${E(t.title)}</strong><small>${E(t.d.title)} � ${E(t.owner)} � ${E(workstream(t))} � ${E(deadlineLabel(t))}</small></span>${dd(t)}${pill(t.priority)}<button class="icoBtn" aria-label="Edit action item" data-act="editTask" data-id="${E(t.d.id)}" data-task="${E(t.id)}">${icon('edit')}</button></div>`;
function samples(){
 const rows=[['CNC machining centre','Northline Engineering','Tender','Negotiation',12400000],['Industrial 3D printing cell','Meridian Technical Institute','Tender','Quoted',8400000],['Bridge-type CMM','Atlas Precision Works','Commercial','Sourcing',9650000],['CNC turning package','Horizon Manufacturing','Commercial','Quoted',7200000],['Robotic milling cell','Crescent Tooling','Direct import','Inquiry',6800000],['Metrology lab upgrade','Pioneer Research Centre','Tender','Sourcing',5300000],['Large-format FDM system','Indus Design Studio','Commercial','Inquiry',2450000],['Workshop tooling package','Summit Fabrication','Commercial','Awarded',1950000]];
 return rows.map(([title,client,channel,stage,estimate],i)=>{
  const d={id:'sample-'+(101+i),version:0,offers:[],quotes:[],tasks:[],audit:[],created:shift(-12+i)+'T09:00:00Z',updated:shift(-i)+'T09:00:00Z',title,client,channel,stage,estimate,owner:TEAM[(i+1)%4],deadline:shift(i+8),ref:'BRX-'+(26101+i),notes:'Supply, installation and commissioning. Confirm technical compliance, training and warranty coverage.',doc:''};
  for(let k=0;k<(i<4?2:0);k++)d.offers.push({id:'vendor-'+i+k,vendor:['Precision Supply Co.','Meridian Machinery'][k],ref:'RFQ-'+(320+i*2+k),currency:'PKR',fx:1,lines:[{name:title,qty:1,unit:Math.round(estimate*(.78+k*.03))}],freight:60000,duty:0,other:15000,lead:45+k*10,valid:shift(18),terms:'Installation and twelve-month warranty included.',basis:'FOR',scope:'Full scope',doc:'',at:d.created});
  if(['Quoted','Negotiation'].includes(stage)){const q=d.offers[0];d.quotes.push({id:'quote-'+i,revision:1,at:d.created,client,title,ref:d.ref,offer:q.id,vendor:q.vendor,lines:[{name:title,qty:1,price:estimate}],cost:offerTotal(q),net:estimate,tax:0,total:estimate,margin:18,gst:0,valid:shift(14),terms:'Delivery subject to the agreed technical configuration.'});}
  if(i<5)d.tasks.push({id:'task-'+i,title:['Confirm controller configuration','Approve customer quotation','Request probe compliance sheet','Review freight estimate','Confirm import documentation'][i],owner:TEAM[(i+1)%4],due:shift([-1,0,1,2,4][i]),dueTime:['10:00','11:30','14:00','09:30','16:00'][i],duration:i%2?30:0,workstream:i===4?'Customer queries':'Operations',priority:i<2?'High':'Normal',done:false});
  d.audit.push({key:'seed-'+i,at:d.created,who:d.owner,message:'Opened opportunity'});return d;
 });
}
async function call(method,arg){
 const endpoints={getWorkspace:['GET','/api/workspace'],saveRecord:['POST','/api/records'],saveContact:['POST','/api/contact'],backupJournal:['GET','/api/backup'],restoreJournal:['POST','/api/restore'],saveIntegration:['POST','/api/integration'],syncCalendar:['POST','/api/sync'],getCommercial:['GET','/api/commercial'],scanCommercial:['POST','/api/commercial-refresh'],fileCommercial:['POST','/api/commercial-file'],setCommercialFolders:['POST','/api/commercial-folders'],saveDocument:['POST','/api/document-save'],sendDocument:['POST','/api/document-send']},ep=endpoints[method];
 if(!ep)throw Error('Unknown workspace action.');
 const response=await fetch(ep[1],{method:ep[0],credentials:'same-origin',headers:arg?{'Content-Type':'application/json'}:{},body:arg?JSON.stringify(arg):undefined});
 if(!response.ok){let e;try{e=await response.json()}catch{}throw Error(e?.error||'Workspace unavailable. Sign in and refresh.');}
 return response.json();
}
async function refresh(initial=false){
 try{info=await call('getWorkspace');real=info.records;TEAM=info.people;info.who=info.currentUser;failure='';if(initial){let pref;try{pref=sessionStorage.getItem('brx-mode')}catch{}practice=pref==='examples';const section=new URLSearchParams(location.search).get('section');if(section==='workspace')route='settings';if(['commercial','rfq','sales','vendors'].includes(section))route=section;}}
 catch(e){failure=e.message;}
 loading=false;render();if(!practice)void loadCommercial();
}
function navigate(r,id){route=r;if(['commercial','rfq','vendors','sales','settings','deal'].includes(r)&&!commercial.state)void loadCommercial();selected=id||'';tab='Overview';find='';filter='All stages';scope='All routes';$('#rail').classList.remove('show');$('#shell').classList.remove('menu-open');render();window.scrollTo(0,0);}
function toast(s){$('#toast').textContent=s;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').textContent='',4200);}
function head(title,sub,buttons=''){return `<div class="titleRow"><div><h1>${E(title)}</h1><p>${E(sub)}</p></div><div class="actions">${buttons}</div></div>`;}
function panelHead(title,sub='',right=''){return `<div class="panelhead"><div><h2>${E(title)}</h2>${sub?`<p>${E(sub)}</p>`:''}</div>${right}</div>`;}
function render(){
 let rr=records(),tasks=allTasks(),open=tasks.filter(t=>!t.done);
 $('#rail').innerHTML=brand+'<button class="mobileClose icoBtn" data-act="menu" aria-label="Close navigation">'+icon('close')+'</button>'+[
 ['Operate',['overview','opps','vendors','sales']],
 ['Coordinate',['rfq','tasks','directory','commercial']],
 ['Manage',['settings']]
 ].map(([group,items])=>'<div class="railgroup">'+group+'</div>'+menus.filter(([r])=>items.includes(r)).map(([r,i,s])=>{
   const active=r===route||(r==='opps'&&route==='deal');
   return '<button class="nav'+(active?' active':'')+'" data-act="nav" data-to="'+r+'" '+(active?'aria-current="page"':'')+'>'+icon(i)+s+(r==='tasks'&&open.length?'<span class="navnum">'+open.length+'</span>':'')+'</button>';
 }).join('')).join('')+'<a class="nav" href="/api/portal">'+icon('contact')+'Support tickets <span class="navnum">'+E(info.supportOpen||0)+'</span></a><div class="railtail"><div class="railfoot"><span class="squarelogo">'+icon('shield')+'</span><span><strong>Bricklix (Pvt.) Ltd.</strong><small>Private workspace</small></span></div></div>';
 const who=info.who||'';
 $('#top').innerHTML='<div class="crumb"><button class="menuBtn" data-act="menu" aria-label="Open navigation" aria-expanded="'+$('#rail').classList.contains('show')+'">'+icon('menu')+'</button><span class="homecrumb">Workspace</span><span class="sep">/</span><strong>'+E(route==='overview'?'Overview':labels[route])+'</strong></div><div class="tools"><select aria-label="Portfolio" id="mode">'+opt(['Company portfolio','Example portfolio'],practice?'Example portfolio':'Company portfolio')+'</select><button class="icoBtn" title="Open action items" aria-label="Open action items" data-act="nav" data-to="tasks">'+icon('bell')+'</button><button class="accountChip" data-act="nav" data-to="settings" title="'+E(who)+'"><span class="avatar">'+E(who?initials(who):'BX')+'</span><span class="accountName">'+E(who?name(who):'Workspace')+'</span></button></div>';
 let content='';
 if(loading)content=blank('Loading the workspace.');
 else if(route==='overview')content=overview(rr,tasks);
 else if(route==='opps')content=head('Opportunities','Track each end client, procurement route and commercial stage.',btn('New opportunity','newOpp','plus',true))+register(rr,false);
 else if(route==='deal')content=detail(getDeal());
 else if(route==='tasks')content=planner(tasks);
 else if(route==='vendors'||route==='sales')content=quotesPage(rr,route==='vendors');
 else if(route==='directory')content=directory(rr);
 else if(route==='commercial')content=commercialDesk();
 else if(route==='rfq')content=worksheet();
 else content=settings();
 $('#content').innerHTML=(failure?`<div class="notice error">${E(failure)} ${quiet('Retry','refresh')}</div>`:'')+content;
}
function overview(rr,tasks){
 const active=rr.filter(openDeal),v=active.reduce((s,d)=>s+dealValue(d),0),quotes=rr.map(latestQuote).filter(Boolean),net=quotes.reduce((s,q)=>s+q.net,0),gp=quotes.reduce((s,q)=>s+q.net-q.cost,0),open=tasks.filter(t=>!t.done),urgent=open.filter(t=>t.due<=today());
 const metric=(title,value,sub,i,feat=false)=>`<article class="metric ${feat?'feature':''}"><div class="metricHead">${E(title)}<span class="iconbox">${icon(i)}</span></div><div class="num">${value}</div><div class="metricSub">${E(sub)}</div></article>`;
 const date=new Date().toLocaleDateString('en-GB',{timeZone:'Asia/Karachi',weekday:'long',day:'numeric',month:'long',year:'numeric'});
 const taskLink=btn('Action planner','nav','calendar',false,'data-to="tasks"');
 const stages=STAGES.slice(0,7).map((s,i)=>'<button class="flowStep" data-act="stageFilter" data-stage="'+s+'"><span class="flowDot f'+i+'"></span><span>'+s+'</span><strong>'+rr.filter(d=>d.stage===s).length+'</strong></button>').join('');
 const queue=open.slice(0,4).map(t=>'<button class="qrow" data-act="editTask" data-id="'+E(t.d.id)+'" data-task="'+E(t.id)+'"><span class="dotbox">'+icon('clock')+'</span><span class="qtext"><strong>'+E(t.title)+'</strong><small>'+E(name(t.owner))+' � '+E(deadlineLabel(t))+'</small></span>'+dd(t)+'</button>').join('')||emptyButton('No open action items.','newTask','Create an action item');
 const imported=filedRecords('Vendor quote').length;
 const hero='<section class="commandHero"><div class="heroCopy"><p class="heroDate">'+icon('calendar')+E(date)+'</p><h1>Executive overview</h1><p class="heroLead">Track sourcing, quotations and delivery across your portfolio.</p><div class="actions">'+btn('New opportunity','newOpp','plus',true)+taskLink+'</div></div><div class="heroGraphic" aria-hidden="true"><i></i><i></i><i></i></div></section>';
 return hero+'<div class="metrics">'+metric('Open pipeline','<small>PKR </small>'+compact(v),active.length+' active opportunities','chart',true)+metric('Vendor offers',rr.reduce((s,d)=>s+d.offers.length,0)+imported,imported+' imported from the archive','grid')+metric('Quoted margin',net?(100*gp/net).toFixed(1)+'%':'-','Weighted by net quote value','quotes')+metric('Open actions',open.length,urgent.length+' due today or overdue','task')+'</div><section class="panel flow">'+panelHead('Opportunity lifecycle','Select a stage to open its register')+'<div class="flowSteps">'+stages+'</div></section><div class="deck"><section class="panel">'+chart(active)+'</section><section class="panel">'+panelHead('Action queue','Next deliverables by deadline',quiet('View planner','nav','data-to="tasks"'))+'<div class="queue">'+queue+'</div></section></div>'+register(rr,true);
}
function chart(active){
 const colors=['#d6361a','#3d4854','#9ca8b3'];
 const data=STAGES.slice(0,4).map(s=>CHANNELS.map(c=>active.filter(d=>d.stage===s&&d.channel===c).reduce((v,d)=>v+dealValue(d),0)));
 const ceiling=Math.max(4,...data.map(x=>x.reduce((a,b)=>a+b,0))),unit=10**Math.floor(Math.log10(ceiling)),max=Math.ceil(ceiling/unit*2)/2*unit;
 return `<div class="panelhead charthead"><div><h2>Pipeline by stage</h2><p>Open opportunity value in PKR</p></div></div><div class="legend" style="padding:0 21px 12px">${CHANNELS.map((c,i)=>`<span><i class="swatch" style="background:${colors[i]}"></i>${E(c)}</span>`).join('')}</div><div class="chart"><div class="scale">${[1,.75,.5,.25,0].map(n=>`<span>${compact(n*max)}</span>`).join('')}</div><div class="plot">${data.map((a,i)=>{const n=a.reduce((a,b)=>a+b,0);return `<button class="barGroup" title="${STAGES[i]} � PKR ${num(n)}" data-act="stageFilter" data-stage="${STAGES[i]}" aria-label="${STAGES[i]}, PKR ${num(n)}"><span class="bar" style="height:${100*n/max}%">${a.map((v,j)=>`<i style="height:${n?100*v/n:0}%;background:${colors[j]}"></i>`).join('')}</span><small>${STAGES[i]}</small></button>`}).join('')}</div></div><div class="chartFoot">Latest customer quote or estimated opportunity value.</div>`;
}
function register(rr,brief){
 const sorted=[...rr].sort((a,b)=>b.updated.localeCompare(a.updated));
 return `<section class="panel">${panelHead(brief?'Recent opportunities':'Opportunity register',brief?'Latest commercial activity across the portfolio':'',brief?quiet('View all','nav','data-to="opps"'):btn('Export CSV','csv','download'))}${brief?'':`<div class="controls"><input id="find" type="search" placeholder="Search client, opportunity or reference" aria-label="Search opportunities" value="${E(find)}"><select id="filter" aria-label="Stage">${opt(['All stages',...STAGES],filter)}</select><select id="scope" aria-label="Procurement route">${opt(['All routes',...CHANNELS],scope)}</select></div>`}<div id="tableTarget">${dealTable(brief?sorted.slice(0,5):filterDeals(sorted))}</div></section>`;
}
function filterDeals(rr){return rr.filter(d=>(filter==='All stages'||d.stage===filter)&&(scope==='All routes'||d.channel===scope)&&[d.title,d.ref,d.client].join(' ').toLowerCase().includes(find.toLowerCase()));}
function dealTable(rr){
 return rr.length?`<div class="tablewrap"><table><thead><tr><th>Opportunity / end client</th><th>Route</th><th>Stage</th><th class="right">Value � PKR</th><th>Owner</th></tr></thead><tbody>${rr.map(d=>`<tr><td><div class="tableName"><span class="equip">${icon(d.channel==='Tender'?'factory':d.channel==='Direct import'?'box':'brief')}</span><button class="tablelink" data-act="deal" data-id="${E(d.id)}">${E(d.title)}<small>${E(d.client)}</small></button></div></td><td>${E(d.channel)}</td><td>${stage(d.stage)}</td><td class="right">${num(dealValue(d))}</td><td><span class="person" title="${E(d.owner)}">${E(initials(d.owner))}</span></td></tr>`).join('')}</tbody></table></div>`:blank('No opportunities match this view.');
}
function taskList(tasks){
 const data=tasks.filter(t=>taskFilter==='All'||(taskFilter==='Completed'?t.done:!t.done&&(taskFilter!=='Overdue'||taskOverdue(t))));
 return data.map(trow).join('')||blank('No action items in this view.');
}
function quotesPage(rr,vendor){
 const data=rr.flatMap(d=>(vendor?d.offers:d.quotes).map(q=>({d,q}))).sort((a,b)=>b.q.at.localeCompare(a.q.at));
 return head(vendor?'Vendor offers':'Customer quotations',vendor?'Compare source prices, landed costs and commercial coverage.':'Review issued revisions and print customer-ready quotations.',btn(vendor?'Record vendor offer':'Issue quotation',vendor?'newOffer':'newQuote','plus',true))+`<section class="panel">${panelHead(vendor?'Incoming offers':'Outgoing quotations',data.length+' records')}${data.length?`<div class="tablewrap"><table><thead><tr><th>${vendor?'Vendor':'End client'}</th><th>Opportunity</th><th>${vendor?'Price basis':'Revision'}</th><th>${vendor?'Landed cost':'Net value'} � PKR</th><th>Valid until</th><th></th></tr></thead><tbody>${data.map(({d,q})=>`<tr><td><strong>${E(vendor?q.vendor:q.client)}</strong><small>${E(q.ref||d.ref)}</small></td><td>${E(d.title)}</td><td>${E(vendor?q.basis+' � '+q.currency:'R'+q.revision)}</td><td>${num(vendor?offerTotal(q):q.net)}</td><td>${shortDate(q.valid)}</td><td>${quiet(vendor?'Compare':'Print',vendor?'compare':'print',`data-id="${E(d.id)}" data-q="${E(q.id)}"`)}</td></tr>`).join('')}</tbody></table></div>`:blank('No manually entered quotations.')}</section>`+analysedRegister(vendor?'Vendor quote':'Customer quotation');
}
let directoryKind='All relationships';
function contactRows(rr,query=''){
 const published=practice?[]:info.contacts||[];
 const inferred=rr.flatMap(d=>[{kind:'Customer',company:d.client},...d.offers.map(q=>({kind:'Vendor',company:q.vendor}))]);
 const tracked=new Set(published.map(c=>c.kind+'|'+c.company.toLowerCase()));
 const organizations=new Map();
 for(const c of inferred){const key=c.kind+'|'+c.company.toLowerCase();if(!tracked.has(key))organizations.set(key,c);}
 const rows=[...published,...organizations.values()].filter(c=>(directoryKind==='All relationships'||c.kind===directoryKind)&&[c.company,c.name,c.email,c.code].some(v=>String(v||'').toLowerCase().includes(query.trim().toLowerCase()))).sort((a,b)=>a.company.localeCompare(b.company));
 if(!rows.length)return blank('No directory entries match this view.');
 return '<div class="tablewrap"><table><thead><tr><th>Organization</th><th>Relationship</th><th>Contact</th><th>Code</th><th></th></tr></thead><tbody>'+rows.map(c=>'<tr><td><div class="tableName"><span class="equip">'+icon(c.kind==='Vendor'?'factory':'brief')+'</span><strong>'+E(c.company)+'</strong></div></td><td>'+pill(c.kind,c.kind==='Vendor'?'p1':'p2')+'</td><td>'+E(c.name||'-')+(c.email?'<small>'+E(c.email)+'</small>':'')+'</td><td>'+E(c.code||'-')+'</td><td>'+(practice?'':c.id?quiet('Edit','editContact','data-id="'+E(c.id)+'"'):quiet('Add details','newContact','data-kind="'+E(c.kind)+'" data-company="'+E(c.company)+'"'))+'</td></tr>').join('')+'</tbody></table></div>';
}
function directory(rr){
 return head('Directory','Manage customer and vendor organizations, contacts and codes.',practice?'':btn('New contact','newContact','plus',true))+'<section class="panel">'+panelHead('Commercial relationships')+'<div class="controls"><input id="contactSearch" type="search" placeholder="Search organization, contact or code" aria-label="Search the directory"><select id="directoryKind" aria-label="Relationship">'+opt(['All relationships','Customer','Vendor'],directoryKind)+'</select></div><div id="contactRows">'+contactRows(rr)+'</div></section>';
}
function contactForm(c,kind,company){
 if(practice)return;
 c=c||{kind,company};
 form(c.id?'Edit contact':'New contact','<input type="hidden" name="id" value="'+E(c.id)+'"><input type="hidden" name="version" value="'+E(c.version||0)+'">'+hfield('Relationship',sel('kind',['Customer','Vendor'],c.kind))+hfield('Customer or vendor code',inp('code',c.code,'text',false,'maxlength="40"'))+hfield('Organization',inp('company',c.company,'text',true,'maxlength="150"'),true)+hfield('Contact name',inp('name',c.name,'text',false,'maxlength="120"'))+hfield('Email',inp('email',c.email,'email',false,'maxlength="160"'))+hfield('Phone',inp('phone',c.phone,'tel',false,'maxlength="50"'))+hfield('Notes',area('notes',c.notes),true),'contact','Save contact');
}

