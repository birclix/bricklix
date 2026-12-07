import {test} from 'node:test';
import assert from 'node:assert/strict';
import {classifyMessage, commercialView, normalizeDocument, renderPdf} from '../lib/commercial.mjs';

const draft={type:'RFQ',id:'eb741c76-6456-481f-b4d1-887282a48a5a',party:'Example supplier',
  title:'Vertical machining centre',deadline:'2026-12-20',recipient:'sales@example.com',
  lines:[{description:'5-axis CNC mill with controller and installation',qty:2,price:2000}],
  terms:'State lead time and warranty.',gst:18};

test('suggests categories conservatively from message direction, subject and attachments',()=>{
  assert.equal(classifyMessage({subject:'RFQ for machining centre',outgoing:true}),'RFQ sent');
  assert.equal(classifyMessage({subject:'Re: RFQ for machining centre',snippet:'Attached our quotation'}),'Vendor quote');
  assert.equal(classifyMessage({subject:'RFQ for machining centre',attachments:['Request for Quotation.pdf']}),'Customer inquiry');
  assert.equal(classifyMessage({subject:'Price for the machine',attachments:['Vendor quotation 535.pdf']}),'Vendor quote');
  assert.equal(classifyMessage({subject:'Countersigned supply contract',outgoing:true}),'Signed contract');
  assert.equal(classifyMessage({subject:'Project confirmation',snippet:'We accept your quotation and will issue a PO'}),'Customer acceptance');
  assert.equal(classifyMessage({subject:'Check this with me'}),'Needs review');
});

test('validates immutable RFQ and quotation contents without copying vendor prices into RFQs',()=>{
 const doc=normalizeDocument(draft,'support@bricklix.com','2026-12-07T08:00:00Z');
 assert.equal(doc.lines[0].price,0);
 assert.equal(doc.gst,0);
 assert.match(doc.ref,/^BRX-RFQ-20261207-/);
 const quote=normalizeDocument({...draft,type:'Quotation'},'support@bricklix.com');
 assert.equal(quote.lines[0].price,2000);
 assert.equal(quote.gst,18);
 assert.throws(()=>normalizeDocument({...draft,recipient:'sales@example.com\nCc: other@example.com'},'support@bricklix.com'));
 assert.throws(()=>normalizeDocument({...draft,deadline:'2026-02-30'},'support@bricklix.com'));
 assert.throws(()=>normalizeDocument({...draft,id:'__proto__'},'support@bricklix.com'));
});

test('exposes integration readiness without serializing the refresh token',()=>{
 const snapshot=commercialView({credential:{email:'support@bricklix.com',token:'never-expose',scopes:['https://www.googleapis.com/auth/gmail.readonly']}});
 assert.equal(snapshot.mailConnected,true);
 assert.equal(snapshot.sending,false);
 assert.doesNotMatch(JSON.stringify(snapshot),/never-expose/);
});

test('generates real PDF bytes for the reviewed document', {skip:!process.env.VERCEL && !process.env.TEST_PDF},async()=>{
 const doc=normalizeDocument(draft,'support@bricklix.com');
 const pdf=await renderPdf(doc);
 assert.equal(pdf.subarray(0,5).toString(),'%PDF-');
 assert.ok(pdf.length>1000);
});
