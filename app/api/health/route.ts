/** Public health signal without customer data, internal secrets or DB queries. */
import { env } from 'cloudflare:workers';
import { enquiryIsEnabled } from '../../../lib/enquiries.mjs';
export async function GET() {
  const active = enquiryIsEnabled(env as unknown as Record<string, unknown>);
  return Response.json(
    { service: 'cappadociatourbooking', status: 'ok', enquiryIntake: active ? 'configured' : 'disabled', payment: 'disabled' },
    { status: 200, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } }
  );
}
