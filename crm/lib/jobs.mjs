import { createHash,randomUUID } from 'node:crypto';
import { isCompanyEmail,unseal } from './auth.mjs';
import { ACCOUNTS_MAILBOX, deadlineKey, taskWindow } from '../core/model.js';
import * as blobStore from './store.mjs';
const fromDay = n=>new Date(n+5*3600000).toISOString().slice(0,10);
const quietError=(e)=>e?.status===401||e?.status===403?'Google access expired or was denied. Reconnect Google Workspace.':'Google synchronization needs attention.';
export function dueWork(events, portfolio, now=Date.now()) {
  const today=fromDay(now), horizon=fromDay(now+3*86400000);
  const tasks=portfolio(events).flatMap(d=>d.tasks.map(t=>({...t,deal:d.title,dealId:d.id})));
  const pending=tasks.filter(t=>!t.done && t.due<=horizon && isCompanyEmail(t.owner) && t.owner!==ACCOUNTS_MAILBOX);
  return {today,tasks,recipients:[...new Set(pending.map(t=>t.owner))].map(email=>[email,pending.filter(t=>t.owner===email).sort((a,b)=>deadlineKey(a).localeCompare(deadlineKey(b)))])};
}
const hash=s=>createHash('sha256').update(s).digest('hex');
async function google(client,url,method='GET',body) {
  return (await client.request({url,method,data:body,retry:false,timeout:12000})).data;
}
async function syncCalendar(client,id,task) {
  const eid=hash(task.dealId+'/'+task.id);
  const base='https://www.googleapis.com/calendar/v3/calendars/'+encodeURIComponent(id)+'/events';
  const end=new Date(Date.parse(task.due+'T00:00:00Z')+86400000).toISOString().slice(0,10);
  const range=taskWindow(task);
  const eventTime=ms=>({dateTime:new Date(ms).toISOString(),timeZone:'Asia/Karachi'});
  const timing=task.dueTime
    ? {start:eventTime(task.duration?range.start:range.end),end:eventTime(task.duration?range.end:range.end+60000)}
    : {start:{date:task.due},end:{date:end}};
  const payload={
    id:eid,summary:(task.done?'✓ ':'')+task.title,
    description:task.deal+'\nAssigned to '+task.owner+'\nDeadline '+deadlineKey(task).replace('T',' ')+' PKT\nPriority '+task.priority,
    ...timing,transparency:'transparent',
    extendedProperties:{private:{source:'bricklix-crm-standalone',task:task.id}},reminders:{useDefault:false,overrides:[{method:'popup',minutes:15}]}
  };
  try {await google(client,base+'/'+eid+'?sendUpdates=none','PUT',payload);}
  catch(e) {
    if(Number(e.response?.status)!==404)throw e;
    try {await google(client,base+'?sendUpdates=none','POST',payload);}
    catch(insertError){if(Number(insertError.response?.status)!==409)throw insertError;}
  }
}
function reminderText(tasks,origin,at=Date.now()) {
  const today=fromDay(at),groups={Overdue:[], 'Due today':[], Upcoming:[]};
  for(const t of tasks){
    const heading=taskWindow(t).end<=at?'Overdue':t.due===today?'Due today':'Upcoming';
    groups[heading].push(deadlineKey(t).replace('T',' ')+' PKT | '+t.title+' | '+t.deal);
  }
  return Object.entries(groups).filter(([,items])=>items.length)
    .map(([heading,items])=>heading+' ('+items.length+')\n'+items.join('\n')).join('\n\n')+'\n\nOpen Bricklix CRM: '+origin;
}
async function sendDigest(client,email,tasks,origin) {
  const message=['To: '+email,'Subject: Bricklix CRM - assigned deliverables',
    'MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',
    Buffer.from(reminderText(tasks,origin)).toString('base64').match(/.{1,76}/g).join('\r\n')].join('\r\n');
  await google(client,'https://gmail.googleapis.com/gmail/v1/users/me/messages/send','POST',{raw:Buffer.from(message).toString('base64url')});
}
export async function runJobs({client,portfolio,origin,store=blobStore,manual=false,actionId=null}) {
  const id=randomUUID(),start=Date.now();
  const seed=await store.mutate(state=>{
    if(!state.credential||!state.calendar) return {unchanged:true,value:{skipped:'Connect Gmail and an owned calendar first.'}};
    if(state.job?.leaseUntil>start)return {unchanged:true,value:{skipped:'A job is already running.'}};
    state.job={...state.job,lease:id,leaseUntil:start+300000};
    const today=fromDay(start);
    for(const key of Object.keys(state.delivery))if(!key.startsWith(today+'/'))delete state.delivery[key];
    return {value:{calendar:state.calendar,credential:state.credential,work:dueWork(state.events,portfolio,start)}};
  });
  if(seed.skipped)return seed;
  let scheduled=0,delivered=0,failure='';
  try {
    client.setCredentials({refresh_token:unseal(seed.credential.token)});
    const updates=(await store.readState()).state.job.calendarVersions||{};
    const shifted=seed.work.tasks.filter(t=>!actionId||t.id===actionId).map(t=>[t,hash(JSON.stringify([seed.calendar,t.title,t.deal,t.owner,t.due,t.dueTime,t.duration,t.priority,t.done]))])
      .filter(([t,version])=>updates[t.id]!==version);
    for(const [task,version] of shifted.slice(0,40)){
      await syncCalendar(client,seed.calendar,task);
      await store.mutate(state=>{state.job.calendarVersions??={};state.job.calendarVersions[task.id]=version;});
      scheduled++;
    }
    if(!manual && new Date(start+5*3600000).getUTCHours()>=9) {
      for(const [email,tasks] of seed.work.recipients) {
        const key=seed.work.today+'/'+email;
        const won=await store.mutate(state=>{
          if(state.delivery[key]) return {unchanged:true,value:false};
          state.delivery[key]={state:'claimed',at:new Date().toISOString()};return {value:true};
        });
        if(!won)continue;
        try {await sendDigest(client,email,tasks,origin);delivered++;await store.mutate(s=>{s.delivery[key].state='sent';});}
        catch(e){await store.mutate(s=>{s.delivery[key].state='review';});failure=quietError(e);}
      }
    }
  } catch(e){failure=quietError(e);}
  finally {
    await store.mutate(s=>{
      if(s.job.lease!==id)return {unchanged:true};
      Object.assign(s.job,{lease:null,leaseUntil:0,checkedAt:new Date().toISOString(),failure,scheduled,delivered});
    });
  }
  return {scheduled,delivered,failure};
}


