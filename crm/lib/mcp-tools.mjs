import { randomUUID } from 'node:crypto';
import { contactsOf, portfolio, writeContact, writeRecord } from './records.mjs';

const string={type:'string'};
const text=description=>({...string,description});
const num={type:'number',minimum:0};
const whole={type:'integer',minimum:0};
const choices=(...values)=>({...string,enum:values});
const object=(properties,required=[])=>({type:'object',properties,required,additionalProperties:false});
const stage=choices('Inquiry','Sourcing','Quoted','Negotiation','Awarded','Delivery','Closed','Lost');
const date=text('Date in YYYY-MM-DD format.');
const owner=text('Approved Bricklix team email address.');
const query={query:string,limit:{...whole,minimum:1,maximum:50}};
const exactId=text('Exact record ID from a CRM read tool.');
const version={...whole,minimum:1,description:'Latest record version from a CRM read tool.'};
const requestId=text('UUID to reuse when retrying the same write.');
const record={opportunityId:exactId,version,requestId};
const opportunity={title:string,client:string,channel:choices('Tender','Commercial','Direct import'),
  stage,owner,estimate:num,deadline:date,ref:string,notes:string,doc:string};
const task={title:string,owner,due:date,dueTime:text('Deadline in Asia/Karachi, HH:MM (24-hour).'),
  duration:{...whole,enum:[0,15,30,60,90,120,240,480]},workstream:choices('Operations','Customer queries','Client invoicing','Vendor invoicing'),
  priority:choices('High','Normal','Low')};
const contact={kind:choices('Customer','Vendor'),company:string,name:string,email:string,phone:string,code:string,notes:string};
const vendor={
  vendor:string,ref:string,currency:choices('PKR','USD','CNY','EUR','GBP','AED'),fx:num,
  basis:choices('EXW','FOB','CIF','FOR','DDP','Local'),scope:choices('Full scope','Partial scope','Under review'),
  lines:{type:'array',minItems:1,maxItems:60,items:object({name:string,qty:{...whole,minimum:1},unit:num},['name','qty','unit'])},
  freight:num,duty:num,other:num,lead:whole,valid:date,terms:string,doc:string
};
const customer={offer:exactId,margin:num,gst:num,valid:date,terms:string};
const tool=(name,title,description,properties,required=[],read=true)=>({name,title,description,
  inputSchema:object(properties,required),
  annotations:{readOnlyHint:read,destructiveHint:false,idempotentHint:read,openWorldHint:false}});
export const tools=[
  tool('list_opportunities','List opportunities','Search the commercial pipeline and get opportunity IDs and versions.',{...query,stage}),
  tool('get_opportunity','Get opportunity','Read the opportunity, its vendor offers, customer quotes, contracts and deadlines.',{opportunityId:exactId},['opportunityId']),
  tool('save_opportunity','Save opportunity','Create a tender, commercial or import opportunity. Updates require the ID and current version. Creation requires title, client and channel.',{...record,...opportunity},[],false),
  tool('list_action_items','List action items','Find deliverables by status, opportunity or assignee.',{...query,opportunityId:exactId,owner,status:choices('Open','Completed','All')}),
  tool('save_action_item','Save action item','Record or edit a deliverable. New items require the title, assignee, deadline date and time. Edits require the task ID.',{...record,taskId:exactId,...task},['opportunityId','version'],false),
  tool('set_action_completion','Set action completion','Complete or reopen an existing action item.',{...record,taskId:exactId,done:{type:'boolean'}},['opportunityId','version','taskId','done'],false),
  tool('list_directory','List directory','Find customers, vendors and saved codes.',{...query,kind:contact.kind}),
  tool('save_contact','Save contact','Create or edit a customer or vendor contact and its code. Updates require contact ID and version.',{contactId:exactId,version,requestId,...contact},[],false),
  tool('add_vendor_quote','Record vendor quote','Record an incoming vendor offer. Additional freight, duties and clearing costs are in PKR. A foreign quote requires the PKR exchange rate.',{...record,...vendor},['opportunityId','version','vendor','currency','basis','scope','lines'],false),
  tool('create_customer_quote','Create customer quotation','Create a quote revision from a current full-scope supplier offer with gross margin and GST. The result is ready for review or printing in the CRM.',{...record,...customer},['opportunityId','version','offer','margin','gst','valid'],false)
];

function valid(schema,value){
  if(schema.type==='object')return value&&typeof value==='object'&&!Array.isArray(value)&&
    schema.required.every(k=>Object.hasOwn(value,k))&&Object.entries(value).every(([k,v])=>Object.hasOwn(schema.properties,k)&&valid(schema.properties[k],v));
  if(schema.type==='array')return Array.isArray(value)&&value.length>=schema.minItems&&value.length<=schema.maxItems&&value.every(v=>valid(schema.items,v));
  if(schema.enum&&!schema.enum.includes(value))return false;
  if(['number','integer'].includes(schema.type))return Number.isFinite(value)&&(schema.type!=='integer'||Number.isInteger(value))&&
    value>=(schema.minimum??-Infinity)&&value<=(schema.maximum??Infinity);
  return typeof value===schema.type&&(schema.type!=='string'||value.length<=2500);
}
const select=(source,fields)=>Object.fromEntries(Object.entries(source).filter(([k])=>Object.hasOwn(fields,k)));
const match=(q,...fields)=>!q||fields.some(v=>String(v||'').toLowerCase().includes(q.trim().toLowerCase()));
const page=(rows,limit)=>({records:rows.slice(0,limit||25),total:rows.length});
const summary=({id,version,title,client,channel,stage,owner,estimate,deadline,ref,updated,offers,quotes,tasks})=>({
  id,version,title,client,channel,stage,owner,estimate,deadline,ref,updated,vendorOffers:offers.length,customerQuotes:quotes.length,openActions:tasks.filter(t=>!t.done).length
});

