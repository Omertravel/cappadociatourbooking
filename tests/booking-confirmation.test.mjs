import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildBookingConfirmationEmail,formatTravelDate} from '../lib/booking-email.mjs';
import {attachBookingStatus,bookingEmailIsConfigured,confirmBooking,RETRY_AFTER_MS} from '../lib/booking-confirmation.mjs';

const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const FROM='rezervasyon@cappadociatourbooking.com';
const ADMIN='Ops@Example.org';

test('email: localized, factual, no promotional wording',()=>{
 const base={reference:'CTB-20270515-ABCD1234',name:'Demo Guest',tourTitle:'Kapadokya Turu',travelDate:'2027-05-15',adults:2};
 const tr=buildBookingConfirmationEmail({...base,locale:'tr'});
 assert.equal(tr.subject,'Rezervasyonunuz başarıyla yapıldı · CTB-20270515-ABCD1234');
 assert.match(tr.text,/Sayın Demo Guest,/);
 assert.match(tr.text,/Rezervasyon numarası: CTB-20270515-ABCD1234/);
 assert.match(tr.text,/Kişi sayısı: 2/);
 assert.match(tr.text,/Belge No: 2489/);
 assert.equal(buildBookingConfirmationEmail({...base,locale:'en'}).subject,'Your booking is confirmed · CTB-20270515-ABCD1234');
 assert.equal(buildBookingConfirmationEmail({...base,locale:'ru'}).subject,'Ваше бронирование подтверждено · CTB-20270515-ABCD1234');
 assert.equal(buildBookingConfirmationEmail({...base,locale:'xx'}).locale,'en');
 for(const locale of ['tr','en','ru']){
  const m=buildBookingConfirmationEmail({...base,locale});
  assert.doesNotMatch(m.text+m.html,/kampanya|indirim|promosyon|discount|promotion|offer|скидк|акци|unsubscribe/i);
 }
});

test('email: guest data is escaped and cannot inject headers or markup',()=>{
 const m=buildBookingConfirmationEmail({locale:'en',reference:'CTB-1\r\nBcc: x@evil.test',name:'<script>alert(1)</script>\nBcc: a@b.c',tourTitle:'A & "B"',travelDate:'2027-05-15',adults:3});
 assert.doesNotMatch(m.subject,/[\r\n]/);
 assert.doesNotMatch(m.html,/<script>/);
 assert.match(m.html,/&lt;script&gt;/);
 assert.match(m.html,/A &amp; &quot;B&quot;/);
 assert.doesNotMatch(m.text.split('\n')[0],/\n/);
 assert.equal(formatTravelDate('2027-05-15','en'),'15 May 2027');
 assert.equal(formatTravelDate('not-a-date','tr'),'not-a-date');
});

test('configuration: needs a binding with send() and a valid sender',()=>{
 const mailer={send:async()=>({messageId:'x'})};
 assert.equal(bookingEmailIsConfigured({BOOKING_EMAIL:mailer,BOOKING_EMAIL_FROM:FROM}),true);
 assert.equal(bookingEmailIsConfigured({BOOKING_EMAIL:mailer,BOOKING_EMAIL_FROM:''}),false);
 assert.equal(bookingEmailIsConfigured({BOOKING_EMAIL:{},BOOKING_EMAIL_FROM:FROM}),false);
 assert.equal(bookingEmailIsConfigured({BOOKING_EMAIL_FROM:FROM}),false);
});

// --- Real SQL with node:sqlite, shaped like D1 ---
let DatabaseSync=null;
try{({DatabaseSync}=await import('node:sqlite'));}catch{DatabaseSync=null;}
const sqlite={skip:DatabaseSync?false:'node:sqlite not available'};
const d1=db=>({prepare(sql){const s={args:[],bind(...a){s.args=a;return s;},
 first:async()=>db.prepare(sql).get(...s.args)??null,
 run:async()=>{const r=db.prepare(sql).run(...s.args);return {meta:{changes:Number(r.changes)}};},
 all:async()=>({results:db.prepare(sql).all(...s.args)})};return s;}});

