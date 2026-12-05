import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  CONSENT_LOCALES,
  MARKETING_CHANNELS,
  MARKETING_CONSENT_TEXTS,
  consentTextHash,
  getConsentText,
  isKnownConsentVersion,
  marketingConsentConfigured,
  normalizeMarketingEmail,
  normalizeMarketingPhone,
  sha256Hex,
} from '../lib/marketing-consent.mjs';

const read = (path) => fs.readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const DRAFT = '2026-12-v1-draft';

test('every consent version has non-empty wording for each locale and channel', () => {
  assert.ok(Object.keys(MARKETING_CONSENT_TEXTS).length >= 1);
  for (const version of Object.keys(MARKETING_CONSENT_TEXTS)) {
    for (const locale of CONSENT_LOCALES) {
      for (const channel of MARKETING_CHANNELS) {
        const text = getConsentText(version, locale, channel);
        assert.equal(typeof text, 'string', `${version}/${locale}/${channel}`);
        assert.ok(text.trim().length > 20);
        assert.equal(text, text.normalize('NFC'));
      }
    }
  }
  assert.throws(() => { MARKETING_CONSENT_TEXTS[DRAFT].tr.email = 'changed'; });
});

test('unknown version, locale or channel has no wording', () => {
  assert.equal(isKnownConsentVersion('no-such-version'), false);
  assert.equal(isKnownConsentVersion('__proto__'), false);
  assert.equal(isKnownConsentVersion(undefined), false);
  assert.equal(getConsentText('no-such-version', 'tr', 'email'), null);
  assert.equal(getConsentText(DRAFT, 'de', 'email'), null);
  assert.equal(getConsentText(DRAFT, 'tr', 'telegram'), null);
  assert.equal(getConsentText(DRAFT, 'tr', 'toString'), null);
});

test('form shows the exact server wording instead of its own copy', () => {
  // The checkbox text and the recorded hash must never drift apart.
  const form = read('components/EnquiryForm.tsx');
  assert.match(form, /from '\.\.\/lib\/marketing-consent\.mjs'/);
  assert.match(form, /getConsentText\(options\.marketingConsentVersion, lang, channel\)/);
  for (const channel of MARKETING_CHANNELS) assert.ok(form.includes(`consentText('${channel}')`), channel);
  for (const version of Object.keys(MARKETING_CONSENT_TEXTS)) {
    for (const locale of CONSENT_LOCALES) {
      for (const channel of MARKETING_CHANNELS) {
        assert.ok(!form.includes(getConsentText(version, locale, channel)), `${version}/${locale}/${channel} is hard-coded in the form`);
      }
    }
  }
});

