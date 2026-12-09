import { randomUUID } from 'node:crypto';
import { unseal } from './auth.mjs';
import { mutate,readState } from './store.mjs';
import { archiveView } from './archive.mjs';
import { hasLetterhead,letterheadSource,overlayLetterhead } from './letterhead.mjs';

export const SUPPORT='support@bricklix.com';
export const CATEGORIES=['Customer inquiry','Vendor quote','RFQ sent','Customer quotation','Customer acceptance','Signed contract','Needs review'];
const sendScope='https://www.googleapis.com/auth/gmail.send';
const readScope='https://www.googleapis.com/auth/gmail.readonly';
const driveScope='https://www.googleapis.com/auth/drive.metadata.readonly';
const isId=s=>typeof s==='string'&&/^[\w-]{6,120}$/.test(s);
const isDocumentId=s=>typeof s==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(s);
const emailPattern=/^[a-z0-9][a-z0-9.!#$%&'+=_^{}~-]{0,90}@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;
const knownCategory=s=>CATEGORIES.includes(s);
export class CommercialError extends Error {}
function demand(ok,message){if(!ok)throw new CommercialError(message);}
function clean(value,max,required=false){
  demand(typeof value==='string'||value==null,'Enter plain text.');
  const s=(value||'').trim();
  demand(s.length<=max&&(!required||s.length>0),'Complete the required fields within their length limits.');
  return s;
}
function money(value,max) {
  const n=Number(value);
  demand(Number.isFinite(n)&&n>=0&&n<=max,'Enter a valid quantity, price or GST rate.');
  return Math.round(n*100)/100;
}
const crop=(value,size)=>String(value||'').replace(/[\x00-\x1f\x7f]/g,' ').trim().slice(0,size);
const dated=ms=>new Date(Number(ms)||Date.now()).toISOString();
const prices=doc=>Math.round(doc.lines.reduce((total,line)=>total+Math.round(line.qty*line.price*100),0))/100;
function data(s){
  s.commercial??={queue:{},files:{},drafts:{},folders:[],lastScan:'',scanErrors:[],driveCursors:{}};
  s.commercial.driveCursors??={};
  return s.commercial;
}
export function commercialView(s){
  const d=data(s);
  const sorted=items=>Object.values(items).sort((a,b)=>b.at.localeCompare(a.at));
  return {queue:sorted(d.queue),files:sorted(d.files),drafts:sorted(d.drafts),folders:d.folders,lastScan:d.lastScan,scanErrors:d.scanErrors,archive:archiveView(s),
    mailConnected:s.credential?.email===SUPPORT&&(s.credential.scopes||[]).includes(readScope),
    sending:s.credential?.email===SUPPORT&&((s.credential.scopes||[]).includes(sendScope)||!s.credential.scopes),
    olderDrive:Object.values(d.driveCursors).some(Boolean),
    driveConnected:s.credential?.email===SUPPORT&&(s.credential.scopes||[]).includes(driveScope)};
}
export function classifyMessage({subject='',snippet='',attachments=[],outgoing=false}) {
  const cleanSubject=subject.replace(/^(?:(?:re|fw|fwd):\s*)+/i,'');
  const title=cleanSubject+' '+attachments.join(' '),body=title+' '+snippet;
  if(/\b(?:signed|executed|countersigned)\s+(?:[a-z]+\s+){0,3}(?:agreement|contract)\b|\b(?:agreement|contract)\s+(?:is\s+)?signed\b/i.test(title))return 'Signed contract';
  if(outgoing&&/\b(?:RFQ|request for (?:a )?quot(?:e|ation))\b/i.test(title))return 'RFQ sent';
  if(outgoing&&/\b(?:quot(?:e|ation)|proposal|offer)\b/i.test(title))return 'Customer quotation';
  if(!outgoing&&/\b(?:we (?:accept|approve|confirm) (?:your|the) (?:quote|quotation|proposal|offer|order)|(?:purchase|customer) order (?:confirmed|approved)|please proceed with (?:your|the) (?:quote|quotation|proposal))\b/i.test(body))return 'Customer acceptance';
  if(!outgoing&&/\b(?:our quotation|attached (?:is )?(?:our |the )?(?:quote|quotation|offer)|vendor quote)\b/i.test(body))return 'Vendor quote';
  if(!outgoing&&attachments.some(name=>/\b(?:quotation|proforma|offer)\b/i.test(name)&&!/(?:RFQ|request for)/i.test(name)))return 'Vendor quote';
  if(!outgoing&&/\b(?:RFQ|requirement|inquir(?:y|ies)|request for (?:a )?quot(?:e|ation)|please (?:quote|send.*price))\b/i.test(cleanSubject))return 'Customer inquiry';
  return 'Needs review';
}
function folderId(input){
  let x=clean(input,500,true);
  if(x.startsWith('https://')) {
    let u;try{u=new URL(x);}catch{}
    demand(u?.origin==='https://drive.google.com','Use a Google Drive folder link or ID.');
    x=u.pathname.match(/\/folders\/([\w-]+)(?:\/|$)/)?.[1]||'';
  }
  demand(isId(x),'Use a valid Drive folder ID.');
  return x;
}
export async function setFolders(rows) {
  demand(Array.isArray(rows)&&rows.length<=8,'Add up to eight Drive folders.');
  const folders=rows.map(r=>{
    demand(knownCategory(r.kind),'Choose a filing category.');
    return {id:folderId(r.id),label:clean(r.label,80,true),kind:r.kind};
  });
  demand(new Set(folders.map(f=>f.id)).size===folders.length,'Add each folder only once.');
  return mutate(s=>{const d=data(s);d.folders=folders;d.driveCursors={};return {value:folders};});
}
async function google(client,url,query={},method='GET',body){
  const u=new URL(url);
  Object.entries(query).forEach(([k,v])=>{for(const x of Array.isArray(v)?v:[v])u.searchParams.append(k,String(x));});
  return (await client.request({url:u.href,method,data:body,retry:false,timeout:10000})).data;
}
function authenticated(client,s,scope){
  const c=s.credential;
  demand(c?.email===SUPPORT&&(c.scopes?.includes(scope)||(!c.scopes&&scope===sendScope)),'In Workspace setup, connect the support mailbox with the requested permission.');
  client.setCredentials({refresh_token:unseal(c.token)});
}
const gmail='https://gmail.googleapis.com/gmail/v1/users/me/messages';
async function mailItems(client){
  const lists=await Promise.all(['label:inbox','in:sent'].map(q=>google(client,gmail,{q:q+' newer_than:60d',maxResults:16})));
  const ids=[...new Set(lists.flatMap(r=>(r.messages||[]).map(m=>m.id)).filter(isId))];
  const out=[];
  for(let i=0;i<ids.length;i+=8){
    const results=await Promise.allSettled(ids.slice(i,i+8).map(id=>google(client,gmail+'/'+id,{
      format:'full',fields:'id,threadId,labelIds,internalDate,snippet,payload(headers,filename,parts(filename,parts(filename,parts(filename))))'
    })));
    for(const r of results){
      if(r.status==='rejected')continue;
      const m=r.value, headers=Object.fromEntries((m.payload?.headers||[]).map(h=>[h.name.toLowerCase(),h.value]));
      const names=(node)=>[...(node?.filename?[crop(node.filename,130)]:[]),...(node?.parts||[]).flatMap(names)];
      const outgoing=(m.labelIds||[]).includes('SENT'), attachments=names(m.payload).slice(0,12);
      const subject=crop(headers.subject,220)||'Untitled email',snippet=crop(m.snippet,320);
      out.push({id:'mail-'+m.id,source:'Gmail',direction:outgoing?'Sent':'Received',title:subject,summary:snippet,contact:crop(outgoing?headers.to:headers.from,220),
        attachments,kind:classifyMessage({subject,snippet,attachments,outgoing}),at:dated(m.internalDate),
        url:'https://mail.google.com/mail/?authuser=support%40bricklix.com#all/'+encodeURIComponent(m.threadId||m.id)});
    }
  }
  if(ids.length&&!out.length)throw new CommercialError('Gmail messages could not be read. Check the integration and retry.');
  return out;
}
async function driveItems(client,folders,cursors,older){
  const out=[],errors=[],next={};
  await Promise.all(folders.map(async f=>{
    if(older&&!cursors[f.id])return;
    try {
      const r=await google(client,'https://www.googleapis.com/drive/v3/files',{
        q:"'"+f.id+"' in parents and trashed = false and mimeType != 'application/vnd.google-apps.folder'",
        fields:'files(id,name,webViewLink,modifiedTime),nextPageToken',pageSize:40,orderBy:'modifiedTime desc',supportsAllDrives:true,includeItemsFromAllDrives:true,
        ...(older?{pageToken:cursors[f.id]}:{})});
      for(const file of r.files||[]){
        if(!isId(file.id))continue;
        const link=typeof file.webViewLink==='string'&&/^https:\/\/(?:drive|docs)\.google\.com\//.test(file.webViewLink)?file.webViewLink:'https://drive.google.com/open?id='+file.id;
        out.push({id:'drive-'+file.id,source:'Drive',direction:'Folder',title:crop(file.name,220)||'Untitled file',summary:f.label,contact:'',attachments:[],kind:f.kind,at:dated(Date.parse(file.modifiedTime)),url:link});
      }
      next[f.id]=r.nextPageToken||null;
    } catch {errors.push(f.label+' could not be scanned. Check the folder ID and support account access.');}
  }));
  return {out,errors,next};
}
export async function refreshQueue(client,older=false){
  const {state}=await readState(),cfg=data(state),errors=[],rows=[];
  if(state.credential?.email!==SUPPORT)return {skipped:'Connect support@bricklix.com first.'};
  let driveResult;
  const imports=[];
  if(!older){
    imports.push(async()=>{
      try {authenticated(client,state,readScope);rows.push(...await mailItems(client));}
      catch{errors.push('Gmail could not be scanned. Reconnect the support mailbox or try again.');}
    });
  }
  if(cfg.folders.length){
    imports.push(async()=>{
      try {
        authenticated(client,state,driveScope);
        driveResult=await driveItems(client,cfg.folders,cfg.driveCursors,older);
        rows.push(...driveResult.out);errors.push(...driveResult.errors);
      }catch{errors.push('Drive folder access needs approval from the support account.');}
    });
  }
  await Promise.all(imports.map(importer=>importer()));
  return mutate(s=>{
    const d=data(s);let added=0;
    for(const row of rows){
      if(d.files[row.id])continue;
      if(!d.queue[row.id])added++;
      d.queue[row.id]=row;
    }
    if(Object.keys(d.queue).length>650)throw new CommercialError('Review the existing queue before importing additional records.');
    // Respect a folder mapping changed while a refresh was running.
    if(driveResult&&JSON.stringify(d.folders)===JSON.stringify(cfg.folders)){
      for(const [id,next] of Object.entries(driveResult.next)){
        if(older||!Object.hasOwn(d.driveCursors,id))d.driveCursors[id]=next;
      }
    }
    d.lastScan=new Date().toISOString();d.scanErrors=errors;
    return {value:{scanned:rows.length,added,errors}};
  });
}
export async function fileItem(input,actor,portfolio) {
  demand(typeof input?.id==='string'&&/^(mail|drive|archive)-[\w-]{6,120}$/.test(input.id),'Choose an existing review item.');
  demand(knownCategory(input?.kind)&&input.kind!=='Needs review','Select a filing category.');
  return mutate(s=>{
    const d=data(s),item=d.queue[input.id]||d.files[input.id];
    demand(Boolean(item),'This item is no longer in the review queue.');
    demand(!input.deal||portfolio(s.events).some(x=>x.id===input.deal),'Choose a current opportunity.');
    d.files[item.id]={...item,kind:input.kind,deal:input.deal||'',filedBy:actor,filedAt:new Date().toISOString()};
    delete d.queue[item.id];return {value:d.files[item.id]};
  });
}
export function normalizeDocument(input, actor, at=new Date().toISOString()) {
  demand(isDocumentId(input?.id),'Invalid document identifier.');
  demand(['RFQ','Quotation'].includes(input.type),'Choose RFQ or Quotation.');
  const {type,id}=input;
  const lines=Array.isArray(input.lines)?input.lines:[];
  demand(lines.length>0&&lines.length<=24,'Enter 1 to 24 line items.');
  const main=lines.map(x=>{
    const qty=type==='RFQ'&&(x.qty==null||x.qty==='')?null:money(x.qty,1000000);
    demand(qty===null||qty>0,'Each entered quantity must be positive.');
    return {qty,description:clean(x.description,850,true),price:type==='Quotation'?money(x.price,1e10):0};
  });
  const recipient=clean(input.recipient,180);
  demand(!recipient||emailPattern.test(recipient),'Enter one valid recipient email address.');
  const deadline=clean(input.deadline,10,true),date=new Date(deadline+'T12:00:00Z');
  demand(/^\d{4}-\d{2}-\d{2}$/.test(deadline)&&Number.isFinite(+date)&&date.toISOString().slice(0,10)===deadline,'Enter a valid response or validity date.');
  const ref=(type==='RFQ'?'BRX-RFQ-':'BRX-Q-')+at.slice(0,10).replace(/-/g,'')+'-'+id.replace(/-/g,'').slice(0,8).toUpperCase();
  return {id,type,ref,at,actor,recipient,deadline,party:clean(input.party,180,true),title:clean(input.title,200,true),
    deal:clean(input.deal,64),terms:clean(input.terms,3200),lines:main,gst:type==='Quotation'?money(input.gst,100):0,status:'Draft'};
}
export async function saveDocument(input,actor,portfolio){
  const clean=normalizeDocument(input,actor);
  return mutate(s=>{
    const d=data(s),old=d.drafts[clean.id];
    if(old)return {unchanged:true,value:old};
    demand(!clean.deal||portfolio(s.events).some(x=>x.id===clean.deal),'Choose a current opportunity.');
    if(hasLetterhead(s))clean.letterhead={pdf:s.letterhead.pdf,docx:s.letterhead.docx};
    d.drafts[clean.id]=clean;return {value:clean};
  });
}
export async function renderPdf(d,testLetterhead) {
  const background=testLetterhead||await letterheadSource(d.letterhead,'pdf');
  const {default:PDFDocument}=await import('pdfkit');
  const pdf=new PDFDocument({size:'A4',...(background?{margins:{top:124,left:49,bottom:84,right:49}}:{margin:49}),info:{Title:d.type+' '+d.ref,Author:'Bricklix (Pvt.) Ltd.'}});
  const out=[];const done=new Promise((resolve,reject)=>{pdf.on('data',x=>out.push(x));pdf.on('end',()=>resolve(Buffer.concat(out)));pdf.on('error',reject);});
  const paper=()=>{
    if(background)return;
    pdf.fillColor('#12443d').font('Helvetica-Bold').fontSize(24).text('BRICKLIX',49,43);
    pdf.fillColor('#476764').font('Helvetica').fontSize(9).text('Bricklix (Pvt.) Ltd.  |  NTN 1119312-8',49,75);
    pdf.text('Office G03, Hashim Center, AA Block, Bahria Town, Lahore',49,89);
    pdf.text('support@bricklix.com  |  www.bricklix.com',49,103);
    pdf.moveTo(49,123).lineTo(546,123).strokeColor('#398477').lineWidth(1).stroke();
    pdf.x=49;pdf.y=143;
  };
  const title=d.type==='RFQ'?'Request for Quotation':'Commercial Quotation';
  const text=(s,options)=>pdf.fillColor('#173a36').font('Helvetica').fontSize(10).text(s,options);
  pdf.on('pageAdded',paper);paper();
  pdf.fillColor('#12443d').font('Helvetica-Bold').fontSize(19).text(title);
  pdf.moveDown(.4);text(d.ref+'  |  '+d.at.slice(0,10));text((d.type==='RFQ'?'To: ':'Prepared for: ')+d.party);
  text((d.type==='RFQ'?'Response due: ':'Valid until: ')+d.deadline);pdf.moveDown(.7);
  pdf.fillColor('#12443d').font('Helvetica-Bold').fontSize(13).text(d.title);pdf.moveDown(.5);
  if(d.type==='RFQ'){
    text('Bricklix Private Limited invites itemized technical and commercial offers. Please state the offered model, configuration and any deviations.');
    pdf.moveDown(.55);
    pdf.fillColor('#12443d').font('Helvetica-Bold').fontSize(11).text('01  TECHNICAL REQUIREMENTS');
  }
  const format=n=>n.toLocaleString('en-PK',{minimumFractionDigits:2,maximumFractionDigits:2});
  for(const [i,line] of d.lines.entries()){
    if(pdf.y>(background?704:720))pdf.addPage();
    pdf.moveDown(.55);
    pdf.fillColor('#12443d').font('Helvetica-Bold').fontSize(10).text('Item '+(i+1)+(line.qty==null?'':'   |   Qty '+line.qty)+(d.type==='Quotation'?'   |   Unit PKR '+format(line.price)+'   |   Line PKR '+format(line.price*line.qty):''));
    text(line.description);
  }
  if(d.type==='Quotation'){
    if(pdf.y>(background?664:693))pdf.addPage();
    const base=prices(d),tax=Math.round(base*d.gst)/100;
    pdf.moveDown();text('Subtotal  PKR '+format(base),{align:'right'});text('GST ('+d.gst+'%)  PKR '+format(tax),{align:'right'});
    pdf.fillColor('#12443d').font('Helvetica-Bold').fontSize(12).text('Total  PKR '+format(base+tax),{align:'right'});
  }
  if(d.terms){pdf.moveDown();pdf.fillColor('#12443d').font('Helvetica-Bold').fontSize(11).text(d.type==='RFQ'?'02  COMMERCIAL REQUIREMENTS':'Commercial terms');text(d.terms);}
  if(!background){pdf.moveDown();text('Bricklix Commercial Operations');}
  pdf.end();
  const body=await done;
  return background?overlayLetterhead(body,background,d):body;
}
export async function loadDocument(id){
  demand(isDocumentId(id),'Invalid document identifier.');
  const {state}=await readState(),doc=data(state).drafts[id];
  demand(Boolean(doc),'Document was not found.');return doc;
}
function mime(d,pdf){
  const boundary='bricklix_'+randomUUID().replaceAll('-','');
  const b64=x=>Buffer.from(x).toString('base64').match(/.{1,76}/g).join('\r\n');
  const parts=[];let chunk='';
  for(const char of d.type+' '+d.ref+' - '+d.title){
    if(Buffer.byteLength(chunk+char)>42){parts.push(chunk);chunk='';}
    chunk+=char;
  }
  if(chunk)parts.push(chunk);
  const subject=parts.map(x=>'=?UTF-8?B?'+Buffer.from(x).toString('base64')+'?=').join('\r\n ');
  const body='Dear '+d.party+',\n\nPlease find attached '+(d.type==='RFQ'?'our request for quotation':'our commercial quotation')+' '+d.ref+' for '+d.title+'.\n\nRegards,\nBricklix Commercial Operations';
  return ['From: Bricklix <'+SUPPORT+'>','To: '+d.recipient,'Subject: '+subject,'MIME-Version: 1.0',
    'Content-Type: multipart/mixed; boundary="'+boundary+'"','','--'+boundary,'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64','',b64(body),'--'+boundary,'Content-Type: application/pdf',
    'Content-Disposition: attachment; filename="'+d.ref+'.pdf"','Content-Transfer-Encoding: base64','',b64(pdf),'--'+boundary+'--',''].join('\r\n');
}
export async function sendDocument(client,{id,recipient},actor){
  const {state}=await readState();authenticated(client,state,sendScope);
  const d=await loadDocument(id);
  demand(d.recipient&&d.recipient===recipient&&emailPattern.test(recipient),'Confirm the same recipient shown on the document.');
  const pdf=await renderPdf(d);
  const claim=await mutate(s=>{
    const item=data(s).drafts[id];demand(item?.recipient===recipient,'Document changed. Review it again.');
    if(item.status!=='Draft')return {unchanged:true,value:false};
    item.status='Sending';item.sentBy=actor;item.sendAttempt=new Date().toISOString();return {value:true};
  });
  demand(claim,'This document already has a send attempt. Check the register or Sent mail before sending again.');
  let sent;
  try {sent=await google(client,gmail+'/send',{},'POST',{raw:Buffer.from(mime(d,pdf)).toString('base64url')});}
  catch{
    await mutate(s=>{data(s).drafts[id].status='Check Sent mail';});
    throw new CommercialError('Gmail did not confirm delivery. Check Sent mail before taking further action.');
  }
  return mutate(s=>{
    const current=data(s).drafts[id];current.status='Sent';current.sentAt=new Date().toISOString();current.messageId=sent.id;
    return {value:current};
  });
}

