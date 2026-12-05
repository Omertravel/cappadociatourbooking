// Signed one-click unsubscribe links for marketing messages.
//
// A link carries the channel and destination, signed with HMAC-SHA256 using
// the MARKETING_LINK_SECRET Workers secret, so nobody can unsubscribe someone
// else by guessing and the server never has to look up who the link is for.
// Links do not expire: an unsubscribe link in an old message must keep working.
//
// Token format: v1.<base64url(JSON {c,d})>.<base64url(HMAC)>

import {MARKETING_CHANNELS, normalizeMarketingEmail, normalizeMarketingPhone} from './marketing-consent.mjs';

const MIN_SECRET_LENGTH = 32;
const MAX_TOKEN_LENGTH = 1024;

export function marketingLinkSecretIsValid(secret) {
  return typeof secret === 'string' && secret.length >= MIN_SECRET_LENGTH;
}

const toBase64Url = (bytes) => {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const fromBase64Url = (text) => {
  if (typeof text !== 'string' || !/^[A-Za-z0-9_-]+$/.test(text)) return null;
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/');
  try {
    return Uint8Array.from(atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4)), (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
};

const hmacKey = (secret) =>
  crypto.subtle.importKey('raw', new TextEncoder().encode(secret), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign', 'verify']);

function normalizeDestination(channel, destination) {
  if (channel === 'email') return normalizeMarketingEmail(destination);
  if (channel === 'sms' || channel === 'whatsapp') return normalizeMarketingPhone(destination);
  return null;
}

/** Signed token for one channel/destination. Throws on bad input or weak secret. */
export async function createUnsubscribeToken(secret, {channel, destination}) {
  if (!marketingLinkSecretIsValid(secret)) throw new Error('MARKETING_LINK_SECRET is missing or too short');
  if (!MARKETING_CHANNELS.includes(channel)) throw new Error('Invalid channel');
  const normalized = normalizeDestination(channel, destination);
  if (!normalized) throw new Error('Invalid destination');
  const payload = toBase64Url(new TextEncoder().encode(JSON.stringify({c: channel, d: normalized})));
  const signed = `v1.${payload}`;
  const signature = new Uint8Array(await crypto.subtle.sign('HMAC', await hmacKey(secret), new TextEncoder().encode(signed)));
  return `${signed}.${toBase64Url(signature)}`;
}

/** {channel, destination} for a genuine token, otherwise null. Never throws. */
export async function verifyUnsubscribeToken(secret, token) {
  try {
    if (!marketingLinkSecretIsValid(secret)) return null;
    if (typeof token !== 'string' || token.length > MAX_TOKEN_LENGTH) return null;
    const parts = token.split('.');
    if (parts.length !== 3 || parts[0] !== 'v1') return null;
    const signature = fromBase64Url(parts[2]);
    const payloadBytes = fromBase64Url(parts[1]);
    if (!signature || !payloadBytes) return null;
    const valid = await crypto.subtle.verify(
      'HMAC',
      await hmacKey(secret),
      signature,
      new TextEncoder().encode(`${parts[0]}.${parts[1]}`)
    );
    if (!valid) return null;
    const payload = JSON.parse(new TextDecoder().decode(payloadBytes));
    if (!payload || !MARKETING_CHANNELS.includes(payload.c)) return null;
    const destination = normalizeDestination(payload.c, payload.d);
    if (!destination || destination !== payload.d) return null;
    return {channel: payload.c, destination};
  } catch {
    return null;
  }
}

/** Customer-facing hint that does not reveal the full address or number. */
export function maskDestination(channel, destination) {
  if (typeof destination !== 'string') return '';
  if (channel === 'email') {
    const [user, domain] = destination.split('@');
    if (!user || !domain) return '';
    return `${user[0]}${'*'.repeat(Math.max(2, Math.min(user.length - 1, 6)))}@${domain}`;
  }
  if (destination.length < 6) return '';
  return `${destination.slice(0, 3)}${'*'.repeat(destination.length - 5)}${destination.slice(-2)}`;
}

/** Page link (for e-mail bodies) and one-click URL (for List-Unsubscribe). */
export function unsubscribeUrls(siteOrigin, token) {
  const origin = new URL(siteOrigin).origin;
  const t = encodeURIComponent(token);
  return {
    page: `${origin}/unsubscribe?t=${t}`,
    oneClick: `${origin}/api/marketing/unsubscribe?t=${t}`,
  };
}
