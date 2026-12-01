import {env} from 'cloudflare:workers';
import {enquiryIsEnabled} from '../../../../lib/enquiries.mjs';
export async function GET(){
  const cfg=env as unknown as Record<string,unknown>;
  const enabled=enquiryIsEnabled(cfg);
  return Response.json({enabled,siteKey:enabled?cfg.TURNSTILE_SITE_KEY:null,privacyUrl:enabled?cfg.PRIVACY_NOTICE_URL:null},
    {headers:{'cache-control':'no-store'}});
}
