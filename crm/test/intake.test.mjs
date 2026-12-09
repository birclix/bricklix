import {test} from 'node:test';
import assert from 'node:assert/strict';
import {zipSync,strToU8} from 'fflate';
import {extractRequirements} from '../lib/intake.mjs';
import {normalizeDocument,renderPdf} from '../lib/commercial.mjs';

test('reads editable Word requirements and keeps unspecified quantities blank in a generated RFQ',async()=>{
  const word=zipSync({'word/document.xml':strToU8('<w:document><w:body><w:p><w:r><w:t>Enclosed milling machine &amp; controller.</w:t></w:r></w:p><w:p><w:r><w:t>Confirm tooling included.</w:t></w:r></w:p></w:body></w:document>')});
  const result=await extractRequirements(Buffer.from(word),'spec.docx');
  assert.match(result.text,/machine & controller\.\nConfirm/);
  const doc=normalizeDocument({id:'eb741c76-6456-481f-b4d1-887282a48a5a',type:'RFQ',party:'Test Supplier',title:'Test RFQ',deadline:'2026-12-20',lines:[{description:result.text,qty:'',price:12345}],terms:'Specify warranty.'},'anas@bricklix.com');
  assert.equal(doc.lines[0].qty,null);
  assert.equal(doc.lines[0].price,0);
  const pdf=await renderPdf(doc);
  const extracted=await extractRequirements(pdf,'spec.pdf');
  assert.match(extracted.text,/TECHNICAL REQUIREMENTS/);
  assert.match(extracted.text,/controller/);
  assert.doesNotMatch(extracted.text,/Qty null|12345/);
});
