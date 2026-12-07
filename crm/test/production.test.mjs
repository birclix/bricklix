import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {verifyIdentity,isCompanyEmail,createFlow,authorizeUrl,issue,verify,seal,unseal,cookie,sessionName} from '../lib/auth.mjs';
import handler,{portfolio} from '../api/index.mjs';
import {dueWork} from '../lib/jobs.mjs';
const identity={iss:'https://accounts.google.com',aud:'client',hd:'bricklix.com',email_verified:true,email:'user@bricklix.com',sub:'3343',nonce:'bound'};
const req=(route,init)=>new Request('https://crm.bricklix.com'+route,init);
test('Accepts a verified exact company identity and rejects invalid domains and claim substitutions',()=>{
 assert.equal(verifyIdentity(identity,{nonce:'bound'},'client').email,identity.email);
 for(const claims of [{hd:'gmail.com'},{email_verified:false},{email:'user@bricklix.com.other.net'},{email:'user@sub.bricklix.com'},{iss:'https://other.net'},{aud:'other'},{nonce:'other'}, {sub:''}]) {
  assert.throws(()=>verifyIdentity({...identity,...claims},{nonce:'bound'},'client'));
 }
 assert.ok(!isCompanyEmail('outside@bricklix.com\n'));
 const url=new URL(authorizeUrl(createFlow('login','','https://crm.bricklix.com/api/auth-callback'),'client'));
 assert.equal(url.searchParams.get('code_challenge_method'),'S256');
 assert.equal(url.searchParams.get('scope'),'openid email profile');
});
test('Session tampering, CSRF boundaries and role checks',async()=>{
 process.env.CRM_SECRET=randomBytes(32).toString('base64url');
 process.env.GOOGLE_CLIENT_ID='client';process.env.GOOGLE_CLIENT_SECRET='fixture';
 process.env.CRM_ORIGIN='https://crm.bricklix.com';
 process.env.CRM_TEAM=identity.email;
 const token=issue('session',{sub:identity.sub,email:identity.email},60);
 assert.equal(verify('session',token).email,identity.email);
 assert.equal(verify('oauth',token),null);
 assert.equal(verify('session',token+'.x'),null);
 assert.equal(verify('session',issue('session',{email:identity.email},-2)),null);
 assert.equal(unseal(seal('fixture refresh token')),'fixture refresh token');
 assert.match(cookie(sessionName,token,60),/Path=\/; Secure; HttpOnly; SameSite=Lax/);
 assert.equal((await handler.fetch(req('/api/workspace'))).status,401);
 assert.equal((await handler.fetch(req('/api/cron'))).status,401);
 const authenticated=new Headers({cookie:sessionName+'='+token});
 assert.equal((await handler.fetch(req('/api/backup',{headers:authenticated}))).status,403);
 assert.equal((await handler.fetch(req('/api/records',{method:'POST',headers:authenticated}))).status,403);
 assert.match(await (await handler.fetch(req('/',{headers:authenticated}))).text(),/id="shell"/);
 const unlisted=issue('session',{sub:'other',email:'other@bricklix.com'},60);
 assert.equal((await handler.fetch(req('/api/workspace',{headers:{cookie:sessionName+'='+unlisted}}))).status,401);
});
test('Keeps the legacy journal readable and excludes completed or off-domain email tasks',()=>{
 const time='2026-12-07T04:00:00Z',who='support@bricklix.com',c={id:'fixture-1',version:0,key:'fixture-event-1',action:'opportunity',data:{title:'Fixture job',client:'Fixture lab',owner:who,estimate:42,channel:'Tender',stage:'Inquiry'}};
 const e=[{cmd:c,who,at:time}];assert.equal(portfolio(e)[0].title,'Fixture job');
 const result=dueWork(e,()=>[{id:'x',title:'Demo',tasks:[
 {owner:who,due:'2026-12-06',done:false},
 {owner:who,due:'2026-12-07',done:true},
 {owner:who,due:'2026-12-11',done:false},
 {owner:'outside@example.org',due:'2026-12-07',done:false},
 ]}],Date.parse(time));
 assert.deepEqual(result.recipients.map(([email,tasks])=>[email,tasks.length]),[[who,1]]);
});



test('Requires a clock deadline on new actions and keeps finance mailboxes out of reminders',()=>{
 const date='2026-12-07T10:00:00Z', who='support@bricklix.com';
 const opportunity={id:'test-deal-8',version:0,key:'init-deal-8',action:'opportunity',data:{title:'Deadline test',client:'Fixture',owner:'kash@bricklix.com',estimate:0,channel:'Tender',stage:'Inquiry'}};
 const base={cmd:opportunity,who,at:date};
 assert.equal(portfolio([base])[0].owner,'kashif@bricklix.com');
 const task={action:'task',id:opportunity.id,key:'deadlines-8',version:1,scheduleVersion:1,data:{title:'Invoice',owner:'accounts@bricklix.com',due:'2026-12-07',priority:'Normal'}};
 const apply=p=>portfolio([base,{cmd:{...task,data:{...task.data,...p}},who,at:date}]);
 assert.throws(()=>apply({workstream:'Client invoicing'}),/deadline time/);
 assert.throws(()=>apply({dueTime:'25:00',workstream:'Client invoicing'}),/deadline time/);
 assert.throws(()=>apply({dueTime:'15:30'}),/invoicing/);
 const records=apply({dueTime:'15:30',workstream:'Vendor invoicing',duration:30});
 assert.equal(records[0].tasks[0].dueTime,'15:30');
 assert.equal(dueWork([],()=>records,Date.parse(date)).recipients.length,0);
 const legacy={...task,scheduleVersion:undefined,data:{...task.data,owner:who}};
 assert.equal(portfolio([base,{cmd:legacy,who,at:date}])[0].tasks[0].due,'2026-12-07');
});
