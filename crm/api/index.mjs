import { portalRoute } from '../lib/portal.mjs';
import { saveAnalysis } from '../lib/analysis.mjs';
import { extractRequirements } from '../lib/intake.mjs';
import { dashboard,scriptHash } from '../lib/dashboard.mjs';
import { ACCOUNTS_MAILBOX, normalizeOwner } from '../core/model.js';
import { contactsOf,portfolio,writeContact,writeRecord } from '../lib/records.mjs';
import { mcpRoute } from '../lib/mcp.mjs';
import { ArchiveError,archiveExists,downloadArchive,fileArchive,hasPart,uploadPart } from '../lib/archive.mjs';
import { activateLetterhead,renderWord,wordMime } from '../lib/letterhead.mjs';
export { portfolio };
import { isCompanyEmail,verifyIdentity,authorizeUrl,createFlow,flowName,sessionName,cookie,getCookie,issue,verify,seal,integrationScopes,secureEqual } from '../lib/auth.mjs';
import { mutate,readState } from '../lib/store.mjs';
import { runJobs } from '../lib/jobs.mjs';
import { CommercialError,commercialView,fileItem,loadDocument,refreshQueue,renderPdf,saveDocument,sendDocument,setFolders,SUPPORT } from '../lib/commercial.mjs';
const ttl=4*3600;
const headers={'cache-control':'private, no-store','referrer-policy':'same-origin','x-content-type-options':'nosniff','x-frame-options':'DENY'};
const error=(message,status)=>Response.json({error:message},{status,headers});
const json=(payload,status=200)=>Response.json(payload,{status,headers});
const emails=value=>value.split(',').map(s=>s.trim().toLowerCase()).filter(isCompanyEmail).map(normalizeOwner).filter(s=>s!==ACCOUNTS_MAILBOX);
const env=()=>{
  const admin=new Set([...emails(process.env.CRM_ADMINS||'support@bricklix.com'),'anas@bricklix.com','kashif@bricklix.com']);
  const people=new Set([...emails(process.env.CRM_TEAM||'anas@bricklix.com,kashif@bricklix.com,support@bricklix.com'),...admin]);
  return {id:process.env.GOOGLE_CLIENT_ID,secret:process.env.GOOGLE_CLIENT_SECRET,
    origin:process.env.CRM_ORIGIN||('https://'+(process.env.VERCEL_PROJECT_PRODUCTION_URL||'crm.invalid')),admin,people};
};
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
    domain:'Use an approved @bricklix.com Google Workspace account to access this workspace.',
    expired:'Your sign-in session expired. Please sign in again.',
    oauth:'Google sign-in could not be completed. Please try again.',
    connect:'Google Workspace could not be connected. Check the selected account and permissions.'
  }[reason]:'';
  const content='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sign in | Bricklix CRM</title><style>*{box-sizing:border-box}body{margin:0;padding:24px;background:#f6f5f1;color:#252623;min-height:100vh;display:grid;place-items:center;font:16px "Segoe UI",system-ui,sans-serif}.layout{width:min(900px,100%);display:grid;grid-template-columns:1fr 1.05fr;border:1px solid #e5e2db;border-radius:19px;overflow:hidden;box-shadow:0 24px 70px #28272116}.cover{background:#242521;color:#fffefa;padding:clamp(24px,5vw,54px);display:grid;align-content:center;min-height:355px;position:relative;isolation:isolate}.cover:after{content:"";position:absolute;inset:0;z-index:-1;background:repeating-linear-gradient(0deg,transparent 0 30px,#ffffff12 30px 31px),repeating-linear-gradient(90deg,transparent 0 30px,#ffffff12 30px 31px);mask-image:linear-gradient(135deg,transparent 35%,#000)}.cover h1{font-size:clamp(32px,4.5vw,53px);line-height:1.02;letter-spacing:-.045em;margin:0 0 16px}.cover p{color:#e1ddd3;margin:0;max-width:26ch}.copy{background:#fffefa;padding:clamp(24px,5vw,49px);align-content:center}.copy img{display:block;width:150px;height:auto}.copy h2{font-size:1.62rem;line-height:1.18;margin:24px 0 8px}p{line-height:1.55;color:#535550}.login{display:inline-flex;padding:12px 15px;margin-top:10px;align-items:center;gap:10px;border:1px solid #b92c16;border-radius:8px;background:#b92c16;color:white;font-weight:660;text-decoration:none}.login:hover{background:#9b2513}.login:focus-visible{outline:3px solid #c23925;outline-offset:3px}.notice{border-left:3px solid #b92c16;background:#fbe9e1;padding:8px 11px}.google{width:22px;height:22px;display:grid;place-items:center;background:white;color:#3c4043;border-radius:4px;font-weight:750}@media(max-width:660px){.layout{grid-template-columns:1fr}.cover{min-height:auto}.copy h2{margin-top:19px}}</style></head><body><div class="layout"><section class="cover"><h1>Commercial<br>operations</h1><p>Manage your pipeline, supplier quotes, contracts and deadlines.</p></section><main class="copy"><img src="/bricklix.svg" alt="Bricklix (Pvt.) Ltd." width="150" height="37"><h2>Sign in to Bricklix CRM</h2><p>Use your approved <strong>@bricklix.com</strong> Google Workspace account.</p>'+
    (notice?'<p class="notice">'+htmlSafe(notice)+'</p>':'')+
    (ready?'<a class="login" href="/api/auth-start"><span class="google" aria-hidden="true">G</span>Continue with Google</a>':'<p class="notice">Google Workspace sign-in is awaiting configuration by the project owner.</p>')+'</main></div></body></html>';
  return new Response(content,{headers:{...headers,'content-type':'text/html; charset=utf-8','content-security-policy':"default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'"}});
}
const role=(identity,c)=>c.admin.has(identity?.email)?'Administrator':'Operator';
function ident(req,cfg) {
  const v=verify('session',getCookie(req,sessionName));
  return v&&cfg.people.has(v.email)&&typeof v.sub==='string'?v:null;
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
function routeOf(u) {
  if(u.pathname==='/mcp')return 'mcp';
  if(u.pathname==='/.well-known/oauth-authorization-server')return 'mcp-metadata';
  if(['/.well-known/oauth-protected-resource','/.well-known/oauth-protected-resource/mcp'].includes(u.pathname))return 'mcp-resource';
  return u.pathname==='/api/index'?u.searchParams.get('brx_route'):u.pathname==='/'?'home':u.pathname.slice(5);
}
async function syncAction(cfg,actionId) {
  try { await runJobs({client:await oauth(cfg),portfolio,origin:cfg.origin,manual:true,actionId}); }
  catch(e) { console.error('Scheduled action sync deferred',e?.name||'Error'); }
}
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
    const user=ready?ident(req,cfg):null;
    if(r==='portal') {
      if(!ready||!db)return error('Workspace setup is pending.',503);
      return await portalRoute(req,cfg,user);
    }
    if(r==='mcp'||r?.startsWith('mcp-'))return await mcpRoute(req,r,cfg,user,id=>syncAction(cfg,id),ready&&db);
    if(r==='home'&&get) {
      if(!user)return signIn(u.searchParams.get('login'),ready&&db);
      return new Response(dashboard,{headers:{...headers,'content-type':'text/html; charset=utf-8',
        'content-security-policy':"default-src 'none'; script-src 'sha256-"+scriptHash+"'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"}});
    }
    if(r==='auth-start'&&get) {
      if(!ready||!db)return redirect('/');
      const next=u.searchParams.get('continue')==='mcp';
      if(u.origin!==cfg.origin)return redirect(cfg.origin+'/api/auth-start'+(next?'?continue=mcp':''));
      const flow={...createFlow('login','',cfg.origin+'/api/auth-callback'),next};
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
      if(!cfg.people.has(identity.email))return redirect('/?login=domain',[clear]);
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
      return redirect(flow.next?'/api/mcp-consent':'/',[clear,cookie(sessionName,issue('session',identity,ttl),ttl)]);
    }
    if(!user)return error('Sign in with your Bricklix account.',401);
    if(post&&req.headers.get('origin')!==cfg.origin)return error('Invalid request origin.',403);
    if(r==='logout'&&post)return redirect('/',[cookie(sessionName,'',0),cookie(flowName,'',0)]);
    const admin=role(user,cfg)==='Administrator';
    const canImportArchive=admin||user.email==='anas@bricklix.com';
    if(['archive-exists','archive-file','archive-part','archive-activate','archive-analysis'].includes(r)&&!canImportArchive)
      return error('Archive import requires the managing director or a workspace administrator.',403);
    if(['backup','restore','integration','connect','sync','commercial-folders'].includes(r)&&!admin)return error('Administrator access required.',403);
    if(r==='connect'&&post){
      if(user.email!==SUPPORT)return error('Sign in as support@bricklix.com to connect Google Workspace.',403);
      const flow=createFlow('connect',user.sub,cfg.origin+'/api/auth-callback');
      return redirect(authorizeUrl(flow,cfg.id),[cookie(flowName,issue('oauth',flow,600),600)]);
    }
    if(r==='workspace'&&get) {
      const {state}=await readState();
      const people=[...cfg.people].sort();
      const assistant=Object.values(state.mcpGrants||{}).some(g=>g.sub===user.sub&&!g.disabled&&g.exp>Date.now()/1000);
      const supportOpen=Object.values(state.support?.tickets||{}).filter(t=>!['Resolved','Closed'].includes(t.status)).length;
      return json({supportOpen,records:portfolio(state.events),contacts:contactsOf(state),assistant,currentUser:user.email,role:role(user,cfg),people,canImportArchive,
        mode:'standalone',integration:{connected:Boolean(state.credential),sender:state.credential?.email||'',calendar:state.calendar,
          lastRun:state.job?.checkedAt||'',failure:state.job?.failure||''}});
    }
    if(r==='requirements-extract'&&post){
      if(req.headers.get('content-type')!=='application/octet-stream')return error('Upload a specification file.',400);
      const reader=req.body?.getReader();
      if(!reader)return error('Upload a specification file.',400);
      let size=0;const chunks=[];
      for(;;){
        const part=await reader.read();if(part.done)break;
        size+=part.value.length;
        if(size>3_000_000){await reader.cancel();return error('Upload a specification below 3 MB.',400);}
        chunks.push(part.value);
      }
      return json(await extractRequirements(Buffer.concat(chunks),u.searchParams.get('name')||''));
    }
    if(r==='contact'&&post)return json(await writeContact(await body(req),user.email));
    if(r==='archive-analysis'&&post)return json(await saveAnalysis(await body(req,350000),user.email));
    if(r==='archive-exists'&&get)return json(await archiveExists(u.searchParams.get('sha')));
    if(r==='archive-part'&&get)return json(await hasPart(u.searchParams));
    if(r==='archive-part'&&post)return json(await uploadPart(req,u.searchParams));
    if(r==='archive-file'&&post)return json(await fileArchive(await body(req),user.email));
    if(r==='archive-activate'&&post)return json(await activateLetterhead(await body(req),user.email));
    if(r==='archive-download'&&get)return await downloadArchive(u.searchParams.get('id'),headers);
    if(r==='document-word'&&get){
      const doc=await loadDocument(u.searchParams.get('id')),word=await renderWord(doc);
      return new Response(word,{headers:{...headers,'content-type':wordMime,'content-disposition':'attachment; filename="'+doc.ref+'.docx"'}});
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
      if(cmd?.action==='opportunity' && !cfg.people.has(cmd.data?.owner))return error('Choose an approved opportunity owner.',400);
      if(cmd?.action==='task' && !cfg.people.has(cmd.data?.owner) && cmd.data?.owner!==ACCOUNTS_MAILBOX)return error('Choose an approved action item assignee.',400);
      if(cmd?.action==='contract' && !cfg.people.has(cmd.data?.owner))return error('Choose an approved delivery owner.',400);
      const updated=await writeRecord(cmd,user.email);
      if(['task','contract','complete'].includes(cmd.action))await syncAction(cfg,cmd.data?.taskId||cmd.key);
      return json(updated);
    }
    return error('Page not found.',404);
  } catch(e) {
    if(e instanceof CommercialError||e instanceof ArchiveError)return error(e.message,400);
    if(['records','restore','integration','contact'].includes(r)&&post && (e?.message||'').length<150 &&
       /^(Enter|Select|Choose|This |Only |Check |The |Restore |Journal |Someone |Create |Shorten |Several |Workspace size|Expected |Unknown |Add |Use |Invalid |An |Quotation )/.test(e.message))return error(e.message,400);
    if(r?.startsWith('archive-')){
      const reason=String(e?.message||'');
      if(reason==='Several changes arrived together. Refresh and try again.')return error('The archive index changed while files were being filed. Import again to resume.',409);
      if(/^(Check |Choose |Invalid |Enter )/.test(reason)&&reason.length<140)return error(reason,400);
      console.error('Archive storage failed',r,e?.name||'Error',/private store|workspace data|etag|if.match|unexpected response|precondition|overwrite|cache/i.test(reason)?reason.slice(0,140):'Unexpected storage error');
    }else console.error('CRM request failed',r,e?.name||'Error');
    return r==='auth-callback'?redirect('/?login=oauth',[cookie(flowName,'',0)]):error('The workspace request could not be completed.',503);
  }
 }
};



