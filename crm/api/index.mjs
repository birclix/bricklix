import { dashboard,scriptHash } from '../lib/dashboard.mjs';
import { applyChange, ACCOUNTS_MAILBOX, normalizeOwner } from '../core/model.js';
import { isCompanyEmail,verifyIdentity,authorizeUrl,createFlow,flowName,sessionName,cookie,getCookie,issue,verify,seal,integrationScopes,secureEqual } from '../lib/auth.mjs';
import { mutate,readState } from '../lib/store.mjs';
import { runJobs } from '../lib/jobs.mjs';
import { CommercialError,commercialView,fileItem,loadDocument,refreshQueue,renderPdf,saveDocument,sendDocument,setFolders,SUPPORT } from '../lib/commercial.mjs';
const ttl=4*3600;
const headers={'cache-control':'private, no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff','x-frame-options':'DENY'};
const error=(message,status)=>Response.json({error:message},{status,headers});
const json=(payload,status=200)=>Response.json(payload,{status,headers});
const env=()=>({id:process.env.GOOGLE_CLIENT_ID,secret:process.env.GOOGLE_CLIENT_SECRET,
  origin:process.env.CRM_ORIGIN||('https://'+(process.env.VERCEL_PROJECT_PRODUCTION_URL||'crm.invalid')),
  admin:new Set((process.env.CRM_ADMINS||'').split(',').map(s=>s.trim().toLowerCase()).filter(isCompanyEmail)),
  seed:(process.env.CRM_TEAM||'').split(',').map(s=>s.trim().toLowerCase()).filter(isCompanyEmail)});
