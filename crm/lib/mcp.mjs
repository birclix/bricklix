import { createHash, randomUUID } from 'node:crypto';
import { cookie, getCookie, issue, secureEqual, verify } from './auth.mjs';
import { mutate, readState } from './store.mjs';
import { runTool, tools } from './mcp-tools.mjs';

const scope='crm:read crm:write',scopes=scope.split(' ');
const pending='__Host-bricklix-mcp';
const version='2026-07-28',legacy=['2025-11-25','2025-06-18','2025-03-26'];
const serverInfo={name:'bricklix-crm',title:'Bricklix CRM',version:'1.0.0'};
const capabilities={tools:{}};
const headers={'cache-control':'no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff'};
const json=(data,status=200,extra={})=>Response.json(data,{status,headers:{...headers,...extra}});
const error=(kind,status=400)=>json({error:kind},status);
const method=allow=>new Response(null,{status:405,headers:{...headers,allow}});
const redirect=(location,cookies=[])=>{
  const h=new Headers({...headers,location});
  for(const c of cookies)h.append('set-cookie',c);
  return new Response(null,{status:303,headers:h});
};
const resource=cfg=>cfg.origin+'/mcp';
const sha=value=>createHash('sha256').update(value).digest('base64url');
const now=()=>Math.floor(Date.now()/1000);
const validScope=value=>typeof value==='string'&&value.split(' ').includes('crm:read')&&value.split(' ').every(s=>scopes.includes(s));
export const validCallback=value=>typeof value==='string'&&(value==='https://chatgpt.com/connector_platform_oauth_redirect'||/^https:\/\/chatgpt\.com\/connector\/oauth\/[a-zA-Z0-9_-]{1,128}$/.test(value));
const storage={readState,mutate};