function setup({withBookings=true,email='Guest@Example.org'}={}){
 const db=new DatabaseSync(':memory:');
 db.exec(read('migrations/0001_enquiries.sql'));
 if(withBookings){db.exec(read('migrations/0003_booking_confirmations.sql'));db.exec(read('migrations/0003_booking_confirmations.sql'));}
 db.prepare(`INSERT INTO enquiries (reference,product_kind,tour_slug,adults,travel_date,name,contact_email,contact_phone,locale,privacy_version,created_at,updated_at)
  VALUES ('CTB-20270101-AAAA0001','research_reference','some-tour',2,'2027-05-15','Demo Guest',?,'+905551112233','tr','p1','2026-12-01T00:00:00.000Z','2026-12-01T00:00:00.000Z')`).run(email);
 return db;
}
function recorder({fail=0,delay=0}={}){
 const sent=[];let failures=fail;
 return {sent,async send(msg){if(delay)await new Promise(r=>setTimeout(r,delay));if(failures>0){failures--;throw new Error('Email service unavailable');}sent.push(msg);return {messageId:`m-${sent.length}`};}};
}
const confirm=(db,mailer,extra={})=>confirmBooking({DB:d1(db),mailer,from:FROM,enquiryId:1,adminEmail:ADMIN,getTourTitle:()=>'Kapadokya Turu',...extra});
const row=db=>db.prepare('SELECT * FROM booking_confirmations').get();

test('SQL: confirming sends exactly one e-mail, to the stored address',sqlite,async()=>{
 const db=setup();const mailer=recorder();
 const first=await confirm(db,mailer);
 assert.deepEqual(first,{state:'sent',sent:true,alreadyConfirmed:false});
 assert.equal(mailer.sent.length,1);
 const msg=mailer.sent[0];
 assert.equal(msg.to,'guest@example.org');
 assert.deepEqual(msg.from,{name:'Cappadocia Tour Booking',email:FROM});
 assert.equal(msg.replyTo,'info@cappadociatourbooking.com');
 assert.match(msg.subject,/^Rezervasyonunuz başarıyla yapıldı/);
 assert.match(msg.text,/Kapadokya Turu/);
 const r=row(db);
 assert.equal(r.email_status,'sent');assert.equal(r.email_message_id,'m-1');assert.equal(r.confirmed_by,'ops@example.org');
 assert.ok(r.email_sent_at);
 const again=await confirm(db,mailer);
 assert.deepEqual(again,{state:'sent',sent:false,alreadyConfirmed:true});
 assert.equal(mailer.sent.length,1,'never sent twice');
 // The enquiry itself is untouched.
 assert.equal(db.prepare('SELECT status FROM enquiries').get().status,'pending_review');
});

test('SQL: a failed send is recorded and can be retried once it is fixed',sqlite,async()=>{
 const db=setup();const mailer=recorder({fail:1});
 await assert.rejects(()=>confirm(db,mailer),e=>e.status===502);
 assert.equal(row(db).email_status,'failed');
 assert.match(row(db).email_error,/unavailable/);
 const retry=await confirm(db,mailer);
 assert.equal(retry.sent,true);
 assert.equal(row(db).email_status,'sent');assert.equal(row(db).email_attempts,2);assert.equal(row(db).email_error,null);
 assert.equal(mailer.sent.length,1);
});

test('SQL: two clicks at the same time send only one e-mail',sqlite,async()=>{
 const db=setup();const mailer=recorder({delay:20});
 const results=await Promise.allSettled([confirm(db,mailer),confirm(db,mailer)]);
 assert.equal(mailer.sent.length,1);
 assert.equal(results.filter(r=>r.status==='fulfilled'&&r.value.sent).length,1);
 const other=results.find(r=>!(r.status==='fulfilled'&&r.value.sent));
 assert.ok(other.status==='rejected'&&other.reason.status===409);
});

