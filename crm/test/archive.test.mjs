import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zipSync, unzipSync } from 'fflate';
import { PDFDocument } from 'pdf-lib';
import { archiveEntry } from '../core/archive-plan.js';
import { mergeWord } from '../lib/letterhead.mjs';
import { renderPdf } from '../lib/commercial.mjs';

const fixture={type:'Quotation',ref:'BRX-Q-TEST',at:'2026-12-08T12:00:00Z',party:'Example & Co.',deadline:'2026-12-31',
  title:'Equipment supply',lines:[{qty:2,price:100,description:'Size < 500 mm'}],gst:18,terms:'Delivery per agreement.'};
test('Maps the historical archive and filters out corporate documents',()=>{
  assert.equal(archiveEntry('FINAL QUOTATONS FOR AMF/AMF 3D Printing.pdf').group,'printing');
  assert.equal(archiveEntry('APPROVED CONTRACTS B_W BRICKLIX AND AMF/3D- Printers signed.pdf').kind,'Signed contract');
  assert.equal(archiveEntry('VENDOR QOUTES/CNC and CMM/DTS/Vendor.pdf').contact,'DTS');
  assert.equal(archiveEntry('RFQ/RFQ FOR CNC/Lathes.pdf').group,'cnc');
  assert.equal(archiveEntry('Letterhead/Bricklix_Official_Blank_Letterhead.docx').kind,'Letterhead');
  assert.equal(archiveEntry('Letterhead/Board resolution.pdf'),null);
  assert.equal(archiveEntry('Registration_Contract/company.pdf'),null);
  assert.equal(archiveEntry('RFQ/../outside.pdf'),null);
});
test('Keeps the Word template branding and inserts escaped quotation text',()=>{
  const template=zipSync({
    'word/document.xml':Buffer.from('<w:document><w:body><w:p/><w:sectPr><w:headerReference w:type="default" r:id="rId9"/><w:headerReference w:type="even" r:id="rId8"/><w:pgMar w:top="1138" w:bottom="950"/></w:sectPr></w:body></w:document>'),
    'word/header2.xml':Buffer.from('Current company header')
  });
  const output=unzipSync(mergeWord(template,fixture)),xml=Buffer.from(output['word/document.xml']).toString();
  assert.equal(Buffer.from(output['word/header2.xml']).toString(),'Current company header');
  assert.match(xml,/Example &amp; Co\./);
  assert.match(xml,/Size &lt; 500 mm/);
  assert.match(xml,/Total  PKR 236\.00/);
  assert.match(xml,/w:type="even" r:id="rId9"/);
});
test('Overlays commercial content on every official PDF letterhead page',async()=>{
  const blank=await PDFDocument.create();
  blank.addPage([595.28,841.89]).drawText('Fixture letterhead',{x:40,y:800,size:14});
  const item={...fixture,lines:Array.from({length:24},()=>({description:'Detailed specifications for equipment and commissioning. '.repeat(10),qty:1,price:100}))};
  const pdf=await PDFDocument.load(await renderPdf(item,await blank.save()));
  assert.ok(pdf.getPageCount()>1);
  for(const p of pdf.getPages())assert.equal(p.getWidth(),595.28);
});
