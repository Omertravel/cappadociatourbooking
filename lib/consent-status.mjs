// Current marketing-consent state for the contacts of admin enquiry rows.
//
// The state of a contact/channel is its LATEST event (highest id), whatever
// enquiry or source produced it: a withdrawal made later, from another
// enquiry or the preference centre, always wins over an older opt-in.
//
// Read-only. If migration 0002 is not applied yet, the admin list still
// loads and reports `available: false` instead of failing.

import {
  MARKETING_CHANNELS,
  normalizeMarketingEmail,
  normalizeMarketingPhone,
} from './marketing-consent.mjs';

// D1 allows at most 100 bound parameters per query.
const CHUNK = 90;

/** Destinations an enquiry's contact details map to, per channel. */
export function enquiryDestinations(enquiry) {
  const email = normalizeMarketingEmail(enquiry?.contact_email ?? '');
  const phone = normalizeMarketingPhone(enquiry?.contact_phone ?? '');
  return {
    email: email || null,
    sms: phone || null,
    whatsapp: phone || null,
  };
}

/** Latest event per `${channel}|${destination}` from rows sorted in any order. */
export function latestEvents(rows) {
  const latest = new Map();
  for (const row of rows) {
    const key = `${row.channel}|${row.destination}`;
    const current = latest.get(key);
    if (!current || Number(row.id) > Number(current.id)) latest.set(key, row);
  }
  return latest;
}

/**
 * Status object for one enquiry:
 * { email|sms|whatsapp: {state:'opt_in'|'opt_out'|'none'|'no_contact', at, version, source, by} }
 */
export function statusForEnquiry(enquiry, latest) {
  const destinations = enquiryDestinations(enquiry);
  const status = {};
  for (const channel of MARKETING_CHANNELS) {
    const destination = destinations[channel];
    if (!destination) {
      status[channel] = {state: 'no_contact', at: null, version: null, source: null, by: null};
      continue;
    }
    const event = latest.get(`${channel}|${destination}`);
    status[channel] = event
      ? {
          state: event.event_type === 'opt_in' ? 'opt_in' : 'opt_out',
          at: event.occurred_at ?? null,
          version: event.consent_version ?? null,
          source: event.source ?? null,
          by: event.recorded_by ?? null,
        }
      : {state: 'none', at: null, version: null, source: null, by: null};
  }
  return status;
}

/**
 * Adds `marketing` to every enquiry. Returns {enquiries, available}.
 * On any database error (e.g. table missing) marketing is null and
 * available is false; the enquiries themselves are returned unchanged.
 */
export async function attachMarketingStatus(DB, enquiries) {
  const list = Array.isArray(enquiries) ? enquiries : [];
  const destinations = new Set();
  for (const enquiry of list) {
    for (const value of Object.values(enquiryDestinations(enquiry))) {
      if (value) destinations.add(value);
    }
  }

  try {
    const rows = [];
    const all = [...destinations];
    for (let i = 0; i < all.length; i += CHUNK) {
      const part = all.slice(i, i + CHUNK);
      const result = await DB.prepare(
        `SELECT id,channel,destination,event_type,consent_version,source,occurred_at,recorded_by
         FROM marketing_consent_events
         WHERE destination IN (${part.map(() => '?').join(',')})`
      )
        .bind(...part)
        .all();
      rows.push(...(result?.results || []));
    }
    if (all.length === 0) {
      // Still confirm the table exists so the panel can say so.
      await DB.prepare('SELECT 1 FROM marketing_consent_events LIMIT 1').all();
    }
    const latest = latestEvents(rows);
    return {
      available: true,
      enquiries: list.map((enquiry) => ({
        ...enquiry,
        marketing: statusForEnquiry(enquiry, latest),
      })),
    };
  } catch {
    return {
      available: false,
      enquiries: list.map((enquiry) => ({...enquiry, marketing: null})),
    };
  }
}
