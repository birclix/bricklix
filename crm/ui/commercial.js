const docCategories=['Customer inquiry','Vendor quote','RFQ sent','Customer quotation','Customer acceptance','Signed contract','Needs review'];
const commercial={state:null,error:'',loading:false,view:'Review queue',filter:'',category:'All categories',busy:false,documentId:''};
const commercialButton=(label,action,iconName,extra='')=>`<button class="btn ${action==='scan'?'primary':''}" type="button" data-commercial="${action}" ${extra}>${iconName?icon(iconName):''}${E(label)}</button>`;
const wordLink=doc=>'/api/document-word?id='+encodeURIComponent(doc.id);
const openSource=(url,label='Open original')=>url?`<a class="quiet" target="_blank" rel="noopener noreferrer" href="${E(url)}">${E(label)}</a>`:'';
const docLink=(doc,download)=>'/api/document-pdf?id='+encodeURIComponent(doc.id)+(download?'&download=1':'');
async function loadCommercial(){
 if(commercial.loading)return;commercial.loading=true;commercial.error='';
 try{commercial.state=await call('getCommercial');}catch(e){commercial.error=e.message;}
 finally{commercial.loading=false;if(['commercial','deal','rfq','vendors','sales','settings','overview'].includes(route))render();}
}
function dealLabel(id){const d=real.find(x=>x.id===id);return d?d.ref?d.ref+' � '+d.title:d.title:'Unlinked';}
function linkedDeals(selected=''){
 return '<select name="deal"><option value="">Unlinked</option>'+real.map(d=>`<option value="${E(d.id)}" ${d.id===selected?'selected':''}>${E(dealLabel(d.id))}</option>`).join('')+'</select>';
}
function commercialCard(x,filed){
 return `<article class="commercial-row"><span class="equip">${icon(x.source==='Gmail'?'quotes':'grid')}</span><div class="commercial-main">
   <div class="tagrow">${pill(x.kind)}${pill(x.source+' � '+x.direction)}<small>${E(shortDate(x.at))}</small></div>
   <strong>${E(x.title)}</strong>
   ${x.contact?`<small>${E(x.contact)}</small>`:''}${x.summary?`<p>${E(x.summary)}</p>`:''}
   ${x.attachments.length?`<small>Attachments � ${E(x.attachments.join(', '))}</small>`:''}
   ${filed?`<small>Filed in ${E(dealLabel(x.deal))} � ${E(shortDate(x.filedAt))}</small>`:''}</div>
   <div class="actions">${openSource(x.url)}${filed?`<button class="btn" data-work="record" data-id="${E(x.id)}">View details</button>`:commercialButton('Review','review','',`data-id="${E(x.id)}"`)}</div></article>`;
}
function generatedRow(d){
 return `<article class="commercial-row"><span class="equip">${icon('quotes')}</span><div class="commercial-main">
  <div class="tagrow">${pill(d.type)}${pill(d.status,d.status==='Sent'?'p4':'p2')}</div><strong>${E(d.title)}</strong>
  <small>${E(d.ref)} � ${E(d.party)} � ${E(dealLabel(d.deal))}</small>
  ${d.recipient?`<small>Recipient � ${E(d.recipient)}</small>`:''}</div>
  <div class="actions"><a class="quiet" href="${docLink(d,true)}">Download PDF</a>${d.letterhead?'<a class="quiet" href="'+wordLink(d)+'">Download Word</a>':''}${commercialButton('Open','document','',`data-id="${E(d.id)}"`)}</div></article>`;
}
const deskForms=deal=>commercialButton('New RFQ','newRFQ','plus',`data-deal="${E(deal||'')}"`)+commercialButton('New quotation','newQuoteDoc','plus',`data-deal="${E(deal||'')}"`);
function commercialDesk(){
 const state=commercial.state;
 if(practice)return head('Commercial desk','Gmail, Drive and outbound documents.')+blank('Switch to Company portfolio to open the commercial desk.');
 const title=head('Inbox & documents','Review new Gmail and Drive arrivals. Find analysed quotes in their quotation registers.',deskForms());
 if(!state)return title+blank(commercial.error||'Loading the commercial desk.');
 const views=['Review queue','Filed records','Generated documents'];
 const tabs=`<div class="tabs">${views.map(v=>`<button class="${commercial.view===v?'on':''}" type="button" data-commercial="view" data-view="${E(v)}">${E(v)}${v==='Review queue'?' ('+state.queue.length+')':''}</button>`).join('')}</div>`;
 const filter=`<div class="planner-filters"><label>Search<input id="commercial-search" type="search" value="${E(commercial.filter)}" placeholder="Company, subject or reference"></label><label>Category<select id="commercial-category">${opt(['All categories',...docCategories],commercial.category)}</select></label></div>`;
 const list=commercial.view==='Review queue'?state.queue:commercial.view==='Filed records'?state.files:state.drafts;
 const match=x=>(commercial.category==='All categories'||x.kind===commercial.category||x.type===({['RFQ sent']:'RFQ',['Customer quotation']:'Quotation'}[commercial.category]))&&
 [archiveRecordText(x),x.contact,x.party,x.ref,x.summary].filter(Boolean).join(' ').toLowerCase().includes(commercial.filter.toLowerCase().trim());
 const isQueue=commercial.view==='Review queue';
 const rows=list.filter(match).map(x=>commercial.view==='Generated documents'?generatedRow(x):commercialCard(x,!isQueue)).join('');
 let contents=`<section class="panel">${panelHead(commercial.view,isQueue?'Approve a suggested category and choose where the record belongs.':'',isQueue?commercialButton(commercial.busy?'Scanning.':'Scan Gmail and Drive','scan','clock',commercial.busy?'disabled':''):'')}${filter}${rows||blank('No records match this view.')}</section>`;
 
 const connectionNote=!state.mailConnected?'<p class="notice">Support mailbox read access is pending. Reconnect Google Workspace from <button class="quiet" data-act="nav" data-to="settings">Connections</button>.</p>':'';
 return title+connectionNote+`<div class="planner-counts"><span><strong>${state.queue.length}</strong> to review</span><span><strong>${state.files.length}</strong> filed</span><span><strong>${state.drafts.length}</strong> generated</span></div>`+
 tabs+(commercial.error?`<p class="notice error">${E(commercial.error)}</p>`:'')+contents;
}
function sourceSettings(s){
 const status=s.lastScan?new Date(s.lastScan).toLocaleString('en-PK',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Karachi'}):'Awaiting first scan';
 const folders=s.folders.length?s.folders.map(f=>`<article class="commercial-row"><div class="commercial-main"><strong>${E(f.label)}</strong><small>${E(f.kind)}</small></div>${openSource('https://drive.google.com/drive/folders/'+encodeURIComponent(f.id),'Open folder')}</article>`).join(''):blank('Add the Drive folders that hold vendor quotes, customer quotations, and signed contracts.');
 return `<div class="wsGrid"><section class="panel pad"><h2>Support Gmail</h2><p>${pill(s.mailConnected?'Read access enabled':'Read access pending')}${pill(s.sending?'Send access enabled':'Send access pending')}</p>
  <p>Scans recent inbox and sent messages for subjects, snippets, and attachment names. Review and approve each suggested filing.</p>
  <p>Last scan � ${E(status)}</p>${s.scanErrors.map(x=>`<p class="notice error">${E(x)}</p>`).join('')}</section>
  <section class="panel pad"><h2>Google Drive folders</h2><p>${pill(s.driveConnected?'Metadata access enabled':'Metadata access pending')}</p>${folders}
  ${s.olderDrive?commercialButton('Load older Drive files','scanOlder','clock'):''}
  ${info.role==='Administrator'?commercialButton('Set up folders','folders','edit'):''}</section></div>`;
}
function commercialForm(title,id,html,action){
 showInfo(title,`<form id="${id}" class="commercial-form">${html}<p data-commercial-error class="notice error" role="alert" hidden></p><div class="actions"><button class="btn primary" type="submit">${E(action)}</button><button class="btn" type="button" data-act="dismiss">Close</button></div></form>`);
}
function reviewItem(x){
 commercialForm(x.title,'commercial-file',
  `<p>${E(x.source)} � ${E(x.direction)} � ${E(x.contact)} ${openSource(x.url)}</p><p>${E(x.summary)}</p>`+
  inp('id',x.id,'hidden')+hfield('Confirm category',sel('kind',docCategories,x.kind))+hfield('Link to opportunity',linkedDeals(x.deal)),'Approve and file');
}
function replaceFolder(d){
 return `<div class="folder-line"><input name="label" placeholder="Folder label" required maxlength="80" value="${E(d?.label)}" aria-label="Folder label"><input name="id" placeholder="Drive folder URL or ID" required value="${E(d?.id)}" aria-label="Drive folder URL or ID"><select name="kind" aria-label="Filing category">${opt(docCategories,d?.kind||'Needs review')}</select>${commercialButton('Remove','removeFolder','')}</div>`;
}
function prepareFolders(){
 commercialForm('Drive folder mapping','commercial-folders','<p>Map each folder to a category. The support account must be able to view it. Only file names, dates, and links are indexed.</p><div id="commercial-folder-lines">'+commercial.state.folders.map(replaceFolder).join('')+'</div>'+commercialButton('Add folder','addFolder','plus'),'Save folder mapping');
}
function documentLine(type){
 return `<div class="document-line">
  <label>Equipment or specification<textarea name="description" required maxlength="850" rows="2"></textarea></label>
  <label>Quantity<input name="qty" type="number" value="1" min="0.01" step="0.01" required></label>
  ${type==='Quotation'?'<label>Unit PKR<input name="price" type="number" min="0" max="10000000000" step="0.01" required></label>':''}
  ${commercialButton('Remove','removeLine','')}</div>`;
}
function documentForm(type,dealId){
 const d=real.find(r=>r.id===dealId);
 commercial.documentId=uid();
 commercialForm(type==='RFQ'?'Create a request for quotation':'Create a customer quotation','commercial-document',
  inp('type',type,'hidden')+
  '<div class="commercial-form-grid">'+hfield(type==='RFQ'?'Supplier name':'Customer name',inp('party',type==='Quotation'?d?.client||'':'','text',true,'maxlength="180"'))+
  hfield('Recipient email',inp('recipient','','email',false,'maxlength="180"'))+hfield('Subject / equipment',inp('title',d?.title||'','text',true,'maxlength="200"'))+
  hfield(type==='RFQ'?'Vendor response deadline':'Quotation valid until',inp('deadline',shift(7),'date',true))+
  hfield('Link to opportunity',linkedDeals(dealId))+
  (type==='Quotation'?hfield('GST %',inp('gst','0','number',true,'max="100" min="0" step="0.01"')):'')+'</div>'+
  '<h3>Line items</h3><div id="commercial-document-lines">'+documentLine(type)+'</div>'+commercialButton('Add line','addLine','plus',`data-type="${type}"`)+
  hfield('Terms, delivery or special instructions',area('terms'))+
  '<p class="faint">'+(commercial.state?.archive?.letterhead?'Uses the official Bricklix letterhead for PDF and Word.':'Uses the default Bricklix PDF layout.')+' Review the document before sending.</p>','Generate document');
}
function documentDetail(d){
 const ready=commercial.state?.sending;
 showInfo(d.ref,`<p><strong>${E(d.title)}</strong> � ${E(d.status)}</p><p>From support@bricklix.com � To ${E(d.recipient||'No email entered')}</p>
  <div class="actions">${openSource(docLink(d,false),'Preview PDF')}<a class="btn" href="${docLink(d,true)}">Download PDF</a>
  ${d.letterhead?'<a class="btn" href="'+wordLink(d)+'">Download Word</a>':''}
  ${ready&&d.recipient&&d.status==='Draft'?`<form id="commercial-send">${inp('id',d.id,'hidden')}${inp('recipient',d.recipient,'hidden')}<button type="submit" class="btn primary">Send to ${E(d.recipient)}</button><p data-commercial-error class="notice error" hidden></p></form>`:''}</div>
  ${!ready?'<p class="notice">Connect support Gmail in Workspace setup to enable sending.</p>':''}
  ${d.status==='Check Sent mail'?'<p class="notice">Check Gmail Sent for this reference before attempting another send.</p>':''}`);
}
function opportunityFiles(d){
 const matches=commercial.state;
 const filed=matches?.files.filter(x=>x.deal===d.id)||[];
 const drafts=matches?.drafts.filter(x=>x.deal===d.id)||[];
 return '<section class="panel">'+panelHead('Linked records','Approved emails, Drive documents and generated RFQs or quotes.',deskForms(d.id))+
  (filed.map(x=>commercialCard(x,true)).concat(drafts.map(generatedRow)).join('')||blank(commercial.loading?'Loading linked records.':'No commercial documents filed here.'))+'</section>';
}
document.addEventListener('click',async ev=>{
 const el=ev.target.closest('[data-commercial]');if(!el||commercial.busy)return;
 const a=el.dataset.commercial,id=el.dataset.id,state=commercial.state;
 if(a==='openInbox'){commercial.view='Review queue';navigate('commercial');}
 else if(a==='view'){commercial.view=el.dataset.view;commercial.filter='';commercial.category='All categories';render();}
 else if(a==='newRFQ'||a==='newQuoteDoc'){if(practice){toast('Switch to Company portfolio first.');return;}if(a==='newRFQ')openWorksheet(el.dataset.deal,el.dataset.source);else documentForm('Quotation',el.dataset.deal);}
 else if(a==='addLine'){if($('#commercial-document-lines').children.length<24)$('#commercial-document-lines').insertAdjacentHTML('beforeend',documentLine(el.dataset.type));}
 else if(a==='removeLine'){const list=$('#commercial-document-lines');if(list.children.length>1)el.closest('.document-line').remove();}
 else if(a==='review'){const item=[...(state?.queue||[]),...(state?.files||[])].find(x=>x.id===id);if(item)reviewItem(item);}
 else if(a==='document'){const d=state?.drafts.find(x=>x.id===id);if(d)documentDetail(d);}
 else if(a==='folders')prepareFolders();
 else if(a==='addFolder'){const list=$('#commercial-folder-lines');if(list.children.length<8)list.insertAdjacentHTML('beforeend',replaceFolder());}
 else if(a==='removeFolder')el.closest('.folder-line').remove();
 else if(a==='scan'||a==='scanOlder'){
  commercial.busy=true;render();
  try{const r=await call('scanCommercial',{older:a==='scanOlder'});await loadCommercial();toast(r.skipped||(r.errors?.length?'Scan finished with connection errors. See Connections.':`Checked ${r.scanned} items � ${r.added} new for review`));}
  catch(e){commercial.error=e.message;}finally{commercial.busy=false;render();}
 }
});
document.addEventListener('change',ev=>{
 if(ev.target.id==='commercial-category'){commercial.category=ev.target.value;render();}
 if(ev.target.id==='commercial-search'){commercial.filter=ev.target.value;render();const next=$('#commercial-search');next?.focus();}
});
document.addEventListener('submit',async ev=>{
 const f=ev.target;
 if(!['commercial-file','commercial-folders','commercial-document','commercial-send'].includes(f.id))return;
 ev.preventDefault();if(commercial.busy)return;
 const payload=Object.fromEntries(new FormData(f)),btn=f.querySelector('[type=submit]'),err=f.querySelector('[data-commercial-error]');
 const fields=(group,names)=>Array.from(f.querySelectorAll(group),x=>Object.fromEntries(names.map(n=>[n,x.querySelector('[name='+n+']')?.value])));
 commercial.busy=true;btn.disabled=true;err.hidden=true;
 try{
  let d;
  if(f.id==='commercial-document'){
   payload.id=commercial.documentId;payload.lines=fields('.document-line',['description','qty','price']);
   d=await call('saveDocument',payload);
  }else if(f.id==='commercial-folders')await call('setCommercialFolders',{folders:fields('.folder-line',['id','label','kind'])});
  else if(f.id==='commercial-file')await call('fileCommercial',payload);
  else d=await call('sendDocument',payload);
  await loadCommercial();
  if(d)documentDetail(d);else $('#modal').close();
  toast(f.id==='commercial-send'?'Sent from support@bricklix.com':f.id==='commercial-document'?'Document generated':'Saved');
 }catch(e){err.textContent=e.message;err.hidden=false;}
 finally{commercial.busy=false;btn.disabled=false;}
});

