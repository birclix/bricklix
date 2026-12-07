import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { mcpRoute, validCallback } from '../lib/mcp.mjs';
import { prepareContact } from '../lib/records.mjs';

test('OAuth discovery, staff consent, PKCE, replay protection and revocation',async()=>{
  process.env.CRM_SECRET=randomBytes(32).toString('base64url');
  const origin='https://bricklix-crm.vercel.app',resource=origin+'/mcp';
  const user={email:'anas@bricklix.com',sub:'staff-fixture'},cfg={origin,people:new Set([user.email])};
  const state={events:[]},db={readState:async()=>({state}),mutate:async fn=>(await fn(state))?.value};
  const call=(route,path,options,actor=user)=>mcpRoute(new Request(origin+path,options),route,cfg,actor,()=>{},true,db);
  const callback='https://chatgpt.com/connector/oauth/test_callback';
  assert.ok(validCallback(callback));
  for(const u of ['http://chatgpt.com/connector/oauth/test_callback','https://chatgpt.com.evil.example/connector/oauth/x','https://chatgpt.com/other','https://chatgpt.com/connector/oauth/x?y=z'])
    assert.equal(validCallback(u),false);
  const metadata=await (await call('mcp-metadata','/.well-known/oauth-authorization-server')).json();
  assert.deepEqual(metadata.code_challenge_methods_supported,['S256']);
  const registration=await call('mcp-register','/api/mcp-register',{method:'POST',
    headers:{'content-type':'application/json'},body:JSON.stringify({redirect_uris:[callback],token_endpoint_auth_method:'none'})});
  assert.equal(registration.status,201);
  const {client_id}=await registration.json(),verifier=randomBytes(40).toString('base64url');
  const authorization=await call('mcp-authorize','/api/mcp-authorize?'+new URLSearchParams({
    client_id,redirect_uri:callback,response_type:'code',resource,state:'chatgpt-state',
    code_challenge_method:'S256',code_challenge:createHash('sha256').update(verifier).digest('base64url')
  }),undefined,null);
  assert.equal(authorization.headers.get('location'),'/api/auth-start?continue=mcp');
  const cookie=authorization.headers.get('set-cookie').split(';')[0];
  const page=await (await call('mcp-consent','/api/mcp-consent',{headers:{cookie}})).text();
  const confirmation=page.match(/name="confirmation" value="([^"]+)"/)[1];
  const form=(values,more={})=>({method:'POST',headers:{origin,...more},body:new URLSearchParams(values)});
  const allow=await call('mcp-consent','/api/mcp-consent',form({confirmation,decision:'allow'},{cookie}));
  const result=new URL(allow.headers.get('location'));
  assert.equal(result.origin+result.pathname,callback);
  assert.equal(result.searchParams.get('state'),'chatgpt-state');
  assert.equal(result.searchParams.get('iss'),origin);
  const code=result.searchParams.get('code');
  const exchange=(values)=>call('mcp-token','/api/mcp-token',form({client_id,resource,...values}));
  const info={grant_type:'authorization_code',code,redirect_uri:callback};
  assert.equal((await exchange({...info,code_verifier:'wrong'})).status,400);
  const accepted=await exchange({...info,code_verifier:verifier});
  assert.equal(accepted.status,200);
  assert.equal((await exchange({...info,code_verifier:verifier})).status,400);
  const {access_token,refresh_token}=await accepted.json();
  const rpc=(method,params,token=access_token)=>call('mcp','/mcp',{method:'POST',
    headers:{'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{})},
    body:JSON.stringify({jsonrpc:'2.0',method,id:1,params})});
  assert.equal((await rpc('tools/list',{},'')).status,401);
  const list=await (await rpc('tools/list')).json();
  assert.equal(list.result.tools.length,10);
  const tool=await (await rpc('tools/call',{name:'list_opportunities',arguments:{}})).json();
  assert.deepEqual(tool.result.structuredContent,{records:[],total:0});
  const refresh={grant_type:'refresh_token',refresh_token};
  assert.equal((await exchange(refresh)).status,200);
  assert.equal((await exchange(refresh)).status,400);
  assert.equal((await call('mcp-revoke','/api/mcp-revoke',{method:'POST',headers:{origin}})).status,303);
  assert.equal((await rpc('tools/list')).status,401);
});

test('Directory codes are unique per relationship and edits have a version check',()=>{
  const input={id:randomUUID(),kind:'Customer',code:'BX-001',company:'Fixture Labs'};
  const now='2026-12-07T10:00:00Z',who='anas@bricklix.com';
  const contact=prepareContact(input,null,[],who,now);
  assert.equal(contact.version,1);
  assert.equal(prepareContact(input,contact,[contact],who,now),contact);
  assert.throws(()=>prepareContact({...input,id:randomUUID(),code:'bx-001'},null,[contact],who,now),/already in use/);
  assert.throws(()=>prepareContact({...input,company:'New name'},contact,[contact],who,now),/Someone updated/);
  assert.equal(prepareContact({...input,version:1,company:'New name'},contact,[contact],who,now).version,2);
});
