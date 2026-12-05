'use client';
import Link from 'next/link';
import {useState} from 'react';
import {useLanguage} from './LanguageProvider';
import {t,type UiKey} from '../lib/ui-text';
import {eur,experiences,type Experience} from '../lib/catalog';
import {tourEnquiryMessage,whatsappUrl} from '../lib/contact.mjs';
import {EnquiryForm} from './EnquiryForm';
import {TourCard} from './TourCard';
import {IconCalendar,IconCheck,IconClock,IconPin,IconWhatsApp} from './Icons';

const CATEGORY_LABEL:Record<Experience['category'],UiKey>={balloon:'navBalloon',day_tour:'navDayTours',activity:'navActivities'};

export function ExperienceDetail({tour}:{tour:Experience}){
 const {lang}=useLanguage();
 const [date,setDate]=useState('');
 const [guests,setGuests]=useState(2);
 const [name,setName]=useState('');
 const [notes,setNotes]=useState('');
 const msg=tourEnquiryMessage(name,tour.title[lang],date,guests,undefined,notes);
 const included=tour.included[lang]||[];
 const related=experiences.filter(e=>e.id!==tour.id&&e.category===tour.category).concat(experiences.filter(e=>e.id!==tour.id&&e.category!==tour.category)).slice(0,3);
 const place=tour.route.length>1?tour.route.join(' · '):tour.destination;

 return <main>
  <section className="ctb-detail-hero">
   <div className="ctb-detail-hero-img" style={{backgroundImage:`url('${tour.image}')`}} aria-hidden="true"/>
   <div className="ctb-wrap">
    <nav className="ctb-breadcrumb" aria-label="Breadcrumb"><Link href="/">{t(lang,'navHome')}</Link><span>/</span><Link href={`/tours?category=${tour.category}`}>{t(lang,CATEGORY_LABEL[tour.category])}</Link></nav>
    <h1>{tour.title[lang]}</h1>
    <div className="ctb-detail-tags"><span><IconPin size={15}/>{tour.destination}</span>{tour.durationText&&<span><IconClock size={15}/>{tour.durationText[lang]}</span>}</div>
   </div>
  </section>

  <div className="ctb-wrap ctb-detail-grid">
   <div>
    <div className="ctb-detail-facts">
     <div className="ctb-fact"><span><IconPin size={20}/></span><div><small>{t(lang,'detailLocation')}</small><strong>{place}</strong></div></div>
     <div className="ctb-fact"><span><IconClock size={20}/></span><div><small>{t(lang,'detailDuration')}</small><strong>{tour.durationText?tour.durationText[lang]:'—'}</strong></div></div>
     <div className="ctb-fact"><span><IconCalendar size={20}/></span><div><small>{t(lang,'detailAvailability')}</small><strong>{tour.availability[lang]}</strong></div></div>
    </div>
    <p className="ctb-detail-lead">{tour.summary[lang]}</p>
    <section className="ctb-detail-block" data-reveal>
     <h2>{t(lang,'detailHighlights')}</h2>
     <ul className="ctb-checklist">{tour.highlights[lang].map((text,i)=><li key={i}><span><IconCheck size={14}/></span>{text}</li>)}</ul>
    </section>
    <section className="ctb-detail-block" data-reveal>
     <h2>{t(lang,'detailIncluded')}</h2>
     {included.length>0
      ?<ul className="ctb-checklist">{included.map((text,i)=><li key={i}><span><IconCheck size={14}/></span>{text}</li>)}</ul>
      :<p className="ctb-pending">{t(lang,'detailIncludedPending')}</p>}
    </section>
   </div>

   <aside className="ctb-booking" aria-label={t(lang,'detailAsk')}>
    <div className="ctb-booking-price">
     {tour.priceFromEUR===null
      ?<strong>{t(lang,'priceOnRequest')}</strong>
      :<><small>{t(lang,'from')}</small><strong>{eur(tour.priceFromEUR)}</strong><em>{t(lang,'perPerson')}</em></>}
    </div>
    <div className="ctb-booking-body">
     <div className="ctb-booking-pair">
      <label>{t(lang,'searchDate')}<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
      <label>{t(lang,'searchGuests')}<select value={guests} onChange={e=>setGuests(Number(e.target.value))}>{[1,2,3,4,5,6,7,8].map(n=><option key={n} value={n}>{n}</option>)}</select></label>
     </div>
     <label>{t(lang,'detailName')}<input value={name} maxLength={140} onChange={e=>setName(e.target.value)}/></label>
     <label>{t(lang,'detailNotes')}<textarea rows={3} maxLength={500} value={notes} onChange={e=>setNotes(e.target.value)}/></label>
     <a className="ctb-btn ctb-btn-block ctb-booking-wa" href={whatsappUrl(msg)} target="_blank" rel="noopener noreferrer"><IconWhatsApp size={19}/>{t(lang,'detailWhatsApp')}</a>
     <p className="ctb-booking-note">{t(lang,'detailPriceNote')}</p>
     <EnquiryForm slug={tour.slug} adults={guests} travelDate={date}/>
    </div>
   </aside>
  </div>

  {related.length>0&&<section className="ctb-rail is-soft"><div className="ctb-wrap">
   <div className="ctb-rail-head" data-reveal><div><h2>{t(lang,'related')}</h2></div></div>
   <div className="ctb-grid">{related.map(item=><TourCard key={item.id} tour={item}/>)}</div>
  </div></section>}
 </main>;
}
