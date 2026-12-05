export type AccessSettings = {
  teamDomain?: unknown;
  audience?: unknown;
  allowEmails?: unknown;
  fetcher?: (input: string) => Promise<Response>;
  nowSeconds?: number;
};
export type VerifiedAccessUser = {email: string; sub?: string};
export function verifyAccessJwt(jwt: string | null | undefined, settings?: AccessSettings): Promise<VerifiedAccessUser | null>;
export function accessSettings(config: Record<string, unknown>): {teamDomain: unknown; audience: unknown; allowEmails: unknown};
