'use client';
import Link from 'next/link';
import {useMemo,useState} from 'react';
import {useLanguage} from './LanguageProvider';
import {tr} from '../lib/labels';
import {money,tierOrder,tierLabels,type Tier,type Tour} from '../lib/catalog';
import {calculateIndicativeQuote} from '../lib/pricing.mjs';
import {tourEnquiryMessage,whatsappUrl} from '../lib/contact.mjs';
import {EnquiryForm} from './EnquiryForm';
function BookingWidget({tour}:{tour:Tour}){
 const {lang}=useLanguage();
 const [tier,setTier]=useState<Tier>('comfort');
 const [adults,setAdults]=useState(2);
 const [separateRooms,setSeparateRooms]=useState(false);
 const [date,setDate]=useState('');
 const [name,setName]=useState('');
 const [notes,setNotes]=useState('');
 const selected=tour.tiers[tier];
 const estimate=useMemo(()=>calculateIndicativeQuote(tour,tier,adults,adults===1?1:adults===2?(separateRooms?2:0):null),[tour,tier,adults,separateRooms]);
 const option=tierLabels[lang][tier]+(separateRooms?' · '+tr(lang,'singleExtra'):'');
 const message=tourEnquiryMessage(name,tour.title[lang],date,adults,option,notes);
 return <aside className="booking-panel" id="quote"><div className="booking-head"><span className="section-eyebrow">SELECT YOUR EXPERIENCE</span><h3>{tr(lang,'pricing')}</h3><p>{tr(lang,'priceNote')}</p></div>
  <div className="tier-options" role="group" aria-label="Accommodation class">
   {tierOrder.map(key=><button key={key} type="button" aria-pressed={tier===key} className={tier===key?'tier-option chosen':'tier-option'} onClick={()=>setTier(key)}><span>{tierLabels[lang][key]}</span><strong>{money(tour.tiers[key].perPersonUSD)}</strong></button>)}
  </div>
  <div className="tier-extra"><span>{tr(lang,'singleExtra')}</span><strong>+{money(selected.singleSupplementUSD)}</strong></div>
  <div className="tier-hotels"><small>{tr(lang,'examples')}</small><p>{selected.hotels.slice(0,4).join(', ')} {lang==='tr'?'veya benzeri':'/ similar'}</p></div>
  <div className="booking-form">
   <div className="form-pair"><label>{tr(lang,'date')}<input value={date} onChange={e=>setDate(e.target.value)} type="date"/></label><label>{tr(lang,'adults')}<select value={adults} onChange={e=>setAdults(Number(e.target.value))}>{Array.from({length:8},(_,i)=>i+1).map(n=><option key={n} value={n}>{n}</option>)}</select></label></div>
   {adults===2&&<label className="form-check small-check"><input type="checkbox" checked={separateRooms} onChange={e=>setSeparateRooms(e.target.checked)}/>{lang==='tr'?'İki ayrı tek kişilik oda':lang==='ru'?'Два отдельных одноместных номера':'Two separate single rooms'}</label>}
   <div className="quote-result"><span>{tr(lang,'preview')}</span><strong>{estimate.totalUSD===null?tr(lang,'needsQuote'):money(estimate.totalUSD)}</strong></div>
   {estimate.totalUSD===null&&<p className="quote-footnote">{tr(lang,'info3')}</p>}
   <label>{tr(lang,'name')}<input maxLength={140} value={name} onChange={e=>setName(e.target.value)}/></label>
   <label>{tr(lang,'notes')}<textarea maxLength={500} rows={3} value={notes} onChange={e=>setNotes(e.target.value)}/></label>
   <a href={whatsappUrl(message)} className="btn btn-dark full-btn" target="_blank" rel="noopener noreferrer">{tr(lang,'whatsappQuote')} <span>↗</span></a>
   <p className="quiet-disclaimer">{tr(lang,'whatsappPrivacy')} {tr(lang,'priceNote')}</p>
   <EnquiryForm slug={tour.slug} tier={tier} adults={adults} singleRooms={adults===1?1:adults===2?(separateRooms?2:0):null} travelDate={date}/>
  </div>
 </aside>;
}
export function TourDetail({tour}:{tour:Tour}){const {lang}=useLanguage();return <main>
  <div className="detail-cover" style={{backgroundImage:`linear-gradient(90deg,rgba(12,39,37,.78),rgba(12,39,37,.06)),url('${tour.image}')`}}><div className="wrap detail-cover-inner"><div className="breadcrumb"><Link href="/">{tr(lang,'home')}</Link><span>/</span><Link href="/tours">{tr(lang,'tours')}</Link></div><span className="light-eyebrow">{tour.destination} · {tour.durationDays} {tr(lang,'days')}</span><h1>{tour.title[lang]}</h1><p>{tour.summary[lang]}</p></div></div>
  <div className="wrap detail-grid"><div className="detail-main">
   <div className="info-strip"><div><span>{tr(lang,'duration')}</span><strong>{tour.durationDays} {tr(lang,'days')}</strong></div><div><span>{tr(lang,'route')}</span><strong>{tour.route.slice(0,-1).join(' → ')}</strong></div><div><span>{tr(lang,'guide')}</span><strong>{tour.guideLanguage}</strong></div></div>
   <div className="verification-note"><span className="note-spark">✧</span><span>{tr(lang,'pending')} — {tr(lang,'priceNote')}</span></div>
   <section className="detail-section"><span className="section-eyebrow">THE HIGHLIGHTS</span><h2>{tr(lang,'intro')}</h2><div className="highlight-list">{tour.highlights[lang].map(t=><span key={t}><i>✓</i>{t}</span>)}</div></section>
   <section className="detail-section"><span className="section-eyebrow">DAILY PROGRAM</span><h2>{tr(lang,'itinerary')}</h2><div className="day-timeline">{tour.days.map(day=><div className="day-row" key={day.day}><div className="day-number">{String(day.day).padStart(2,'0')}</div><div><h3>{day.title[lang]}</h3><p>{day.text[lang]}</p></div></div>)}</div></section>
   <section className="detail-section"><span className="section-eyebrow">THE ESSENTIALS</span><h2>{tr(lang,'included')} & {tr(lang,'excluded')}</h2><div className="inclusions-grid"><div><h3>{tr(lang,'included')}</h3><ul>{tour.included[lang].map(v=><li key={v}><span>✓</span>{v}</li>)}</ul></div><div><h3>{tr(lang,'excluded')}</h3><ul>{tour.excluded[lang].map(v=><li key={v}><span>–</span>{v}</li>)}</ul></div></div></section>
  </div><BookingWidget tour={tour}/></div>
 </main>}
