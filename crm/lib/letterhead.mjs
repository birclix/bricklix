import { unzipSync, zipSync } from 'fflate';
import { PDFDocument } from 'pdf-lib';
import { archiveBytes, requireArchive } from './archive.mjs';
import { mutate, readState } from './store.mjs';

const fileId=/^archive-[a-f0-9]{64}$/;
const documentPath='word/document.xml';
export const wordMime='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
export const hasLetterhead=state=>Boolean(state.letterhead?.pdf&&state.letterhead?.docx);

export async function letterheadSource(selection,ext,state){
  if(!selection)return null;
  const snapshot=state||(await readState()).state;
  const source=snapshot.archiveTemplates?.[selection[ext]];
  requireArchive(source?.extension===ext&&source.size<1024*1024,'The selected letterhead could not be loaded.');
  return archiveBytes(source);
}
function readWord(bytes){
  let total=0,count=0;
  const parts=unzipSync(bytes,{filter:entry=>{
    count++;total+=entry.originalSize;
    requireArchive(count<=100&&total<8*1024*1024&&entry.originalSize<4*1024*1024,'The Word letterhead is too large.');
    requireArchive(!/(?:^|\/)(?:macros|vbaProject|activeX|embeddings)/i.test(entry.name),'Use a macro-free Word letterhead.');
    return true;
  }});
  const xml=parts[documentPath]&&Buffer.from(parts[documentPath]).toString('utf8');
  requireArchive(xml&&/<w:body>[\s\S]*?<w:sectPr\b[\s\S]*?<\/w:body>/.test(xml),'The Word letterhead has an unsupported structure.');
  return {parts,xml};
}
export async function activateLetterhead(input,email){
  const {pdf,docx}=input||{};
  requireArchive(fileId.test(pdf)&&fileId.test(docx),'Select both official letterhead files.');
  const {state}=await readState(),selection={pdf,docx};
  const [paper,word]=await Promise.all([letterheadSource(selection,'pdf',state),letterheadSource(selection,'docx',state)]);
  requireArchive((await PDFDocument.load(paper)).getPageCount()===1,'The blank PDF letterhead must have one page.');
  readWord(word);
  return mutate(s=>{
    if(s.letterhead?.pdf===pdf&&s.letterhead?.docx===docx)return {unchanged:true,value:s.letterhead};
    s.letterhead={...selection,activatedBy:email,activatedAt:new Date().toISOString()};
    return {value:s.letterhead};
  });
}
export async function overlayLetterhead(body,background,doc){
  const [content,paper]=await Promise.all([PDFDocument.load(body),PDFDocument.load(background)]);
  const result=await PDFDocument.create();
  result.setTitle(doc.type+' '+doc.ref);
  result.setAuthor('Bricklix (Pvt.) Ltd.');
  const sheet=await result.embedPage(paper.getPage(0));
  for(const page of content.getPages()){
    const layer=await result.embedPage(page),size=page.getSize(),output=result.addPage([size.width,size.height]);
    output.drawPage(sheet,{x:0,y:0,...size});
    output.drawPage(layer,{x:0,y:0,...size});
  }
  return Buffer.from(await result.save());
}

const xmlText=value=>String(value??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replace(/[&<>"']/g,c=>({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'
}[c]));
const format=n=>Number(n).toLocaleString('en-PK',{minimumFractionDigits:2,maximumFractionDigits:2});
function paragraph(value,{bold=false,size=21,align='left',keep=false}={}){
  const text=String(value??'').split(/\r?\n/).map(line=>'<w:t xml:space="preserve">'+xmlText(line)+'</w:t>').join('<w:br/>');
  return '<w:p><w:pPr>'+(keep?'<w:keepNext/>':'')+'<w:spacing w:after="105"/><w:jc w:val="'+align+'"/></w:pPr>'+
    '<w:r><w:rPr><w:rFonts w:ascii="Cambria" w:hAnsi="Cambria"/>'+(bold?'<w:b/>':'')+
    '<w:sz w:val="'+size+'"/></w:rPr>'+text+'</w:r></w:p>';
}
function consistentHeaders(section,type){
  const selector=new RegExp('<w:'+type+'Reference\\b[^>]*\\/>','g');
  const entries=section.match(selector)||[];
  const current=entries.find(tag=>tag.includes('w:type="default"'))?.match(/\br:id="([^"]+)"/)?.[1];
  if(!current)return section;
  return section.replace(selector,tag=>tag.replace(/(\br:id=")[^"]+"/,'$1'+current+'"'));
}
export function mergeWord(bytes,doc){
  const {parts,xml}=readWord(bytes),rfq=doc.type==='RFQ';
  const rows=[
    paragraph(rfq?'Request for Quotation':'Commercial Quotation',{bold:true,size:34,keep:true}),
    paragraph(doc.ref+'   |   '+doc.at.slice(0,10),{keep:true}),
    paragraph((rfq?'To  ':'Prepared for  ')+doc.party,{keep:true}),
    paragraph((rfq?'Response due  ':'Valid until  ')+doc.deadline,{keep:true}),
    paragraph(doc.title,{bold:true,size:25,keep:true})
  ];
  if(rfq)rows.push(
    paragraph('Bricklix Private Limited invites itemized technical and commercial offers. Please state the offered model, configuration and any deviations.'),
    paragraph('01  TECHNICAL REQUIREMENTS',{bold:true,keep:true})
  );
  for(const [i,line] of doc.lines.entries()){
    rows.push(paragraph('Item '+(i+1)+(line.qty==null?'':'   |   Qty '+line.qty)+(rfq?'':'   |   Unit PKR '+format(line.price)+'   |   Line PKR '+format(line.qty*line.price)),{bold:true,keep:true}));
    rows.push(paragraph(line.description));
  }
  if(!rfq){
    const net=doc.lines.reduce((sum,line)=>sum+Math.round(line.qty*line.price*100),0)/100,tax=Math.round(net*doc.gst)/100;
    rows.push(paragraph('Subtotal  PKR '+format(net),{align:'right',keep:true}),
      paragraph('GST ('+doc.gst+'%)  PKR '+format(tax),{align:'right',keep:true}),
      paragraph('Total  PKR '+format(net+tax),{align:'right',bold:true}));
  }
  if(doc.terms)rows.push(paragraph(rfq?'02  COMMERCIAL REQUIREMENTS':'Commercial terms',{bold:true,keep:true}),paragraph(doc.terms));
  const section=xml.indexOf('<w:sectPr'),body=xml.indexOf('<w:body>')+'<w:body>'.length;
  const tail=consistentHeaders(consistentHeaders(xml.slice(section),'header'),'footer')
    .replace(/(<w:pgMar\b[^>]*\bw:top=")(\d+)"/,(_,p,n)=>p+Math.max(+n,2480)+'"')
    .replace(/(<w:pgMar\b[^>]*\bw:bottom=")(\d+)"/,(_,p,n)=>p+Math.max(+n,1680)+'"');
  const existing=xml.slice(body,section);
  const blank=/^\s*<w:p(?:\s[^>]*)?(?:\/>|>\s*<\/w:p>)\s*$/.test(existing);
  parts[documentPath]=Buffer.from(xml.slice(0,body)+(blank?'':existing)+rows.join('')+tail);
  return Buffer.from(zipSync(parts,{level:6}));
}
export async function renderWord(doc){
  const original=await letterheadSource(doc.letterhead,'docx');
  requireArchive(original,'Create a new document to use the official Word letterhead.');
  return mergeWord(original,doc);
}

