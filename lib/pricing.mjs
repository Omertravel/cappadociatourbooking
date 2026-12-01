/**
 * PDF-source indicative price calculator, NOT a bookable fare.
 * The source defines base rate per person sharing a room and a single-room supplement.
 * For 3+ travellers, rooming configurations are not specified: no fabricated total.
 */
export function calculateIndicativeQuote(tour, tier, adults, singleRooms = null) {
  if (!tour || !tour.tiers || !Object.hasOwn(tour.tiers, tier)) throw new Error('Invalid tour/tier');
  if (!Number.isInteger(adults) || adults < 1 || adults > 8) throw new Error('Adults must be 1..8');
  const option = tour.tiers[tier];
  if (!Number.isInteger(option.perPersonUSD) || !Number.isInteger(option.singleSupplementUSD)) throw new Error('Invalid source prices');
  if (singleRooms !== null && (!Number.isInteger(singleRooms) || singleRooms < 0 || singleRooms > adults)) throw new Error('Invalid single-room count');
  const perPersonUSD = option.perPersonUSD;
  const singleSupplementUSD = option.singleSupplementUSD;
  if (adults > 2) {
    return { perPersonUSD, singleSupplementUSD, adults, tier, totalUSD: null, quoteOnly: true, basis: 'Rooming arrangement and availability require manual confirmation.' };
  }
  const singles = singleRooms ?? (adults === 1 ? 1 : 0);
  if (adults === 1 && singles !== 1) throw new Error('One adult requires a single supplement in this source price model');
  const totalUSD = adults * perPersonUSD + singles * singleSupplementUSD;
  return { perPersonUSD, singleSupplementUSD, adults, singleRooms: singles, tier, totalUSD, quoteOnly: true, basis: 'Indicative PDF catalogue quote only; not a confirmed or payable fare.' };
}

export function dateIsValidFuture(dateStr, today = new Date()) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const date = new Date(dateStr + 'T00:00:00.000Z');
  if (Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== dateStr) return false;
  const current = new Date(Date.UTC(today.getUTCFullYear(),today.getUTCMonth(), today.getUTCDate()));
  return date >= current;
}

export function sanitizePlainText(value, max = 160) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0,max);
}
