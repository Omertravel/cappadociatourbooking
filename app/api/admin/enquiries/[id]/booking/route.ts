import {env} from 'cloudflare:workers';
import {verifyAccessJwt,accessSettings} from '../../../../../../lib/access-auth.mjs';
import {EnquiryError} from '../../../../../../lib/enquiries.mjs';
import {confirmBooking} from '../../../../../../lib/booking-confirmation.mjs';
import {findCatalogEntry,type Lang} from '../../../../../../lib/catalog';

const noStore={'cache-control':'no-store'};

const tourTitle=(slug:string,locale:string)=>{
  const entry=findCatalogEntry(slug);
  if (!entry) return undefined;
  return entry.title[(['tr','en','ru'].includes(locale)?locale:'en') as Lang]||entry.title.en;
};

// Confirms a booking and sends the single transactional confirmation e-mail.
// Pressing it again only retries a failed send; it never sends twice.
export async function POST(request:Request,{params}:{params:Promise<{id:string}>}){
  const config=env as unknown as Record<string,any>;
  if (!config.DB) return Response.json({error:'Database not configured'},{status:503,headers:noStore});
  const verified=await verifyAccessJwt(request.headers.get('Cf-Access-Jwt-Assertion'),accessSettings(config));
  if (!verified) return Response.json({error:'Administrator access required'},{status:403,headers:noStore});

  // Cross-site request protection: same-origin JSON only.
  const origin=request.headers.get('origin');
  if (origin && origin!==new URL(request.url).origin) return Response.json({error:'Cross-origin request refused'},{status:403,headers:noStore});
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) return Response.json({error:'JSON required'},{status:415,headers:noStore});

  try{
    const {id:rawId}=await params;
    const body=await request.text();
    if (body.length>256) return Response.json({error:'Request too large'},{status:413,headers:noStore});
    const result=await confirmBooking({
      DB:config.DB,
      mailer:config.BOOKING_EMAIL,
      from:config.BOOKING_EMAIL_FROM,
      replyTo:config.BOOKING_EMAIL_REPLY_TO,
      enquiryId:Number(rawId),
      adminEmail:verified.email,
      getTourTitle:tourTitle,
    });
    return Response.json(result,{status:result.alreadyConfirmed?200:201,headers:noStore});
  }catch(error){
    if (error instanceof EnquiryError) return Response.json({error:error.message},{status:error.status,headers:noStore});
    return Response.json({error:'Could not confirm booking'},{status:500,headers:noStore});
  }
}