function redirect(location,cookies=[]) {
  const h=new Headers(headers);h.set('location',location);for(const value of cookies)h.append('set-cookie',value);
  return new Response(null,{status:303,headers:h});
}
async function oauth(config,redirectUri=config.origin+'/api/auth-callback') {
  const {OAuth2Client}=await import('google-auth-library');
  return new OAuth2Client(config.id,config.secret,redirectUri);
}
const configReady=c=>Boolean(c.id&&c.secret&&process.env.CRM_SECRET?.length>=43&&c.origin.startsWith('https://'));
const blobReady=()=>Boolean(process.env.BLOB_READ_WRITE_TOKEN);
const staticError=new Set(['domain','expired','oauth','connect']);
const htmlSafe=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function signIn(reason,ready) {
  const notice=staticError.has(reason)?{
    domain:'This workspace requires a verified @bricklix.com Google Workspace account.',
    expired:'Your sign-in session expired. Please sign in again.',
    oauth:'Google sign-in could not be completed. Please try again.',
    connect:'Google Workspace could not be connected. Check the selected account and permissions.'
  }[reason]:'';
  const content='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sign in | Bricklix</title><style>body{margin:0;background:#102827;color:#eaf6f2;font:16px Segoe UI,sans-serif;min-height:100vh;display:grid;place-items:center;padding:24px;box-sizing:border-box}main{max-width:476px;padding:clamp(24px,6vw,48px);border:1px solid #355653;background:#183733;border-radius:22px;box-shadow:0 32px 100px #081c1990}small{font-weight:bold;color:#8ee0bf;letter-spacing:.12em;text-transform:uppercase}h1{font-size:clamp(32px,7vw,48px);line-height:1.04;margin:20px 0}p{color:#c3d9d2;line-height:1.55}a{display:block;color:#14352b;background:#a8f0cd;text-align:center;padding:14px 18px;text-decoration:none;border-radius:9px;font-weight:700;margin-top:26px}.notice{border-left:3px solid #e8ba70;padding:10px 12px;background:#213f39}</style><main><small>Bricklix (Pvt.) Ltd.</small><h1>Commercial Operations</h1><p>Executive pipeline, supplier quotes, contracts and team deliverables.</p><p>Sign in with your <strong>@bricklix.com</strong> Google Workspace account.</p>'+
    (notice?'<p class="notice">'+htmlSafe(notice)+'</p>':'')+
    (ready?'<a href="/api/auth-start">Continue with Google</a>':'<p class="notice">Google Workspace sign-in is awaiting configuration by the project owner.</p>')+'</main></html>';
  return new Response(content,{headers:{...headers,'content-type':'text/html; charset=utf-8','content-security-policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'"}});
}
export function portfolio(events) {
  const deals=new Map();
  for(const x of events) {
    const resulting=applyChange(deals.get(x.cmd.id),x.cmd,x.who,x.at);
    deals.set(resulting.id,resulting);
  }
  return [...deals.values()];
}
const role=(identity,c)=>c.admin.has(identity?.email)?'Administrator':'Operator';
function ident(req) {
  const v=verify('session',getCookie(req,sessionName));
  return v&&isCompanyEmail(v.email)&&typeof v.sub==='string'?v:null;
}
async function body(req,max=65536) {
  if(!/^application\/json(?:;|$)/i.test(req.headers.get('content-type')||''))throw Error('Expected JSON.');
  const reader=req.body?.getReader();if(!reader)throw Error('Enter a request.');
  let size=0,parts=[];
  for(;;){
    const next=await reader.read();if(next.done)break;
    size+=next.value.length;if(size>max){await reader.cancel();throw Error('Entry is too large.');}parts.push(next.value);
  }
  return JSON.parse(Buffer.concat(parts).toString('utf8'));
}
function calendarInput(id) {
  const v=String(id??'').trim();
  if(!/^[a-z0-9_+-]+@group\.calendar\.google\.com$/i.test(v))throw Error('Enter a shared Google Calendar ID.');
  return v;
}
function importEvents(state,data) {
  if(state.events.length)throw Error('Restore requires an empty company portfolio.');
  if(data?.format!=='bricklix-journal-v1'||!Array.isArray(data.events)||data.events.length>25000)throw Error('Choose a Bricklix journal backup.');
  for(const event of data.events) {
    if(!isCompanyEmail(event?.who)||!Number.isFinite(Date.parse(event.at)))throw Error('Journal contains an invalid company event.');
  }
  const records=portfolio(data.events);state.events=data.events;
  return {value:records.length};
}
function routeOf(u) {return u.pathname==='/api/index'?u.searchParams.get('brx_route'):u.pathname==='/'?'home':u.pathname.slice(5);}
export default {
 async fetch(req) {
  const cfg=env(),u=new URL(req.url),r=routeOf(u),ready=configReady(cfg),db=blobReady();
  const get=req.method==='GET',post=req.method==='POST';
  try {
    if(r==='health'&&get) {
      let storage=false;if(db){try{await readState();storage=true;}catch{}}
      return json({service:'Bricklix CRM',authentication:ready?'configured':'pending',storage:storage?'ready':'pending'});
    }
    if(r==='cron'&&get) {
      if(!process.env.CRON_SECRET||!secureEqual(req.headers.get('authorization'),'Bearer '+process.env.CRON_SECRET))return error('Access denied.',401);
      if(!ready||!db)return error('Workspace setup is pending.',503);
      const [reminders,intake]=await Promise.allSettled([
        oauth(cfg).then(client=>runJobs({client,portfolio,origin:cfg.origin})),
        oauth(cfg).then(client=>refreshQueue(client))
      ]);
      return json({reminders:reminders.status==='fulfilled'?reminders.value:{failed:true},
        intake:intake.status==='fulfilled'?intake.value:{failed:true}});
    }
    const user=ready?ident(req):null;
    if(r==='home'&&get) {
      if(!user)return signIn(u.searchParams.get('login'),ready&&db);
      return new Response(dashboard,{headers:{...headers,'content-type':'text/html; charset=utf-8',
        'content-security-policy':"default-src 'none'; script-src 'sha256-"+scriptHash+"'; style-src 'unsafe-inline'; img-src data:; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"}});
    }
    if(r==='auth-start'&&get) {
      if(!ready||!db)return redirect('/');
      if(u.origin!==cfg.origin)return redirect(cfg.origin+'/api/auth-start');
      const flow=createFlow('login','',cfg.origin+'/api/auth-callback');
      return redirect(authorizeUrl(flow,cfg.id),[cookie(flowName,issue('oauth',flow,600),600)]);
    }
    if(r==='auth-callback'&&get) {
      const clear=cookie(flowName,'',0);
      if(!ready||!db||u.origin!==cfg.origin)return redirect('/?login=oauth',[clear]);
      const flow=verify('oauth',getCookie(req,flowName)),code=u.searchParams.get('code');
      if(!flow||!code||!secureEqual(flow.state,u.searchParams.get('state')))return redirect(flow?.purpose==='connect'?'/?section=workspace&connection=failed':'/?login=oauth',[clear]);
      const client=await oauth(cfg,flow.redirectUri);
      let identity,tokens;
      try {
        ({tokens}=await client.getToken({code,codeVerifier:flow.verifier,redirect_uri:flow.redirectUri}));
        const ticket=await client.verifyIdToken({idToken:tokens.id_token,audience:cfg.id});
        identity=verifyIdentity(ticket.getPayload(),flow,cfg.id);
      } catch {return redirect(flow.purpose==='connect'?'/?section=workspace&connection=failed':'/?login=domain',[clear]);}
      if(flow.purpose==='connect') {
        const scopes=new Set((tokens.scope||'').split(' '));
        if(!user||user.email!==SUPPORT||identity.email!==SUPPORT||user.sub!==flow.sub||user.sub!==identity.sub||role(user,cfg)!=='Administrator'||
             !tokens.refresh_token||!integrationScopes.every(scope=>scopes.has(scope)))return redirect('/?section=workspace&connection=failed',[clear]);
        const credential={email:identity.email,token:seal(tokens.refresh_token),scopes:[...scopes]};
        await mutate(state=>{state.credential=credential;state.job={};});
        return redirect('/?section=workspace',[clear]);
      }
      await mutate(state=>{
        state.accounts[identity.sub]={email:identity.email,name:identity.name,lastSeen:new Date().toISOString()};
      });
      return redirect('/',[clear,cookie(sessionName,issue('session',identity,ttl),ttl)]);
    }
    if(!user)return error('Sign in with your Bricklix account.',401);
    if(post&&req.headers.get('origin')!==cfg.origin)return error('Invalid request origin.',403);
    if(r==='logout'&&post)return redirect('/',[cookie(sessionName,'',0),cookie(flowName,'',0)]);
    const admin=role(user,cfg)==='Administrator';
    if(['backup','restore','integration','connect','sync','commercial-folders'].includes(r)&&!admin)return error('Administrator access required.',403);
    if(r==='connect'&&post){
      if(user.email!==SUPPORT)return error('Sign in as support@bricklix.com to connect Google Workspace.',403);
      const flow=createFlow('connect',user.sub,cfg.origin+'/api/auth-callback');
      return redirect(authorizeUrl(flow,cfg.id),[cookie(flowName,issue('oauth',flow,600),600)]);
    }
    if(r==='workspace'&&get) {
      const {state}=await readState();
      const people=[...new Set([...cfg.seed,...cfg.admin,...Object.values(state.accounts).map(a=>a.email),user.email].map(normalizeOwner))].filter(email=>email!==ACCOUNTS_MAILBOX).sort();
      return json({records:portfolio(state.events),currentUser:user.email,role:role(user,cfg),people,
        mode:'standalone',integration:{connected:Boolean(state.credential),sender:state.credential?.email||'',calendar:state.calendar,
          lastRun:state.job?.checkedAt||'',failure:state.job?.failure||''}});
    }
    if(r==='commercial'&&get)return json(commercialView((await readState()).state));
    if(r==='commercial-refresh'&&post)return json(await refreshQueue(await oauth(cfg),(await body(req)).older===true));
    if(r==='commercial-folders'&&post)return json(await setFolders((await body(req)).folders));
    if(r==='commercial-file'&&post)return json(await fileItem(await body(req),user.email,portfolio));
    if(r==='document-save'&&post)return json(await saveDocument(await body(req),user.email,portfolio));
    if(r==='document-pdf'&&get) {
      const doc=await loadDocument(u.searchParams.get('id')),pdf=await renderPdf(doc);
      const disposition=u.searchParams.get('download')==='1'?'attachment':'inline';
      return new Response(pdf,{headers:{...headers,'content-type':'application/pdf',
        'content-disposition':disposition+'; filename="'+doc.ref+'.pdf"'}});
    }
    if(r==='document-send'&&post)return json(await sendDocument(await oauth(cfg),await body(req),user.email));
    if(r==='backup'&&get) return json({format:'bricklix-journal-v1',events:(await readState()).state.events});
    if(r==='restore'&&post) {
      const data=await body(req,3500000);return json(await mutate(s=>importEvents(s,data)));
    }
    if(r==='integration'&&post) {
      const calendar=calendarInput((await body(req)).calendar);
      return json(await mutate(s=>{s.calendar=calendar;s.job.calendarVersions={};return {value:{calendar}};}));
    }
    if(r==='sync'&&post)return json(await runJobs({client:await oauth(cfg),portfolio,origin:cfg.origin,manual:true}));
    if(r==='records'&&post) {
      const cmd=await body(req);
      if (cmd && ['task','contract'].includes(cmd.action)) cmd.scheduleVersion=1;
      if (cmd?.action==='opportunity' && cmd.data?.owner===ACCOUNTS_MAILBOX) return error('Use the accounts mailbox for invoicing actions.',400);
      if(typeof cmd?.id!=='string')return error('Enter an opportunity identifier.',400);
      const updated=await mutate(s=>{
        const last=portfolio(s.events.filter(e=>e.cmd.id===cmd?.id))[0];
        const at=new Date().toISOString(), next=applyChange(last,cmd,user.email,at);
        if(last===next)return {unchanged:true,value:next};
        s.events.push({cmd,who:user.email,at});return {value:next};
      });
      if (['task','contract','complete'].includes(cmd.action)) {
        const actionId=cmd.data?.taskId||cmd.key;
        try { await runJobs({client:await oauth(cfg),portfolio,origin:cfg.origin,manual:true,actionId}); }
        catch (e) { console.error('Scheduled action sync deferred',e?.name||'Error'); }
      }
      return json(updated);
    }
    return error('Page not found.',404);
  } catch(e) {
    if(e instanceof CommercialError)return error(e.message,400);
    if(['records','restore','integration'].includes(r)&&post && (e?.message||'').length<150 &&
       /^(Enter|Select|Choose|This |Only |Check |The |Restore |Journal |Someone |Create |Shorten |Several |Workspace size|Expected |Unknown |Add |Use |Invalid |An |Quotation )/.test(e.message))return error(e.message,400);
    console.error('CRM request failed',r,e?.name||'Error');
    return r==='auth-callback'?redirect('/?login=oauth',[cookie(flowName,'',0)]):error('The workspace request could not be completed.',503);
  }
 }
};


