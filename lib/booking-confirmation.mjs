// Booking confirmation by an administrator, with ONE transactional e-mail.
//
// * Only a verified administrator can confirm (checked by the route).
// * The recipient, name, tour and date come from the stored enquiry, never
//   from the client.
// * A booking is confirmed once (UNIQUE enquiry_reference). The e-mail is
//   sent at most once: a send is "claimed" in the database first, so two
//   clicks or two administrators cannot both send it. Only a failed send,
//   or one left unfinished for longer than RETRY_AFTER_MS, can be retried.
// * The `enquiries` table is never modified here.

import {EnquiryError} from './enquiries.mjs';
import {buildBookingConfirmationEmail} from './booking-email.mjs';

export const RETRY_AFTER_MS = 10 * 60 * 1000;
export const DEFAULT_REPLY_TO = 'info@cappadociatourbooking.com';

const EMAIL_RE = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;

export function bookingEmailAddressIsValid(value) {
  return typeof value === 'string' && value.length <= 160 && EMAIL_RE.test(value);
}

/** Booking e-mail is usable only with a binding and a valid sender address. */
export function bookingEmailIsConfigured(config) {
  return Boolean(
    config &&
      config.BOOKING_EMAIL &&
      typeof config.BOOKING_EMAIL.send === 'function' &&
      bookingEmailAddressIsValid(config.BOOKING_EMAIL_FROM)
  );
}

const changesOf = (result) => Number(result?.meta?.changes ?? result?.changes ?? 0);

const shortError = (error) =>
  String(error instanceof Error ? error.message : error || 'unknown error')
    .replace(/[\r\n]+/g, ' ')
    .slice(0, 300) || 'unknown error';

async function readConfirmation(DB, reference) {
  return DB.prepare(
    'SELECT enquiry_reference,confirmed_at,confirmed_by,recipient,email_status,email_attempts,email_sent_at,updated_at FROM booking_confirmations WHERE enquiry_reference=?'
  )
    .bind(reference)
    .first();
}

/**
 * Confirms the booking for one enquiry and sends the confirmation e-mail.
 *
 * @returns {Promise<{state:'sent'|'failed'|'sending'|'no_email', sent:boolean, alreadyConfirmed:boolean}>}
 */
