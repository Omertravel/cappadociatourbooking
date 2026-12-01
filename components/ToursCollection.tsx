'use client';
import {useMemo,useState} from 'react';
import {TourCard} from './TourCard';
import {useLanguage} from './LanguageProvider';
import {tr} from '../lib/labels';
import {catalogItems, isResearchTour} from '../lib/catalog';
export function ToursCollection(){
 const {lang}=useLanguage();const [term,setTerm]=useState('');const [day,setDay]=useState('all');const [kind,setKind]=useState('all');
 const visible=useMemo(()=>catalogItems.filter(t=>{
   const tourKind=isResearchTour(t)?t.category:'package';
   return (day==='all'||(day==='1+'?t.durationDays>=1:t.durationDays===Number(day))) && (kind==='all'||tourKind===kind) && [t.title[lang],t.summary[lang],t.destination,t.route.join(' ')].join(' ').toLocaleLowerCase(lang).includes(term.toLocaleLowerCase(lang));
 }),[day,kind,term,lang]);
 return <main className="wrap inner-page"><div className="inner-heading"><span className="section-eyebrow">THE COLLECTION</span><h1>{tr(lang,'allTours')}</h1><p>{tr(lang,'catalogIntro')}</p></div>
 <div className="filters"><label><span>{tr(lang,'filter')}</span><input type="search" value={term} onChange={e=>setTerm(e.target.value)} placeholder="Cappadocia, Pamukkale, Istanbul..."/></label>
 <label><span>{tr(lang,'category')}</span><select value={kind} onChange={e=>setKind(e.target.value)}><option value="all">{tr(lang,'all')}</option><option value="package">{tr(lang,'package')}</option><option value="day_tour">{tr(lang,'dayTour')}</option><option value="activity">{tr(lang,'activity')}</option></select></label>
 <label><span>{tr(lang,'duration')}</span><select value={day} onChange={e=>setDay(e.target.value)}><option value="all">{tr(lang,'all')}</option>{[1,2,3,4,5,6,7,8,10,15].map(d=><option key={d} value={d}>{d} {tr(lang,'days')}</option>)}</select></label><span className="results">{visible.length} {tr(lang,'tours').toLowerCase()}</span></div>
 <div className="tour-grid">{visible.map(t=><TourCard key={t.id} tour={t}/>)}</div>{visible.length===0&&<p className="source-note">{tr(lang,'noResults')}</p>}<p className="source-note">{tr(lang,'catalogDisclaimer')}</p></main>;
}
