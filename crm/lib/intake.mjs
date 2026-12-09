import { unzipSync, strFromU8 } from 'fflate';
import { CommercialError } from './commercial.mjs';

export async function extractRequirements(bytes, name) {
  const fail = message => { throw new CommercialError(message); };
  if (!bytes.length || bytes.length > 3_000_000) fail('Choose a PDF, Word or text specification below 3 MB.');
  let text;
  if (/\.pdf$/i.test(name)) {
    if (bytes.subarray(0,5).toString() !== '%PDF-') fail('Choose a valid PDF.');
    const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const task = getDocument({data: Uint8Array.from(bytes), isEvalSupported:false, disableFontFace:true, useSystemFonts:false});
    try {
      const pdf = await task.promise;
      if (pdf.numPages > 35) fail('Upload up to 35 relevant specification pages.');
      const pages = [];
      for (let n=1; n<=pdf.numPages; n++) {
        const page = await pdf.getPage(n);
        const {items} = await page.getTextContent();
        pages.push(items.map(item => (item.str || '') + (item.hasEOL ? '\n' : ' ')).join(''));
      }
      text = pages.join('\n\n');
    } catch (error) {
      if (error instanceof CommercialError) throw error;
      fail('This PDF could not be read. Upload a searchable PDF or paste the requirements.');
    } finally { await task.destroy(); }
  } else if (/\.docx$/i.test(name)) {
    try {
      const files = unzipSync(Uint8Array.from(bytes), {filter: f => f.name === 'word/document.xml' && f.originalSize <= 1_000_000});
      text = strFromU8(files['word/document.xml']).replace(/<\/w:p>/g,'\n').replace(/<\/w:tc>/g,' | ').replace(/<[^>]*>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&');
    } catch { fail('Choose a valid Word document.'); }
  } else if (/\.txt$/i.test(name)) text = bytes.toString('utf8');
  else fail('Upload a PDF, Word (.docx) or plain text document.');
  text = text.replace(/\u0000/g,'').trim();
  if (text.length < 30) fail('This file has very little searchable text. Paste the requirements or upload a searchable version.');
  if (text.length > 16000) fail('Upload only the relevant pages, or paste up to 16,000 characters of requirements.');
  return { text };
}

