import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createEnquiry,marketingConsentIsEnabled,validateMarketingConsent} from '../lib/enquiries.mjs';
import {consentTextHash} from '../lib/marketing-consent.mjs';

const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const tours=JSON.parse(read('data/tours.json'));
const refs=JSON.parse(read('data/reference-tours.json'));
const find=slug=>[...tours,...refs].find(t=>t.slug===slug);
const now=new Date('2026-11-27T13:00:00Z');
const VERSION='2026-12-v1-draft';
const input={slug:tours[0].slug,tier:'comfort',adults:2,singleRooms:0,travelDate:'2027-05-15',name:'Demo Guest',email:'Demo@Example.org',phone:'+90 (537) 367-8067',notes:'',locale:'en',website:'',turnstileToken:'test-valid-token'};
const baseConfig={ENQUIRY_ACTIVE:'true',TURNSTILE_SITE_KEY:'site-key',TURNSTILE_SECRET:'secret',PRIVACY_NOTICE_VERSION:'2026-11-v1',PRIVACY_NOTICE_URL:'https://example.org/privacy'};
// Draft wording is only allowed here, in tests; production config cannot set this flag.
const marketingConfig={...baseConfig,MARKETING_CONSENT_ACTIVE:'true',MARKETING_CONSENT_VERSION:VERSION,MARKETING_CONSENT_ALLOW_DRAFT:'true',MARKETING_LINK_SECRET:'test-link-secret-0123456789abcdef-XYZ'};

function recorderDB({failBatch=false}={}){
 const runs=[];const batches=[];
 return {runs,batches,
  prepare(sql){return {bind(...args){const statement={sql,args,run:async()=>{runs.push(statement);return {success:true};}};return statement;}};},
  async batch(list){if(failBatch)throw new Error('D1_ERROR');batches.push(list);return list.map(()=>({success:true}));},
 };
}
const submit=async({patch={},config=marketingConfig,DB=recorderDB(),captcha=async()=>true}={})=>{
 const result=await createEnquiry({input:{...input,...patch},config:{...config,DB},getCatalogItem:find,verifyCaptcha:captcha,now});
 return {result,DB};
};

test('marketing checkboxes stay off unless enquiries and approved wording are both enabled',()=>{
 assert.equal(marketingConsentIsEnabled({...marketingConfig,DB:{}}),true);
 assert.equal(marketingConsentIsEnabled({...marketingConfig,DB:{},ENQUIRY_ACTIVE:'false'}),false);
 assert.equal(marketingConsentIsEnabled({...marketingConfig}),false);
 assert.equal(marketingConsentIsEnabled({...baseConfig,DB:{}}),false);
 assert.equal(marketingConsentIsEnabled({...marketingConfig,DB:{},MARKETING_CONSENT_ALLOW_DRAFT:undefined}),false);
 // No opt-in without a working unsubscribe link secret.
 assert.equal(marketingConsentIsEnabled({...marketingConfig,DB:{},MARKETING_LINK_SECRET:undefined}),false);
 assert.equal(marketingConsentIsEnabled({...marketingConfig,DB:{},MARKETING_LINK_SECRET:'too-short'}),false);
});

test('enquiry without marketing choices is saved alone, exactly as before',async()=>{
 for(const patch of [{},{marketingConsent:null},{marketingConsent:{email:false,sms:false,whatsapp:false,version:'stale'}}]){
  for(const config of [baseConfig,marketingConfig]){
   const {result,DB}=await submit({patch,config});
   assert.equal(DB.runs.length,1);assert.equal(DB.batches.length,0);
   assert.match(DB.runs[0].sql,/INSERT INTO enquiries/);
   assert.deepEqual(result.marketingConsent,[]);
   assert.equal(result.paymentCaptured,false);
  }
 }
});

test('opted-in channels are saved with the enquiry in one batch, with server-side evidence',async()=>{
 const {result,DB}=await submit({patch:{marketingConsent:{email:true,sms:false,whatsapp:true,version:VERSION}}});
 assert.equal(DB.runs.length,0);assert.equal(DB.batches.length,1);
 const [enquiry,...events]=DB.batches[0];
 assert.match(enquiry.sql,/INSERT INTO enquiries/);
 assert.equal(enquiry.args[0],result.reference);
 assert.equal(events.length,2);
 assert.deepEqual(result.marketingConsent,['email','whatsapp']);
 const [email,whatsapp]=events.map(e=>e.args);
 // enquiry_reference, channel, destination, event_type, consent_version, sha256, privacy, locale, source, occurred_at
 assert.deepEqual(email,[result.reference,'email','demo@example.org','opt_in',VERSION,await consentTextHash(VERSION,'en','email'),'2026-11-v1','en','enquiry_form','2026-11-27T13:00:00.000Z']);
 assert.deepEqual(whatsapp,[result.reference,'whatsapp','+905373678067','opt_in',VERSION,await consentTextHash(VERSION,'en','whatsapp'),'2026-11-v1','en','enquiry_form','2026-11-27T13:00:00.000Z']);
 for(const e of events)assert.match(e.sql,/INSERT INTO marketing_consent_events/);
});

