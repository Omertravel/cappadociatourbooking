
import {
  calculateIndicativeQuote,
  dateIsValidFuture,
  sanitizePlainText,
} from './pricing.mjs';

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
  // Pazarlama izinleri henuz bu fonksiyonda alinmaz.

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

  await config.DB.prepare(`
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
    )
    .run();

  return {
    reference,
    status: 'pending_review',
    paymentCaptured: false,
    priceConfirmed: false,
  };
}
