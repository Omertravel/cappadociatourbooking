import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createUnsubscribeToken,maskDestination,marketingLinkSecretIsValid,unsubscribeUrls,verifyUnsubscribeToken} from '../lib/marketing-links.mjs';
import {recordSelfServiceOptOut} from '../lib/consent-withdrawal.mjs';
import {attachMarketingStatus} from '../lib/consent-status.mjs';

const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const SECRET='unit-test-link-secret-0123456789abcdef';
const OTHER='another-link-secret-0123456789abcdef!!';

test('secret must be at least 32 characters',()=>{
 assert.equal(marketingLinkSecretIsValid(SECRET),true);
 for(const bad of [undefined,null,'',"x".repeat(31),42])assert.equal(marketingLinkSecretIsValid(bad),false);
 return assert.rejects(()=>createUnsubscribeToken('short',{channel:'email',destination:'a@example.org'}));
});

test('token round-trips and carries the normalized destination',async()=>{
 const email=await createUnsubscribeToken(SECRET,{channel:'email',destination:' Guest@Example.ORG '});
 assert.match(email,/^v1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
 assert.deepEqual(await verifyUnsubscribeToken(SECRET,email),{channel:'email',destination:'guest@example.org'});
 const sms=await createUnsubscribeToken(SECRET,{channel:'sms',destination:'+90 (555) 111-2233'});
 assert.deepEqual(await verifyUnsubscribeToken(SECRET,sms),{channel:'sms',destination:'+905551112233'});
 await assert.rejects(()=>createUnsubscribeToken(SECRET,{channel:'sms',destination:'0555 111 22 33'}));
 await assert.rejects(()=>createUnsubscribeToken(SECRET,{channel:'fax',destination:'+905551112233'}));
});

test('forged, altered or foreign tokens are rejected',async()=>{
 const token=await createUnsubscribeToken(SECRET,{channel:'email',destination:'guest@example.org'});
 const [v,payload,sig]=token.split('.');
 assert.equal(await verifyUnsubscribeToken(OTHER,token),null,'signed with another secret');
 // Same signature, different person.
 const forgedPayload=Buffer.from(JSON.stringify({c:'email',d:'victim@example.org'})).toString('base64url');
 assert.equal(await verifyUnsubscribeToken(SECRET,`${v}.${forgedPayload}.${sig}`),null);
 // Channel swapped.
 const swapped=Buffer.from(JSON.stringify({c:'sms',d:'guest@example.org'})).toString('base64url');
 assert.equal(await verifyUnsubscribeToken(SECRET,`${v}.${swapped}.${sig}`),null);
 const i=10;const altered=`${v}.${payload}.${sig.slice(0,i)}${sig[i]==='A'?'B':'A'}${sig.slice(i+1)}`;
 assert.equal(await verifyUnsubscribeToken(SECRET,altered),null);
 for(const bad of [null,undefined,'',token+'.x','v2.'+payload+'.'+sig,'v1..'+sig,'v1.'+payload+'.***','x'.repeat(2000),{token}]){
  assert.equal(await verifyUnsubscribeToken(SECRET,bad),null,String(bad).slice(0,30));
 }
 assert.equal(await verifyUnsubscribeToken(undefined,token),null,'no secret configured');
});

test('pages show only a masked destination and build correct URLs',async()=>{
 assert.equal(maskDestination('email','guest@example.org'),'g****@example.org');
 assert.equal(maskDestination('email','ab@example.org'),'a**@example.org');
 assert.equal(maskDestination('sms','+905551112233'),'+90********33');
 assert.equal(maskDestination('email','broken'),'');
 const token=await createUnsubscribeToken(SECRET,{channel:'email',destination:'guest@example.org'});
 const urls=unsubscribeUrls('https://cappadociatourbooking.com/any/path',token);
 assert.equal(urls.page,`https://cappadociatourbooking.com/unsubscribe?t=${token}`);
 assert.equal(urls.oneClick,`https://cappadociatourbooking.com/api/marketing/unsubscribe?t=${token}`);
});

let DatabaseSync=null;
try{({DatabaseSync}=await import('node:sqlite'));}catch{DatabaseSync=null;}
const sqlite={skip:DatabaseSync?false:'node:sqlite not available'};
const d1=db=>({prepare(sql){const s={args:[],bind(...a){s.args=a;return s;},
 first:async()=>db.prepare(sql).get(...s.args)??null,run:async()=>db.prepare(sql).run(...s.args),
 all:async()=>({results:db.prepare(sql).all(...s.args)})};return s;}});

test('SQL: link withdrawal is appended as preference_center and wins in the admin view',sqlite,async()=>{
 const db=new DatabaseSync(':memory:');
 db.exec(read('migrations/0002_marketing_consent.sql'));
 db.prepare(`INSERT INTO marketing_consent_events (enquiry_reference,channel,destination,event_type,consent_version,consent_text_sha256,privacy_version,locale,source,occurred_at)
  VALUES ('CTB-A','email','guest@example.org','opt_in','v1','${'a'.repeat(64)}','p1','en','enquiry_form','2026-12-01T00:00:00.000Z')`).run();
 const token=await createUnsubscribeToken(SECRET,{channel:'email',destination:'guest@example.org'});
 const target=await verifyUnsubscribeToken(SECRET,token);
 const DB=d1(db);
 const first=await recordSelfServiceOptOut({DB,...target,locale:'en',privacyVersion:'p2',now:new Date('2026-12-07T08:00:00Z')});
 const second=await recordSelfServiceOptOut({DB,...target,locale:'en',privacyVersion:'p2'});
 assert.equal(first.recorded,true);assert.equal(second.alreadyWithdrawn,true);
 const rows=db.prepare('SELECT * FROM marketing_consent_events ORDER BY id').all();
 assert.equal(rows.length,2);
 const r=rows[1];
 assert.deepEqual([r.enquiry_reference,r.channel,r.destination,r.event_type,r.source,r.recorded_by,r.locale,r.privacy_version],[null,'email','guest@example.org','opt_out','preference_center',null,'en','p2']);
 const status=await attachMarketingStatus(DB,[{id:1,reference:'CTB-A',contact_email:'guest@example.org',contact_phone:null}]);
 assert.equal(status.enquiries[0].marketing.email.state,'opt_out');
 assert.equal(status.enquiries[0].marketing.email.source,'preference_center');
});

test('SQL: link withdrawal reports 503 when 0002 is missing',sqlite,async()=>{
 const db=new DatabaseSync(':memory:');
 await assert.rejects(()=>recordSelfServiceOptOut({DB:d1(db),channel:'email',destination:'guest@example.org'}),e=>e.status===503);
});

test('unsubscribe route verifies the token, supports RFC 8058 and never opts in',()=>{
 const route=read('app/api/marketing/unsubscribe/route.ts');
 assert.match(route,/verifyUnsubscribeToken\(config\.MARKETING_LINK_SECRET/);
 assert.match(route,/get\('List-Unsubscribe'\)!=='One-Click'/);
 assert.match(route,/recordSelfServiceOptOut\(/);
 assert.doesNotMatch(route,/opt_in|createEnquiry|INSERT/);
 const page=read('app/unsubscribe/page.tsx');
 assert.match(page,/referrer: 'no-referrer'/);
 assert.match(page,/index: false/);
 const config=read('cloudflare.config.ts');
 assert.match(config,/MARKETING_LINK_SECRET: bindings\.secret\(\)/);
 assert.doesNotMatch(config,/MARKETING_LINK_SECRET: bindings\.text/);
});
