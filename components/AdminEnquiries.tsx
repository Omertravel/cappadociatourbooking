'use client';
import {useCallback,useEffect,useState} from 'react';
import type {ChannelStatus,MarketingStatus} from '../lib/consent-status.mjs';

type Enquiry={
 id:number; reference:string;product_kind:string;tour_slug:string;hotel_tier:string|null;
 adults:number;single_rooms:number|null;travel_date:string;name:string;contact_email:string|null;
 contact_phone:string|null;notes:string;indicative_total_usd:number|null;locale:string;status:string;
 created_at:string;updated_at:string;
 marketing?:MarketingStatus|null;
};
const STATUS_LABELS:Record<string,string>={pending_review:'Bekliyor',contacted:'İletişim kuruldu',quoted:'Teklif iletildi',closed:'Kapatıldı'};
const STATUSES=['pending_review','contacted','quoted','closed'];
const CHANNEL_LABELS={email:'E-posta',sms:'SMS',whatsapp:'WhatsApp'} as const;
const SOURCE_LABELS:Record<string,string>={enquiry_form:'teklif formu',preference_center:'tercih sayfası',iys:'İYS',admin_verified:'yönetici'};
function consentLabel(s:ChannelStatus){
 if(s.state==='no_contact')return '—';
 if(s.state==='none')return 'izin yok';
 const date=s.at?` (${new Date(s.at).toLocaleDateString('tr-TR')})`:'';
 const source=s.source&&s.source!=='enquiry_form'?` · ${SOURCE_LABELS[s.source]||s.source}${s.by?`: ${s.by}`:''}`:'';
 const draft=s.version&&s.version.endsWith('-draft')?' · taslak metin':'';
 return (s.state==='opt_in'?'izin var':'geri çekildi')+date+source+draft;
}
export function AdminEnquiries(){
 const [items,setItems]=useState<Enquiry[]>([]);
 const [status,setStatus]=useState('all');
 const [error,setError]=useState('');
 const [notice,setNotice]=useState('');
 const [pending,setPending]=useState<number|null>(null);
 const [loading,setLoading]=useState(true);
 const [consentAvailable,setConsentAvailable]=useState(true);
 const [withdrawing,setWithdrawing]=useState<string|null>(null);
 const load=useCallback(async()=>{
  setLoading(true);
  try{
   const url='/api/admin/enquiries'+(status==='all'?'':`?status=${encodeURIComponent(status)}`);
   const resp=await fetch(url,{credentials:'same-origin',cache:'no-store'});
   if(!resp.ok) throw new Error(resp.status===403?'Yetkili giriş gerekli. Yönetim panelini Cloudflare Access üzerinden açın.':'Talepler yüklenemedi. Veritabanı ve Access ayarlarını kontrol edin.');
   const data=await resp.json() as {enquiries?:Enquiry[];marketingConsentAvailable?:boolean};setItems(Array.isArray(data.enquiries)?data.enquiries:[]);setConsentAvailable(data.marketingConsentAvailable===true);setError('');
  }catch(e){setItems([]);setError(e instanceof Error?e.message:'Bilinmeyen hata');}
  finally{setLoading(false);}
 },[status]);
 useEffect(()=>{void load();},[load]);
 async function changeStatus(id:number,newStatus:string){
  setPending(id);setNotice('');
  try{
   const resp=await fetch(`/api/admin/enquiries/${id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({status:newStatus})});
   if(!resp.ok)throw new Error('Talep durumu kaydedilemedi.');
   setItems(current=>current.map(item=>item.id===id?{...item,status:newStatus}:item));
   setNotice('Durum güncellendi.');
  }catch(e){setNotice(e instanceof Error?e.message:'Güncelleme başarısız');}finally{setPending(null);}
 }
 async function withdraw(item:Enquiry,channel:keyof typeof CHANNEL_LABELS){
  const label=CHANNEL_LABELS[channel];
  if(!window.confirm(`${item.reference} · ${item.name}

${label} kanalı için pazarlama izninin GERİ ÇEKİLDİĞİ kaydedilecek.
Bu kayıt kalıcıdır, silinemez. Müşteri bu kanaldan kampanya almayacak.

Devam edilsin mi?`))return;
  setWithdrawing(`${item.id}:${channel}`);setNotice('');
  try{
   const resp=await fetch(`/api/admin/enquiries/${item.id}/consent`,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({channel})});
   const data=await resp.json().catch(()=>null) as {recorded?:boolean;alreadyWithdrawn?:boolean}|null;
   if(!resp.ok||!data)throw new Error(resp.status===503?'İzin kayıtları kullanılamıyor (D1 migration 0002 uygulanmamış olabilir).':'Geri çekme kaydedilemedi.');
   setNotice(data.alreadyWithdrawn?`${label} izni zaten geri çekilmiş.`:`${label} izni geri çekildi olarak kaydedildi. İzin İYS'ye yüklendiyse İYS'de de ret kaydı yapılmalıdır.`);
   await load();
  }catch(e){setNotice(e instanceof Error?e.message:'Geri çekme kaydedilemedi.');}finally{setWithdrawing(null);}
 }
 return <main className="wrap inner-page admin-page">
  <div className="inner-heading"><span className="section-eyebrow">OPERATIONS / ADMIN</span><h1>Teklif talepleri</h1><p>Bu panel yalnızca Cloudflare Access ile yetkilendirilmiş ekip üyelerine açıktır. Buradaki kayıtlar <strong>rezervasyon veya ödeme değildir</strong>.</p></div>
  <div className="admin-toolbar"><label>Durum <select value={status} onChange={e=>setStatus(e.target.value)}><option value="all">Tümü</option>{STATUSES.map(s=><option value={s} key={s}>{STATUS_LABELS[s]}</option>)}</select></label><button type="button" onClick={()=>void load()}>Yenile</button></div>
  {error&&<p role="alert" className="form-notice">{error}</p>}
  {notice&&<p role="status" className="form-notice">{notice}</p>}
  {loading?<p>Yükleniyor...</p>:(!error&&items.length===0?<p>Bu filtre için talep bulunamadı.</p>:null)}
  <div className="admin-list">{items.map(item=><article key={item.id} className="admin-enquiry"><div className="admin-meta"><strong>{item.reference}</strong><span>{new Date(item.created_at).toLocaleString('tr-TR')}</span></div><h2>{item.name}</h2><p>{item.tour_slug} · {item.travel_date} · {item.adults} kişi · {item.hotel_tier||'Teklif'}</p><p><strong>İletişim:</strong> {item.contact_email||'—'} {item.contact_phone||''}</p><p><strong>Not:</strong> {item.notes||'—'}</p>{item.marketing&&<p><strong>Pazarlama izni:</strong> {(Object.keys(CHANNEL_LABELS) as Array<keyof typeof CHANNEL_LABELS>).map(c=>`${CHANNEL_LABELS[c]}: ${consentLabel(item.marketing![c])}`).join(' · ')}</p>}{item.marketing&&<div className="admin-consent-actions">{(Object.keys(CHANNEL_LABELS) as Array<keyof typeof CHANNEL_LABELS>).filter(c=>item.marketing![c].state==='opt_in'||item.marketing![c].state==='none').map(c=><button type="button" key={c} disabled={withdrawing!==null} onClick={()=>void withdraw(item,c)}>{withdrawing===`${item.id}:${c}`?'Kaydediliyor...':`${CHANNEL_LABELS[c]} iznini geri çek`}</button>)}</div>}<p><strong>PDF referans toplam:</strong> {item.indicative_total_usd===null?'Teyit edilecek':`$${item.indicative_total_usd}`}</p><label>İşlem durumu <select aria-label={`${item.reference} durumu`} value={item.status} disabled={pending===item.id} onChange={e=>void changeStatus(item.id,e.target.value)}>{STATUSES.map(s=><option key={s} value={s}>{STATUS_LABELS[s]}</option>)}</select></label></article>)}</div>
  {!loading&&!error&&!consentAvailable&&<p className="source-note">Pazarlama izni kayıtları henüz etkin değil (D1 migration 0002 uygulanmadı).</p>}
  <p className="source-note">Bir seferde en yeni 100 talep gösterilir. Kişisel veriler yalnızca yetkili operasyon kullanıcılarına gösterilmelidir. Pazarlama izni durumu bilgi amaçlıdır; kampanya göndermeden önce İYS kaydı ayrıca kontrol edilmelidir.</p>
 </main>;
}
