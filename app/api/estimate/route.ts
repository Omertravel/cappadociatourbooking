import {findTour} from '../../../lib/catalog';
import {calculateIndicativeQuote} from '../../../lib/pricing.mjs';
export async function POST(request:Request){
 try{
  const data=await request.json() as Record<string,unknown>;
  const tour=findTour(String(data.slug||''));
  if(!tour)return Response.json({error:'Unknown tour'}, {status:404});
  if(!['economic','comfort','high'].includes(String(data.tier)))return Response.json({error:'Invalid tier'},{status:400});
  const q=calculateIndicativeQuote(tour,String(data.tier),Number(data.adults),data.singleRooms===undefined?null:Number(data.singleRooms));
  return Response.json({...q,canPay:false,sourceStatus:'draft_requires_confirmation',message:'Reference PDF price only. Final price and availability must be confirmed.'});
 }catch{return Response.json({error:'Invalid quote input'}, {status:400});}
}
