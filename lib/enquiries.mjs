
import {
  calculateIndicativeQuote,
  dateIsValidFuture,
  sanitizePlainText,
} from './pricing.mjs';
import {
  MARKETING_CHANNELS,
  consentTextHash,
  marketingConsentConfigured,
  normalizeMarketingEmail,
  normalizeMarketingPhone,
} from './marketing-consent.mjs';
import {marketingLinkSecretIsValid} from './marketing-links.mjs';

export const ENQUIRY_STATUSES = Object.freeze([
  'pending_review',
  'contacted',
  'quoted',
  'closed',
]);

export const LANGUAGES = Object.freeze(['tr', 'en', 'ru']);

export class EnquiryError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = 'EnquiryError';
    this.status = status;
  }
}

function check(condition, message) {
  if (!condition) throw new EnquiryError(message);
}

export function validateEnquiry(input, getCatalogItem, now = new Date()) {
  check(
    input && typeof input === 'object' && !Array.isArray(input),
    'Invalid submission'
  );

  check(!input.website, 'Invalid submission');

  const slug = sanitizePlainText(input.slug, 120);
  const tour = getCatalogItem(slug);

  check(Boolean(tour), 'Unknown tour');

  check(
    Number.isInteger(input.adults) &&
      input.adults >= 1 &&
      input.adults <= 8,
    'Guest count must be 1 to 8'
  );

  const adults = input.adults;

  const travelDate = sanitizePlainText(input.travelDate, 10);
  check(
    dateIsValidFuture(travelDate, now),
    'Choose a valid travel date'
  );

  const name = sanitizePlainText(input.name, 140);
  check(name.length >= 2, 'Please enter your name');

  const email = sanitizePlainText(input.email, 160).toLowerCase();
  const phone = sanitizePlainText(input.phone, 30);

  check(
    Boolean(email || phone),
    'Email or telephone is required'
  );

  check(
    !email || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email),
    'Invalid email address'
  );

  check(
    !phone || /^\+?[\d()\s-]{7,30}$/.test(phone),
    'Invalid phone number'
  );

  // KVKK aydinlatmasi ile pazarlama izni ayri yonetilir.
  // Genel bir "consent" onayi teklif icin zorunlu degildir.
  // Pazarlama izinleri validateMarketingConsent() ile ayrica dogrulanir.

  const notes = sanitizePlainText(input.notes, 600);

  const locale = LANGUAGES.includes(input.locale)
    ? input.locale
    : 'tr';

  const hasTiers =
    tour.status === 'draft_requires_confirmation';

  let tier = null;
  let singleRooms = null;
  let indicativeTotalUSD = null;

  if (hasTiers) {
    tier = sanitizePlainText(input.tier, 30);

    check(
      ['economic', 'comfort', 'high'].includes(tier),
      'Invalid accommodation class'
    );

    const singles =
      input.singleRooms == null ? null : input.singleRooms;

    check(
      singles === null || Number.isInteger(singles),
      'Invalid room selection'
    );

    if (adults === 1) {
      check(
        singles === null || singles === 1,
        'Single guest requires a single room'
      );
    }

    if (adults === 2) {
      check(
        singles === null || singles === 0 || singles === 2,
        'Choose shared room or two single rooms'
      );
    }

    if (adults > 2) {
      check(
        singles === null,
        'Rooming requires manual confirmation'
      );
    }

    const estimate = calculateIndicativeQuote(
      tour,
      tier,
      adults,
      singles
    );

    indicativeTotalUSD = estimate.totalUSD;
    singleRooms = estimate.singleRooms ?? null;
  } else {
    check(
      !input.tier && input.singleRooms == null,
      'This tour has no confirmed room tariff'
    );
  }

  return {
    tourSlug: tour.slug,
    kind: hasTiers ? 'pdf_package' : 'research_reference',
    tier,
    adults,
    singleRooms,
    travelDate,
    name,
    email: email || null,
    phone: phone || null,
    notes,
    locale,
    indicativeTotalUSD,
  };
}

export function enquiryIsEnabled(config) {
  return (
    config.ENQUIRY_ACTIVE === 'true' &&
    Boolean(config.DB) &&
    Boolean(
      config.TURNSTILE_SITE_KEY &&
      config.TURNSTILE_SECRET
    ) &&
    Boolean(
      config.PRIVACY_NOTICE_VERSION &&
      config.PRIVACY_NOTICE_URL
    )
  );
}

/**
 * Marketing checkboxes may only be shown when the enquiry form itself is
 * enabled AND approved consent wording is configured. Fail-closed.
 */
export function marketingConsentIsEnabled(config) {
  // No opt-in may be collected unless customers can also unsubscribe
  // through a signed link (lib/marketing-links.mjs).
  return (
    enquiryIsEnabled(config) &&
    marketingConsentConfigured(config) &&
    marketingLinkSecretIsValid(config.MARKETING_LINK_SECRET)
  );
}

const MARKETING_RELOAD_MESSAGE =
  'Marketing preferences have changed. Please reload the page and try again.';

/**
 * Validates the optional marketing preferences of an enquiry.
 * Returns the channels to record as opt_in, each with its normalized
 * destination. Nothing is ever assumed: only a literal `true` is consent.
 * Throws instead of silently dropping a choice the customer made.
 */
