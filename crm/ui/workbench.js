const defaultRfqTerms = [
 'Quote alternatives separately. State the exact offered model and configuration and attach manufacturer datasheets and a compliance statement.',
 'Price: itemized unit prices, currency, GST separately and the total. List options and exclusions separately.',
 'Delivery basis: FOR Islamabad. Confirm availability, delivery lead time by item and freight, insurance and unloading inclusions.',
 'Installation, commissioning and three days of on-site training. State electrical, civil, foundation and utility requirements.',
 'Warranty period, coverage, exclusions, claim process, service response and spare parts availability.',
 'Payment terms, quotation validity and manufacturer authorization.'
].join('\n\n');
function blankSheet() {
  return {party:'Sales / Technical Quotations Department',recipient:'',title:'',deal:'',deadline:shift(7),terms:defaultRfqTerms,lines:[{description:'',qty:''}],error:'',source:'',id:uid()};
}
let rfqSheet, rfqBusy=false;
const commercialDrafts = () => commercial.state?.drafts || [];
const priceText = record => record.total == null ? 'See line items' : (record.currency || '')+' '+num(record.total);
const filedRecords = (kind,deal) => practice ? [] : (commercial.state?.files || []).filter(f => f.kind===kind && (!deal||f.deal===deal));
const archiveRecordText = (file) => [file.title,file.analysis?.party,file.analysis?.equipment,file.analysis?.ref,dealLabel(file.deal)].filter(Boolean).join(' ');

function analysedRegister(kind, deal) {
  if (practice) return '';
  if (!commercial.state) return blank(commercial.error || 'Loading imported records…');
  const files = filedRecords(kind, deal);
  if (!files.length) return '';
  const equipment = [...new Set(files.map(f=>f.analysis?.group).filter(Boolean))].sort();
  return `<section class="panel register-panel">${panelHead(kind==='Vendor quote'?'Imported vendor quotations':kind==='Customer quotation'?'Imported customer quotations':kind==='Signed contract'?'Imported agreements':'Imported RFQs',files.length+' records with their source documents')}
    <div class="controls"><label>Search records<input type="search" data-register-search placeholder="Company, model or reference"></label><label>Equipment group<select data-register-group>${opt(['All equipment',...equipment],'All equipment')}</select></label></div>
    <div class="tablewrap"><table><thead><tr><th>Company / reference</th><th>Equipment & opportunity</th><th>Quoted amount</th><th>Delivery / validity</th><th>Review</th></tr></thead><tbody>${files.map(f=>{
      const a=f.analysis||{};
      return `<tr data-record-row data-search="${E(archiveRecordText(f).toLowerCase())}" data-group="${E(a.group)}"><td><button class="tablelink" data-work="record" data-id="${E(f.id)}">${E(a.party||f.contact||f.title)}<small>${E(a.ref||f.title)}</small></button></td><td>${E(a.equipment||f.title)}<small>${E(dealLabel(f.deal))}</small></td><td><strong>${E(priceText(a))}</strong><small>${E(a.taxBasis||a.basis||'')}</small></td><td>${E(a.delivery||'Not stated')}<small>${E(a.validity||'Validity not stated')}</small></td><td>${pill(a.notes?'Check details':f.analysis?'Analysed':'Pending',a.notes?'p2':'p4')}</td></tr>`;
    }).join('')}</tbody></table></div><p class="pad register-empty" hidden>No matching records.</p></section>`;
}

function showFiledRecord(file) {
  const a=file.analysis;
  showInfo(a?.equipment||file.title,`<p>${E(file.kind)} · ${E(dealLabel(file.deal))}</p>
    <div class="actions">${openSource(file.url,'Open original')}${commercialButton('Edit filing','review','',`data-id="${E(file.id)}"`)}</div>`+
    (!a?blank('Open the original to see the commercial terms.'):`
    <div class="facts section">${[['Company',a.party],['Reference',a.ref],['Date',a.date],['Quoted amount',priceText(a)],['Tax treatment',a.taxBasis],['Price basis',a.basis],['Delivery',a.delivery],['Validity',a.validity]].map(([k,v])=>`<div><label>${E(k)}</label><b>${E(v||'Not stated')}</b></div>`).join('')}</div>
    ${a.notes?`<p class="notice">${E(a.notes)}</p>`:''}
    ${a.lines?.length?`<div class="tablewrap"><table><thead><tr><th>Item / option</th><th>Qty</th><th>Unit price</th><th>Quoted amount</th></tr></thead><tbody>${a.lines.map(l=>`<tr><td>${E(l[0])}</td><td>${E(l[1]??'—')}</td><td>${l[2]==null?'—':num(l[2])}</td><td>${l[3]==null?'—':num(l[3])}</td></tr>`).join('')}</tbody></table></div>`:''}
    ${a.terms?`<h3>Commercial terms</h3><p class="long">${E(a.terms)}</p>`:''}
    ${file.kind==='RFQ sent'?`<div class="actions">${commercialButton('Use as RFQ starting point','newRFQ','plus',`data-deal="${E(file.deal)}" data-source="${E(file.id)}"`)}</div>`:''}`));
}

