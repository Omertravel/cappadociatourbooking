#!/usr/bin/env node
/** Read-only checks against a separately deployed Cloudflare Workers URL. */
const supplied=process.argv.find(x=>/^https?:\/\//.test(x));
if(!supplied){console.error('Usage: npm run smoke -- https://<your-worker>.workers.dev');process.exit(2)}
const base=new URL(supplied);
if(!['https:','http:'].includes(base.protocol)) throw new Error('Invalid protocol');
if(base.protocol!=='https:'&&!['localhost','127.0.0.1'].includes(base.hostname)) throw new Error('Only HTTPS deployment URLs are allowed');
const timeout=12000;
let failure=0;
async function test(path,validate,message){
 try{
   const url=new URL(path,base);
   const response=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(timeout),headers:{'Accept':'application/json,text/html'}});
   const body=await response.text();
   if(!validate(response,body))throw new Error(`Unexpected status/data: ${response.status}; ${body.slice(0,220)}`);
   console.log('PASS',message);
 }catch(error){failure++;console.error('FAIL',message,':',String(error))}
}
await test('/api/health',(r,b)=>r.ok&&JSON.parse(b).payment==='disabled','Health endpoint responds; payment disabled');
await test('/api/enquiries/availability',(r,b)=>r.ok&&JSON.parse(b).enabled===false,'Customer data intake remains disabled');
await test('/api/admin/enquiries',(r,b)=>(r.status===403||r.status===503)&&!b.includes('contact_email'),'Anonymous visitor cannot list customer data');
await test('/',(r,b)=>r.ok&&b.toLowerCase().includes('cappadocia'),'Homepage serves branded content');
await test('/tours',(r,b)=>r.ok&&b.toLowerCase().includes('cappadocia'),'Tour directory serves content');
if(failure){console.error(`\n${failure} smoke check(s) failed. Do NOT connect the production domain yet.`);process.exitCode=1}
else console.log('\nBasic read-only checks passed. This does NOT establish payment readiness.');
