import type {MarketingChannel} from './marketing-consent.mjs';
export function marketingLinkSecretIsValid(secret: unknown): boolean;
export function createUnsubscribeToken(secret: unknown, target: {channel: MarketingChannel; destination: string}): Promise<string>;
export function verifyUnsubscribeToken(secret: unknown, token: unknown): Promise<{channel: MarketingChannel; destination: string} | null>;
export function maskDestination(channel: unknown, destination: unknown): string;
export function unsubscribeUrls(siteOrigin: string, token: string): {page: string; oneClick: string};