function openWorksheet(deal, source) {
  rfqSheet=blankSheet();
  rfqSheet.deal=deal||'';
  const record=filedRecords('RFQ sent').find(x=>x.id===source)?.analysis;
  if (record) {
    rfqSheet.title=record.equipment;
    rfqSheet.lines=record.lines.map(l=>({description:l[0],qty:''}));
  }
  if ($('#modal').open) $('#modal').close();
  navigate('rfq');
}

function worksheet() {
  const title=head('RFQ worksheet','Enter machine requirements or upload a specification. Review the draft before sending.');
  if (practice) return title+blank('Switch to Company portfolio to create an RFQ.');
  const s=rfqSheet ||= blankSheet();
  const official=commercial.state?.archive?.letterhead;
  return title+`<div class="worksheet-layout"><form id="rfq-sheet" class="panel pad commercial-form">
    <h2>Supplier & enquiry</h2><div class="commercial-form-grid">
    ${hfield('Supplier or department',inp('party',s.party,'text',true,'maxlength="180"'))}
    ${hfield('Recipient email (optional)',inp('recipient',s.recipient,'email',false,'maxlength="180"'))}
    ${hfield('Equipment / subject',inp('title',s.title,'text',true,'maxlength="200"'))}
    ${hfield('Response deadline',inp('deadline',s.deadline,'date',true))}
    ${hfield('Opportunity',linkedDeals(s.deal))}</div>
    <h2>Equipment & specifications</h2>
    <details class="sheet-source" ${s.source?'open':''}><summary>Upload a document or paste a brief</summary>
      <p>Searchable PDF, Word or text, up to 3 MB. Review the extracted text before using it.</p>
      <input type="file" id="rfq-source" accept=".pdf,.docx,.txt" aria-label="Upload specification" ${rfqBusy?'disabled':''}>
      ${s.source?`<p class="faint">Loaded ${E(s.source)}</p>`:''}
      <label class="field">Specification text<textarea name="brief" maxlength="16000" rows="5">${E(s.brief||'')}</textarea></label>
      <button type="button" class="btn" data-work="populate" ${rfqBusy?'disabled':''}>Add text to equipment rows</button>
    </details>
    <div class="sheet-lines">${s.lines.map((l,i)=>`<div class="sheet-line"><label>Machine / specification<textarea name="description" rows="3" maxlength="850" required>${E(l.description)}</textarea></label><label>Qty (optional)<input name="qty" type="number" value="${E(l.qty)}" min="0.01" max="1000000" step="0.01"></label><button type="button" class="quiet" data-work="remove" data-row="${i}" ${s.lines.length===1?'disabled':''} aria-label="Remove equipment row ${i+1}">Remove</button></div>`).join('')}</div>
    <button type="button" class="btn" data-work="add" ${s.lines.length>=24?'disabled':''}>${icon('plus')}Add equipment</button>
    <h2>Commercial requirements</h2>${hfield('Delivery, installation, warranty & payment',`<textarea name="terms" rows="8" maxlength="3200">${E(s.terms)}</textarea>`)}
    <p role="alert" class="notice error" ${s.error?'':'hidden'}>${E(s.error)}</p>
    <div class="sheet-submit"><button class="btn primary" type="submit" ${rfqBusy?'disabled':''}>${rfqBusy?'Working…':'Generate RFQ'}</button>${s.result?`<button class="btn" type="button" data-commercial="document" data-id="${E(s.result)}">Open generated RFQ</button>`:''}</div>
    </form><aside><section class="panel pad"><h2>Bricklix letterhead</h2><p>${pill(official?'Official template active':commercial.state?'Template needs setup':'Checking template',official?'p4':'p2')}</p><p>Generate an editable Word file and PDF with the active template.</p></section>
    <section class="panel pad section"><h2>Recent RFQs</h2>${commercialDrafts().filter(d=>d.type==='RFQ').slice(0,5).map(d=>`<p>${commercialButton(d.ref,'document','',`data-id="${E(d.id)}"`)}</p>`).join('')||'<p>Generated RFQs will appear here.</p>'}</section></aside></div>`;
}

