import {env} from 'cloudflare:workers';
import {verifyAccessJwt,accessSettings} from '../../../../../../lib/access-auth.mjs';
import {EnquiryError} from '../../../../../../lib/enquiries.mjs';
import {recordAdminWithdrawal} from '../../../../../../lib/consent-withdrawal.mjs';

const noStore={'cache-control':'no-store'};

// Records a marketing-consent withdrawal (opt_out only) for one enquiry.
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
    if (body.length>1024) return Response.json({error:'Request too large'},{status:413,headers:noStore});
    const {channel}=JSON.parse(body);
    const result=await recordAdminWithdrawal({
      DB:config.DB,
      enquiryId:Number(rawId),
      channel,
      adminEmail:verified.email,
      privacyVersion:config.PRIVACY_NOTICE_VERSION,
    });
    return Response.json({...result,recordedBy:verified.email},{status:result.recorded?201:200,headers:noStore});
  }catch(error){
    if (error instanceof EnquiryError) return Response.json({error:error.message},{status:error.status,headers:noStore});
    return Response.json({error:'Could not record withdrawal'},{status:400,headers:noStore});
  }
}