test('client cannot choose source, event type, timestamp, hash or destination',async()=>{
 const {DB}=await submit({patch:{marketingConsent:{sms:true,version:VERSION,source:'iys',event_type:'opt_out',occurred_at:'2000-01-01T00:00:00Z',consent_text_sha256:'0'.repeat(64),destination:'+10000000000'}}});
 const args=DB.batches[0][1].args;
 assert.equal(args[2],'+905373678067');assert.equal(args[3],'opt_in');assert.equal(args[8],'enquiry_form');
 assert.equal(args[9],'2026-11-27T13:00:00.000Z');assert.equal(args[5],await consentTextHash(VERSION,'en','sms'));
});

test('a ticked box is never silently dropped: disabled or stale wording asks for reload',async()=>{
 let captchaCalls=0;const captcha=async()=>{captchaCalls++;return true;};
 for(const {config,version} of [
  {config:baseConfig,version:VERSION},
  {config:{...marketingConfig,MARKETING_CONSENT_ACTIVE:'false'},version:VERSION},
  {config:{...marketingConfig,MARKETING_CONSENT_ALLOW_DRAFT:undefined},version:VERSION},
  {config:marketingConfig,version:'2025-01-v0'},
  {config:marketingConfig,version:undefined},
 ]){
  const DB=recorderDB();
  await assert.rejects(()=>submit({patch:{marketingConsent:{email:true,version}},config,DB,captcha}),e=>e.status===409);
  assert.equal(DB.runs.length+DB.batches.length,0);
 }
 assert.equal(captchaCalls,0,'input errors must not consume the Turnstile token');
});

test('channel needs a usable destination; phone needs a country code',async()=>{
 const cases=[
  {email:'',marketingConsent:{email:true,version:VERSION}},
  {phone:'',marketingConsent:{sms:true,version:VERSION}},
  {phone:'0537 367 80 67',marketingConsent:{whatsapp:true,version:VERSION}},
 ];
 for(const patch of cases){
  const DB=recorderDB();
  await assert.rejects(()=>submit({patch,DB}),e=>e.status===400,JSON.stringify(patch));
  assert.equal(DB.runs.length+DB.batches.length,0);
 }
});

test('malformed marketing preferences are rejected',()=>{
 const form={email:'demo@example.org',phone:'+905373678067'};
 for(const raw of ['yes',true,[],{email:'true'},{sms:1},{whatsapp:null}]){
  assert.throws(()=>validateMarketingConsent(raw,form,{...marketingConfig,DB:{}}),e=>e.status===400,JSON.stringify(raw));
 }
});

test('a database failure saves nothing and reports 503, never a false success',async()=>{
 await assert.rejects(()=>submit({patch:{marketingConsent:{email:true,version:VERSION}},DB:recorderDB({failBatch:true})}),e=>e.status===503);
});

// --- Real SQL: D1 batch semantics simulated with node:sqlite when available ---
let DatabaseSync=null;
try{({DatabaseSync}=await import('node:sqlite'));}catch{DatabaseSync=null;}
function sqliteD1(db){
 return {
  prepare(sql){return {bind(...args){return {sql,args,run:async()=>db.prepare(sql).run(...args)};}};},
  async batch(list){
   db.exec('BEGIN');
   try{for(const s of list)db.prepare(s.sql).run(...s.args);db.exec('COMMIT');}
   catch(e){db.exec('ROLLBACK');throw e;}
  },
 };
}
const sqliteOpts={skip:DatabaseSync?false:'node:sqlite not available'};

test('SQL: enquiry and consent rows satisfy the real schema constraints',sqliteOpts,async()=>{
 const db=new DatabaseSync(':memory:');
 db.exec(read('migrations/0001_enquiries.sql'));db.exec(read('migrations/0002_marketing_consent.sql'));
 const {result}=await submit({patch:{locale:'ru',marketingConsent:{email:true,sms:true,whatsapp:true,version:VERSION}},DB:sqliteD1(db)});
 assert.equal(db.prepare('SELECT COUNT(*) AS n FROM enquiries').get().n,1);
 const rows=db.prepare('SELECT channel,destination,locale FROM marketing_consent_events WHERE enquiry_reference=? ORDER BY id').all(result.reference);
 assert.deepEqual(rows.map(r=>[r.channel,r.destination,r.locale]),[['email','demo@example.org','ru'],['sms','+905373678067','ru'],['whatsapp','+905373678067','ru']]);
});

test('SQL: if consent cannot be stored (0002 missing) the enquiry is rolled back',sqliteOpts,async()=>{
 const db=new DatabaseSync(':memory:');
 db.exec(read('migrations/0001_enquiries.sql'));
 await assert.rejects(()=>submit({patch:{marketingConsent:{email:true,version:VERSION}},DB:sqliteD1(db)}),e=>e.status===503);
 assert.equal(db.prepare('SELECT COUNT(*) AS n FROM enquiries').get().n,0);
});

test('availability endpoint exposes marketing fields only through marketingConsentIsEnabled',()=>{
 const route=read('app/api/enquiries/availability/route.ts');
 assert.match(route,/marketingConsentIsEnabled\(cfg\)/);
 assert.match(route,/marketingConsentVersion:marketing\?cfg\.MARKETING_CONSENT_VERSION:null/);
 const config=read('cloudflare.config.ts');
 assert.match(config,/MARKETING_CONSENT_ACTIVE: bindings\.text\(enableMarketingConsent \? 'true' : 'false'\)/);
 assert.match(config,/enableEnquiries && process\.env\.CTB_ENABLE_MARKETING_CONSENT === 'true'/);
});
