'use client';
import Link from 'next/link';
import {useEffect,useState,type ReactNode} from 'react';
import {useLanguage} from './LanguageProvider';
import {t} from '../lib/ui-text';
import {CONTACT_PHONE_DISPLAY,CONTACT_PHONE_E164,whatsappUrl} from '../lib/contact.mjs';
import {IconClose,IconHome,IconMail,IconMenu,IconPhone,IconPin,IconSearch,IconWhatsApp} from './Icons';
import type {Lang} from '../lib/catalog';

export const CONTACT_EMAIL='info@cappadociatourbooking.com';
const ADDRESS='Yukarı Mahallesi, Yunus Emre Caddesi No: 14/1, Nevşehir, Türkiye';

function NavLinks({onNavigate}:{onNavigate?:()=>void}){
 const {lang}=useLanguage();
 return <>
  <Link href="/" onClick={onNavigate}>{t(lang,'navHome')}</Link>
  <Link href="/tours?category=balloon" onClick={onNavigate}>{t(lang,'navBalloon')}</Link>
  <Link href="/tours?category=day_tour" onClick={onNavigate}>{t(lang,'navDayTours')}</Link>
  <Link href="/tours?category=activity" onClick={onNavigate}>{t(lang,'navActivities')}</Link>
  <Link href="/tours?category=package" onClick={onNavigate}>{t(lang,'navPackages')}</Link>
  <a href="#contact" onClick={onNavigate}>{t(lang,'navContact')}</a>
 </>;
}

function LanguageSelect({id}:{id:string}){
 const {lang,setLang}=useLanguage();
 return <><label className="sr-only" htmlFor={id}>Language</label>
  <select id={id} className="ctb-lang" value={lang} onChange={e=>setLang(e.target.value as Lang)}>
   <option value="tr">TR</option><option value="en">EN</option><option value="ru">RU</option>
  </select></>;
}

export function SiteHeader(){
 const {lang}=useLanguage();
 const [scrolled,setScrolled]=useState(false);
 const [open,setOpen]=useState(false);
 useEffect(()=>{
  const onScroll=()=>setScrolled(window.scrollY>12);
  onScroll();window.addEventListener('scroll',onScroll,{passive:true});
  return ()=>window.removeEventListener('scroll',onScroll);
 },[]);
 useEffect(()=>{document.body.style.overflow=open?'hidden':'';return ()=>{document.body.style.overflow='';};},[open]);
 return <header className={scrolled?'ctb-header is-scrolled':'ctb-header'}>
  <div className="ctb-wrap ctb-header-row">
   <Link href="/" className="ctb-logo" aria-label="Cappadocia Tour Booking"><img src="/images/site/logo-dark.png" alt="Cappadocia Tour Booking" width={150} height={50}/></Link>
   <nav className="ctb-nav" aria-label="Main"><NavLinks/></nav>
   <div className="ctb-header-actions">
    <a href={`tel:${CONTACT_PHONE_E164}`} className="ctb-header-phone"><IconPhone size={17}/><span>{CONTACT_PHONE_DISPLAY}</span></a>
    <LanguageSelect id="language"/>
    <a className="ctb-btn ctb-btn-primary ctb-header-cta" target="_blank" rel="noopener noreferrer" href={whatsappUrl('Merhaba, Cappadocia Tour Booking turları hakkında bilgi almak istiyorum.')}><IconWhatsApp size={18}/><span>WhatsApp</span></a>
    <button type="button" className="ctb-menu-toggle" aria-expanded={open} aria-controls="ctb-drawer" onClick={()=>setOpen(true)}><IconMenu size={22}/><span className="sr-only">{t(lang,'menu')}</span></button>
   </div>
  </div>
  <div id="ctb-drawer" className={open?'ctb-drawer is-open':'ctb-drawer'} aria-hidden={!open}>
   <div className="ctb-drawer-backdrop" onClick={()=>setOpen(false)}/>
   <div className="ctb-drawer-panel" role="dialog" aria-modal="true" aria-label={t(lang,'menu')}>
    <div className="ctb-drawer-head"><img src="/images/site/logo-dark.png" alt="" width={120} height={40}/><button type="button" className="ctb-icon-btn" onClick={()=>setOpen(false)}><IconClose size={22}/><span className="sr-only">{t(lang,'close')}</span></button></div>
    <nav className="ctb-drawer-nav" aria-label="Mobile"><NavLinks onNavigate={()=>setOpen(false)}/></nav>
    <div className="ctb-drawer-foot"><LanguageSelect id="language-mobile"/><a href={`tel:${CONTACT_PHONE_E164}`}><IconPhone size={17}/> {CONTACT_PHONE_DISPLAY}</a></div>
   </div>
  </div>
 </header>;
}