test('SQL: a send left unfinished can be retried only after the waiting period',sqlite,async()=>{
 const db=setup();const now=new Date('2027-01-01T10:00:00.000Z');
 db.prepare(`INSERT INTO booking_confirmations (enquiry_reference,confirmed_at,confirmed_by,recipient,email_status,email_attempts,updated_at)
  VALUES ('CTB-20270101-AAAA0001',?,?,?,'sending',1,?)`).run(now.toISOString(),'ops@example.org','guest@example.org',now.toISOString());
 const mailer=recorder();
 await assert.rejects(()=>confirm(db,mailer,{now:new Date(now.getTime()+60_000)}),e=>e.status===409);
 assert.equal(mailer.sent.length,0);
 const later=await confirm(db,mailer,{now:new Date(now.getTime()+RETRY_AFTER_MS+1000)});
 assert.equal(later.sent,true);assert.equal(mailer.sent.length,1);
});

test('SQL: a guest without e-mail is confirmed without sending anything',sqlite,async()=>{
 const db=setup({email:null});const mailer=recorder();
 assert.deepEqual(await confirm(db,mailer),{state:'no_email',sent:false,alreadyConfirmed:false});
 assert.equal(mailer.sent.length,0);
 assert.equal(row(db).email_status,'no_email');
 assert.deepEqual(await confirm(db,mailer),{state:'no_email',sent:false,alreadyConfirmed:true});
});

test('SQL: refuses safely when not configured, unknown or 0003 is missing',sqlite,async()=>{
 const mailer=recorder();
 await assert.rejects(()=>confirm(setup(),undefined),e=>e.status===503);
 await assert.rejects(()=>confirm(setup(),mailer,{from:'not-an-address'}),e=>e.status===503);
 await assert.rejects(()=>confirm(setup(),mailer,{enquiryId:99}),e=>e.status===404);
 await assert.rejects(()=>confirm(setup(),mailer,{enquiryId:0}),e=>e.status===400);
 await assert.rejects(()=>confirm(setup(),mailer,{adminEmail:''}),e=>e.status===403);
 await assert.rejects(()=>confirm(setup({withBookings:false}),mailer),e=>e.status===503);
 assert.equal(mailer.sent.length,0);
});

test('SQL: admin list shows booking state and survives a missing 0003',sqlite,async()=>{
 const db=setup();await confirm(db,recorder());
 const list=[{id:1,reference:'CTB-20270101-AAAA0001'},{id:2,reference:'CTB-OTHER'}];
 const out=await attachBookingStatus(d1(db),list);
 assert.equal(out.available,true);
 assert.equal(out.enquiries[0].booking.state,'sent');
 assert.equal(out.enquiries[0].booking.by,'ops@example.org');
 assert.equal(out.enquiries[1].booking,null);
 const missing=await attachBookingStatus(d1(setup({withBookings:false})),list);
 assert.equal(missing.available,false);assert.equal(missing.enquiries[0].booking,null);
});

test('SQL: schema rejects a "sent" row without recipient or time',sqlite,()=>{
 const db=setup();
 assert.throws(()=>db.prepare(`INSERT INTO booking_confirmations (enquiry_reference,confirmed_at,confirmed_by,email_status,updated_at)
  VALUES ('X','2027-01-01T00:00:00Z','a@b.co','sent','2027-01-01T00:00:00Z')`).run());
 assert.throws(()=>db.prepare(`INSERT INTO booking_confirmations (enquiry_reference,confirmed_at,confirmed_by,email_status,updated_at)
  VALUES ('Y','2027-01-01T00:00:00Z','a@b.co','queued','2027-01-01T00:00:00Z')`).run());
});

test('route: admin-only, same-origin, recipient never taken from the request',()=>{
 const route=read('app/api/admin/enquiries/[id]/booking/route.ts');
 assert.match(route,/verifyAccessJwt\(/);
 assert.match(route,/origin!==new URL\(request\.url\)\.origin/);
 assert.match(route,/confirmBooking\(/);
 assert.doesNotMatch(route,/JSON\.parse/);
 const config=read('cloudflare.config.ts');
 assert.match(config,/enableEnquiries && process\.env\.CTB_ENABLE_BOOKING_EMAIL === 'true'/);
 assert.match(config,/bindings\.sendEmail\(\{ allowedSenderAddresses: \[bookingEmailFrom\] \}\)/);
});
