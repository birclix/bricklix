import { applyChange, ACCOUNTS_MAILBOX, normalizeOwner } from '../core/model.js';
import { mutate } from './store.mjs';

export function portfolio(events) {
  const deals=new Map();
  for(const {cmd,who,at} of events) {
    const deal=applyChange(deals.get(cmd.id),cmd,who,at);
    deals.set(deal.id,deal);
  }
  return [...deals.values()];
}

export function writeRecord(input,email) {
  if(typeof input?.id!=='string')throw Error('Enter an opportunity identifier.');
  const cmd={...input,...(['task','contract'].includes(input.action)?{scheduleVersion:1}:{})};
  if(cmd.action==='opportunity' && typeof cmd.data?.owner==='string' && normalizeOwner(cmd.data.owner)===ACCOUNTS_MAILBOX)
    throw Error('Use the accounts mailbox for invoicing actions.');
  return mutate(state=>{
    const previous=portfolio(state.events.filter(e=>e.cmd.id===cmd.id))[0];
    const at=new Date().toISOString(),next=applyChange(previous,cmd,email,at);
    if(previous===next)return {unchanged:true,value:next};
    state.events.push({cmd,who:email,at});
    return {value:next};
  });
}

export const contactsOf=state=>Object.values(state.contacts||{});

export function prepareContact(input,existing,others,email,at) {
  const id=input?.id;
  if(typeof id!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id))
    throw Error('Enter a valid contact identifier.');
  const values={};
  for(const [key,limit] of Object.entries({company:150,name:120,email:160,phone:50,code:40,notes:1500,kind:20})) {
    const value=input[key]??existing?.[key]??'';
    if(typeof value!=='string'||value.trim().length>limit)throw Error('Check contact '+key+'.');
    values[key]=value.trim();
  }
  const {kind,code,company}=values;
  if(!company||!['Customer','Vendor'].includes(kind))throw Error('Enter an organization and choose Customer or Vendor.');
  if(values.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))throw Error('Enter a valid contact email.');
  if(code&&others.some(c=>c.id!==id&&c.kind===kind&&c.code.toLowerCase()===code.toLowerCase()))
    throw Error('This '+kind.toLowerCase()+' code is already in use.');
  if(existing&&Object.keys(values).every(k=>values[k]===existing[k]))return existing;
  if((existing?.version||0)!==Number(input.version||0))throw Error('Someone updated this contact. Refresh and try again.');
  return {id,...values,version:(existing?.version||0)+1,updatedAt:at,updatedBy:email,createdAt:existing?.createdAt||at};
}

export function writeContact(input,email) {
  return mutate(state=>{
    const others=contactsOf(state),existing=others.find(c=>c.id===input?.id);
    const contact=prepareContact(input,existing,others,email,new Date().toISOString());
    if(contact===existing)return {unchanged:true,value:contact};
    if(!existing&&others.length>=3000)throw Error('Workspace size limit reached. Contact your administrator.');
    (state.contacts||={})[contact.id]=contact;
    return {value:contact};
  });
}
