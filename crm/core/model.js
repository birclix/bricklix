let TEAM = ['sourcing@bricklix.com','commercial@bricklix.com','operations@bricklix.com','finance@bricklix.com'];
const ACCOUNTS_MAILBOX = 'accounts@bricklix.com';
const WORKSTREAMS = ['Operations','Customer queries','Client invoicing','Vendor invoicing'];
const DURATIONS = [0,15,30,60,90,120,240,480];
const INVOICING = WORKSTREAMS.slice(2);
function normalizeOwner(email) {
  const clean=email.toLowerCase();
  return clean==='kash@bricklix.com'?'kashif@bricklix.com':clean;
}
function deadlineTime(value,required=false) {
  const time=value??'';
  check((!time&&!required)||/^([01]\d|2[0-3]):[0-5]\d$/.test(time),'Enter a valid deadline time in Karachi.');
  return time;
}
function workstream(task) { return task.workstream || 'Operations'; }
function deadlineKey(task) { return task.due+'T'+(task.dueTime||'23:59'); }
function taskEnd(task) { return Date.parse(deadlineKey(task)+':00+05:00'); }
function taskOverdue(task, at=Date.now()) { return !task.done&&taskEnd(task)<at; }
function taskWindow(task) {
  const end=taskEnd(task), duration=task.duration||0;
  return {start:end-duration*60000,end};
}
const STAGES = ['Inquiry','Sourcing','Quoted','Negotiation','Awarded','Delivery','Closed','Lost'];
const CHANNELS = ['Tender','Commercial','Direct import'];
const CURRENCIES = ['PKR','USD','CNY','EUR','GBP','AED'];
const money2 = n => Math.round((n + Number.EPSILON) * 100) / 100;
function check(ok, message) { if (!ok) throw new Error(message); }
function field(v, label, required = false, max = 1000) {
  const s = String(v ?? '').trim();
  check(s.length <= max && (!required || s.length > 0), 'Check ' + label + '.');
  return s;
}
function amount(v, label, max = 1e13) {
  const n = Number(v);
  check(Number.isFinite(n) && n >= 0 && n <= max, 'Check ' + label + '.');
  return n;
}
function choice(v, choices, label) { check(choices.includes(v), 'Choose a valid ' + label + '.'); return v; }
function companyAssignee(email,label) {
  check(typeof email==='string' && /^[a-z0-9.!#$%&'+=_^{}~-]+@bricklix\.com$/i.test(email),'Choose a company '+label+'.');
  return normalizeOwner(email);
}
function dateOnly(v, required = false) {
  if (!v && !required) return '';
  const date = new Date(String(v) + 'T12:00:00Z');
  check(/^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(date) && date.toISOString().slice(0,10) === v, 'Enter a valid date.');
  return v;
}
function link(v) {
  const value = field(v,'document link',false,1200);
  check(!value || /^https:\/\/[a-z0-9.-]+(?:\/|$)/i.test(value),'Document links must use HTTPS.');
  return value;
}
function offerTotal(q) {
  return money2(q.lines.reduce((a,l)=>a+l.qty*l.unit,0)*q.fx + q.freight + q.duty + q.other);
}
function latestQuote(d) { return d.quotes[d.quotes.length-1]; }
function dealValue(d) { return latestQuote(d)?.net ?? d.estimate; }
function openDeal(d) { return STAGES.indexOf(d.stage) < 4; }
function applyChange(previous, cmd, who, now) {
  const p = cmd.data || {};
  const id = field(cmd.id,'opportunity identifier',true,64);
  check(/^[a-z0-9-]{6,64}$/i.test(id),'Invalid opportunity identifier.');
  if(previous && previous.audit.some(a=>a.key===cmd.key)) return previous;
  check(typeof cmd.key==='string' && /^[a-z0-9-]{8,64}$/i.test(cmd.key),'Invalid request identifier.');
  check((previous?.version || 0) === cmd.version,'Someone updated this opportunity. Refresh and try again.');
  const d = previous ? JSON.parse(JSON.stringify(previous)) : {id,created:now,version:0,offers:[],quotes:[],tasks:[],audit:[]};
  check(previous || cmd.action === 'opportunity','Create an opportunity first.');
  let message;
  if(cmd.action==='opportunity') {
    Object.assign(d,{title:field(p.title,'opportunity name',true,150),client:field(p.client,'end client',true,150),
      channel:choice(p.channel,CHANNELS,'procurement route'),stage:choice(p.stage,STAGES,'stage'),
      owner:companyAssignee(p.owner,'owner'),estimate:money2(amount(p.estimate,'estimated value')),deadline:dateOnly(p.deadline),
      ref:field(p.ref,'reference',false,120),notes:field(p.notes,'scope and requirements',false,2500),doc:link(p.doc)});
    message = previous ? 'Updated opportunity · '+d.stage : 'Opened opportunity';
  } else if(cmd.action==='offer') {
    check(Array.isArray(p.lines) && p.lines.length && p.lines.length<=60,'Add between 1 and 60 line items.');
    const lines=p.lines.map(l=>{
      const qty=amount(l.qty,'quantity',1e6),unit=amount(l.unit,'unit price');
      check(Number.isInteger(qty) && qty>0 && unit>0,'Enter a positive quantity and price.');
      return {name:field(l.name,'model / specification',true,220),qty,unit};
    });
    const currency=choice(p.currency,CURRENCIES,'currency');
    const q={id:cmd.key,vendor:field(p.vendor,'vendor',true,140),ref:field(p.ref,'quote reference',false,100),
      currency,fx:currency==='PKR'?1:amount(p.fx,'PKR exchange rate',1e6),lines,
      freight:amount(p.freight,'freight'),duty:amount(p.duty,'duty'),other:amount(p.other,'other charges'),
      lead:amount(p.lead,'delivery days',3650),valid:dateOnly(p.valid),terms:field(p.terms,'warranty and terms',false,1500),
      basis:choice(p.basis,['EXW','FOB','CIF','FOR','DDP','Local'],'price basis'),
      scope:choice(p.scope,['Full scope','Partial scope','Under review'],'compliance'),doc:link(p.doc),at:now};
    check(q.fx>0 && Number.isInteger(q.lead),'Check exchange rate and lead time.');
    check(offerTotal(q)>0 && offerTotal(q)<=1e14,'Check the landed total.');
    d.offers.push(q); message='Recorded vendor offer · '+q.vendor;
  } else if(cmd.action==='quote') {
    const q=d.offers.find(o=>o.id===p.offer);
    check(q && q.scope==='Full scope','Select a full-scope vendor offer.');
    const today=new Date(new Date(now).getTime()+5*3600000).toISOString().slice(0,10);
    check(!q.valid || q.valid>=today,'This vendor offer has expired. Record a renewed offer.');
    const margin=amount(p.margin,'gross margin',99.9), gst=amount(p.gst,'GST',100), valid=dateOnly(p.valid,true);
    check(valid>=today,'Customer quote validity must be today or later.');
    const cost=offerTotal(q), merchandise=q.lines.reduce((a,l)=>a+l.unit*l.qty,0);
    const lines=q.lines.map(l=>({name:l.name,qty:l.qty,price:money2(cost*(l.unit/merchandise)/(1-margin/100))}));
    const net=money2(lines.reduce((a,l)=>a+l.qty*l.price,0)), tax=money2(net*gst/100);
    d.quotes.push({id:cmd.key,revision:d.quotes.length+1,at:now,client:d.client,title:d.title,ref:d.ref,offer:q.id,vendor:q.vendor,lines,cost,net,tax,total:money2(net+tax),margin,gst,valid,terms:field(p.terms,'customer terms',false,2500)});
    if(['Inquiry','Sourcing'].includes(d.stage)) d.stage='Quoted';
    message='Issued customer quotation · revision '+d.quotes.length;
  } else if(cmd.action==='contract') {
    const contract={number:field(p.number,'contract / PO number',true,100),party:field(p.party,'counterparty',true,150),
      side:choice(p.side,['Customer order','Supplier contract'],'agreement type'),value:amount(p.value,'contract value'),
      signed:dateOnly(p.signed,true),delivery:dateOnly(p.delivery,true),warranty:dateOnly(p.warranty),
      terms:field(p.terms,'payment and acceptance terms',false,2000),doc:link(p.doc),id:cmd.key};
    check(contract.delivery>=contract.signed,'Delivery must be on or after signature.');
    check(!contract.warranty||contract.warranty>=contract.delivery,'Warranty expiry must follow delivery.');
    check(!(d.contracts||[]).some(c=>c.number===contract.number&&c.party===contract.party),'This agreement is already recorded.');
    const owner=companyAssignee(p.owner,'owner');
    const dueTime=deadlineTime(p.dueTime,cmd.scheduleVersion===1);
    if(cmd.scheduleVersion===1) check(owner!==ACCOUNTS_MAILBOX,'Choose an operations owner for delivery.');
    if (!d.contracts) d.contracts = [];
    d.contracts.push(contract);
    d.tasks.push({id:cmd.key,title:'Confirm delivery · '+contract.number,owner,due:contract.delivery,dueTime,duration:0,workstream:'Operations',priority:'High',done:false});
    message='Recorded '+contract.side.toLowerCase()+' · '+contract.number;
  } else if(cmd.action==='task') {
    const existing=p.taskId ? d.tasks.find(t=>t.id===p.taskId) : null;
    check(!p.taskId || existing,'Action item no longer exists.');
    const due=dateOnly(p.due,true),dueTime=deadlineTime(p.dueTime,cmd.scheduleVersion===1);
    const owner=companyAssignee(p.owner,'assignee');
    const category=choice(p.workstream??(owner===ACCOUNTS_MAILBOX&&!cmd.scheduleVersion?'Client invoicing':'Operations'),WORKSTREAMS,'workstream');
    check(owner!==ACCOUNTS_MAILBOX||INVOICING.includes(category),'Choose Client invoicing or Vendor invoicing for the accounts mailbox.');
    const duration=choice(Number(p.duration??0),DURATIONS,'scheduled duration');
    const t={id:existing?.id || cmd.key,title:field(p.title,'deliverable',true,180),owner,due,dueTime,duration,workstream:category,
      priority:choice(p.priority,['High','Normal','Low'],'priority'),done:existing?.done || false};
    if(existing) Object.assign(existing,t); else d.tasks.push(t);
    message=(existing?'Updated':'Assigned')+' action · '+t.title;
  } else if(cmd.action==='complete') {
    const t=d.tasks.find(t=>t.id===p.taskId);
    check(t && typeof p.done==='boolean','Unknown action item.');
    t.done=p.done;message=(t.done?'Completed':'Reopened')+' action · '+t.title;
  } else throw new Error('Unknown operation.');
  d.version++;d.updated=now;d.audit.push({key:cmd.key,who,at:now,message});
  return d;
}


export { applyChange, ACCOUNTS_MAILBOX, deadlineKey, normalizeOwner, taskEnd, taskWindow };

