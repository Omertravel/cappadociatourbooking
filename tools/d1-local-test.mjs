#!/usr/bin/env node
// Local-only D1 test (npm run test:d1).
//
// Runs migrations 0001 + 0002 + 0003 and createEnquiry() against Miniflare's
// in-memory D1, i.e. the real workerd runtime with real D1 batch semantics.
// Use it before applying a migration to the live database.
//
// SAFETY: the D1 bindings below have no `dev.remote`, so nothing is sent to
// Cloudflare and the live `cappadociatourbooking-enquiries` database is never
// touched. The databases exist only in memory and vanish when the script ends.
//
// Requires `npm install` (miniflare is installed by @cloudflare/vite-plugin).
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {Miniflare} from 'miniflare';
import {createEnquiry} from '../lib/enquiries.mjs';
import {attachMarketingStatus} from '../lib/consent-status.mjs';
import {recordAdminWithdrawal} from '../lib/consent-withdrawal.mjs';
import {attachBookingStatus,confirmBooking} from '../lib/booking-confirmation.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const tours = JSON.parse(read('data/tours.json'));
const refs = JSON.parse(read('data/reference-tours.json'));
const find = (slug) => [...tours, ...refs].find((t) => t.slug === slug);

let failures = 0;
const ok = (cond, label) => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}`); if (!cond) failures++; };

function statements(sql) {
  return sql.split('\n').filter((l) => !l.trim().startsWith('--')).join('\n')
    .split(';').map((s) => s.trim()).filter(Boolean);
}
async function applyFile(DB, file) {
  await DB.batch(statements(read(file)).map((s) => DB.prepare(s)));
}
const count = async (DB, table) => (await DB.prepare(`SELECT COUNT(*) AS n FROM ${table}`).first()).n;

const mf = new Miniflare({
  workers: [{
    config: {
      name: 'ctb-local-test',
      compatibilityDate: '2026-11-27',
      manifest: {
        mainModule: 'index.js',
        modules: {'index.js': {type: 'esm', contents: 'export default { fetch() { return new Response("ok"); } }'}},
      },
      // Local-only D1 databases (no dev.remote): nothing reaches Cloudflare.
      env: {
        DB: {type: 'd1', name: 'local-ctb-test'},
        DB2: {type: 'd1', name: 'local-ctb-test-no-0002'},
      },
    },
  }],
});

try {
  const DB = await mf.getD1Database('DB');

  // 1) Existing state: 0001 + one pre-existing enquiry
  await applyFile(DB, 'migrations/0001_enquiries.sql');
  await DB.prepare(`INSERT INTO enquiries (reference,product_kind,tour_slug,adults,travel_date,name,contact_email,privacy_version,created_at,updated_at)
    VALUES ('CTB-EXISTING-0001','research_reference','demo',2,'2027-05-15','Existing Customer','existing@example.org','v0','2026-12-01T00:00:00.000Z','2026-12-01T00:00:00.000Z')`).run();
  const before = await DB.prepare('SELECT * FROM enquiries').all();

  // 2) Apply 0002 twice
  await applyFile(DB, 'migrations/0002_marketing_consent.sql');
  await applyFile(DB, 'migrations/0002_marketing_consent.sql');
  const after = await DB.prepare('SELECT * FROM enquiries').all();
  ok(JSON.stringify(before.results) === JSON.stringify(after.results), '0002 (applied twice) leaves existing enquiries byte-identical');
  const objects = (await DB.prepare("SELECT type,name FROM sqlite_master WHERE tbl_name IN ('enquiries','marketing_consent_events') ORDER BY name").all()).results.map((r) => `${r.type}:${r.name}`);
  for (const name of ['table:enquiries', 'table:marketing_consent_events', 'index:idx_marketing_consent_contact_channel', 'index:idx_marketing_consent_enquiry', 'index:idx_marketing_consent_date', 'index:idx_enquiries_status_created'])
    ok(objects.includes(name), `exists ${name}`);

  // 3) createEnquiry against real D1
  const input = {slug: tours[0].slug, tier: 'comfort', adults: 2, singleRooms: 0, travelDate: '2027-05-15', name: 'Local Test', email: 'Local.Test@Example.org', phone: '+90 (555) 111-2233', notes: '', locale: 'tr', website: '', turnstileToken: 'local-test-token'};
  const config = {ENQUIRY_ACTIVE: 'true', TURNSTILE_SITE_KEY: 'k', TURNSTILE_SECRET: 's', PRIVACY_NOTICE_VERSION: '2026-12-draft', PRIVACY_NOTICE_URL: 'https://example.org/privacy',
    MARKETING_CONSENT_ACTIVE: 'true', MARKETING_CONSENT_VERSION: '2026-12-v1-draft', MARKETING_CONSENT_ALLOW_DRAFT: 'true', MARKETING_LINK_SECRET: 'local-test-link-secret-0123456789abcdef', DB};
  const now = new Date('2026-12-05T10:00:00Z');
  const call = (patch, cfg = config) => createEnquiry({input: {...input, ...patch}, config: cfg, getCatalogItem: find, verifyCaptcha: async () => true, now});

  const plain = await call({});
  ok((await count(DB, 'enquiries')) === 2 && (await count(DB, 'marketing_consent_events')) === 0, 'enquiry without consent: 1 enquiry row, 0 consent rows');

  const withConsent = await call({marketingConsent: {email: true, sms: false, whatsapp: true, version: '2026-12-v1-draft'}});
  const events = (await DB.prepare('SELECT * FROM marketing_consent_events WHERE enquiry_reference=? ORDER BY id').bind(withConsent.reference).all()).results;
  ok(events.length === 2, 'enquiry with email+whatsapp: 2 consent rows in same batch');
  ok(events[0]?.destination === 'local.test@example.org' && events[1]?.destination === '+905551112233', 'destinations normalized (lower-case email, E.164 phone)');
  ok(events.every((e) => e.event_type === 'opt_in' && e.source === 'enquiry_form' && e.consent_text_sha256?.length === 64 && e.privacy_version === '2026-12-draft' && e.locale === 'tr'), 'evidence fields set by server');
  ok(JSON.stringify(withConsent.marketingConsent) === '["email","whatsapp"]' && plain.marketingConsent.length === 0, 'API result lists recorded channels');

  // 4) Withdrawal + "latest state" lookup via the index
  await DB.prepare(`INSERT INTO marketing_consent_events (channel,destination,event_type,locale,source,occurred_at) VALUES ('email','local.test@example.org','opt_out','tr','preference_center','2026-12-06T09:00:00.000Z')`).run();
  const latest = await DB.prepare('SELECT event_type FROM marketing_consent_events WHERE channel=? AND destination=? ORDER BY id DESC LIMIT 1').bind('email', 'local.test@example.org').first();
  ok(latest.event_type === 'opt_out', 'latest email state after withdrawal is opt_out');
  const plan = (await DB.prepare("EXPLAIN QUERY PLAN SELECT event_type FROM marketing_consent_events WHERE channel='email' AND destination='x' ORDER BY id DESC LIMIT 1").all()).results.map((r) => r.detail).join(' | ');
  ok(/idx_marketing_consent_contact_channel/.test(plan), `latest-state query uses index (${plan})`);

  // 4b) Admin panel status read from real D1
  const adminRows = (await DB.prepare('SELECT id,reference,contact_email,contact_phone FROM enquiries ORDER BY id').all()).results;
  const admin = await attachMarketingStatus(DB, adminRows);
  const row = admin.enquiries.find((e) => e.reference === withConsent.reference);
  ok(admin.available && row.marketing.email.state === 'opt_out' && row.marketing.whatsapp.state === 'opt_in' && row.marketing.sms.state === 'none', 'admin status: email withdrawn, WhatsApp opt-in, SMS none');
  ok(admin.enquiries.find((e) => e.reference === 'CTB-EXISTING-0001').marketing.email.state === 'none', 'admin status: older enquiry without consent shows none');

  // 4c) Admin records a WhatsApp withdrawal (e.g. customer phoned)
  const target = await DB.prepare('SELECT id FROM enquiries WHERE reference=?').bind(withConsent.reference).first();
  const before4c = await count(DB, 'marketing_consent_events');
  const w1 = await recordAdminWithdrawal({DB, enquiryId: target.id, channel: 'whatsapp', adminEmail: 'Owner@Example.org', privacyVersion: '2026-12-draft', now: new Date('2026-12-06T10:00:00Z')});
  const w2 = await recordAdminWithdrawal({DB, enquiryId: target.id, channel: 'whatsapp', adminEmail: 'owner@example.org', privacyVersion: '2026-12-draft'});
  ok(w1.recorded && w2.alreadyWithdrawn && (await count(DB, 'marketing_consent_events')) === before4c + 1, 'admin withdrawal appends one opt_out row; repeat is a no-op');
  const after4c = (await attachMarketingStatus(DB, adminRows)).enquiries.find((e) => e.reference === withConsent.reference).marketing.whatsapp;
  ok(after4c.state === 'opt_out' && after4c.source === 'admin_verified' && after4c.by === 'owner@example.org', 'admin panel shows WhatsApp withdrawn by owner@example.org');

  // 5) Constraint rejects a forged opt-in without proof
  let rejected = false;
  try { await DB.prepare(`INSERT INTO marketing_consent_events (channel,destination,event_type,consent_version,locale,source,occurred_at) VALUES ('sms','+905551112233','opt_in','v1','tr','iys','2026-12-06T09:00:00.000Z')`).run(); }
  catch { rejected = true; }
  ok(rejected, 'opt_in without text hash is rejected by D1');

  // 6) Atomicity on real D1: 0002 missing -> enquiry must not be saved
  const DB2 = await mf.getD1Database('DB2');
  await applyFile(DB2, 'migrations/0001_enquiries.sql');
  let status = null;
  try { await call({marketingConsent: {email: true, version: '2026-12-v1-draft'}}, {...config, DB: DB2}); } catch (e) { status = e.status; }
  ok(status === 503 && (await count(DB2, 'enquiries')) === 0, 'consent insert fails -> 503 and enquiry rolled back (0 rows)');
  const noTable = await attachMarketingStatus(DB2, [{id: 1, reference: 'X', contact_email: 'a@example.org', contact_phone: null}]);
  ok(noTable.available === false && noTable.enquiries[0].marketing === null, 'admin list still loads when 0002 is missing');

  // 7) Migration 0003 + booking confirmation e-mail (mock mailer, real D1)
  const enquiriesBefore7 = JSON.stringify((await DB.prepare('SELECT * FROM enquiries ORDER BY id').all()).results);
  await applyFile(DB, 'migrations/0003_booking_confirmations.sql');
  await applyFile(DB, 'migrations/0003_booking_confirmations.sql');
  ok(JSON.stringify((await DB.prepare('SELECT * FROM enquiries ORDER BY id').all()).results) === enquiriesBefore7, '0003 (applied twice) leaves enquiries byte-identical');
  const outbox = [];
  const mailer = {async send(m) { outbox.push(m); return {messageId: 'local-1'}; }};
  const sender = 'rezervasyon@cappadociatourbooking.com';
  const b1 = await confirmBooking({DB, mailer, from: sender, enquiryId: target.id, adminEmail: 'owner@example.org', getTourTitle: (slug, l) => find(slug)?.title?.[l]});
  const b2 = await confirmBooking({DB, mailer, from: sender, enquiryId: target.id, adminEmail: 'owner@example.org'});
  ok(b1.sent && b2.alreadyConfirmed && outbox.length === 1, 'booking confirmed once; second click sends nothing');
  const bookingView = (await attachBookingStatus(DB, adminRows)).enquiries.find((e) => e.reference === withConsent.reference).booking;
  ok(bookingView && bookingView.state === 'sent' && bookingView.by === 'owner@example.org', 'admin panel shows booking confirmed and e-mail sent');
  ok(JSON.stringify((await DB.prepare('SELECT * FROM enquiries ORDER BY id').all()).results) === enquiriesBefore7, 'confirming a booking does not modify enquiries');

  console.log(`\nenquiries=${await count(DB, 'enquiries')} consent_events=${await count(DB, 'marketing_consent_events')} bookings=${await count(DB, 'booking_confirmations')}`);
} finally {
  await mf.dispose();
}
console.log(failures ? `\n${failures} FAILED` : '\nALL PASSED');
process.exitCode = failures ? 1 : 0;
