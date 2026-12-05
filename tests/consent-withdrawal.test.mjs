import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {recordAdminWithdrawal} from '../lib/consent-withdrawal.mjs';
import {attachMarketingStatus} from '../lib/consent-status.mjs';

const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
let DatabaseSync=null;
try{({DatabaseSync}=await import('node:sqlite'));}catch{DatabaseSync=null;}
const sqlite={skip:DatabaseSync?false:'node:sqlite not available'};

// Minimal D1 adapter over node:sqlite (prepare/bind/first/run/all).
const d1=db=>({prepare(sql){const s={args:[],bind(...a){s.args=a;return s;},
 first:async()=>db.prepare(sql).get(...s.args)??null,
 run:async()=>db.prepare(sql).run(...s.args),
 all:async()=>({results:db.prepare(sql).all(...s.args)})};return s;}});

function setup({with0002=true}={}){
 const db=new DatabaseSync(':memory:');
 db.exec(read('migrations/0001_enquiries.sql'));
 if(with0002)db.exec(read('migrations/0002_marketing_consent.sql'));
 const add=db.prepare(`INSERT INTO enquiries (reference,product_kind,tour_slug,adults,travel_date,name,contact_email,contact_phone,locale,privacy_version,created_at,updated_at)
  VALUES (?,'research_reference','demo',2,'2027-05-15','Guest',?,?,?,'p1','2026-12-01T00:00:00.000Z','2026-12-01T00:00:00.000Z')`);
 add.run('CTB-A','Guest@Example.org','+90 555 111 22 33','ru');
 add.run('CTB-B',null,'0555 111 22 33','tr');
 return {db,DB:d1(db)};
}
const now=new Date('2026-12-06T09:30:00Z');
const withdraw=(DB,over={})=>recordAdminWithdrawal({DB,enquiryId:1,channel:'email',adminEmail:'Owner@Example.org',privacyVersion:'p2',now,...over});
const events=db=>db.prepare('SELECT * FROM marketing_consent_events ORDER BY id').all();

test('admin withdrawal is an append-only opt_out with server-side evidence',sqlite,async()=>{
 const {db,DB}=setup();
 db.prepare(`INSERT INTO marketing_consent_events (enquiry_reference,channel,destination,event_type,consent_version,consent_text_sha256,privacy_version,locale,source,occurred_at)
  VALUES ('CTB-A','email','guest@example.org','opt_in','v1','${'a'.repeat(64)}','p1','ru','enquiry_form','2026-12-01T00:00:00.000Z')`).run();
 const result=await withdraw(DB);
 assert.deepEqual(result,{recorded:true,alreadyWithdrawn:false,channel:'email',occurredAt:'2026-12-06T09:30:00.000Z'});
 const rows=events(db);
 assert.equal(rows.length,2,'opt-in row kept, withdrawal appended');
 assert.equal(rows[0].event_type,'opt_in');
 const r=rows[1];
 assert.deepEqual([r.enquiry_reference,r.channel,r.destination,r.event_type,r.consent_version,r.consent_text_sha256,r.privacy_version,r.locale,r.source,r.occurred_at,r.recorded_by],
  ['CTB-A','email','guest@example.org','opt_out',null,null,'p2','ru','admin_verified','2026-12-06T09:30:00.000Z','owner@example.org']);
 const status=await attachMarketingStatus(DB,db.prepare('SELECT id,reference,contact_email,contact_phone FROM enquiries').all());
 assert.equal(status.enquiries[0].marketing.email.state,'opt_out');
 assert.equal(status.enquiries[0].marketing.email.by,'owner@example.org');
});

test('withdrawing twice does not add a second row',sqlite,async()=>{
 const {db,DB}=setup();
 assert.equal((await withdraw(DB,{channel:'whatsapp'})).recorded,true);
 assert.deepEqual(await withdraw(DB,{channel:'whatsapp'}),{recorded:false,alreadyWithdrawn:true,channel:'whatsapp',occurredAt:null});
 assert.equal(events(db).length,1);
 assert.equal(events(db)[0].destination,'+905551112233');
});

test('withdrawal can be recorded even when the contact never opted in',sqlite,async()=>{
 const {db,DB}=setup();
 assert.equal((await withdraw(DB,{channel:'sms'})).recorded,true);
 assert.equal(events(db)[0].event_type,'opt_out');
});

test('invalid requests are refused without writing anything',sqlite,async()=>{
 const {db,DB}=setup();
 for(const [over,status] of [
  [{enquiryId:0},400],[{enquiryId:1.5},400],[{enquiryId:NaN},400],
  [{channel:'telegram'},400],[{channel:undefined},400],
  [{adminEmail:''},403],[{adminEmail:null},403],
  [{enquiryId:99},404],
  [{enquiryId:2,channel:'email'},409],[{enquiryId:2,channel:'sms'},409],
 ]){
  await assert.rejects(()=>withdraw(DB,over),e=>e.status===status,JSON.stringify(over));
 }
 assert.equal(events(db).length,0);
});

test('missing consent table reports 503 and leaves enquiries untouched',sqlite,async()=>{
 const {db,DB}=setup({with0002:false});
 await assert.rejects(()=>withdraw(DB),e=>e.status===503);
 assert.equal(db.prepare('SELECT COUNT(*) AS n FROM enquiries').get().n,2);
});

test('database refuses admin events without the recording administrator',sqlite,()=>{
 const {db}=setup();
 assert.throws(()=>db.prepare(`INSERT INTO marketing_consent_events (channel,destination,event_type,locale,source,occurred_at)
  VALUES ('email','guest@example.org','opt_out','tr','admin_verified','2026-12-06T09:30:00.000Z')`).run(),/CHECK/);
 assert.throws(()=>db.prepare(`INSERT INTO marketing_consent_events (channel,destination,event_type,locale,source,occurred_at,recorded_by)
  VALUES ('email','guest@example.org','opt_out','tr','admin_verified','2026-12-06T09:30:00.000Z','  ')`).run(),/CHECK/);
});

test('withdrawal code can only ever create opt_out, and the route is protected',()=>{
 const lib=read('lib/consent-withdrawal.mjs');
 assert.doesNotMatch(lib,/'opt_in'/);
 assert.doesNotMatch(lib,/\b(UPDATE|DELETE|DROP|ALTER)\b/);
 const route=read('app/api/admin/enquiries/[id]/consent/route.ts');
 const verify=route.indexOf('verifyAccessJwt(');
 assert.ok(verify>0&&verify<route.indexOf('recordAdminWithdrawal({'),'Access is verified before recording');
 assert.match(route,/origin!==new URL\(request\.url\)\.origin/);
 assert.match(route,/application\/json/);
 assert.match(route,/adminEmail:verified\.email/);
 assert.doesNotMatch(route,/export async function (GET|PUT|DELETE|PATCH)/);
});
