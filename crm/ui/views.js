function detail(d){
 if(!d)return blank('Choose an opportunity from the register.');
 let content='';
 if(tab==='Overview'){
 const facts=[['End client',d.client],['Procurement route',d.channel],['Commercial owner',name(d.owner)],['Submission / close',d.deadline||'Unscheduled'],['Reference',d.ref||'—'],['Estimated value','PKR '+num(d.estimate)],['Current value','PKR '+num(dealValue(d))],['Open actions',d.tasks.filter(t=>!t.done).length]];
 content=`<section class="panel pad"><div class="facts">${facts.map(([k,v])=>`<div><label>${E(k)}</label><b>${E(v)}</b></div>`).join('')}</div><h3>Requirements &amp; notes</h3><p class="long">${E(d.notes||'No requirements recorded.')}</p>${d.doc?`<a href="${E(d.doc)}" target="_blank" rel="noopener noreferrer">Open source document</a>`:''}</section>`;
 }else if(tab==='Vendor comparison'){
 const sorted=[...d.offers].sort((a,b)=>offerTotal(a)-offerTotal(b)),eligible=sorted.filter(q=>q.scope==='Full scope'&&(!q.valid||q.valid>=today()));
 content=`<section class="panel">${panelHead('Vendor comparison','Amounts converted using the recorded exchange rate.',btn('Add offer','newOffer','plus',true))}${sorted.length?`<div class="tablewrap"><table><thead><tr><th>Vendor / reference</th><th>Landed · PKR</th><th>Original amount</th><th>Basis</th><th>Lead time</th><th>Scope / validity</th></tr></thead><tbody>${sorted.map(q=>`<tr><td><button class="tablelink" data-act="offerInfo" data-q="${E(q.id)}">${E(q.vendor)}<small>${E(q.ref||'Offer details')}</small></button></td><td><strong>${num(offerTotal(q))}</strong>${eligible[0]?.id===q.id?'<small>Lowest full-scope cost</small>':''}</td><td>${E(q.currency)} ${num(q.lines.reduce((s,l)=>s+l.qty*l.unit,0))}<small>1 ${q.currency} = ${num(q.fx)} PKR</small></td><td>${E(q.basis)}</td><td>${q.lead?q.lead+' days':'Unspecified'}</td><td>${E(q.scope)}<small>${q.valid?E(q.valid)+(q.valid<today()?' · expired':''):'Validity unspecified'}</small></td></tr>`).join('')}</tbody></table></div>`:blank('No manually entered vendor offers.')}</section>`+analysedRegister('Vendor quote',d.id);
 }else if(tab==='Customer quotes'){
 content=`<section class="panel">${panelHead('Customer quotations','Each revision preserves its costing and customer-facing terms.',btn('Issue quotation','newQuote','plus',true))}${[...d.quotes].reverse().map(q=>`<div class="taskwide"><span class="equip">${icon('quotes')}</span><span class="qtext"><strong>Revision ${q.revision} · PKR ${num(q.net)} excluding GST</strong><small>${E(q.vendor)} · Gross profit PKR ${num(q.net-q.cost)} · Valid until ${E(q.valid)}</small></span>${btn('Print / PDF','print','print',false,`data-id="${E(d.id)}" data-q="${E(q.id)}"`)}</div>`).join('')||blank('No manually issued customer quotations.')}</section>`+analysedRegister('Customer quotation',d.id);
 }else if(tab==='Contracts'){
 const contracts=d.contracts||[];
 content='<section class="panel">'+panelHead('Contracts & purchase orders','Delivery commitments create assigned action items.',btn('Add agreement','contract','plus',true))+(contracts.length?contracts.map(c=>`<article class="pad"><div class="split"><strong>${E(c.number)} · ${E(c.party)}</strong>${pill(c.side)}</div><p>PKR ${num(c.value)} · Signed ${E(c.signed)} · Delivery ${E(c.delivery)}</p><p class="caption">Warranty expiry · ${E(c.warranty||'Unspecified')}</p><p class="long">${E(c.terms)}</p>${c.doc?`<a href="${E(c.doc)}" rel="noopener noreferrer" target="_blank">Open signed agreement</a>`:''}</article>`).join(''):blank('No manually entered agreements.'))+'</section>'+analysedRegister('Signed contract',d.id);
 }else if(tab==='Documents'){
  content=opportunityFiles(d);
 }else if(tab==='Actions'){
 content=`<section class="panel">${panelHead('Action items','',btn('New action item','newTask','plus',true))}${d.tasks.map(t=>trow({...t,d})).join('')||blank('No action items on this opportunity.')}</section>`;
 }else content=`<section class="panel pad"><h2>Activity history</h2>${[...d.audit].reverse().map(a=>`<div class="activity"><strong>${E(a.message)}</strong><br><small>${E(a.who)} · ${E(new Date(a.at).toLocaleString('en-GB',{timeZone:'Asia/Karachi'}))} PKT</small></div>`).join('')}</section>`;
 return `<div class="back">${quiet('Opportunities','nav','data-to="opps"')}</div>`+head(d.title,d.client+' · '+(d.ref||d.channel),btn('Edit opportunity','editOpp','edit'))+`<div class="tagrow">${stage(d.stage)}${pill(d.channel)}</div><div class="tabs">${['Overview','Vendor comparison','Customer quotes','Contracts','Actions','Documents','History'].map(s=>`<button class="${tab===s?'on':''}" data-act="tab" data-tab="${E(s)}">${s}</button>`).join('')}</div>`+content;
}
const hfield=(label,input,wide=false)=>`<label class="field ${wide?'wide':''}">${E(label)}${input}</label>`;
const inp=(n,v='',type='text',req=false,attr='')=>`<input name="${n}" type="${type}" value="${E(v)}" ${req?'required':''} ${attr}>`;
const sel=(n,a,v)=>`<select name="${n}">${opt(a,v)}</select>`;
const area=(n,v='')=>`<textarea name="${n}" maxlength="2500">${E(v)}</textarea>`;
function form(title,body,mode,save='Save',note=''){
 dialogMode=mode;requestKey=uid();
 $('#dialogBody').innerHTML=`<form id="entry"><div class="dialogHead"><h2>${E(title)}</h2><button type="button" class="icoBtn" data-act="dismiss" aria-label="Close dialog">${icon('close')}</button></div><div class="formbody">${practice?'<div class="note wide">Example portfolio · changes are temporary.</div>':''}${note?`<div class="note wide">${E(note)}</div>`:''}${body}<div class="note error wide" id="formError" role="alert"></div></div><div class="dialogFoot"><button type="button" class="btn" data-act="dismiss">Cancel</button><button class="btn primary" type="submit">${E(save)}</button></div></form>`;
 if(!$('#modal').open)$('#modal').showModal();
}
function showInfo(title,html){
 $('#dialogBody').innerHTML=`<div class="dialogHead"><h2>${E(title)}</h2><button class="icoBtn" data-act="dismiss" aria-label="Close dialog">${icon('close')}</button></div><div class="pad">${html}</div>`;
 if(!$('#modal').open)$('#modal').showModal();
}
function oppForm(edit=false){
 const d=edit?getDeal():{};
 if(!d)return;
 form(edit?'Edit opportunity':'New opportunity',hfield('Opportunity name',inp('title',d.title,'text',true,'maxlength="150" placeholder="e.g. Vertical machining centre"'),true)+hfield('End client',inp('client',d.client,'text',true,'maxlength="150"'))+hfield('Procurement route',sel('channel',CHANNELS,d.channel))+hfield('Owner',sel('owner',TEAM.filter(e=>e!==ACCOUNTS_MAILBOX),d.owner||info.who))+hfield('Stage',sel('stage',STAGES,d.stage))+hfield('Estimated value · PKR',inp('estimate',d.estimate??'','number',false,'min="0" step=".01"'))+hfield('Submission / close date',inp('deadline',d.deadline,'date'))+hfield('Tender / opportunity reference',inp('ref',d.ref))+hfield('Specification or Drive link',inp('doc',d.doc,'url'))+hfield('Requirements and notes',area('notes',d.notes),true),edit?'editOpp':'newOpp',edit?'Save changes':'Create opportunity');
}
function selectDeal(next){
 const rr=records();
 if(!rr.length){showInfo('Create an opportunity first',`<p class="sub">Every quote and action item belongs to a client opportunity.</p><p>${btn('New opportunity','newOpp','plus',true)}</p>`);return;}
 if(route==='deal'&&getDeal()){next(getDeal());return;}
 form('Choose an opportunity',hfield('Opportunity',`<select name="id">${rr.map(d=>`<option value="${E(d.id)}">${E(d.title+' · '+d.client)}</option>`).join('')}</select>`,true),'choose','Continue');
 selectDeal.after=next;
}
function itemLine(){return `<div class="lineItem"><input aria-label="Model or specification" name="model" placeholder="Model / specification" required maxlength="220"><input aria-label="Quantity" name="qty" placeholder="Qty" type="number" min="1" step="1" value="1" required><input aria-label="Unit price" name="unit" placeholder="Unit price" type="number" min=".000001" step="any" required><button type="button" class="icoBtn" data-act="removeLine" aria-label="Remove line">${icon('close')}</button></div>`;}
function offerForm(d){
 selected=d.id;form('Record vendor offer',hfield('Vendor name',inp('vendor','','text',true))+hfield('Vendor quote reference',inp('ref'))+hfield('Currency',sel('currency',CURRENCIES,'PKR'))+hfield('PKR per unit of currency',inp('fx',1,'number',true,'step="any" min=".000001" readonly'))+hfield('Price basis',sel('basis',['EXW','FOB','CIF','FOR','DDP','Local'],'FOB'))+hfield('Scope coverage',sel('scope',['Under review','Full scope','Partial scope']))+`<div class="wide"><div class="field">Quoted items</div><div id="lines">${itemLine()}</div><button type="button" class="quiet" data-act="addLine">Add line item</button></div>`+hfield('Additional freight · PKR',inp('freight',0,'number',false,'min="0" step=".01"'))+hfield('Duty / nonrecoverable tax · PKR',inp('duty',0,'number',false,'min="0" step=".01"'))+hfield('Clearing and other costs · PKR',inp('other',0,'number',false,'min="0" step=".01"'))+hfield('Delivery lead time · days',inp('lead','','number',false,'min="0" step="1"'))+hfield('Quote valid until',inp('valid','','date'))+hfield('Vendor PDF / Drive link',inp('doc','','url'))+hfield('Configuration, warranty and payment terms',area('terms'),true),'offer','Save offer','Enter additional charges only once. Match the full requirement before marking an offer as full scope.');
}
function quoteForm(d){
 selected=d.id;const offers=d.offers.filter(q=>q.scope==='Full scope'&&(!q.valid||q.valid>=today())).sort((a,b)=>offerTotal(a)-offerTotal(b));
 if(!offers.length){showInfo('A cost basis is required',`<p>Record a current, full-scope vendor offer for ${E(d.title)} before issuing a customer quotation.</p>${btn('Record offer','directOffer','plus',true)}`);return;}
 form('Issue customer quotation',hfield('End client',`<strong>${E(d.client)}</strong>`,true)+hfield('Vendor cost basis',`<select name="offer">${offers.map(q=>`<option value="${E(q.id)}">${E(q.vendor)} · PKR ${num(offerTotal(q))} · ${E(q.ref||q.basis)}</option>`).join('')}</select>`,true)+hfield('Target gross margin · %',inp('margin',18,'number',true,'min="0" max="99.9" step=".01"'))+hfield('GST · %',inp('gst',0,'number',true,'min="0" max="100" step=".01"'))+hfield('Quotation valid until',inp('valid',shift(15),'date',true))+hfield('Delivery, warranty and payment terms',area('terms'),true)+'<div class="note wide" id="quotePreview"></div>','quote','Issue revision '+(d.quotes.length+1),'Costs are allocated proportionally to item value. Review the selling price and enter the applicable GST.');
 updatePreview();
}
function updatePreview(){
 if(!$('#quotePreview'))return;try{const d=getDeal(),p=Object.fromEntries(new FormData($('#entry')));
 const x=applyChange(d,{id:d.id,version:d.version,key:requestKey,action:'quote',data:p},'Preview',new Date().toISOString()),q=latestQuote(x);
 $('#quotePreview').textContent=`Selling price PKR ${num(q.net)} · Gross profit PKR ${num(q.net-q.cost)} · Total with GST PKR ${num(q.total)}`;}catch(e){$('#quotePreview').textContent=e.message;}
}
function taskForm(d,t,date){
 selected=d.id;editingTask=t?.id||'';
 form(t?'Edit action item':'New action item',hfield('Opportunity',`<strong>${E(d.title)}</strong>`,true)+hfield('Deliverable',inp('title',t?.title,'text',true,'maxlength="180"'),true)+hfield('Assigned to',sel('owner',TEAM,t?.owner||d.owner))+hfield('Workstream',sel('workstream',WORKSTREAMS,workstream(t||{})))+
 hfield('Deadline date',inp('due',t?.due||date||today(),'date',true))+
 hfield('Deadline time · Karachi',inp('dueTime',t?.dueTime||'17:00','time',true))+
 hfield('Planned work block',`<select name="duration">${DURATIONS.map(n=>`<option value="${n}" ${n===(t?.duration||0)?'selected':''}>${n?n+' minutes':'Deadline only'}</option>`).join('')}</select>`)+
 hfield('Priority',sel('priority',['Normal','High','Low'],t?.priority)),'task','Save action item');
}
async function change(id,version,action,data,key=uid()){
 const cmd={id,version,key,action,data,...(['task','contract'].includes(action)?{scheduleVersion:1}:{})},rr=records(),old=rr.find(d=>d.id===id);
 const d=practice?applyChange(old,cmd,'Example user',new Date().toISOString()):await call('saveRecord',cmd);
 const i=rr.findIndex(x=>x.id===id);if(i<0)rr.push(d);else rr[i]=d;return d;
}
function download(name,body,type){const url=URL.createObjectURL(new Blob([body],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),20000);}
function printQuote(d,q){
 $('#printout').innerHTML=`<header style="padding:0;height:auto;display:block;border-bottom:2px solid #144d3c"><h1>Bricklix (Pvt.) Ltd.</h1><p>Office G03, Hashim Center, AA Block, Bahria Town, Lahore<br>support@bricklix.com</p></header><h2>Commercial quotation</h2><p>Prepared for ${E(q.client)}<br>${E(q.title)}<br>Reference ${E(q.ref||d.id)} / R${q.revision}<br>Issued ${E(q.at.slice(0,10))} · Valid until ${E(q.valid)}</p><table><thead><tr><th>Equipment / specification</th><th>Qty</th><th>Unit price · PKR</th><th>Amount · PKR</th></tr></thead><tbody>${q.lines.map(l=>`<tr><td>${E(l.name)}</td><td>${l.qty}</td><td>${num(l.price)}</td><td>${num(l.qty*l.price)}</td></tr>`).join('')}</tbody></table><p class="right">Subtotal PKR ${num(q.net)}<br>GST (${q.gst}%) PKR ${num(q.tax)}<br><strong>Grand total PKR ${num(q.total)}</strong></p><h3>Commercial terms</h3><p>${E(q.terms||'As agreed in writing.')}</p>${practice?'<p>Example quotation · fictional portfolio</p>':''}`;
 window.print();
}
document.addEventListener('submit',async ev=>{
 if(ev.target.id!=='entry')return;ev.preventDefault();if(pending)return;
 const f=ev.target,p=Object.fromEntries(new FormData(f));if(dialogMode==='choose'){selected=p.id;selectDeal.after(getDeal());return;}
 pending=true;const submit=f.querySelector('[type=submit]');submit.disabled=true;
 try{
  if(dialogMode==='contact'){
   const saved=await call('saveContact',{...p,id:p.id||requestKey});
   info.contacts=[...(info.contacts||[]).filter(c=>c.id!==saved.id),saved];
   $('#modal').close();render();toast('Contact saved to the directory.');return;
  }
  const newRecord=dialogMode==='newOpp',d=newRecord?null:getDeal(),id=newRecord?requestKey:d.id,action=['newOpp','editOpp'].includes(dialogMode)?'opportunity':dialogMode;
  if(action==='offer')p.lines=Array.from(f.querySelectorAll('.lineItem'),r=>({name:r.querySelector('[name=model]').value,qty:r.querySelector('[name=qty]').value,unit:r.querySelector('[name=unit]').value}));
  if(action==='task')p.taskId=editingTask;
  const saved=await change(id,d?.version||0,action,p,requestKey);
  $('#modal').close();if(action==='task'&&route==='tasks'){scheduleDate=p.due;render();toast('Action item saved.');return;}navigate('deal',saved.id);tab=action==='quote'?'Customer quotes':action==='offer'?'Vendor comparison':action==='task'?'Actions':'Overview';render();toast(practice?'Example portfolio updated.':'Saved to the company portfolio.');
 }catch(e){$('#formError').textContent=e.message;}finally{pending=false;submit.disabled=false;}
});
document.addEventListener('input',ev=>{
 if(ev.target.id==='find'){find=ev.target.value;$('#tableTarget').innerHTML=dealTable(filterDeals([...records()].sort((a,b)=>b.updated.localeCompare(a.updated))));}
 if(ev.target.id==='contactSearch')$('#contactRows').innerHTML=contactRows(records(),ev.target.value);
 if(ev.target.closest('#entry')&&dialogMode==='quote')updatePreview();
});
document.addEventListener('change',async ev=>{
 const el=ev.target;
 if(el.id==='directoryKind'){directoryKind=el.value;$('#contactRows').innerHTML=contactRows(records(),$('#contactSearch').value);}
 if(el.id==='mode'){practice=el.value==='Example portfolio';try{sessionStorage.setItem('brx-mode',practice?'examples':'live')}catch{}navigate('overview');}
 if(el.id==='filter'||el.id==='scope'){if(el.id==='filter')filter=el.value;else scope=el.value;render();}
 if(el.id==='taskFilter'){taskFilter=el.value;render();}
 if(el.id==='plannerOwner'){scheduleOwner=el.value;render();}
 if(el.id==='plannerDate'){scheduleDate=el.value||today();render();}
 if(el.id==='plannerStream'){scheduleStream=el.value;render();}
 if(el.name==='workstream'&&dialogMode==='task') updateTaskOwners(el.value);
 if(el.name==='currency'){const fx=$('[name=fx]');fx.readOnly=el.value==='PKR';fx.value=fx.readOnly?'1':'';}
 if(el.id==='restore'&&el.files[0]){try{const file=el.files[0];if(file.size>3.5e6)throw Error('Choose a journal smaller than 3.5 MB.');const n=await call('restoreJournal',JSON.parse(await file.text()));await refresh();toast('Restored '+n+' opportunities.');}catch(e){toast(e.message);}el.value='';}
});
document.addEventListener('click',async ev=>{
 const el=ev.target.closest('[data-act]');if(!el||pending)return;const a=el.dataset.act,id=el.dataset.id;
 try{
  if(a==='nav'){ev.preventDefault();navigate(el.dataset.to);}
  else if(a==='menu'){const open=$('#rail').classList.toggle('show');$('#shell').classList.toggle('menu-open',open);$('.menuBtn').setAttribute('aria-expanded',open);}
  else if(a==='newContact'||a==='editContact')contactForm(a==='editContact'?info.contacts.find(c=>c.id===id):null,el.dataset.kind,el.dataset.company);
  else if(a==='deal')navigate('deal',id);
  else if(a==='stageFilter'){navigate('opps');filter=el.dataset.stage;render();}
  else if(a==='tab'){tab=el.dataset.tab;if(tab==='Documents')void loadCommercial();render();}
  else if(a==='compare'){navigate('deal',id);tab='Vendor comparison';render();}
  else if(a==='newOpp'||a==='editOpp')oppForm(a==='editOpp');
  else if(a==='newOffer')selectDeal(offerForm);
  else if(a==='directOffer')offerForm(getDeal());
  else if(a==='newQuote')selectDeal(quoteForm);
  else if(a==='plannerView'){scheduleView=el.dataset.view;render();}
  else if(a==='plannerMove'){moveSchedule(Number(el.dataset.step));render();}
  else if(a==='plannerToday'){scheduleDate=today();render();}
  else if(a==='plannerDay'){scheduleDate=el.dataset.date;scheduleView='Day';render();}
  else if(a==='newTask')selectDeal(d=>taskForm(d,null,route==='tasks'?scheduleDate:null));
  else if(a==='contract'){const d=getDeal();form('Record agreement',hfield('Agreement type',sel('side',['Customer order','Supplier contract']))+hfield('Contract / PO number',inp('number','','text',true))+hfield('Counterparty',inp('party',d.client,'text',true))+hfield('Contract value · PKR',inp('value','','number',true,'min="0" step=".01"'))+hfield('Signed on',inp('signed',today(),'date',true))+hfield('Delivery deadline',inp('delivery','','date',true))+hfield('Warranty expiry',inp('warranty','','date'))+hfield('Delivery time · Karachi',inp('dueTime','17:00','time',true))+hfield('Delivery owner',sel('owner',TEAM.filter(e=>e!==ACCOUNTS_MAILBOX),d.owner))+hfield('Signed agreement / Drive link',inp('doc','','url'),true)+hfield('Payment milestones and acceptance terms',area('terms'),true),'contract','Record agreement');}
  else if(a==='editTask'){selected=id;const d=getDeal();taskForm(d,d.tasks.find(t=>t.id===el.dataset.task));}
  else if(a==='addLine')$('#lines').insertAdjacentHTML('beforeend',itemLine());
  else if(a==='removeLine'&&document.querySelectorAll('.lineItem').length>1)el.closest('.lineItem').remove();
  else if(a==='complete'){pending=true;try{const d=records().find(d=>d.id===id);await change(id,d.version,'complete',{taskId:el.dataset.task,done:el.checked});}finally{pending=false;render();}}
  else if(a==='dismiss')$('#modal').close();
  else if(a==='refresh')await refresh();
  else if(a==='offerInfo'){const q=getDeal().offers.find(o=>o.id===el.dataset.q);showInfo(q.vendor,`<p>${E(q.ref||'Vendor offer')} · ${E(q.basis)} · ${E(q.currency)}</p><div class="tablewrap"><table><tr><th>Model / specification</th><th>Qty</th><th>Unit cost</th></tr>${q.lines.map(l=>`<tr><td>${E(l.name)}</td><td>${l.qty}</td><td>${num(l.unit)}</td></tr>`).join('')}</table></div><p>Freight PKR ${num(q.freight)} · Duty PKR ${num(q.duty)} · Other PKR ${num(q.other)}</p><p><strong>Landed cost PKR ${num(offerTotal(q))}</strong></p><p class="long">${E(q.terms)}</p>${q.doc?`<a href="${E(q.doc)}" target="_blank" rel="noopener noreferrer">Open vendor document</a>`:''}`);}
  else if(a==='print'){const d=records().find(x=>x.id===id);printQuote(d,d.quotes.find(q=>q.id===el.dataset.q));}
  else if(a==='csv'){const rows=[['Opportunity','End client','Reference','Route','Stage','Owner','Value PKR','Deadline'],...filterDeals(records()).map(d=>[d.title,d.client,d.ref,d.channel,d.stage,d.owner,dealValue(d),d.deadline])];const protect=s=>{const v=String(s);return '"'+(/^\s*[=+\-@\t\r]/.test(v)?"'":'')+v.replace(/"/g,'""')+'"';};download('Bricklix-opportunities.csv','\ufeff'+rows.map(r=>r.map(protect).join(',')).join('\r\n'),'text/csv');}
  else if(a==='backup'){const b=await call('backupJournal');download('Bricklix-company-journal-'+today()+'.json',JSON.stringify(b,null,2),'application/json');toast('Company journal exported.');}
 }catch(e){toast(e.message);}
});
demo=samples();render();refresh(true);



