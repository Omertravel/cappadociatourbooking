import {notFound} from 'next/navigation';
import type {Metadata} from 'next';
import {catalogItems,findCatalogEntry,isExperience,isResearchTour} from '../../../lib/catalog';
import {TourDetail} from '../../../components/TourDetail';
import {ResearchTourDetail} from '../../../components/ResearchTourDetail';
import {ExperienceDetail} from '../../../components/ExperienceDetail';
export function generateStaticParams(){return catalogItems.map(t=>({slug:t.slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params;const t=findCatalogEntry(slug);return {title:t?t.title.en+' | Cappadocia Tour Booking':'Tour not found',description:t?.summary.en,robots:{index:false,follow:true}};}
export default async function DetailPage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const tour=findCatalogEntry(slug);if(!tour)notFound();if(isExperience(tour))return <ExperienceDetail tour={tour}/>;return isResearchTour(tour)?<ResearchTourDetail tour={tour}/>:<TourDetail tour={tour}/>}
