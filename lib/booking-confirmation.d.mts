export type BookingEmailState = 'sending' | 'sent' | 'failed' | 'no_email';
export type BookingStatus = {state: BookingEmailState; at: string; by: string; sentAt: string | null; attempts: number};
export const RETRY_AFTER_MS: number;
export const DEFAULT_REPLY_TO: string;
export function bookingEmailAddressIsValid(value: unknown): boolean;
export function bookingEmailIsConfigured(config: unknown): boolean;
export function confirmBooking(options: {
  DB: unknown;
  mailer: unknown;
  from: unknown;
  replyTo?: unknown;
  enquiryId: number;
  adminEmail: unknown;
  getTourTitle?: (slug: string, locale: string) => string | undefined;
  now?: Date;
}): Promise<{state: BookingEmailState; sent: boolean; alreadyConfirmed: boolean}>;
export function attachBookingStatus<T extends Record<string, unknown>>(
  DB: unknown,
  enquiries: T[]
): Promise<{available: boolean; enquiries: Array<T & {booking: BookingStatus | null}>}>;