export async function confirmBooking({
  DB,
  mailer,
  from,
  replyTo = DEFAULT_REPLY_TO,
  enquiryId,
  adminEmail,
  getTourTitle = () => '',
  now = new Date(),
}) {
  if (!Number.isSafeInteger(enquiryId) || enquiryId < 1) {
    throw new EnquiryError('Invalid reference', 400);
  }
  if (typeof adminEmail !== 'string' || !adminEmail.trim()) {
    throw new EnquiryError('Administrator access required', 403);
  }
  if (!DB || !mailer || typeof mailer.send !== 'function' || !bookingEmailAddressIsValid(from)) {
    throw new EnquiryError('Booking e-mail is not configured', 503);
  }

  let enquiry;
  try {
    enquiry = await DB.prepare(
      'SELECT id,reference,tour_slug,travel_date,adults,name,contact_email,locale FROM enquiries WHERE id=?'
    )
      .bind(enquiryId)
      .first();
  } catch {
    throw new EnquiryError('Could not load enquiry', 503);
  }
  if (!enquiry) throw new EnquiryError('Not found', 404);

  const email = String(enquiry.contact_email || '').trim().toLowerCase();
  const recipient = bookingEmailAddressIsValid(email) ? email : null;
  const nowIso = now.toISOString();
  const staleBefore = new Date(now.getTime() - RETRY_AFTER_MS).toISOString();
  const confirmedBy = adminEmail.trim().toLowerCase().slice(0, 160);

  // 1. Claim the confirmation (and the right to send) atomically.
  let claimed;
  try {
    const result = recipient
      ? await DB.prepare(
          `INSERT INTO booking_confirmations
             (enquiry_reference,confirmed_at,confirmed_by,recipient,email_status,email_attempts,updated_at)
           VALUES (?,?,?,?,'sending',1,?)
           ON CONFLICT(enquiry_reference) DO UPDATE SET
             email_status='sending',
             email_attempts=booking_confirmations.email_attempts+1,
             recipient=excluded.recipient,
             email_error=NULL,
             updated_at=excluded.updated_at
           WHERE booking_confirmations.email_status='failed'
              OR (booking_confirmations.email_status='sending' AND booking_confirmations.updated_at<?)`
        )
          .bind(enquiry.reference, nowIso, confirmedBy, recipient, nowIso, staleBefore)
          .run()
      : await DB.prepare(
          `INSERT INTO booking_confirmations
             (enquiry_reference,confirmed_at,confirmed_by,recipient,email_status,email_attempts,updated_at)
           VALUES (?,?,?,NULL,'no_email',0,?)
           ON CONFLICT(enquiry_reference) DO NOTHING`
        )
          .bind(enquiry.reference, nowIso, confirmedBy, nowIso)
          .run();
    claimed = changesOf(result) === 1;
  } catch {
    throw new EnquiryError('Booking records are not available', 503);
  }

  if (!claimed) {
    let row;
    try {
      row = await readConfirmation(DB, enquiry.reference);
    } catch {
      throw new EnquiryError('Booking records are not available', 503);
    }
    if (row?.email_status === 'sending') {
      throw new EnquiryError('The confirmation e-mail is already being sent. Try again in a few minutes.', 409);
    }
    return {
      state: row?.email_status || 'sent',
      sent: false,
      alreadyConfirmed: true,
    };
  }

  if (!recipient) {
    return {state: 'no_email', sent: false, alreadyConfirmed: false};
  }

  // 2. Send the single transactional e-mail.
  const message = buildBookingConfirmationEmail({
    locale: enquiry.locale,
    reference: enquiry.reference,
    name: enquiry.name,
    tourTitle: getTourTitle(enquiry.tour_slug, enquiry.locale) || enquiry.tour_slug,
    travelDate: enquiry.travel_date,
    adults: enquiry.adults,
  });

  let messageId = null;
  try {
    const sent = await mailer.send({
      from: {name: 'Cappadocia Tour Booking', email: from},
      to: recipient,
      replyTo: bookingEmailAddressIsValid(replyTo) ? replyTo : DEFAULT_REPLY_TO,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });
    messageId = typeof sent?.messageId === 'string' ? sent.messageId.slice(0, 300) : null;
  } catch (error) {
    try {
      await DB.prepare(
        `UPDATE booking_confirmations SET email_status='failed',email_error=?,updated_at=?
         WHERE enquiry_reference=? AND email_status='sending'`
      )
        .bind(shortError(error), new Date().toISOString(), enquiry.reference)
        .run();
    } catch {
      // The claim expires after RETRY_AFTER_MS and can then be retried.
    }
    throw new EnquiryError('The confirmation e-mail could not be sent. You can try again.', 502);
  }

  // 3. Record the delivery. If this write fails the e-mail was still sent;
  //    the row stays "sending" and cannot be resent for RETRY_AFTER_MS.
  const sentAt = new Date().toISOString();
  try {
    await DB.prepare(
      `UPDATE booking_confirmations SET email_status='sent',email_message_id=?,email_sent_at=?,email_error=NULL,updated_at=?
       WHERE enquiry_reference=? AND email_status='sending'`
    )
      .bind(messageId, sentAt, sentAt, enquiry.reference)
      .run();
  } catch {
    // Reported below as sent; the e-mail service accepted the message.
  }

  return {state: 'sent', sent: true, alreadyConfirmed: false};
}

/**
 * Adds `booking` ({state, at, by, sentAt, attempts} or null) to each enquiry.
 * Read-only. Never fails the list: if migration 0003 is missing it returns
 * {available:false} and booking:null for every row.
 */
export async function attachBookingStatus(DB, enquiries) {
  const list = Array.isArray(enquiries) ? enquiries : [];
  const refs = [...new Set(list.map((e) => e && e.reference).filter(Boolean))];
  const byRef = new Map();
  try {
    for (let i = 0; i < refs.length; i += 90) {
      const chunk = refs.slice(i, i + 90);
      const rows = await DB.prepare(
        `SELECT enquiry_reference,confirmed_at,confirmed_by,email_status,email_attempts,email_sent_at
         FROM booking_confirmations WHERE enquiry_reference IN (${chunk.map(() => '?').join(',')})`
      )
        .bind(...chunk)
        .all();
      for (const row of rows?.results || []) byRef.set(row.enquiry_reference, row);
    }
  } catch {
    return {available: false, enquiries: list.map((e) => ({...e, booking: null}))};
  }
  return {
    available: true,
    enquiries: list.map((e) => {
      const row = byRef.get(e.reference);
      return {
        ...e,
        booking: row
          ? {
              state: row.email_status,
              at: row.confirmed_at,
              by: row.confirmed_by,
              sentAt: row.email_sent_at || null,
              attempts: Number(row.email_attempts || 0),
            }
          : null,
      };
    }),
  };
}
