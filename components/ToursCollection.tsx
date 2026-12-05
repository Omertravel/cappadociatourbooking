'use client';
import Link from 'next/link';
import {useEffect,useMemo,useState} from 'react';
import {useSearchParams} from 'next/navigation';
import {TourCard} from './TourCard';
import {useLanguage} from './LanguageProvider';
import {t,type UiKey} from '../lib/ui-text';
import {catalogItems,isExperience,isResearchTour,type CatalogEntry} from '../lib/catalog';

const KINDS:Array<[string,UiKey]>=[['all','searchAll'],['balloon','navBalloon'],['day_tour','navDayTours'],['activity','navActivities'],['package','navPackages'],['idea','listIdeas']];
const KIND_VALUES=new Set(KINDS.map(([k])=>k));

function kindOf(item:CatalogEntry):string{
 if(isExperience(item))return item.category;
 if(isResearchTour(item))return 'idea';
 return 'package';
}

export function ToursCollection(){
 const {lang}=useLanguage();
 const [term,setTerm]=useState('');
 const [kind,setKind]=useState('all');
 const [day,setDay]=useState('all');

 const params=useSearchParams();
 const urlKind=params?.get('category')||'all';
 // Follow ?category= from the home search and header links.
 // The page is prerendered without a query, so read the real address after hydration too.
 useEffect(()=>{const c=new URLSearchParams(window.location.search).get('category')||urlKind;setKind(KIND_VALUES.has(c)?c:'all');},[urlKind]);

 const choose=(k:string)=>{
  setKind(k);
  const url=new URL(window.location.href);
  if(k==='all')url.searchParams.delete('category');else url.searchParams.set('category',k);
  window.history.replaceState(null,'',url.pathname+url.search);
 };

 const visible=useMemo(()=>{
  const q=term.trim().toLocaleLowerCase(lang);
  return catalogItems.filter(item=>{
   if(kind!=='all'&&kindOf(item)!==kind)return false;
   if(day!=='all'&&(day==='1'?item.durationDays!==1:item.durationDays<2))return false;
   if(!q)return true;
   return [item.title[lang],item.summary[lang],item.destination,item.route.join(' ')].join(' ').toLocaleLowerCase(lang).includes(q);
  });
 },[kind,day,term,lang]);

 return <main>
  <section className="ctb-page-head"><div className="ctb-wrap">
   <nav className="ctb-breadcrumb" aria-label="Breadcrumb"><Link href="/">{t(lang,'navHome')}</Link><span>/</span><span>{t(lang,'navAllTours')}</span></nav>
   <h1>{t(lang,'listTitle')}</h1>
   <p>{t(lang,'listLead')}</p>
  </div></section>
  <div className="ctb-wrap ctb-listing">
   <div className="ctb-chips" role="tablist">
    {KINDS.map(([k,label])=><button key={k} type="button" role="tab" aria-selected={kind===k} className={kind===k?'ctb-chip is-active':'ctb-chip'} onClick={()=>choose(k)}>{t(lang,label)}</button>)}
   </div>
   <div className="ctb-filters">
    <label>{t(lang,'listSearch')}<input type="search" value={term} onChange={e=>setTerm(e.target.value)} placeholder="Göreme, Ihlara, Pamukkale…"/></label>
    <label>{t(lang,'detailDuration')}<select value={day} onChange={e=>setDay(e.target.value)}>
     <option value="all">{t(lang,'searchAll')}</option>
     <option value="1">1 {t(lang,'day')}</option>
     <option value="2+">2+ {t(lang,'days')}</option>
    </select></label>
    <span className="ctb-results">{visible.length} {t(lang,'listResults')}</span>
   </div>
   <div className="ctb-grid">{visible.map(item=><TourCard key={item.id} tour={item}/>)}</div>
   {visible.length===0&&<p className="ctb-note">{t(lang,'listEmpty')}</p>}
   <p className="ctb-note">{t(lang,'listNote')}</p>
  </div>
 </main>;
}
