'use client';
import Link from 'next/link';
import {useLanguage} from './LanguageProvider';
import {t,type UiKey} from '../lib/ui-text';
import {eur,isExperience,isResearchTour,minPrice,money,type CatalogEntry} from '../lib/catalog';
import {IconArrowRight,IconClock,IconPin} from './Icons';

const EXPERIENCE_BADGE:Record<string,UiKey>={balloon:'badgeBalloon',day_tour:'badgeDayTour',activity:'badgeActivity'};

export function TourCard({tour}:{tour:CatalogEntry}){
 const {lang}=useLanguage();
 const href='/tour/'+tour.slug;

 let badge:UiKey,duration:string,place:string,price:{label:string;value:string}|null;
 if(isExperience(tour)){
  badge=EXPERIENCE_BADGE[tour.category]||'badgeActivity';
  duration=tour.durationText?tour.durationText[lang]:'';
  place=tour.route.length>1?tour.route.slice(0,3).join(' · '):tour.destination;
  price=tour.priceFromEUR===null?null:{label:t(lang,'from'),value:eur(tour.priceFromEUR)};
 }else if(isResearchTour(tour)){
  badge='badgeIdea';
  duration=tour.durationHours?`${tour.durationHours} h`:`${tour.durationDays} ${t(lang,tour.durationDays===1?'day':'days')}`;
  place=tour.route.slice(0,3).join(' · ');
  price=null;
 }else{
  badge='badgePackage';
  duration=`${tour.durationDays} ${t(lang,tour.durationDays===1?'day':'days')}`;
  place=tour.route.slice(0,3).join(' · ');
  price={label:t(lang,'from'),value:money(minPrice(tour))};
 }
 const photo=!tour.image.endsWith('.svg');

 return <article className="ctb-card" data-reveal>
  <Link href={href} className={photo?'ctb-card-media':'ctb-card-media is-illustration'} tabIndex={-1} aria-hidden="true">
   <img src={tour.image} alt="" loading="lazy" decoding="async"/>
   <span className="ctb-card-badge">{t(lang,badge)}</span>
  </Link>
  <div className="ctb-card-body">
   <div className="ctb-card-meta"><span><IconPin size={15}/>{place}</span>{duration&&<span><IconClock size={15}/>{duration}</span>}</div>
   <h3><Link href={href}>{tour.title[lang]}</Link></h3>
   <p>{tour.summary[lang]}</p>
   <div className="ctb-card-foot">
    {price?<div className="ctb-price"><small>{price.label}</small><strong>{price.value}</strong><small>{t(lang,'perPerson')}</small></div>:<div className="ctb-price is-request"><strong>{t(lang,'priceOnRequest')}</strong></div>}
    <Link href={href} className="ctb-card-cta">{t(lang,'viewDetails')}<IconArrowRight size={16}/></Link>
   </div>
  </div>
 </article>;
}
