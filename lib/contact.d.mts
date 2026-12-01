export const CONTACT_PHONE_DISPLAY: string;
export const CONTACT_PHONE_E164: string;
export const CONTACT_PHONE_WHATSAPP: string;
export const TARGET_DOMAIN: string;
export function whatsappUrl(message:string):string;
export function tourEnquiryMessage(name:string,tourTitle:string,date:string,guests:number,option?:string,notes?:string):string;
