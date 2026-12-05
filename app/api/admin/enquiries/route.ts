import {env} from 'cloudflare:workers';
import {verifyAccessJwt,accessSettings} from '../../../../lib/access-auth.mjs';
import {ENQUIRY_STATUSES} from '../../../../lib/enquiries.mjs';
import {attachMarketingStatus} from '../../../../lib/consent-status.mjs';
import {attachBookingStatus,bookingEmailIsConfigured} from '../../../../lib/booking-confirmation.mjs';

export async function GET(request:Request){
  const config=env as unknown as Record<string,any>;
  if (!config.DB) return Response.json({error:'Database not configured'}, {status:503});
  const verified=await verifyAccessJwt(request.headers.get('Cf-Access-Jwt-Assertion'),accessSettings(config));
  if (!verified) return Response.json({error:'Administrator access required'}, {status:403,headers:{'cache-control':'no-store'}});
  try {
    const url=new URL(request.url);
    const status=url.searchParams.get('status');
    if (status && !ENQUIRY_STATUSES.includes(status)) return Response.json({error:'Invalid status'},{status:400});
    const query=status ?
      config.DB.prepare('SELECT id,reference,product_kind,tour_slug,hotel_tier,adults,single_rooms,travel_date,name,contact_email,contact_phone,notes,indicative_total_usd,locale,status,created_at,updated_at FROM enquiries WHERE status=? ORDER BY created_at DESC LIMIT 100').bind(status) :
      config.DB.prepare('SELECT id,reference,product_kind,tour_slug,hotel_tier,adults,single_rooms,travel_date,name,contact_email,contact_phone,notes,indicative_total_usd,locale,status,created_at,updated_at FROM enquiries ORDER BY created_at DESC LIMIT 100');
    const list=await query.all();
    // Read-only consent state; never fails the list if migration 0002 is missing.
    const withConsent=await attachMarketingStatus(config.DB,list.results||[]);
    // Read-only booking state; never fails the list if migration 0003 is missing.
    const withBooking=await attachBookingStatus(config.DB,withConsent.enquiries);
    return Response.json({enquiries:withBooking.enquiries,marketingConsentAvailable:withConsent.available,bookingsAvailable:withBooking.available,bookingEmailConfigured:bookingEmailIsConfigured(config),viewer:verified.email,limit:100},{headers:{'cache-control':'no-store'}});
  } catch {
    return Response.json({error:'Could not load enquiries'}, {status:503,headers:{'cache-control':'no-store'}});
  }
}
