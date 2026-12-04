import type {MarketingChannel} from './marketing-consent.mjs';
export type ConsentState = 'opt_in' | 'opt_out' | 'none' | 'no_contact';
export type ChannelStatus = {state: ConsentState; at: string | null; version: string | null; source: string | null; by: string | null};
export type MarketingStatus = Record<MarketingChannel, ChannelStatus>;
export function enquiryDestinations(enquiry: unknown): Record<MarketingChannel, string | null>;
export function latestEvents(rows: Array<Record<string, unknown>>): Map<string, Record<string, unknown>>;
export function statusForEnquiry(enquiry: unknown, latest: Map<string, Record<string, unknown>>): MarketingStatus;
export function attachMarketingStatus<T extends Record<string, unknown>>(
  DB: {prepare(sql: string): {bind(...values: unknown[]): {all(): Promise<{results?: unknown[]}>}; all(): Promise<{results?: unknown[]}>}},
  enquiries: T[]
): Promise<{available: boolean; enquiries: Array<T & {marketing: MarketingStatus | null}>}>;
