export const BOOKING_EMAIL_LOCALES: readonly ['tr', 'en', 'ru'];
export function escapeHtml(value: unknown): string;
export function formatTravelDate(isoDate: unknown, locale: unknown): string;
export function buildBookingConfirmationEmail(options: {
  locale: unknown;
  reference: unknown;
  name: unknown;
  tourTitle: unknown;
  travelDate: unknown;
  adults: unknown;
}): {subject: string; text: string; html: string; locale: 'tr' | 'en' | 'ru'};
