'use client';
import Link from 'next/link';
import {useLanguage} from './LanguageProvider';
import {tr} from '../lib/labels';
import {catalogItems} from '../lib/catalog';
import {TourCard} from './TourCard';
import {whatsappUrl} from '../lib/contact.mjs';
export function HomeSections(){const {lang}=useLanguage();const featured=catalogItems.filter(t=>t.featured).slice(0,8);return <main>
 <section className="hero"><div className="hero-visual"/><div className="hero-shade"/><div className="wrap hero-inner"><div className="hero-copy"><div className="hero-eyebrow"><span className="eyebrow-dash"/> {tr(lang,'trip')} · Cappadocia & Türkiye</div><h1>{tr(lang,'heroHeadline')}</h1><p>{tr(lang,'heroSub')}</p><div className="hero-actions"><Link href="/tours" className="btn btn-gold">{tr(lang,'explore')} <span>↗</span></Link><a target="_blank" rel="noopener noreferrer" href={whatsappUrl('Merhaba, Türkiye tur paketleri için bilgi almak istiyorum.')} className="btn btn-ghost">WhatsApp ↗</a></div><p className="hero-foot">Istanbul <span>✦</span> Cappadocia <span>✦</span> Ephesus <span>✦</span> Pamukkale</p></div></div></section>
 <div className="trust-rail"><div className="wrap trust-row"><span>Cappadocia · Türkiye</span><span>Curated journeys</span><span>Custom quotes</span><span>Travel experiences</span></div></div>
 <section className="section-block wrap"><div className="section-title-row"><div><span className="section-eyebrow">01 / COLLECTION</span><h2>{tr(lang,'featured')}</h2><p className="section-lead">{tr(lang,'catalogIntro')}</p></div><Link href="/tours" className="text-link">{tr(lang,'viewRoutes')} <span>↗</span></Link></div><div className="tour-grid">{featured.map(t=><TourCard key={t.id} tour={t}/>)}</div><p className="source-note">{tr(lang,'catalogDisclaimer')}</p></section>
 <section className="split-panel wrap"><div className="split-image"><img src="/assets/turkey.svg" alt="Illustrated landscape of Türkiye" loading="lazy"/></div><div className="split-copy"><span className="section-eyebrow">02 / BESPOKE TRAVEL</span><h2>{tr(lang,'tailor')}</h2><p>{tr(lang,'tailorBody')}</p><a target="_blank" rel="noopener noreferrer" href={whatsappUrl('Merhaba, kendi tarihlerimize uygun özel bir Türkiye turu planlamak istiyoruz.')} className="btn btn-dark">{tr(lang,'requestQuote')} <span>↗</span></a></div></section>
 </main>}
