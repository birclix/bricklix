import { mutate } from './store.mjs';
import { CommercialError } from './commercial.mjs';

const check = (condition,message) => {if(!condition)throw new CommercialError(message);};
function plain(value, length, required=false) {
  check(value==null||typeof value==='string','Use plain text in the analysis fields.');
  const text=(value||'').trim();
  check(text.length<=length&&(!required||text.length>0),'Check the required analysis fields and length limits.');
  return text;
}
function amount(value) {
  check(value==null||(typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<1e13),'Check the quoted amounts and quantities.');
  return value??null;
}

export function attachAnalysis(state, input, email, now=new Date().toISOString()) {
  const entries=Object.entries(input||{});
  check(entries.length>0&&entries.length<=100,'Choose a batch of 1 to 100 analysed archive documents.');
  const files=state.commercial?.files||{};
  const records=entries.map(([id,value])=>{
    check(/^archive-[a-f0-9]{64}$/.test(id)&&files[id]?.source==='Archive'&&files[id]?.deal&&value&&typeof value==='object','An analysis does not match an original filed document. Nothing was saved.');
    const analysis={};
    for(const [field,limit] of Object.entries({group:100,equipment:220,party:150,ref:150,date:30,currency:12,taxBasis:120,basis:120,delivery:160,validity:120,terms:2500,notes:1500})) {
      analysis[field]=plain(value[field],limit,field==='equipment'||field==='group');
    }
    analysis.total=amount(value.total);
    check(analysis.total===null||analysis.currency,'Enter a currency with the quoted total.');
    check(value.lines==null||(Array.isArray(value.lines)&&value.lines.length<=60),'Choose up to 60 lines per record.');
    analysis.lines=(value.lines||[]).map(line=>{
      check(Array.isArray(line)&&line.length===4,'Check the format of the quoted line items.');
      return [plain(line[0],850,true),...line.slice(1).map(amount)];
    });
    return [files[id],analysis];
  });
  let updated=0;
  for(const [file,analysis] of records) {
    if(JSON.stringify(file.analysis)===JSON.stringify(analysis))continue;
    file.analysis=analysis;file.analysedAt=now;file.analysedBy=email;updated++;
  }
  return {updated,matched:records.length};
}

export async function saveAnalysis(input,email) {
  return mutate(state=>{
    const value=attachAnalysis(state,input,email);
    return {unchanged:value.updated===0,value};
  });
}
