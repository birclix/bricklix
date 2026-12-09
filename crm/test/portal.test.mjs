import {test} from 'node:test';
import assert from 'node:assert/strict';
import {applySupport,supportView,hashPassword,checkPassword} from '../lib/portal.mjs';
const admin={email:'anas@bricklix.com',role:'Administrator'};
test('Password hashing and customer account authorization',()=>{
 const s={};applySupport(s,admin,'user',{name:'User',email:'user@example.com',role:'Customer',organization:'afta',password:'long test password'});
 const u=Object.values(s.support.users)[0];assert.ok(checkPassword('long test password',u.password));assert.ok(!checkPassword('wrong',u.password));assert.throws(()=>hashPassword('short'));
 assert.throws(()=>applySupport(s,u,'organization',{name:'Forbidden'}));assert.ok(!JSON.stringify(supportView(s,admin)).includes(u.password));
});
test('Tenant isolation, internal note privacy and concurrent ticket updates',()=>{
 const s={};applySupport(s,admin,'organization',{name:'Other'});const other=Object.keys(s.support.organizations).find(k=>k!=='afta');
 for(const organization of ['afta',other])applySupport(s,admin,'asset',{organization,name:'Printer',serial:organization,delivered:'2026-12-09',reference:'Delivery record'});
 const u={email:'user@example.com',role:'Customer',organization:'afta'}, assets=Object.values(s.support.assets);
 assert.throws(()=>applySupport(s,u,'ticket',{asset:assets[1].id,title:'Fault',message:'Problem',priority:'High'}));
 applySupport(s,u,'ticket',{asset:assets[0].id,title:'Fault',message:'Problem',priority:'High'});const t=Object.values(s.support.tickets)[0];
 applySupport(s,admin,'reply',{id:t.id,version:1,message:'Private diagnosis',internal:'yes'});
 assert.equal(supportView(s,u).tickets[0].messages.length,1);assert.equal(supportView(s,u).assets.length,1);assert.equal(supportView(s,{...u,organization:other}).tickets.length,0);
 assert.throws(()=>applySupport(s,u,'status',{id:t.id,version:2,status:'Closed'}));assert.throws(()=>applySupport(s,admin,'reply',{id:t.id,version:1,message:'Stale'}));
});