function captureSheet(form) {
  const values = new FormData(form);
  for (const name of ['party','recipient','title','deal','deadline','terms','brief']) rfqSheet[name]=values.get(name);
  rfqSheet.lines=values.getAll('description').map((description,i)=>({description,qty:values.getAll('qty')[i]}));
}
function linesFromBrief(value) {
  const rows=[];
  for (let paragraph of value.trim().split(/\n\s*\n|\n(?=\s*(?:\d+[.)]|[-•])\s+)/)) {
    paragraph=paragraph.trim();
    while (paragraph.length>820) {
      let end=paragraph.lastIndexOf(' ',820);
      if(end<100) end=820;
      rows.push(paragraph.slice(0,end).trim());
      paragraph=paragraph.slice(end).trim();
    }
    if(paragraph) rows.push(paragraph);
  }
  return rows.map(description=>({description,qty:''}));
}
function appendBrief() {
  const rows=linesFromBrief(rfqSheet.brief||'');
  const current=rfqSheet.lines.filter(l=>l.description.trim());
  const fresh=rows.filter(l=>!current.some(c=>c.description===l.description));
  if (!rows.length || current.length+fresh.length>24) {
    rfqSheet.error=rows.length?'Shorten the brief. An RFQ can contain up to 24 equipment rows.':'Upload a specification or paste the technical brief.';
    return;
  }
  rfqSheet.lines=[...current,...fresh];
  rfqSheet.error='';
}

document.addEventListener('input', e=>{
  const panel=e.target.closest('.register-panel');
  if (panel) {
    const query=panel.querySelector('[data-register-search]').value.trim().toLowerCase();
    const group=panel.querySelector('[data-register-group]').value;
    let count=0;
    for(const row of panel.querySelectorAll('[data-record-row]')) {
      row.hidden=!(row.dataset.search.includes(query)&&(group==='All equipment'||row.dataset.group===group));
      if(!row.hidden) count++;
    }
    panel.querySelector('.register-empty').hidden=Boolean(count);
  }
  const form=e.target.closest('#rfq-sheet');
  if (form) captureSheet(form);
});
document.addEventListener('change',async e=>{
  if(e.target.id!=='rfq-source'||!e.target.files[0])return;
  const file=e.target.files[0], sheet=rfqSheet;
  captureSheet(e.target.form);
  rfqBusy=true;sheet.error='';render();
  try {
    if(file.size>3e6)throw Error('Choose a specification below 3 MB.');
    const response=await fetch('/api/requirements-extract?name='+encodeURIComponent(file.name),{method:'POST',headers:{'content-type':'application/octet-stream'},body:file});
    const data=await response.json();
    if(!response.ok)throw Error(data.error||'Could not extract the specification.');
    sheet.brief=data.text;sheet.source=file.name;
    if(sheet===rfqSheet)appendBrief();
  }catch(error){sheet.error=error.message;}
  finally{rfqBusy=false;if(route==='rfq')render();}
});
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-work]');
  if(!button)return;
  const action=button.dataset.work;
  if(action==='record') {
    const file=commercial.state?.files.find(x=>x.id===button.dataset.id);
    if(file)showFiledRecord(file);
    return;
  }
  if(rfqBusy||!$('#rfq-sheet'))return;
  captureSheet($('#rfq-sheet'));
  if(action==='add'&&rfqSheet.lines.length<24)rfqSheet.lines.push({description:'',qty:''});
  if(action==='remove'&&rfqSheet.lines.length>1)rfqSheet.lines.splice(Number(button.dataset.row),1);
  if(action==='populate')appendBrief();
  render();
  if(action==='populate')$('.sheet-source').open=true;
});
document.addEventListener('submit',async e=>{
  if(e.target.id!=='rfq-sheet')return;
  e.preventDefault();
  if(rfqBusy)return;
  captureSheet(e.target);
  const {id,party,recipient,title,deal,deadline,terms,lines}=rfqSheet;
  rfqBusy=true;rfqSheet.error='';render();
  try {
    const doc=await call('saveDocument',{type:'RFQ',id,party,recipient,title,deal,deadline,terms,lines});
    rfqSheet.result=doc.id;rfqSheet.id=uid();
    await loadCommercial();if(route==='rfq'){documentDetail(doc);toast('RFQ generated.');}
  }catch(error){rfqSheet.error=error.message;}
  finally{rfqBusy=false;if(route==='rfq')render();}
});

