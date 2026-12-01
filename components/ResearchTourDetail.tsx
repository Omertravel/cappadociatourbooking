'use client';
import Link from 'next/link';
import {useState} from 'react';
import {useLanguage} from './LanguageProvider';
import {tr} from '../lib/labels';
import type {ReferenceTour} from '../lib/catalog';
import {tourEnquiryMessage,whatsappUrl} from '../lib/contact.mjs';
import {EnquiryForm} from './EnquiryForm';
export function ResearchTourDetail({tour}:{tour:ReferenceTour}){
 const {lang}=useLanguage();
 const [date,setDate]=useState('');
 const [guests,setGuests]=useState(2);
 const [name,setName]=useState('');
 const [notes,setNotes]=useState('');
 const msg=tourEnquiryMessage(name,tour.title[lang],date,guests,undefined,notes);
 return <main>
  <div className="detail-cover" style={{backgroundImage:`linear-gradient(90deg,rgba(12,39,37,.86),rgba(12,39,37,.18)),url('${tour.image}')`}}><div className="wrap detail-cover-inner"><div className="breadcrumb"><Link href="/">{tr(lang,'home')}</Link><span>/</span><Link href="/tours">{tr(lang,'tours')}</Link></div><span className="light-eyebrow">{tour.destination} · {tour.durationHours?`${tour.durationHours} ${tr(lang,'hours')}`:`${tour.durationDays} ${tr(lang,'days')}`}</span><h1>{tour.title[lang]}</h1><p>{tour.summary[lang]}</p></div></div>
  <div className="wrap detail-grid"><div className="detail-main">
   <div className="verification-note"><span className="note-spark">✧</span><span>{tr(lang,'referenceNote')}</span></div>
   <section className="detail-section"><span className="section-eyebrow">ROUTE IDEA</span><h2>{tr(lang,'intro')}</h2><div className="highlight-list">{tour.highlights[lang].map((text,i)=><span key={i}><i>✓</i>{text}</span>)}</div></section>
   <section className="detail-section"><span className="section-eyebrow">TRAVEL PLAN</span><h2>{tr(lang,'route')}</h2><div className="route-steps">{tour.route.map((place,i)=><span key={i}>{place}</span>)}</div><p className="source-note">{tr(lang,'referenceIncludesNote')}</p></section>
  </div><aside className="booking-panel"><div className="booking-head"><span className="section-eyebrow">YOUR JOURNEY</span><h3>{tr(lang,'requestQuote')}</h3><p>{tr(lang,'quoteOnlyNote')}</p></div>
   <div className="booking-form"><div className="form-pair"><label>{tr(lang,'date')}<input type="date" value={date} onChange={e=>setDate(e.target.value)} /></label><label>{tr(lang,'adults')}<select value={guests} onChange={e=>setGuests(Number(e.target.value))}>{[1,2,3,4,5,6,7,8,9,10].map(n=><option value={n} key={n}>{n}</option>)}</select></label></div>
    <label>{tr(lang,'name')}<input value={name} onChange={e=>setName(e.target.value)} maxLength={140}/></label>
    <label>{tr(lang,'notes')}<textarea rows={3} value={notes} maxLength={500} onChange={e=>setNotes(e.target.value)} /></label>
    <div className="quote-result"><span>{tr(lang,'preview')}</span><strong className="quote-needed">{tr(lang,'needsQuote')}</strong></div>
    <a href={whatsappUrl(msg)} className="btn btn-dark full-btn" target="_blank" rel="noopener noreferrer">{tr(lang,'whatsappQuote')} <span>↗</span></a>
    <p className="quiet-disclaimer">{tr(lang,'whatsappPrivacy')}</p>
    <EnquiryForm slug={tour.slug} adults={guests} travelDate={date}/>
   </div>
  </aside></div>
 </main>;
}
