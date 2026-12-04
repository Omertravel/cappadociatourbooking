import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createEnquiry,EnquiryError,enquiryIsEnabled,validateEnquiry,verifyTurnstileToken} from '../lib/enquiries.mjs';
const tours=JSON.parse(fs.readFileSync(new URL('../data/tours.json',import.meta.url),'utf8'));
const refs=JSON.parse(fs.readFileSync(new URL('../data/reference-tours.json',import.meta.url),'utf8'));
const find=slug=>[...tours,...refs].find(t=>t.slug===slug);
const future=new Date('2027-01-01T00:00:00.000Z');
const input={slug:tours[0].slug,tier:'comfort',adults:2,singleRooms:0,travelDate:'2027-05-15',name:'Demo Guest',email:'demo@example.org',phone:'',notes:'Window seat',locale:'en',website:'',turnstileToken:'test-valid-token'};
test('validate two guest source quote without trusting client totals',()=>{
 const entry=validateEnquiry({...input,totalUSD:1},find,future);
 assert.equal(entry.indicativeTotalUSD,1470);
 assert.equal(entry.kind,'pdf_package');
 assert.equal(entry.singleRooms,0);
 assert.equal(entry.email,'demo@example.org');
});
test('single supplement, separate rooms and 3+ group quote cases',()=>{
 assert.equal(validateEnquiry({...input,adults:1,singleRooms:1},find,future).indicativeTotalUSD,1030);
 assert.equal(validateEnquiry({...input,singleRooms:2},find,future).indicativeTotalUSD,2060);
 const group=validateEnquiry({...input,adults:4,singleRooms:null},find,future);
 assert.equal(group.indicativeTotalUSD,null);
 assert.throws(()=>validateEnquiry({...input,adults:4,singleRooms:0},find,future));
 assert.throws(()=>validateEnquiry({...input,singleRooms:1},find,future));
});
test('reference product allows request without fabricated price',()=>{
 const entry=validateEnquiry({...input,slug:refs[0].slug,tier:undefined,singleRooms:null},find,future);
 assert.equal(entry.indicativeTotalUSD,null);
 assert.equal(entry.tier,null);
 assert.equal(entry.kind,'research_reference');
 assert.throws(()=>validateEnquiry({...input,slug:refs[0].slug,tier:'comfort',singleRooms:0},find,future));
});
test('privacy notice is information, not a required consent checkbox',()=>{
 // KVKK aydinlatmasi bir onay kutusu degildir; teklif talebi onay olmadan gonderilebilir.
 assert.equal(validateEnquiry(input,find,future).email,'demo@example.org');
 assert.equal(validateEnquiry({...input,consent:false},find,future).email,'demo@example.org');
 assert.equal('consent' in validateEnquiry({...input,consent:true},find,future),false);
});
test('reject invalid dates, missing contacts and honeypot',()=>{
 for(const patch of [{travelDate:'2026-11-01'},{travelDate:'2027-02-30'},{email:'',phone:''},{email:'bad!'},{name:''},{adults:0},{adults:2.4},{website:'bot-entry'},{slug:'no-such-tour'}]){
  assert.throws(()=>validateEnquiry({...input,...patch},find,future),EnquiryError,JSON.stringify(patch));
 }
 assert.equal(validateEnquiry({...input,email:'',phone:'+90 (537) 367-8067'},find,future).phone,'+90 (537) 367-8067');
});
test('fail-closed if environment is not configured',()=>{
 assert.equal(enquiryIsEnabled({ENQUIRY_ACTIVE:'false'}),false);
 assert.equal(enquiryIsEnabled({ENQUIRY_ACTIVE:'true',DB:{},PRIVACY_NOTICE_URL:'/privacy',PRIVACY_NOTICE_VERSION:'v1'}),false);
});
test('Turnstile rejects missing/failed tokens and accepts verified token',async()=>{
 assert.equal(await verifyTurnstileToken('short','secret'),false);
 assert.equal(await verifyTurnstileToken('test-valid-token','secret',undefined,async()=>({ok:true,json:async()=>({success:false})})),false);
 assert.equal(await verifyTurnstileToken('test-valid-token','secret',undefined,async()=>({ok:true,json:async()=>({success:true})})),true);
});
test('saved enquiry is a pending quote, never a paid booking',async()=>{
 const calls=[];
 const DB={prepare(sql){return {bind(...args){calls.push({sql,args});return {run:async()=>({success:true})}}}}};
 const config={ENQUIRY_ACTIVE:'true',TURNSTILE_SITE_KEY:'site-key',TURNSTILE_SECRET:'secret',PRIVACY_NOTICE_VERSION:'2026-11-v1',PRIVACY_NOTICE_URL:'https://example.org/privacy',DB};
 const result=await createEnquiry({input,config,getCatalogItem:find,verifyCaptcha:async()=>true,now:new Date('2026-11-27T13:00:00Z')});
 assert.equal(result.status,'pending_review');assert.equal(result.paymentCaptured,false);assert.equal(result.priceConfirmed,false);
 assert.equal(calls.length,1);assert.equal(calls[0].args[0],result.reference);
 assert.equal(calls[0].args[11],1470);assert.equal(calls[0].args[13],'2026-11-v1');
 assert.equal(calls[0].args[14],'pending_review');
 await assert.rejects(()=>createEnquiry({input,config:{...config,ENQUIRY_ACTIVE:'false'},getCatalogItem:find,verifyCaptcha:async()=>true}),e=>e.status===503);
 await assert.rejects(()=>createEnquiry({input,config,getCatalogItem:find,verifyCaptcha:async()=>false}),e=>e.status===403);
});
