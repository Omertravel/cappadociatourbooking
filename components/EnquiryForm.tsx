'use client';
import {useEffect,useRef,useState} from 'react';
import type {FormEvent} from 'react';
import {useLanguage} from './LanguageProvider';
import type {Tier} from '../lib/catalog';

type Props={slug:string;tier?:Tier;adults:number;singleRooms?:number|null;travelDate:string};
type Options={enabled:boolean;siteKey?:string;privacyUrl?:string};
type TurnstileApi={render:(container:HTMLElement,options:Record<string,unknown>)=>string;remove?:(id:string)=>void};
declare global {interface Window {turnstile?:TurnstileApi;}}
const copy={
 tr:{title:'Teklif talebini kaydet',subtitle:'Ödeme veya kesin rezervasyon değildir. Ekibimiz müsaitliği kontrol edip bilgi verir.',name:'Ad soyad',email:'E-posta (isteğe bağlı)',phone:'Telefon / WhatsApp (isteğe bağlı)',notes:'Ek talepler',consent:'Bu talep için iletişim kurulmasını kabul ediyorum ve',privacy:'kişisel veri bilgilendirmesini okudum.',submit:'Talep kaydet',loading:'Gönderiliyor...',sent:'Talebiniz alındı. Referans: ',required:'Tarih ve kişi sayısını seçin; adınızı ve e-posta veya telefonunuzu girin.',security:'Güvenlik doğrulaması gerekli.',fail:'Talep kaydedilemedi. WhatsApp üzerinden yazabilirsiniz.'},
 en:{title:'Save a quote request',subtitle:'This is not a payment or confirmed booking. Our team will check availability.',name:'Full name',email:'Email (optional)',phone:'Phone / WhatsApp (optional)',notes:'Notes',consent:'I agree to be contacted about this enquiry and have read the',privacy:'privacy notice.',submit:'Submit enquiry',loading:'Sending...',sent:'Your request reference: ',required:'Select a date and guests, then enter your name and email or phone.',security:'Security verification required.',fail:'We could not save the request. Please use WhatsApp.'},
 ru:{title:'Отправить запрос',subtitle:'Это не оплата и не подтверждение бронирования. Менеджер проверит наличие мест.',name:'Имя и фамилия',email:'Эл. почта (необязательно)',phone:'Телефон / WhatsApp (необязательно)',notes:'Пожелания',consent:'Я согласен(на) на связь по заявке и прочитал(а)',privacy:'политику обработки данных.',submit:'Отправить',loading:'Отправка...',sent:'Номер вашего запроса: ',required:'Выберите дату и число гостей, укажите имя и эл. почту или телефон.',security:'Пройдите проверку безопасности.',fail:'Не удалось сохранить запрос. Напишите в WhatsApp.'}
};
export function EnquiryForm({slug,tier,adults,singleRooms,travelDate}:Props){
 const {lang}=useLanguage();const l=copy[lang];
 const [options,setOptions]=useState<Options>({enabled:false});
 const [name,setName]=useState('');const [email,setEmail]=useState('');const [phone,setPhone]=useState('');
 const [notes,setNotes]=useState('');const [consent,setConsent]=useState(false);
 const [token,setToken]=useState('');const [error,setError]=useState('');const [reference,setReference]=useState('');
 const [busy,setBusy]=useState(false);const [bot,setBot]=useState('');const widgetRef=useRef<HTMLDivElement|null>(null);
 useEffect(()=>{
  let active=true;
  fetch('/api/enquiries/availability',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{if(active&&data?.enabled)setOptions(data)}).catch(()=>{});
  return()=>{active=false};
 },[]);
 useEffect(()=>{
  if(!options.enabled||!options.siteKey||!widgetRef.current)return;
  let disposed=false;let widgetId:string|null=null;
  const init=()=>{
   if(disposed||!widgetRef.current||!window.turnstile)return;
   widgetId=window.turnstile.render(widgetRef.current,{sitekey:options.siteKey,callback:(value:string)=>setToken(value),'expired-callback':()=>setToken(''),'error-callback':()=>setToken('')});
  };
  if(window.turnstile)init();
  else{
   const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.onload=init;document.head.appendChild(script);
   return()=>{disposed=true;if(widgetId)window.turnstile?.remove?.(widgetId);script.remove();};
  }
  return()=>{disposed=true;if(widgetId)window.turnstile?.remove?.(widgetId);};
 },[options.enabled,options.siteKey]);
 if(!options.enabled)return null;
 const privacyUrl=options.privacyUrl&&/^(https:\/\/|\/)/.test(options.privacyUrl)?options.privacyUrl:'#';
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setError('');setReference('');
  if(!travelDate||!name.trim()||(!email.trim()&&!phone.trim())){setError(l.required);return;}
  if(!token){setError(l.security);return;}
  setBusy(true);
  try {
   const response=await fetch('/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug,tier,adults,singleRooms,travelDate,name,email,phone,notes,consent,turnstileToken:token,website:bot,locale:lang})});
   const result=await response.json();
   if(!response.ok)throw new Error(typeof result.error==='string'?result.error:l.fail);
   setReference(result.reference);
  }catch(e){setError(e instanceof Error?e.message:l.fail);}finally{setBusy(false);setToken('');}
 }
 return <section className="enquiry-form-section" aria-label={l.title}>
  <h4>{l.title}</h4><p>{l.subtitle}</p>
  {reference?<p className="form-notice success" role="status">{l.sent}<strong>{reference}</strong></p>:<form onSubmit={submit} className="booking-form">
   <label>{l.name}<input required autoComplete="name" maxLength={140} value={name} onChange={e=>setName(e.target.value)} /></label>
   <label>{l.email}<input type="email" autoComplete="email" maxLength={160} value={email} onChange={e=>setEmail(e.target.value)} /></label>
   <label>{l.phone}<input type="tel" autoComplete="tel" maxLength={30} value={phone} onChange={e=>setPhone(e.target.value)} /></label>
   <label>{l.notes}<textarea maxLength={600} rows={3} value={notes} onChange={e=>setNotes(e.target.value)} /></label>
   <div className="sr-only" aria-hidden="true"><label>Website<input value={bot} tabIndex={-1} onChange={e=>setBot(e.target.value)} autoComplete="off" /></label></div>
   <label className="form-check"><input type="checkbox" required checked={consent} onChange={e=>setConsent(e.target.checked)}/><span>{l.consent} <a target="_blank" rel="noopener noreferrer" href={privacyUrl}>{l.privacy}</a></span></label>
   <div ref={widgetRef} className="turnstile-container" aria-label="Security verification"/>
   {error&&<p className="form-notice" role="alert">{error}</p>}
   <button className="btn btn-gold full-btn" type="submit" disabled={busy||!consent||!token}>{busy?l.loading:l.submit}</button>
  </form>}
 </section>;
}