function integrationStatus() {
  const s=commercial.state, x=info.integration||{};
  if(!s)return blank(commercial.error||'Loading connections…');
  const cards=[
    ['Gmail intake',s.mailConnected,'Recent inbox and sent messages go to Inbox review as suggestions.'],
    ['Email sending',s.sending,'Send documents from support@bricklix.com after reviewing the recipient.'],
    ['Drive intake',s.driveConnected&&s.folders.length,s.folders.length+' mapped folders. Sync indexes filenames and links for review.'],
    ['Calendar & reminders',x.connected&&x.calendar,'Deadlines sync to the shared calendar. Daily reminders use the support mailbox.']
  ];
  const time=s.lastScan?new Date(s.lastScan).toLocaleString('en-PK',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Karachi'})+' PKT':'Never run';
  const canConnect=info.role==='Administrator'&&info.who==='support@bricklix.com';
  return `<section class="panel pad"><h2>Google Workspace</h2><p>Automation account: <strong>support@bricklix.com</strong></p>
    <div class="connection-grid">${cards.map(([label,on,copy])=>`<article><h3>${label}</h3>${pill(on?'Configured':'Setup needed',on?'p4':'p2')}<p>${E(copy)}</p></article>`).join('')}</div>
    <p>Last inbox or Drive scan: ${E(time)}</p>
    ${s.scanErrors.map(e=>`<p class="notice error">${E(e)}</p>`).join('')}
    <div class="actions">${canConnect?`<form action="/api/connect" method="post"><button type="submit" class="btn primary">${x.connected?'Reconnect Google Workspace':'Connect Google Workspace'}</button></form>`:x.connected?'':'<span>Sign in as support@bricklix.com to connect.</span>'}
    ${s.mailConnected||(s.driveConnected&&s.folders.length)?commercialButton(commercial.busy?'Checking…':'Check inbox and folders','scan','clock',commercial.busy?'disabled':''):''}
    ${info.role==='Administrator'?commercialButton('Manage Drive folders','folders','edit'):''}
    ${commercialButton('Open inbox review','openInbox','quotes')}</div></section>`;
}

function analysisImport(){
  if(!info.canImportArchive)return '';
  const files=commercial.state?.files.filter(f=>f.source==='Archive')||[];
  const count=files.filter(f=>f.analysis).length;
  return `<section class="panel pad section"><h3>Archived quote details</h3><p>${count} of ${files.length} originals have structured details.</p>
    <form id="archive-analysis-form" class="commercial-form">
      <label class="field">Reviewed analysis file<input name="analysis" type="file" accept=".json,application/json" required></label>
      <button class="btn" type="submit">Apply reviewed details</button>
      <p id="analysis-status" role="status"></p>
    </form></section>`;
}
let analysisMessage='';
document.addEventListener('submit',async e=>{
  if(e.target.id!=='archive-analysis-form')return;
  e.preventDefault();
  const form=e.target,button=form.querySelector('button'),status=form.querySelector('[role=status]');
  button.disabled=true;
  try{
    const file=form.elements.analysis.files[0];
    if(!file||file.size>350000)throw Error('Choose a reviewed JSON analysis file below 350 KB.');
    const response=await fetch('/api/archive-analysis',{method:'POST',headers:{'content-type':'application/json'},body:await file.text()});
    const value=await response.json();
    if(!response.ok)throw Error(value.error||'Could not save the archive details.');
    analysisMessage=value.matched+' originals matched. '+value.updated+' records updated.';
    await loadCommercial();
    const current=$('#analysis-status');if(current){current.textContent=analysisMessage;current.closest('details').open=true;}
    toast(analysisMessage);
  }catch(error){status.textContent=error.message;}
  finally{button.disabled=false;}
});
