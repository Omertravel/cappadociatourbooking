'use client';
import {useLanguage} from './LanguageProvider';
import {tr} from '../lib/labels';
import {whatsappUrl} from '../lib/contact.mjs';
export function PartnerContent(){const {lang}=useLanguage();return <main className="wrap inner-page partner-page"><div><span className="section-eyebrow">B2B · TRAVEL PARTNERS</span><h1>{tr(lang,'partnerTitle')}</h1><p className="large-intro">{tr(lang,'partnerBody')}</p><p className="source-note">{tr(lang,'partnerContactNote')}</p><a target="_blank" rel="noopener noreferrer" className="btn btn-dark" href={whatsappUrl('Merhaba, Cappadocia Tour Booking ile B2B acenta iş birliği ve net fiyatlar hakkında görüşmek istiyorum.')}>{tr(lang,'whatsappQuote')} ↗</a></div><img src="/assets/cappadocia.svg" alt="Cappadocia illustration"/></main>}
