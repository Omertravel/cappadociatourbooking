// Records a marketing-consent WITHDRAWAL made by a verified administrator,
// e.g. when a customer asks by phone or e-mail to stop receiving offers.
//
// * Only opt_out can be recorded here. An administrator can never create
//   an opt-in: consent must come from the customer through the form.
// * Append-only: a new event row is inserted; nothing is updated or deleted.
// * Works even when marketing consent collection is switched off, because
//   a withdrawal must always be honoured.
// * The destination is taken from the stored enquiry, never from the client.

import {EnquiryError, LANGUAGES} from './enquiries.mjs';
import {MARKETING_CHANNELS} from './marketing-consent.mjs';
import {enquiryDestinations} from './consent-status.mjs';

export async function recordAdminWithdrawal({
  DB,
  enquiryId,
  channel,
  adminEmail,
  privacyVersion,
  now = new Date(),
}) {
  if (!Number.isSafeInteger(enquiryId) || enquiryId < 1) {
    throw new EnquiryError('Invalid reference', 400);
  }
  if (!MARKETING_CHANNELS.includes(channel)) {
    throw new EnquiryError('Invalid channel', 400);
  }
  if (typeof adminEmail !== 'string' || !adminEmail.trim()) {
    throw new EnquiryError('Administrator access required', 403);
  }

  let enquiry;
  try {
    enquiry = await DB.prepare(
      'SELECT id,reference,contact_email,contact_phone,locale FROM enquiries WHERE id=?'
    )
      .bind(enquiryId)
      .first();
  } catch {
    throw new EnquiryError('Could not load enquiry', 503);
  }
  if (!enquiry) throw new EnquiryError('Not found', 404);

  const destination = enquiryDestinations(enquiry)[channel];
  if (!destination) {
    throw new EnquiryError('No usable contact for this channel', 409);
  }

  const occurredAt = now.toISOString();
  const locale = LANGUAGES.includes(enquiry.locale) ? enquiry.locale : 'tr';

  try {
    const latest = await DB.prepare(
      'SELECT event_type FROM marketing_consent_events WHERE channel=? AND destination=? ORDER BY id DESC LIMIT 1'
    )
      .bind(channel, destination)
      .first();

    if (latest?.event_type === 'opt_out') {
      return {recorded: false, alreadyWithdrawn: true, channel, occurredAt: null};
    }

    await DB.prepare(`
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
        occurred_at,
        recorded_by
      )
      VALUES (?,?,?,?,?,?,?,?,?,?,?)
    `)
      .bind(
        enquiry.reference,
        channel,
        destination,
        'opt_out',
        null,
        null,
        typeof privacyVersion === 'string' && privacyVersion ? privacyVersion : null,
        locale,
        'admin_verified',
        occurredAt,
        adminEmail.trim().toLowerCase().slice(0, 160)
      )
      .run();
  } catch {
    // Includes "no such table" while migration 0002 is not applied.
    throw new EnquiryError('Consent records are not available', 503);
  }

  return {recorded: true, alreadyWithdrawn: false, channel, occurredAt};
}