export function SiteFooter(){
 const {lang}=useLanguage();
 const year=new Date().getFullYear();
 return <footer className="ctb-footer" id="contact">
  <div className="ctb-wrap">
   <div className="ctb-footer-cta" data-reveal>
    <div><h2>{t(lang,'ctaTitle')}</h2><p>{t(lang,'ctaBody')}</p></div>
    <a className="ctb-btn ctb-btn-light" target="_blank" rel="noopener noreferrer" href={whatsappUrl('Merhaba, Kapadokya seyahatimi planlamak istiyorum.')}><IconWhatsApp size={19}/>{t(lang,'ctaButton')}</a>
   </div>
   <div className="ctb-footer-grid">
    <div className="ctb-footer-brand"><img src="/images/site/logo-white.png" alt="Cappadocia Tour Booking" width={150} height={50} loading="lazy"/><p>{t(lang,'footerAbout')}</p><p className="ctb-footer-licence">{t(lang,'footerLicence')}</p></div>
    <div><h3>{t(lang,'footerTours')}</h3><ul>
     <li><Link href="/tours?category=balloon">{t(lang,'navBalloon')}</Link></li>
     <li><Link href="/tours?category=day_tour">{t(lang,'navDayTours')}</Link></li>
     <li><Link href="/tours?category=activity">{t(lang,'navActivities')}</Link></li>
     <li><Link href="/tours?category=package">{t(lang,'navPackages')}</Link></li>
    </ul></div>
    <div><h3>{t(lang,'footerCompany')}</h3><ul>
     <li><Link href="/tours">{t(lang,'navAllTours')}</Link></li>
     <li><Link href="/partners">{t(lang,'footerAgencies')}</Link></li>
     <li><Link href="/privacy">{t(lang,'footerPrivacy')}</Link></li>
    </ul></div>
    <div><h3>{t(lang,'footerContact')}</h3><ul className="ctb-footer-contact">
     <li><IconPin size={18}/><span>{ADDRESS}</span></li>
     <li><IconPhone size={18}/><a href={`tel:${CONTACT_PHONE_E164}`}>{CONTACT_PHONE_DISPLAY}</a></li>
     <li><IconMail size={18}/><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></li>
    </ul></div>
   </div>
   <div className="ctb-footer-bottom"><span>© {year} Cappadocia Tour Booking · Cappadocia Deluxe Turizm Ticaret Ltd. Şti.</span><span>{t(lang,'footerRights')}</span></div>
  </div>
 </footer>;
}

/** Bottom action bar on phones (like a native app tab bar). */
function MobileBar(){
 const {lang}=useLanguage();
 return <nav className="ctb-mobile-bar" aria-label="Quick actions">
  <Link href="/"><IconHome size={21}/><span>{t(lang,'mobileHome')}</span></Link>
  <Link href="/tours"><IconSearch size={21}/><span>{t(lang,'mobileTours')}</span></Link>
  <a className="ctb-mobile-wa" target="_blank" rel="noopener noreferrer" href={whatsappUrl('Merhaba, Cappadocia Tour Booking turları hakkında bilgi almak istiyorum.')}><span className="ctb-mobile-wa-icon"><IconWhatsApp size={26}/></span><span>WhatsApp</span></a>
  <a href={`mailto:${CONTACT_EMAIL}`}><IconMail size={21}/><span>{t(lang,'mobileEmail')}</span></a>
  <a href={`tel:${CONTACT_PHONE_E164}`}><IconPhone size={21}/><span>{t(lang,'mobileCall')}</span></a>
 </nav>;
}

/** Adds .is-visible to [data-reveal] elements as they scroll into view. */
function RevealObserver(){
 useEffect(()=>{
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mark=(el:Element)=>el.classList.add('is-visible');
  if(reduce||!('IntersectionObserver' in window)){document.querySelectorAll('[data-reveal]').forEach(mark);return;}
  const io=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){mark(e.target);io.unobserve(e.target);}},{rootMargin:'0px 0px -8% 0px',threshold:.08});
  const scan=()=>document.querySelectorAll('[data-reveal]:not(.is-visible)').forEach(el=>io.observe(el));
  scan();
  const mo=new MutationObserver(scan);mo.observe(document.body,{childList:true,subtree:true});
  return ()=>{io.disconnect();mo.disconnect();};
 },[]);
 return null;
}

export function PageScaffold({children}:{children:ReactNode}){
 return <><SiteHeader/>{children}<SiteFooter/><MobileBar/><RevealObserver/></>;
}