test('every translated server error exists in the API and in all three languages', () => {
  const form = read('components/EnquiryForm.tsx');
  const api = read('lib/enquiries.mjs');
  const block = form.match(/const SERVER_ERRORS[^{]*\{([\s\S]*?)\n\};/);
  assert.ok(block, 'SERVER_ERRORS map not found');
  const pairs = [...block[1].matchAll(/'([^']+)':\s*'([A-Za-z]+)'/g)];
  assert.ok(pairs.length >= 9);
  for (const [, message, key] of pairs) {
    assert.ok(api.includes(`'${message}'`), `API no longer sends: ${message}`);
    for (const locale of CONSENT_LOCALES) {
      const section = form.match(new RegExp(`\\n  ${locale}: \\{([\\s\\S]*?)\\n  \\},`));
      assert.ok(section && new RegExp(`\\n    ${key}:`).test(section[1]), `${locale}.${key} missing`);
    }
  }
});

test('marketing consent is off unless explicitly configured with approved wording', () => {
  assert.equal(marketingConsentConfigured(undefined), false);
  assert.equal(marketingConsentConfigured({}), false);
  assert.equal(marketingConsentConfigured({MARKETING_CONSENT_ACTIVE: 'false', MARKETING_CONSENT_VERSION: DRAFT}), false);
  assert.equal(marketingConsentConfigured({MARKETING_CONSENT_ACTIVE: true, MARKETING_CONSENT_VERSION: DRAFT, MARKETING_CONSENT_ALLOW_DRAFT: 'true'}), false);
  assert.equal(marketingConsentConfigured({MARKETING_CONSENT_ACTIVE: 'true', MARKETING_CONSENT_VERSION: 'unknown'}), false);
  // Draft wording is refused unless drafts are explicitly allowed (local tests only).
  assert.equal(marketingConsentConfigured({MARKETING_CONSENT_ACTIVE: 'true', MARKETING_CONSENT_VERSION: DRAFT}), false);
  assert.equal(marketingConsentConfigured({MARKETING_CONSENT_ACTIVE: 'true', MARKETING_CONSENT_VERSION: DRAFT, MARKETING_CONSENT_ALLOW_DRAFT: 'true'}), true);
});

test('cloudflare config does not enable marketing consent', () => {
  const config = read('cloudflare.config.ts');
  assert.doesNotMatch(config, /MARKETING_CONSENT_ACTIVE:\s*bindings\.text\('true'\)/);
  assert.doesNotMatch(config, /MARKETING_CONSENT_ALLOW_DRAFT/);
});

test('e-mail destinations are normalized and invalid ones refused', () => {
  assert.equal(normalizeMarketingEmail('  Demo.Guest@Example.ORG '), 'demo.guest@example.org');
  for (const bad of ['', 'bad!', 'a@b', 'no spaces@example.org', null, 42, 'x'.repeat(170) + '@example.org']) {
    assert.equal(normalizeMarketingEmail(bad), null, String(bad));
  }
});

test('phone destinations require an international prefix and become E.164', () => {
  assert.equal(normalizeMarketingPhone('+90 (537) 367-8067'), '+905373678067');
  assert.equal(normalizeMarketingPhone('0090 537 367 80 67'), '+905373678067');
  assert.equal(normalizeMarketingPhone('+7 912 345-67-89'), '+79123456789');
  assert.equal(normalizeMarketingPhone('+1 (202) 555-0143'), '+12025550143');
  for (const bad of ['0537 367 80 67', '5373678067', '+0 537 367 8067', '+12345', '+1234567890123456', '+90 537 abc', '', null]) {
    assert.equal(normalizeMarketingPhone(bad), null, String(bad));
  }
});

test('consent text hash is a stable SHA-256 of the exact wording', async () => {
  assert.equal(await sha256Hex('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  // Reference value computed independently (Python hashlib) for the TR SMS wording.
  assert.equal(await consentTextHash(DRAFT, 'tr', 'sms'), 'c6c5aac032522421bbd98a8295bd05c8e10b18e069120914dab719ce35bce014');
  // Decomposed Unicode input hashes the same as the stored NFC text.
  const decomposed = getConsentText(DRAFT, 'tr', 'sms').normalize('NFD');
  assert.equal(await sha256Hex(decomposed), await consentTextHash(DRAFT, 'tr', 'sms'));
  assert.equal(await consentTextHash('unknown', 'tr', 'sms'), null);
  const hashes = new Set();
  for (const locale of CONSENT_LOCALES) for (const channel of MARKETING_CHANNELS) hashes.add(await consentTextHash(DRAFT, locale, channel));
  assert.equal(hashes.size, CONSENT_LOCALES.length * MARKETING_CHANNELS.length);
});

// --- D1 migration checks (uses node:sqlite when this Node version has it) ---
let DatabaseSync = null;
try { ({DatabaseSync} = await import('node:sqlite')); } catch { DatabaseSync = null; }

test('migrations 0001 + 0002 apply cleanly, twice, without touching enquiries', {skip: DatabaseSync ? false : 'node:sqlite not available'}, () => {
  const db = new DatabaseSync(':memory:');
  db.exec(read('migrations/0001_enquiries.sql'));
  db.prepare(`INSERT INTO enquiries (reference,product_kind,tour_slug,adults,travel_date,name,privacy_version,created_at,updated_at)
    VALUES ('CTB-20270101-AAAA0001','research_reference','demo',2,'2027-05-15','Demo','v1','2027-01-01T00:00:00.000Z','2027-01-01T00:00:00.000Z')`).run();
  db.exec(read('migrations/0002_marketing_consent.sql'));
  db.exec(read('migrations/0002_marketing_consent.sql'));
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM enquiries').get().n, 1);
  const indexes = db.prepare("SELECT name FROM sqlite_master WHERE type='index' AND tbl_name='marketing_consent_events'").all().map((r) => r.name);
  for (const name of ['idx_marketing_consent_contact_channel', 'idx_marketing_consent_enquiry', 'idx_marketing_consent_date']) assert.ok(indexes.includes(name), name);
});

test('consent table rejects incomplete or malformed evidence', {skip: DatabaseSync ? false : 'node:sqlite not available'}, () => {
  const db = new DatabaseSync(':memory:');
  db.exec(read('migrations/0002_marketing_consent.sql'));
  const hash = 'c6c5aac032522421bbd98a8295bd05c8e10b18e069120914dab719ce35bce014';
  const base = {ref: 'CTB-20270101-AAAA0001', channel: 'sms', dest: '+905373678067', type: 'opt_in', version: DRAFT, hash, privacy: 'v1', locale: 'tr', source: 'enquiry_form', at: '2027-01-01T00:00:00.000Z'};
  const insert = (row) => db.prepare(`INSERT INTO marketing_consent_events
    (enquiry_reference,channel,destination,event_type,consent_version,consent_text_sha256,privacy_version,locale,source,occurred_at)
    VALUES (?,?,?,?,?,?,?,?,?,?)`).run(row.ref, row.channel, row.dest, row.type, row.version, row.hash, row.privacy, row.locale, row.source, row.at);
  insert(base);
  insert({...base, type: 'opt_out', version: null, hash: null, source: 'preference_center', ref: null, privacy: null});
  for (const patch of [
    {channel: 'telegram'}, {dest: '  '}, {type: 'maybe'}, {version: null}, {version: ' '}, {hash: null},
    {hash: 'ABC'}, {hash: hash.toUpperCase()}, {hash: hash.slice(0, 63) + 'g'}, {locale: 'de'}, {source: 'client'},
    {at: '01.01.2027'}, {ref: null}, {privacy: null},
  ]) {
    assert.throws(() => insert({...base, ...patch}), /CHECK|NOT NULL/, JSON.stringify(patch));
  }
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM marketing_consent_events').get().n, 2);
});
