'use client';
import {useCallback,useEffect,useState} from 'react';

type Enquiry={
 id:number; reference:string;product_kind:string;tour_slug:string;hotel_tier:string|null;
 adults:number;single_rooms:number|null;travel_date:string;name:string;contact_email:string|null;
 contact_phone:string|null;notes:string;indicative_total_usd:number|null;locale:string;status:string;
 created_at:string;updated_at:string;
};
const STATUS_LABELS:Record<string,string>={pending_review:'Bekliyor',contacted:'İletişim kuruldu',quoted:'Teklif iletildi',closed:'Kapatıldı'};
const STATUSES=['pending_review','contacted','quoted','closed'];
export function AdminEnquiries(){
 const [items,setItems]=useState<Enquiry[]>([]);
 const [status,setStatus]=useState('all');
 const [error,setError]=useState('');
 const [notice,setNotice]=useState('');
 const [pending,setPending]=useState<number|null>(null);
 const [loading,setLoading]=useState(true);
 const load=useCallback(async()=>{
  setLoading(true);
  try{
   const url='/api/admin/enquiries'+(status==='all'?'':`?status=${encodeURIComponent(status)}`);
   const resp=await fetch(url,{credentials:'same-origin',cache:'no-store'});
   if(!resp.ok) throw new Error(resp.status===403?'Yetkili giriş gerekli. Yönetim panelini Cloudflare Access üzerinden açın.':'Talepler yüklenemedi. Veritabanı ve Access ayarlarını kontrol edin.');
   const data=await resp.json() as {enquiries?:Enquiry[]};setItems(Array.isArray(data.enquiries)?data.enquiries:[]);setError('');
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
 return <main className="wrap inner-page admin-page">
  <div className="inner-heading"><span className="section-eyebrow">OPERATIONS / ADMIN</span><h1>Teklif talepleri</h1><p>Bu panel yalnızca Cloudflare Access ile yetkilendirilmiş ekip üyelerine açıktır. Buradaki kayıtlar <strong>rezervasyon veya ödeme değildir</strong>.</p></div>
  <div className="admin-toolbar"><label>Durum <select value={status} onChange={e=>setStatus(e.target.value)}><option value="all">Tümü</option>{STATUSES.map(s=><option value={s} key={s}>{STATUS_LABELS[s]}</option>)}</select></label><button type="button" onClick={()=>void load()}>Yenile</button></div>
  {error&&<p role="alert" className="form-notice">{error}</p>}
  {notice&&<p role="status" className="form-notice">{notice}</p>}
  {loading?<p>Yükleniyor...</p>:(!error&&items.length===0?<p>Bu filtre için talep bulunamadı.</p>:null)}
  <div className="admin-list">{items.map(item=><article key={item.id} className="admin-enquiry"><div className="admin-meta"><strong>{item.reference}</strong><span>{new Date(item.created_at).toLocaleString('tr-TR')}</span></div><h2>{item.name}</h2><p>{item.tour_slug} · {item.travel_date} · {item.adults} kişi · {item.hotel_tier||'Teklif'}</p><p><strong>İletişim:</strong> {item.contact_email||'—'} {item.contact_phone||''}</p><p><strong>Not:</strong> {item.notes||'—'}</p><p><strong>PDF referans toplam:</strong> {item.indicative_total_usd===null?'Teyit edilecek':`$${item.indicative_total_usd}`}</p><label>İşlem durumu <select aria-label={`${item.reference} durumu`} value={item.status} disabled={pending===item.id} onChange={e=>void changeStatus(item.id,e.target.value)}>{STATUSES.map(s=><option key={s} value={s}>{STATUS_LABELS[s]}</option>)}</select></label></article>)}</div>
  <p className="source-note">Bir seferde en yeni 100 talep gösterilir. Kişisel veriler yalnızca yetkili operasyon kullanıcılarına gösterilmelidir.</p>
 </main>;
}
