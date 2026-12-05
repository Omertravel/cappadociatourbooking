import {env} from 'cloudflare:workers';
import {EnquiryError} from '../../../../lib/enquiries.mjs';
import {recordSelfServiceOptOut} from '../../../../lib/consent-withdrawal.mjs';
import {maskDestination,marketingLinkSecretIsValid,verifyUnsubscribeToken} from '../../../../lib/marketing-links.mjs';

// Public endpoint for signed unsubscribe links.
// GET  ?t=TOKEN   -> describes the link (masked), changes nothing.
// POST {token}    -> records the opt_out (used by the /unsubscribe page).
// POST ?t=TOKEN with body "List-Unsubscribe=One-Click" -> RFC 8058 one-click
//                    unsubscribe sent by mail providers.
// Withdrawals are honoured even when marketing collection is switched off.

const noStore={'cache-control':'no-store','x-robots-tag':'noindex'};
const LOCALES=['tr','en','ru'];

function ready(config:Record<string,any>){
  return Boolean(config.DB)&&marketingLinkSecretIsValid(config.MARKETING_LINK_SECRET);
}

export async function GET(request:Request){
  const config=env as unknown as Record<string,any>;
  if (!ready(config)) return Response.json({valid:false,error:'Unsubscribe is not available'},{status:503,headers:noStore});
  const target=await verifyUnsubscribeToken(config.MARKETING_LINK_SECRET,new URL(request.url).searchParams.get('t'));
  if (!target) return Response.json({valid:false,error:'Invalid link'},{status:400,headers:noStore});
  return Response.json({valid:true,channel:target.channel,destination:maskDestination(target.channel,target.destination)},{headers:noStore});
}

export async function POST(request:Request){
  const config=env as unknown as Record<string,any>;
  if (!ready(config)) return Response.json({error:'Unsubscribe is not available'},{status:503,headers:noStore});
  try{
    const declared=Number(request.headers.get('content-length')||0);
    if (declared>2048) return Response.json({error:'Request too large'},{status:413,headers:noStore});
    const raw=await request.text();
    if (raw.length>2048) return Response.json({error:'Request too large'},{status:413,headers:noStore});

    const type=(request.headers.get('content-type')||'').toLowerCase();
    let token:unknown=null;
    let locale:unknown='tr';
    if (type.includes('application/json')){
      const body=JSON.parse(raw);
      token=body?.token;
      locale=body?.locale;
    } else if (type.includes('application/x-www-form-urlencoded')){
      // RFC 8058: the token is in the URL, the body confirms one-click intent.
      if (new URLSearchParams(raw).get('List-Unsubscribe')!=='One-Click') return Response.json({error:'Invalid request'},{status:400,headers:noStore});
      token=new URL(request.url).searchParams.get('t');
    } else {
      return Response.json({error:'Unsupported content type'},{status:415,headers:noStore});
    }

    const target=await verifyUnsubscribeToken(config.MARKETING_LINK_SECRET,token);
    if (!target) return Response.json({error:'Invalid link'},{status:400,headers:noStore});

    const result=await recordSelfServiceOptOut({
      DB:config.DB,
      channel:target.channel,
      destination:target.destination,
      locale:LOCALES.includes(locale as string)?locale:'tr',
      privacyVersion:config.PRIVACY_NOTICE_VERSION,
    });
    return Response.json({ok:true,channel:target.channel,alreadyWithdrawn:result.alreadyWithdrawn},{headers:noStore});
  }catch(error){
    if (error instanceof EnquiryError) return Response.json({error:error.message},{status:error.status,headers:noStore});
    return Response.json({error:'Invalid request'},{status:400,headers:noStore});
  }
}