export async function runTool(name,args,state,user,{people,onSchedule}){
  const tool=tools.find(t=>t.name===name);
  if(!tool||!valid(tool.inputSchema,args))throw Error('Check the tool name and input fields.');
  if(!tool.annotations.readOnlyHint&&!user.scope.split(' ').includes('crm:write'))throw Error('This connection has read-only access.');
  const deals=portfolio(state.events).sort((a,b)=>b.updated.localeCompare(a.updated));
  const deal=deals.find(d=>d.id===args.opportunityId);
  if(args.opportunityId&&!deal)throw Error('Choose an existing opportunity ID.');
  if(name==='list_opportunities')
    return page(deals.filter(d=>(!args.stage||args.stage===d.stage)&&match(args.query,d.title,d.ref,d.client)).map(summary),args.limit);
  if(name==='get_opportunity'){
    const {audit,...data}=deal;
    return data;
  }
  if(name==='list_action_items'){
    const tasks=(deal?[deal]:deals).flatMap(d=>d.tasks.map(t=>({...t,opportunityId:d.id,version:d.version,opportunity:d.title})));
    return page(tasks.filter(t=>(args.status==='All'||t.done===(args.status==='Completed'))&&(!args.owner||args.owner===t.owner)&&match(args.query,t.title,t.opportunity,t.owner))
      .sort((a,b)=>(a.due+(a.dueTime||'23:59')).localeCompare(b.due+(b.dueTime||'23:59'))),args.limit);
  }
  if(name==='list_directory'){
    const stored=contactsOf(state),seen=new Set(stored.map(c=>c.kind+'|'+c.company.toLowerCase())),inferred=new Map();
    for(const d of deals){
      for(const c of [{kind:'Customer',company:d.client},...d.offers.map(q=>({kind:'Vendor',company:q.vendor}))]){
        const key=c.kind+'|'+c.company.toLowerCase();
        if(!seen.has(key))inferred.set(key,{...c,source:'Opportunity'});
      }
    }
    return page([...stored,...inferred.values()].filter(c=>(!args.kind||args.kind===c.kind)&&match(args.query,c.company,c.name,c.email,c.code))
      .sort((a,b)=>a.company.localeCompare(b.company)),args.limit);
  }

  const key=args.requestId||randomUUID();
  if(args.requestId&&!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(key))throw Error('Enter a UUID request ID.');
  if(name==='save_contact'){
    if(args.contactId&&!contactsOf(state).some(c=>c.id===args.contactId))throw Error('Choose an existing contact ID.');
    return writeContact({...select(args,contact),id:args.contactId||key,version:args.version||0},user.email);
  }
  if(deal&&!args.version)throw Error('Enter the current opportunity version.');
  let action,data;
  if(name==='save_opportunity'){
    action='opportunity';
    data={owner:user.email,stage:'Inquiry',estimate:0,...select(deal||{},opportunity),...select(args,opportunity)};
  }else if(name==='save_action_item'){
    const old=args.taskId?deal.tasks.find(t=>t.id===args.taskId):null;
    if(args.taskId&&!old)throw Error('Choose an existing action item ID.');
    action='task';
    data={priority:'Normal',workstream:'Operations',...select(old||{},task),...select(args,task),taskId:args.taskId};
  }else if(name==='set_action_completion'){
    action='complete';
    data={taskId:args.taskId,done:args.done};
  }else if(name==='add_vendor_quote'){
    if(args.currency!=='PKR'&&!args.fx)throw Error('Enter the PKR exchange rate for this quote.');
    action='offer';
    data={fx:1,freight:0,duty:0,other:0,lead:0,...select(args,vendor)};
  }else if(name==='create_customer_quote'){
    action='quote';
    data=select(args,customer);
  }
  if(data.owner&&!people.has(data.owner))throw Error('Choose an approved Bricklix team email address.');
  const saved=await writeRecord({id:deal?.id||key,version:args.version||0,key,action,data},user.email);
  if(action==='task'||action==='complete'){
    const taskId=args.taskId||key;
    await onSchedule(taskId);
    return {opportunity:summary(saved),actionItem:saved.tasks.find(t=>t.id===taskId)};
  }
  if(action==='offer')return {opportunity:summary(saved),offer:saved.offers.find(o=>o.id===key)};
  if(action==='quote')return {opportunity:summary(saved),quote:saved.quotes.find(q=>q.id===key)};
  return summary(saved);
}
