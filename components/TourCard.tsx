'use client';
import Link from 'next/link';
import {useLanguage} from './LanguageProvider';
import {tr} from '../lib/labels';
import {money,minPrice,isResearchTour,type CatalogEntry} from '../lib/catalog';
export function TourCard({tour}:{tour:CatalogEntry}) {
 const {lang}=useLanguage();
 const reference=isResearchTour(tour);
 return <article className="tour-card">
 <Link href={'/tour/'+tour.slug} className="card-image-link"><img src={tour.image} alt="" loading="lazy"/><span className="card-image-badge">{!reference||tour.durationHours===null?`${tour.durationDays} ${tr(lang,'days')}`:`${tour.durationHours} ${tr(lang,'hours')}`}</span></Link>
 <div className="card-content"><div className="tiny-kicker">{tour.route.slice(0,4).join(' · ')}</div><h3><Link href={'/tour/'+tour.slug}>{tour.title[lang]}</Link></h3><p>{tour.summary[lang]}</p><div className="card-bottom"><div><span className="tiny-label">{reference?tr(lang,'needsQuote'):tr(lang,'from')}</span><strong className={reference?'quote-label':''}>{reference?tr(lang,'requestQuote'):money(minPrice(tour))}</strong></div><Link href={'/tour/'+tour.slug} className="detail-arrow" aria-label={tr(lang,'seeDetails')}>↗</Link></div></div>
 </article>;
}
