import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const domain = 'bricklix.com';
const issuer = new Set(['accounts.google.com', 'https://accounts.google.com']);
export const loginScopes = ['openid','email','profile'];
export const integrationScopes = ['https://www.googleapis.com/auth/gmail.send','https://www.googleapis.com/auth/calendar.events.owned','https://www.googleapis.com/auth/gmail.readonly','https://www.googleapis.com/auth/drive.metadata.readonly'];

export function isCompanyEmail(value) {
  return typeof value==='string' && /^[a-z0-9.!#$%&'+=_^{}~-]+@bricklix\.com$/i.test(value);
}
export function verifyIdentity(claims, flow, clientId) {
  if (!claims || !issuer.has(claims.iss) || claims.aud!==clientId ||
      claims.hd!==domain || claims.email_verified!==true || typeof claims.sub!=='string' ||
      !claims.sub.trim() || claims.nonce!==flow.nonce || !isCompanyEmail(claims.email)) {
    throw new Error('Sign in with a verified Bricklix Workspace account.');
  }
  return {sub:claims.sub,email:claims.email.toLowerCase(),name:String(claims.name||'').slice(0,100)};
}
export function secureEqual(a,b) {
  if (typeof a!=='string'||typeof b!=='string') return false;
  const x=Buffer.from(a),y=Buffer.from(b);
  return x.length===y.length && timingSafeEqual(x,y);
}
const digest = value=>createHash('sha256').update(value).digest();
const secret = () => {
  const value=process.env.CRM_SECRET;
  if (!value || value.length<43) throw Error('CRM session secret is missing.');
  return value;
};
const sign = (kind, value) => createHmac('sha256',secret()).update(kind+'.'+value).digest('base64url');
export function issue(kind, data, ttl) {
  const payload=Buffer.from(JSON.stringify({...data,exp:Math.floor(Date.now()/1000)+ttl})).toString('base64url');
  return payload+'.'+sign(kind,payload);
}
export function verify(kind, token) {
  if (!token||token.length>4000) return null;
  const [payload,sig,extra]=token.split('.');
  if(extra||!secureEqual(sig,sign(kind,payload)))return null;
  try {const x=JSON.parse(Buffer.from(payload,'base64url'));return x.exp>Date.now()/1000?x:null;} catch {return null;}
}
export const sessionName='__Host-bricklix-session', flowName='__Host-bricklix-oauth';
export function cookie(name,value,maxAge) {
  return name+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+maxAge;
}
export function getCookie(req,name) {
  return (req.headers.get('cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='))?.slice(name.length+1);
}
export function createFlow(purpose, sub, redirectUri) {
  return {purpose,sub,redirectUri,state:randomBytes(32).toString('base64url'),nonce:randomBytes(32).toString('base64url'),verifier:randomBytes(48).toString('base64url')};
}
export function authorizeUrl(flow, clientId) {
  const u=new URL('https://accounts.google.com/o/oauth2/v2/auth');
  const connect=flow.purpose==='connect';
  u.search=new URLSearchParams({client_id:clientId,redirect_uri:flow.redirectUri,response_type:'code',
    scope:[...loginScopes,...(connect?integrationScopes:[])].join(' '),state:flow.state,nonce:flow.nonce,hd:domain,
    code_challenge:digest(flow.verifier).toString('base64url'),code_challenge_method:'S256',
    prompt:connect?'consent select_account':'select_account',...(connect?{access_type:'offline'}:{})}).toString();
  return u.toString();
}
export function seal(value) {
  const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',digest('oauth:'+secret()),iv);
  const data=Buffer.concat([c.update(value,'utf8'),c.final()]);
  return [iv,c.getAuthTag(),data].map(x=>x.toString('base64url')).join('.');
}
export function unseal(value) {
  const [iv,tag,data]=value.split('.').map(s=>Buffer.from(s,'base64url'));
  const d=createDecipheriv('aes-256-gcm',digest('oauth:'+secret()),iv);d.setAuthTag(tag);
  return Buffer.concat([d.update(data),d.final()]).toString('utf8');
}


