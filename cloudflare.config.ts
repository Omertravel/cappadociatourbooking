/**
 * Cloudflare Workers deployment configuration for cappadociatourbooking.
 *
 * Version 0.5 is intentionally READ-ONLY: no PII intake or payment is activated.
 * To activate enquiries, the operator must expressly opt in and supply the
 * privacy notice, Cloudflare Access and Turnstile configuration first.
 * Secrets MUST NOT be copied into this file or committed to source control.
 */
import { bindings, defineConfig, defineWorker } from 'cf/config';

const enableEnquiries = process.env.CTB_ENABLE_ENQUIRIES === 'true';
const plain = (name: string) => (process.env[name] || '').trim();

const requiredForEnquiries = [
  'CTB_TURNSTILE_SITE_KEY',
  'CTB_PRIVACY_NOTICE_URL',
  'CTB_PRIVACY_NOTICE_VERSION',
  'CTB_ACCESS_TEAM_DOMAIN',
  'CTB_ACCESS_AUD',
  'CTB_ADMIN_ALLOWED_EMAILS',
] as const;

// Marketing consent is a SEPARATE opt-in on top of enquiries. It also needs
// migration 0002 applied and an approved (non "-draft") wording version in
// lib/marketing-consent.mjs; draft wording is refused at runtime.
const enableMarketingConsent =
  enableEnquiries && process.env.CTB_ENABLE_MARKETING_CONSENT === 'true';

// Signed unsubscribe links need the MARKETING_LINK_SECRET Workers secret.
// They are on whenever consent collection is on. After collection is switched
// off, keep CTB_ENABLE_MARKETING_LINKS=true so links in earlier messages
// still work.
const enableMarketingLinks =
  enableMarketingConsent || process.env.CTB_ENABLE_MARKETING_LINKS === 'true';

// Booking confirmation e-mail (transactional only, sent when an administrator
// confirms a booking). Needs migration 0003 and Cloudflare Email Service
// enabled for the sender domain.
const enableBookingEmail =
  enableEnquiries && process.env.CTB_ENABLE_BOOKING_EMAIL === 'true';
const bookingEmailFrom = plain('CTB_BOOKING_EMAIL_FROM');

if (enableBookingEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(bookingEmailFrom)) {
  throw new Error('BOOKING EMAIL BLOCKED: CTB_BOOKING_EMAIL_FROM must be a sender address on your domain.');
}

if (enableMarketingConsent && !plain('CTB_MARKETING_CONSENT_VERSION')) {
  throw new Error('MARKETING CONSENT BLOCKED: Missing CTB_MARKETING_CONSENT_VERSION.');
}

if (enableEnquiries) {
  const missing = requiredForEnquiries.filter(key => !plain(key));
  if (missing.length) {
    throw new Error(`ENQUIRIES BLOCKED: Missing ${missing.join(', ')}. Review DEPLOYMENT.md.`);
  }
  if (!/^https:\/\//.test(plain('CTB_PRIVACY_NOTICE_URL'))) {
    throw new Error('ENQUIRIES BLOCKED: privacy notice must have an HTTPS URL.');
  }
}

export default defineConfig({
  worker: defineWorker({
    name: 'cappadociatourbooking',
    entrypoint: 'vinext/server/fetch-handler',
    compatibilityDate: '2026-11-27',
    assets: {
      htmlHandling: 'none',
      notFoundHandling: 'none',
      runWorkerFirst: ['/*', '!/_next/static/*', '!/*/_next/static/*'],
    },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({ name: 'cappadociatourbooking-enquiries' }),
      ENQUIRY_ACTIVE: bindings.text(enableEnquiries ? 'true' : 'false'),
      TURNSTILE_SITE_KEY: bindings.text(plain('CTB_TURNSTILE_SITE_KEY')),
      PRIVACY_NOTICE_URL: bindings.text(plain('CTB_PRIVACY_NOTICE_URL')),
      PRIVACY_NOTICE_VERSION: bindings.text(plain('CTB_PRIVACY_NOTICE_VERSION')),
      ACCESS_TEAM_DOMAIN: bindings.text(plain('CTB_ACCESS_TEAM_DOMAIN')),
      ACCESS_AUD: bindings.text(plain('CTB_ACCESS_AUD')),
      ADMIN_ALLOWED_EMAILS: bindings.text(plain('CTB_ADMIN_ALLOWED_EMAILS')),
      MARKETING_CONSENT_ACTIVE: bindings.text(enableMarketingConsent ? 'true' : 'false'),
      MARKETING_CONSENT_VERSION: bindings.text(plain('CTB_MARKETING_CONSENT_VERSION')),
      BOOKING_EMAIL_FROM: bindings.text(bookingEmailFrom),
      BOOKING_EMAIL_REPLY_TO: bindings.text(plain('CTB_BOOKING_EMAIL_REPLY_TO') || 'info@cappadociatourbooking.com'),
      // An undeclared secret is not available to runtime; the API fails closed.
      // Cloudflare requires the secret at deploy time whenever this is enabled.
      ...(enableEnquiries ? { TURNSTILE_SECRET: bindings.secret() } : {}),
      // At least 32 random characters; never stored in source control.
      ...(enableMarketingLinks ? { MARKETING_LINK_SECRET: bindings.secret() } : {}),
      // Can only send from the configured address; recipients are guests.
      ...(enableBookingEmail
        ? { BOOKING_EMAIL: bindings.sendEmail({ allowedSenderAddresses: [bookingEmailFrom] }) }
        : {}),
    },
  }),
});
