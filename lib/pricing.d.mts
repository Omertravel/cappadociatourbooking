import type {Tour,Tier} from './catalog';
export type IndicativeQuote = {
 perPersonUSD:number;
 singleSupplementUSD:number;
 adults:number;
 singleRooms?:number;
 tier:string;
 totalUSD:number|null;
 quoteOnly:true;
 basis:string;
};
export function calculateIndicativeQuote(tour:Tour,tier:Tier|string,adults:number,singleRooms?:number|null):IndicativeQuote;
export function dateIsValidFuture(dateStr:string,today?:Date):boolean;
export function sanitizePlainText(value:unknown,max?:number):string;
