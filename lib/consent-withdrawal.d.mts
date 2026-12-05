export type WithdrawalResult = {recorded: boolean; alreadyWithdrawn: boolean; channel: string; occurredAt: string | null};
export function recordAdminWithdrawal(options: {
  DB: unknown;
  enquiryId: number;
  channel: unknown;
  adminEmail: unknown;
  privacyVersion?: unknown;
  now?: Date;
}): Promise<WithdrawalResult>;
export function recordSelfServiceOptOut(options: {
  DB: unknown;
  channel: unknown;
  destination: unknown;
  locale?: unknown;
  privacyVersion?: unknown;
  now?: Date;
}): Promise<WithdrawalResult>;
