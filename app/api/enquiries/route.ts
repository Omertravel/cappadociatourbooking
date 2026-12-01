import {env} from 'cloudflare:workers';
import {findCatalogEntry} from '../../../lib/catalog';
import {createEnquiry,EnquiryError,verifyTurnstileToken} from '../../../lib/enquiries.mjs';

export async function POST(request:Request){
  try {
    if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
      return Response.json({error:'JSON required'}, {status:415});
    }
    const declaredLength=Number(request.headers.get('content-length')||0);
    if (declaredLength>12000) return Response.json({error:'Request too large'}, {status:413});
    const raw=await request.text();
    if (raw.length>12000) return Response.json({error:'Request too large'}, {status:413});
    const input=JSON.parse(raw);
    const result=await createEnquiry({
      input,
      config:env,
      getCatalogItem:findCatalogEntry,
      verifyCaptcha:(token:string,secret:string)=>verifyTurnstileToken(token,secret,request.headers.get('CF-Connecting-IP')||undefined),
    });
    return Response.json(result,{status:201,headers:{'cache-control':'no-store'}});
  }catch(error){
    if (error instanceof EnquiryError) return Response.json({error:error.message}, {status:error.status,headers:{'cache-control':'no-store'}});
    return Response.json({error:'Submission could not be processed'}, {status:400,headers:{'cache-control':'no-store'}});
  }
}
