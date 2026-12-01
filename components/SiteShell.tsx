'use client';
import Link from 'next/link';
import type {ReactNode} from 'react';
import {useLanguage} from './LanguageProvider';
import {tr} from '../lib/labels';
import {CONTACT_PHONE_DISPLAY,CONTACT_PHONE_E164,whatsappUrl,TARGET_DOMAIN} from '../lib/contact.mjs';
export function SiteHeader(){
 const {lang,setLang}=useLanguage();
 return <header className="site-header"><div className="wrap header-row">
   <Link href="/" className="logo-lockup typographic-logo" aria-label="cappadociatourbooking home">
     <span className="brand-name">cappadocia<span>tourbooking</span></span>
   </Link>
   <nav className="desktop-nav" aria-label="Main"><Link href="/">{tr(lang,'home')}</Link><Link href="/tours">{tr(lang,'tours')}</Link><Link href="/partners">{tr(lang,'partners')}</Link></nav>
   <div className="header-actions"><a href={`tel:${CONTACT_PHONE_E164}`} className="contact-number" aria-label={`Call ${CONTACT_PHONE_DISPLAY}`}>{CONTACT_PHONE_DISPLAY}</a><label className="sr-only" htmlFor="language">Language</label><select id="language" className="lang-select" value={lang} onChange={e=>setLang(e.target.value as 'tr'|'en'|'ru')}><option value="tr">TR</option><option value="en">EN</option><option value="ru">RU</option></select><a className="header-cta" target="_blank" rel="noopener noreferrer" href={whatsappUrl('Merhaba, Cappadocia Tour Booking turları hakkında bilgi almak istiyorum.')}>WhatsApp ↗</a></div>
  </div></header>
}
export function SiteFooter(){const {lang}=useLanguage();return <footer className="site-footer"><div className="wrap footer-grid"><div><span className="footer-brand">cappadocia<strong>tourbooking</strong></span><p className="muted-light">{tr(lang,'catalogDisclaimer')}</p></div><div><p className="footer-eyebrow">{TARGET_DOMAIN}</p><p><a href={`tel:${CONTACT_PHONE_E164}`}>{CONTACT_PHONE_DISPLAY}</a> · <a href={whatsappUrl('Merhaba, tur programları hakkında bilgi almak istiyorum.')} target="_blank" rel="noopener noreferrer">WhatsApp</a></p><p>{tr(lang,'copyright')}</p></div></div></footer>}
export function PageScaffold({children}:{children:ReactNode}){return <><SiteHeader/>{children}<SiteFooter/></>}
