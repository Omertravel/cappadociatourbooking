import {env} from 'cloudflare:workers';
import {enquiryIsEnabled,marketingConsentIsEnabled} from '../../../../lib/enquiries.mjs';
export async function GET(){
  const cfg=env as unknown as Record<string,unknown>;
  const enabled=enquiryIsEnabled(cfg);
  // Marketing checkboxes appear only when the server can record consent
  // against approved wording (see lib/marketing-consent.mjs).
  const marketing=enabled&&marketingConsentIsEnabled(cfg);
  return Response.json({
    enabled,
    siteKey:enabled?cfg.TURNSTILE_SITE_KEY:null,
    privacyUrl:enabled?cfg.PRIVACY_NOTICE_URL:null,
    marketingConsentEnabled:marketing,
    marketingConsentVersion:marketing?cfg.MARKETING_CONSENT_VERSION:null,
  },{headers:{'cache-control':'no-store'}});
}
