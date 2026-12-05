'use client';
import Link from 'next/link';
import {useEffect,useState,type FormEvent} from 'react';
import {useRouter} from 'next/navigation';
import {useLanguage} from './LanguageProvider';
import {t,type UiKey} from '../lib/ui-text';
import {experiences,tours,type CatalogEntry} from '../lib/catalog';
import {TourCard} from './TourCard';
import {whatsappUrl} from '../lib/contact.mjs';
import {IconArrowRight,IconBalloon,IconBus,IconCalendar,IconCheck,IconChat,IconCompass,IconShield,IconUsers,IconWallet} from './Icons';

const SLIDES=['/images/site/slide1.webp','/images/site/slide2.webp','/images/site/slide4.webp','/images/site/slide3.webp'];

function Hero(){
 const {lang}=useLanguage();
 const router=useRouter();
 const [active,setActive]=useState(0);
 const [category,setCategory]=useState('all');
 const [date,setDate]=useState('');
 const [guests,setGuests]=useState(2);
 useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const id=window.setInterval(()=>setActive(i=>(i+1)%SLIDES.length),6500);
  return ()=>window.clearInterval(id);
 },[]);
 const submit=(e:FormEvent)=>{
  e.preventDefault();
  const q=new URLSearchParams();
  if(category!=='all')q.set('category',category);
  if(date)q.set('date',date);
  q.set('guests',String(guests));
  router.push('/tours?'+q.toString());
 };
 return <section className="ctb-hero">
  <div className="ctb-hero-slides" aria-hidden="true">
   {SLIDES.map((src,i)=><div key={src} className={i===active?'ctb-hero-slide is-active':'ctb-hero-slide'} style={{backgroundImage:`url('${src}')`}}/>)}
  </div>
  <div className="ctb-hero-shade"/>
  <div className="ctb-wrap ctb-hero-inner">
   <span className="ctb-hero-eyebrow"><IconBalloon size={18}/>{t(lang,'heroEyebrow')}</span>
   <h1>{t(lang,'heroTitle')}</h1>
   <p>{t(lang,'heroSub')}</p>
   <div className="ctb-hero-dots">{SLIDES.map((src,i)=><button key={src} type="button" aria-label={`${i+1}`} className={i===active?'is-active':''} onClick={()=>setActive(i)}/>)}</div>
  </div>
  <div className="ctb-wrap ctb-search-wrap">
   <form className="ctb-search" onSubmit={submit}>
    <label><span><IconCompass size={17}/>{t(lang,'searchWhat')}</span>
     <select value={category} onChange={e=>setCategory(e.target.value)}>
      <option value="all">{t(lang,'searchAll')}</option>
      <option value="balloon">{t(lang,'navBalloon')}</option>
      <option value="day_tour">{t(lang,'navDayTours')}</option>
      <option value="activity">{t(lang,'navActivities')}</option>
      <option value="package">{t(lang,'navPackages')}</option>
     </select></label>
    <label><span><IconCalendar size={17}/>{t(lang,'searchDate')}</span><input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
    <label><span><IconUsers size={17}/>{t(lang,'searchGuests')}</span>
     <select value={guests} onChange={e=>setGuests(Number(e.target.value))}>{[1,2,3,4,5,6,7,8].map(n=><option key={n} value={n}>{n}</option>)}</select></label>
    <button type="submit" className="ctb-btn ctb-btn-primary">{t(lang,'searchButton')}<IconArrowRight size={18}/></button>
   </form>
  </div>
 </section>;
}

function Usps(){
 const {lang}=useLanguage();
 const items:Array<[typeof IconShield,UiKey,UiKey]>=[
  [IconShield,'uspLicensed','uspLicensedText'],
  [IconBus,'uspPickup','uspPickupText'],
  [IconWallet,'uspNoFees','uspNoFeesText'],
  [IconChat,'uspSupport','uspSupportText'],
 ];
 return <section className="ctb-usps ctb-wrap" aria-label="Why us">
  {items.map(([Icon,title,text])=><div className="ctb-usp" key={title} data-reveal><span className="ctb-usp-icon"><Icon size={24}/></span><div><strong>{t(lang,title)}</strong><p>{t(lang,text)}</p></div></div>)}
 </section>;
}

function Rail({title,lead,href,items,tone}:{title:UiKey;lead:UiKey;href:string;items:CatalogEntry[];tone?:'soft'}){
 const {lang}=useLanguage();
 if(items.length===0)return null;
 return <section className={tone==='soft'?'ctb-rail is-soft':'ctb-rail'}>
  <div className="ctb-wrap">
   <div className="ctb-rail-head" data-reveal>
    <div><h2>{t(lang,title)}</h2><p>{t(lang,lead)}</p></div>
    <Link href={href} className="ctb-link-arrow">{t(lang,'seeAll')}<IconArrowRight size={17}/></Link>
   </div>
   <div className="ctb-grid">{items.map(item=><TourCard key={item.id} tour={item}/>)}</div>
  </div>
 </section>;
}

function WhyUs(){
 const {lang}=useLanguage();
 return <section className="ctb-why ctb-wrap">
  <div className="ctb-why-media" data-reveal>
   <img src="/images/site/Cappadocia-Balloon.webp" alt="" loading="lazy" className="ctb-why-main"/>
   <img src="/images/site/slide5.webp" alt="" loading="lazy" className="ctb-why-accent"/>
  </div>
  <div className="ctb-why-copy" data-reveal>
   <span className="ctb-eyebrow">{t(lang,'whyEyebrow')}</span>
   <h2>{t(lang,'whyTitle')}</h2>
   <p>{t(lang,'whyBody')}</p>
   <ul>{(['whyPoint1','whyPoint2','whyPoint3'] as UiKey[]).map(k=><li key={k}><span><IconCheck size={16}/></span>{t(lang,k)}</li>)}</ul>
   <a className="ctb-btn ctb-btn-primary" target="_blank" rel="noopener noreferrer" href={whatsappUrl('Merhaba, Kapadokya seyahatimi planlamak istiyorum.')}>{t(lang,'ctaButton')}<IconArrowRight size={18}/></a>
  </div>
 </section>;
}

export function HomeSections(){
 const balloon=experiences.filter(e=>e.category==='balloon');
 const day=experiences.filter(e=>e.category==='day_tour');
 const activity=experiences.filter(e=>e.category==='activity').slice(0,4);
 return <main className="ctb-home">
  <Hero/>
  <Usps/>
  <Rail title="railBalloonTitle" lead="railBalloonLead" href="/tours?category=balloon" items={balloon}/>
  <Rail title="railDayTitle" lead="railDayLead" href="/tours?category=day_tour" items={day} tone="soft"/>
  <Rail title="railActivityTitle" lead="railActivityLead" href="/tours?category=activity" items={activity}/>
  <WhyUs/>
  <Rail title="railPackageTitle" lead="railPackageLead" href="/tours?category=package" items={tours} tone="soft"/>
 </main>;
}
