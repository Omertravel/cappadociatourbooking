import {env} from 'cloudflare:workers';
import {verifyAccessJwt,accessSettings} from '../../../../../lib/access-auth.mjs';
import {ENQUIRY_STATUSES} from '../../../../../lib/enquiries.mjs';
export async function PATCH(request:Request,{params}:{params:Promise<{id:string}>}){
  const config=env as unknown as Record<string,any>;
  if (!config.DB) return Response.json({error:'Database not configured'}, {status:503});
  const verified=await verifyAccessJwt(request.headers.get('Cf-Access-Jwt-Assertion'),accessSettings(config));
  if (!verified) return Response.json({error:'Administrator access required'}, {status:403});
  try{
    const {id:rawId}=await params;
    const id=Number(rawId);
    if(!Number.isSafeInteger(id)||id<1) return Response.json({error:'Invalid reference'}, {status:400});
    const body=await request.text();
    if(body.length>1024) return Response.json({error:'Request too large'}, {status:413});
    const {status}=JSON.parse(body);
    if (!ENQUIRY_STATUSES.includes(status)) return Response.json({error:'Invalid status'},{status:400});
    const result=await config.DB.prepare('UPDATE enquiries SET status=?, updated_at=? WHERE id=?')
      .bind(status,new Date().toISOString(),id).run();
    if(!result.meta?.changes) return Response.json({error:'Not found'}, {status:404});
    return Response.json({ok:true,status,updatedBy:verified.email},{headers:{'cache-control':'no-store'}});
  }catch{return Response.json({error:'Could not update enquiry'},{status:400});}
}