export function validateMarketingConsent(raw, form, config) {
  if (raw === undefined || raw === null) return [];

  check(
    typeof raw === 'object' && !Array.isArray(raw),
    'Invalid marketing preferences'
  );

  for (const channel of MARKETING_CHANNELS) {
    check(
      raw[channel] === undefined || typeof raw[channel] === 'boolean',
      'Invalid marketing preferences'
    );
  }

  const selected = MARKETING_CHANNELS.filter(
    (channel) => raw[channel] === true
  );

  if (selected.length === 0) return [];

  // The customer ticked a box, but the server cannot (or no longer can)
  // record it against the wording they saw: refuse rather than lose it.
  if (
    !marketingConsentIsEnabled(config) ||
    raw.version !== config.MARKETING_CONSENT_VERSION
  ) {
    throw new EnquiryError(MARKETING_RELOAD_MESSAGE, 409);
  }

  return selected.map((channel) => {
    if (channel === 'email') {
      const destination = normalizeMarketingEmail(form.email || '');
      check(
        Boolean(destination),
        'Enter an email address to receive offers by email'
      );
      return {channel, destination};
    }

    const destination = normalizeMarketingPhone(form.phone || '');
    check(
      Boolean(destination),
      'Enter your phone number with country code (e.g. +90) to receive offers by SMS or WhatsApp'
    );
    return {channel, destination};
  });
}

export async function verifyTurnstileToken(
  token,
  secret,
  ip,
  fetcher = fetch
) {
  if (
    typeof token !== 'string' ||
    token.length < 10 ||
    token.length > 2048
  ) {
    return false;
  }

  if (!secret) return false;

  const form = new URLSearchParams({
    secret,
    response: token,
  });

  if (ip && typeof ip === 'string') {
    form.set('remoteip', ip);
  }

  try {
    const response = await fetcher(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        body: form,
      }
    );

    if (!response.ok) return false;

    const result = await response.json();

    return result.success === true;
  } catch {
    return false;
  }
}

export async function createEnquiry({
  input,
  config,
  getCatalogItem,
  verifyCaptcha,
  now = new Date(),
}) {
  if (!enquiryIsEnabled(config)) {
    throw new EnquiryError(
      'Enquiry form is not yet available; use WhatsApp.',
      503
    );
  }

  const form = validateEnquiry(
    input,
    getCatalogItem,
    now
  );

  // Validated before the CAPTCHA so a correctable input error does not
  // consume the customer's Turnstile token.
  const marketing = validateMarketingConsent(
    input.marketingConsent,
    form,
    config
  );

  if (
    !(await verifyCaptcha(
      input.turnstileToken,
      config.TURNSTILE_SECRET
    ))
  ) {
    throw new EnquiryError(
      'Security verification failed',
      403
    );
  }

  const reference =
    `CTB-${now.toISOString().slice(0, 10).replaceAll('-', '')}-` +
    crypto.randomUUID().slice(0, 8).toUpperCase();

  const createdAt = now.toISOString();

  const consentVersion = config.MARKETING_CONSENT_VERSION;
  const consentEvents = [];

  for (const {channel, destination} of marketing) {
    const textHash = await consentTextHash(
      consentVersion,
      form.locale,
      channel
    );
    // Wording missing for this locale: never record consent without proof.
    if (!textHash) throw new EnquiryError(MARKETING_RELOAD_MESSAGE, 409);
    consentEvents.push({channel, destination, textHash});
  }

  const enquiryStatement = config.DB.prepare(`
    INSERT INTO enquiries (
      reference,
      product_kind,
      tour_slug,
      hotel_tier,
      adults,
      single_rooms,
      travel_date,
      name,
      contact_email,
      contact_phone,
      notes,
      indicative_total_usd,
      locale,
      privacy_version,
      status,
      created_at,
      updated_at
    )
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `)
    .bind(
      reference,
      form.kind,
      form.tourSlug,
      form.tier,
      form.adults,
      form.singleRooms,
      form.travelDate,
      form.name,
      form.email,
      form.phone,
      form.notes,
      form.indicativeTotalUSD,
      form.locale,
      config.PRIVACY_NOTICE_VERSION,
      'pending_review',
      createdAt,
      createdAt
    );

  const consentStatements = consentEvents.map((event) =>
    config.DB.prepare(`
      INSERT INTO marketing_consent_events (
        enquiry_reference,
        channel,
        destination,
        event_type,
        consent_version,
        consent_text_sha256,
        privacy_version,
        locale,
        source,
        occurred_at
      )
      VALUES (?,?,?,?,?,?,?,?,?,?)
    `).bind(
      reference,
      event.channel,
      event.destination,
      'opt_in',
      consentVersion,
      event.textHash,
      config.PRIVACY_NOTICE_VERSION,
      form.locale,
      'enquiry_form',
      createdAt
    )
  );

  try {
    if (consentStatements.length === 0) {
      await enquiryStatement.run();
    } else {
      // D1 batch runs as one transaction: the enquiry and its consent
      // evidence are saved together, or neither is saved.
      await config.DB.batch([enquiryStatement, ...consentStatements]);
    }
  } catch {
    throw new EnquiryError(
      'Enquiry could not be saved; please use WhatsApp.',
      503
    );
  }

  return {
    reference,
    status: 'pending_review',
    paymentCaptured: false,
    priceConfirmed: false,
    marketingConsent: consentEvents.map((event) => event.channel),
  };
}