async function body(req,type,max=10000){
  if(req.headers.get('content-type')?.split(';')[0].toLowerCase()!==type)throw Error('Content type');
  const reader=req.body?.getReader();
  if(!reader)throw Error('Request body');
  const parts=[];let size=0;
  for(;;){
    const part=await reader.read();
    if(part.done)break;
    size+=part.value.length;
    if(size>max){await reader.cancel();throw Error('Request too large');}
    parts.push(part.value);
  }
  const raw=Buffer.concat(parts).toString('utf8');
  return type==='application/json'?JSON.parse(raw):Object.fromEntries(new URLSearchParams(raw));
}
function clientFor(id,uri){
  const client=verify('mcp-client',id);
  return client&&validCallback(client.uri)&&(!uri||uri===client.uri)?client:null;
}
function authResponse(flow,result){
  const url=new URL(flow.uri);
  for(const [k,v] of Object.entries({...result,state:flow.state,iss:new URL(flow.aud).origin}))if(v)url.searchParams.set(k,v);
  return redirect(url.href,[cookie(pending,'',0)]);
}
function consent(user,flow){
  const email=user.email.replace(/[^a-zA-Z0-9.@_+-]/g,'');
  const permission=flow.scope.includes('crm:write')?'Read and update':'Read';
  const token=issue('mcp-confirm',{sub:user.sub,flow:flow.confirmation},300);
  const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Connect ChatGPT | Bricklix</title><style>body{margin:0;padding:24px;min-height:90vh;display:grid;place-items:center;background:#f6f5f1;color:#252623;font:16px system-ui,sans-serif}main{max-width:460px;background:#fffefa;border:1px solid #e5e2db;padding:32px;border-radius:15px}img{width:150px}p{line-height:1.55}button{padding:10px 16px;border-radius:8px;border:1px solid #b52d19;font:inherit;margin:3px 5px 0 0;background:white;color:#252623;cursor:pointer}.allow{background:#b52d19;color:white}</style></head><body><main><img src="/bricklix.svg" alt="Bricklix"><h1>Connect ChatGPT</h1><p>Authorize this connection as <strong>'+email+'</strong>.</p><p>'+permission+' opportunities, action items, directory contacts and quotations.</p><form method="post" action="/api/mcp-consent"><input type="hidden" name="confirmation" value="'+token+'"><button class="allow" name="decision" value="allow">Allow access</button><button name="decision" value="deny">Cancel</button></form><p><small>You can disconnect ChatGPT in Bricklix Workspace settings.</small></p></main></body></html>';
  return new Response(html,{headers:{...headers,'content-type':'text/html; charset=utf-8',
    'content-security-policy':"default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"}});
}
async function exchange(grant,cfg,db){
  const type=grant.grant_type;
  if(!['authorization_code','refresh_token'].includes(type))return error('unsupported_grant_type');
  const code=type==='authorization_code';
  if(!clientFor(grant.client_id,grant.redirect_uri))return error('invalid_client',401);
  const old=verify(code?'mcp-code':'mcp-refresh',code?grant.code:grant.refresh_token);
  if(!old||old.aud!==resource(cfg)||old.client!==sha(grant.client_id)||(grant.resource&&grant.resource!==old.aud)||
     !cfg.people.has(old.email)||(!code&&grant.scope&&grant.scope!==old.scope))return error('invalid_grant');
  if(code&&(old.uri!==grant.redirect_uri||!/^[A-Za-z0-9._~-]{43,128}$/.test(grant.code_verifier||'')||
      !secureEqual(old.challenge,sha(grant.code_verifier))))return error('invalid_grant');
  const gid=code?old.jti:old.gid,refreshId=randomUUID();
  const exp=code?now()+30*86400:old.exp;
  const accepted=await db.mutate(state=>{
    const grants=state.mcpGrants||={};
    for(const [id,g] of Object.entries(grants))if(g.exp<=now())delete grants[id];
    const entry=grants[gid];
    if(code?Boolean(entry):(!entry||entry.disabled||entry.refresh!==sha(old.jti)))return {unchanged:true,value:false};
    if(!entry&&Object.values(grants).filter(g=>g.sub===old.sub&&!g.disabled).length>=25)return {unchanged:true,value:false};
    grants[gid]={sub:old.sub,email:old.email,refresh:sha(refreshId),exp};
    return {value:true};
  });
  if(!accepted)return error('invalid_grant');
  const claims={gid,sub:old.sub,email:old.email,aud:old.aud,scope:old.scope,client:old.client};
  return json({access_token:issue('mcp-access',claims,3600),token_type:'Bearer',expires_in:3600,scope:old.scope,
    refresh_token:issue('mcp-refresh',{...claims,jti:refreshId},exp-now())});
}
function unauthorized(cfg,invalid=false){
  return json({error:invalid?'invalid_token':'unauthorized'},401,{'www-authenticate':'Bearer resource_metadata="'+cfg.origin+
    '/.well-known/oauth-protected-resource/mcp", scope="'+scope+'"'+(invalid?', error="invalid_token"':'')});
}
async function rpc(req,cfg,onSchedule,db){
  if(req.method!=='POST')return method('POST');
  const origin=req.headers.get('origin');
  if(origin&&origin!==cfg.origin&&origin!=='https://chatgpt.com')return error('invalid_origin',403);
  const authorization=req.headers.get('authorization');
  const token=authorization?.match(/^Bearer ([^\s]+)$/i)?.[1],user=verify('mcp-access',token);
  if(!user||user.aud!==resource(cfg)||!validScope(user.scope)||!cfg.people.has(user.email))return unauthorized(cfg,Boolean(authorization));
  const {state}=await db.readState();
  const connection=state.mcpGrants?.[user.gid];
  if(!connection||connection.disabled||connection.exp<=now()||connection.email!==user.email||connection.sub!==user.sub)return unauthorized(cfg,true);
  let message;
  try{message=await body(req,'application/json',65536);}catch{return json({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Invalid JSON request.'}},400);}
  const id=message?.id,requested=req.headers.get('mcp-protocol-version');
  const modern=message?.method==='server/discover'||requested===version;
  const reply=(result,status=200)=>json({jsonrpc:'2.0',id:id??null,...result},status,modern?{'mcp-protocol-version':version}:{});
  const fail=(code,message,status)=>reply({error:{code,message}},status);
  if(!message||message.jsonrpc!=='2.0'||typeof message.method!=='string'||
     (id!==undefined&&typeof id!=='string'&&typeof id!=='number'))return fail(-32600,'Invalid request.',400);
  if(requested&&![version,...legacy].includes(requested))return fail(-32600,'Unsupported protocol version.',400);
  if(id===undefined)return new Response(null,{status:202,headers});
  const success=result=>reply({result:modern?{...result,_meta:{'io.modelcontextprotocol/serverInfo':serverInfo}}:result});
  if(message.method==='server/discover')return success({supportedVersions:[version],capabilities});
  if(message.method==='initialize')return success({serverInfo,protocolVersion:legacy.includes(message.params?.protocolVersion)?message.params.protocolVersion:legacy[0],capabilities});
  if(message.method==='ping')return success({});
  if(message.method==='tools/list')return success({tools});
  if(message.method!=='tools/call')return fail(-32601,'Method not found.');
  try{
    const result=await runTool(message.params?.name,message.params?.arguments??{},state,user,{people:cfg.people,onSchedule});
    return success({content:[{type:'text',text:JSON.stringify(result)}],structuredContent:result});
  }catch(e){
    const detail=typeof e.message==='string'&&/^(Check |Enter |Choose |Invalid |Use |The |This |Select |Someone |Unknown |Workspace size|Customer quote |Add |Action item |Document links |Several )/.test(e.message)?e.message:'The CRM operation could not be completed.';
    return success({isError:true,content:[{type:'text',text:detail}]});
  }
}
export async function mcpRoute(req,r,cfg,user,onSchedule,ready,db=storage){
  const get=req.method==='GET',post=req.method==='POST',url=new URL(req.url);
  if(r==='mcp-resource')return get?json({resource:resource(cfg),authorization_servers:[cfg.origin],scopes_supported:scopes,bearer_methods_supported:['header']}):method('GET');
  if(r==='mcp-metadata')return get?json({
    issuer:cfg.origin,authorization_response_iss_parameter_supported:true,authorization_endpoint:cfg.origin+'/api/mcp-authorize',token_endpoint:cfg.origin+'/api/mcp-token',
    registration_endpoint:cfg.origin+'/api/mcp-register',response_types_supported:['code'],grant_types_supported:['authorization_code','refresh_token'],
    code_challenge_methods_supported:['S256'],token_endpoint_auth_methods_supported:['none'],scopes_supported:scopes
  }):method('GET');
  if(!ready)return error('temporarily_unavailable',503);
  if(r==='mcp')return rpc(req,cfg,onSchedule,db);
  if(r==='mcp-revoke'){
    if(!post)return method('POST');
    if(!user)return error('unauthorized',401);
    if(req.headers.get('origin')!==cfg.origin)return error('invalid_origin',403);
    await db.mutate(state=>{for(const grant of Object.values(state.mcpGrants||{}))if(grant.sub===user.sub)grant.disabled=true;});
    return redirect('/?section=workspace');
  }
  if(r==='mcp-register'){
    if(!post)return method('POST');
    const client=await body(req,'application/json').catch(()=>null),uris=client?.redirect_uris;
    if(!Array.isArray(uris)||uris.length!==1||!validCallback(uris[0]))return error('invalid_redirect_uri');
    if(client.token_endpoint_auth_method&&client.token_endpoint_auth_method!=='none')return error('invalid_client_metadata');
    return json({client_id:issue('mcp-client',{uri:uris[0],jti:randomUUID()},365*86400),client_id_issued_at:now(),
      redirect_uris:uris,client_name:'ChatGPT',token_endpoint_auth_method:'none',grant_types:['authorization_code','refresh_token'],response_types:['code']},201);
  }
  if(r==='mcp-token'){
    if(!post)return method('POST');
    const grant=await body(req,'application/x-www-form-urlencoded').catch(()=>null);
    return grant?exchange(grant,cfg,db):error('invalid_request');
  }
  if(r==='mcp-authorize'){
    if(!get)return method('GET');
    const q=Object.fromEntries(url.searchParams),client=clientFor(q.client_id,q.redirect_uri);
    if(!client||q.redirect_uri!==client.uri)return error('invalid_request');
    const flow={uri:client.uri,state:(q.state||'').slice(0,512),client:sha(q.client_id),aud:resource(cfg),
      scope:q.scope||scope,challenge:q.code_challenge,confirmation:randomUUID()};
    if(q.response_type!=='code'||(q.resource&&q.resource!==flow.aud)||q.code_challenge_method!=='S256'||
       !/^[a-zA-Z0-9_-]{43}$/.test(flow.challenge||'')||!validScope(flow.scope))return authResponse(flow,{error:'invalid_request'});
    return redirect(user?'/api/mcp-consent':'/api/auth-start?continue=mcp',[cookie(pending,issue('mcp-pending',flow,600),600)]);
  }
  if(r==='mcp-consent'){
    if(!get&&!post)return method('GET, POST');
    const flow=verify('mcp-pending',getCookie(req,pending));
    if(!flow)return error('invalid_request');
    if(!user)return get?redirect('/api/auth-start?continue=mcp'):error('unauthorized',401);
    if(get)return consent(user,flow);
    if(req.headers.get('origin')!==cfg.origin)return error('invalid_origin',403);
    const form=await body(req,'application/x-www-form-urlencoded',4096).catch(()=>null);
    const proof=verify('mcp-confirm',form?.confirmation);
    if(!proof||proof.sub!==user.sub||proof.flow!==flow.confirmation)return error('invalid_request');
    if(form.decision!=='allow')return authResponse(flow,{error:'access_denied'});
    const code=issue('mcp-code',{uri:flow.uri,aud:flow.aud,scope:flow.scope,client:flow.client,challenge:flow.challenge,
      email:user.email,sub:user.sub,jti:randomUUID()},120);
    return authResponse(flow,{code});
  }
  return error('invalid_request',404);
}
