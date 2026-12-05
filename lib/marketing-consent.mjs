// Marketing consent wording and helpers shared by the enquiry form and the API.
//
// The wording below is the single source of truth: the server records the
// version AND a SHA-256 of the exact text shown, so the git history of this
// file is the archive of every consent text that was ever offered.
//
// RULES
// * Never edit the text of a version that has been used in production.
//   Add a new version instead and point MARKETING_CONSENT_VERSION at it.
// * Versions ending in "-draft" are not legally approved. They may be used for
//   local tests only; marketingConsentConfigured() refuses them unless the
//   operator explicitly allows drafts (never in production).

export const MARKETING_CHANNELS = Object.freeze(['email', 'sms', 'whatsapp']);
export const CONSENT_LOCALES = Object.freeze(['tr', 'en', 'ru']);

const deepFreeze = (value) => {
  for (const inner of Object.values(value)) {
    if (inner && typeof inner === 'object') deepFreeze(inner);
  }
  return Object.freeze(value);
};

export const MARKETING_CONSENT_TEXTS = deepFreeze({
  '2026-12-v1-draft': {
    tr: {
      email:
        'E-posta üzerinden kampanya, indirim kuponu ve bana özel tur teklifleri almak istiyorum.',
      sms:
        'SMS üzerinden kampanya, indirim kuponu ve özel teklifler almak istiyorum.',
      whatsapp:
        'WhatsApp üzerinden kampanya, indirim kuponu ve özel teklifler almak istiyorum.',
    },
    en: {
      email:
        'I would like to receive campaigns, discount codes and personalized travel offers by email.',
      sms:
        'I would like to receive campaigns, discount codes and special offers by SMS.',
      whatsapp:
        'I would like to receive campaigns, discount codes and special offers through WhatsApp.',
    },
    ru: {
      email:
        'Я хочу получать акции, промокоды и персональные предложения по электронной почте.',
      sms:
        'Я хочу получать акции, промокоды и специальные предложения по SMS.',
      whatsapp:
        'Я хочу получать акции, промокоды и специальные предложения через WhatsApp.',
    },
  },
});

export function isKnownConsentVersion(version) {
  return (
    typeof version === 'string' &&
    Object.prototype.hasOwnProperty.call(MARKETING_CONSENT_TEXTS, version)
  );
}

export function isDraftConsentVersion(version) {
  return typeof version === 'string' && version.endsWith('-draft');
}

/** Exact wording for a version/locale/channel, or null if it does not exist. */
export function getConsentText(version, locale, channel) {
  if (!isKnownConsentVersion(version)) return null;
  if (!CONSENT_LOCALES.includes(locale)) return null;
  if (!MARKETING_CHANNELS.includes(channel)) return null;
  const text = MARKETING_CONSENT_TEXTS[version][locale][channel];
  return typeof text === 'string' && text.length > 0 ? text : null;
}

/**
 * True only when the operator has switched marketing consent on and the
 * configured version exists in this file. Draft wording is refused unless
 * MARKETING_CONSENT_ALLOW_DRAFT === 'true' (local testing only).
 * This does NOT check that the enquiry form itself is enabled; callers must
 * also require enquiryIsEnabled().
 */
export function marketingConsentConfigured(config) {
  if (!config || config.MARKETING_CONSENT_ACTIVE !== 'true') return false;
  const version = config.MARKETING_CONSENT_VERSION;
  if (!isKnownConsentVersion(version)) return false;
  if (
    isDraftConsentVersion(version) &&
    config.MARKETING_CONSENT_ALLOW_DRAFT !== 'true'
  ) {
    return false;
  }
  return true;
}

/** Lower-case, trimmed e-mail address, or null if it is not usable. */
export function normalizeMarketingEmail(value) {
  if (typeof value !== 'string') return null;
  const email = value.trim().toLowerCase();
  if (email.length < 6 || email.length > 160) return null;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email : null;
}

/**
 * E.164 phone number (+ and 8-15 digits), or null.
 * An international prefix is required ("+90..." or "0090..."): a local
 * number such as "0537..." is ambiguous across countries and is refused.
 */
export function normalizeMarketingPhone(value) {
  if (typeof value !== 'string') return null;
  const compact = value.trim().replace(/[\s().-]/g, '');
  let digits;
  if (compact.startsWith('+')) digits = compact.slice(1);
  else if (compact.startsWith('00')) digits = compact.slice(2);
  else return null;
  if (!/^[1-9]\d{7,14}$/.test(digits)) return null;
  return `+${digits}`;
}

/** Lower-case hex SHA-256 of a string (Unicode NFC, UTF-8). Workers + Node 20+. */
export async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(String(text).normalize('NFC'));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, '0')
  ).join('');
}

/** SHA-256 of the exact wording, or null if the wording does not exist. */
export async function consentTextHash(version, locale, channel) {
  const text = getConsentText(version, locale, channel);
  return text === null ? null : sha256Hex(text);
}
