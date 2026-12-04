import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {attachMarketingStatus,enquiryDestinations,latestEvents,statusForEnquiry} from '../lib/consent-status.mjs';

const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const enquiry=(over={})=>({id:1,reference:'CTB-1',contact_email:'Guest@Example.org',contact_phone:'+90 (555) 111-2233',...over});
const ev=(id,channel,destination,event_type,over={})=>({id,channel,destination,event_type,consent_version:'v1',source:'enquiry_form',occurred_at:`2026-12-0${id}T00:00:00.000Z`,...over});

test('enquiry contact details map to normalized destinations per channel',()=>{
 assert.deepEqual(enquiryDestinations(enquiry()),{email:'guest@example.org',sms:'+905551112233',whatsapp:'+905551112233'});
 assert.deepEqual(enquiryDestinations(enquiry({contact_email:null,contact_phone:'0555 111 22 33'})),{email:null,sms:null,whatsapp:null});
});

test('latest event wins, including a later withdrawal from another source',()=>{
 const latest=latestEvents([
  ev(3,'email','guest@example.org','opt_out',{source:'preference_center',consent_version:null}),
  ev(1,'email','guest@example.org','opt_in'),
  ev(2,'whatsapp','+905551112233','opt_in'),
 ]);
 const status=statusForEnquiry(enquiry(),latest);
 assert.equal(status.email.state,'opt_out');assert.equal(status.email.source,'preference_center');
 assert.equal(status.whatsapp.state,'opt_in');assert.equal(status.whatsapp.at,'2026-12-02T00:00:00.000Z');
 assert.equal(status.sms.state,'none');
 assert.equal(statusForEnquiry(enquiry({contact_phone:null}),latest).sms.state,'no_contact');
});

test('a missing consent table never breaks the admin list',async()=>{
 const DB={prepare(){return {bind(){return this;},all:async()=>{throw new Error('no such table: marketing_consent_events');}};}};
 const rows=[enquiry(),enquiry({id:2,reference:'CTB-2',contact_email:null,contact_phone:null})];
 const result=await attachMarketingStatus(DB,rows);
 assert.equal(result.available,false);
 assert.equal(result.enquiries.length,2);
 assert.equal(result.enquiries[0].reference,'CTB-1');assert.equal(result.enquiries[0].marketing,null);
});

test('admin API only adds read-only consent data to the existing list',()=>{
 const route=read('app/api/admin/enquiries/route.ts');
 assert.match(route,/verifyAccessJwt\(/);
 assert.ok(route.indexOf('verifyAccessJwt(')<route.indexOf('attachMarketingStatus('),'consent data is read only after Access verification');
 const lib=read('lib/consent-status.mjs');
 assert.doesNotMatch(lib,/\b(INSERT|UPDATE|DELETE|DROP|ALTER)\b/i);
});

let DatabaseSync=null;
try{({DatabaseSync}=await import('node:sqlite'));}catch{DatabaseSync=null;}
const d1=db=>({prepare(sql){const s={args:[],bind(...a){s.args=a;return s;},all:async()=>({results:db.prepare(sql).all(...s.args)})};return s;}});

test('SQL: status for many enquiries is chunked under the D1 parameter limit',{skip:DatabaseSync?false:'node:sqlite not available'},async()=>{
 const db=new DatabaseSync(':memory:');
 db.exec(read('migrations/0002_marketing_consent.sql'));
 const insert=db.prepare(`INSERT INTO marketing_consent_events (enquiry_reference,channel,destination,event_type,consent_version,consent_text_sha256,privacy_version,locale,source,occurred_at)
  VALUES (?,?,?,'opt_in','v1',?,'p1','tr','enquiry_form','2026-12-05T00:00:00.000Z')`);
 const rows=[];
 for(let i=0;i<100;i++){
  const email=`guest${i}@example.org`;const phone=`+90555${String(1000000+i)}`;
  rows.push(enquiry({id:i+1,reference:`CTB-${i}`,contact_email:email,contact_phone:phone}));
  if(i%2===0)insert.run(`CTB-${i}`,'email',email,'a'.repeat(64));
  if(i%3===0)insert.run(`CTB-${i}`,'whatsapp',phone,'b'.repeat(64));
 }
 let maxParams=0;const DB=d1(db);const prepare=DB.prepare;
 DB.prepare=sql=>{const s=prepare(sql);const bind=s.bind;s.bind=(...a)=>{maxParams=Math.max(maxParams,a.length);return bind(...a);};return s;};
 const result=await attachMarketingStatus(DB,rows);
 assert.equal(result.available,true);
 assert.ok(maxParams<=100,`bound ${maxParams} parameters`);
 for(const [i,row] of result.enquiries.entries()){
  assert.equal(row.marketing.email.state,i%2===0?'opt_in':'none',`email ${i}`);
  assert.equal(row.marketing.whatsapp.state,i%3===0?'opt_in':'none',`whatsapp ${i}`);
  assert.equal(row.marketing.sms.state,'none');
 }
});
