import source from '../data/tours.json';
import research from '../data/reference-tours.json';
import experienceData from '../data/experiences.json';

export type Lang = 'tr' | 'en' | 'ru';
export type Tier = 'economic' | 'comfort' | 'high';
export type LocalText = Record<Lang,string>;
export type LocalItems = Record<Lang,string[]>;
export type TierDetails = { perPersonUSD: number; singleSupplementUSD: number; hotels: string[] };
export type Tour = {
  id: string; slug: string; durationDays:number; route:string[]; destination:string;
  image:string; featured:boolean; status:'draft_requires_confirmation'; guideLanguage:string;
  sourceFile:string; title:LocalText; summary:LocalText; highlights:LocalItems;
  days:Array<{ day:number; title:LocalText; text:LocalText }>;
  included:LocalItems; excluded:LocalItems;
  tiers:Record<Tier,TierDetails>; verificationNotes:string[];
};
export type ReferenceTour = {
  id:string; slug:string; durationDays:number; durationHours:number|null;
  route:string[]; destination:string; image:string; featured:boolean;
  category:'package'|'day_tour'|'activity'; status:'research_reference';
  sourceUrl:string; sourceDescription:string;
  title:LocalText; summary:LocalText; highlights:LocalItems;
  verificationNotes:string[];
};
/** The agency's own bookable Cappadocia experiences (balloon, day tours, activities). */
export type Experience = {
  id:string; slug:string; category:'balloon'|'day_tour'|'activity'; status:'bookable'; featured:boolean;
  destination:string; route:string[]; durationDays:number; durationText:LocalText|null;
  image:string; priceFromEUR:number|null;
  title:LocalText; summary:LocalText; highlights:LocalItems; included:LocalItems; availability:LocalText;
};
export type CatalogEntry = Tour | ReferenceTour | Experience;
export const tours = source as Tour[];
export const referenceTours = research as ReferenceTour[];
export const experiences = experienceData as Experience[];
export const catalogItems:CatalogEntry[] = [...experiences, ...tours, ...referenceTours];
export const isResearchTour = (value:CatalogEntry): value is ReferenceTour => value.status==='research_reference';
export const isExperience = (value:CatalogEntry): value is Experience => value.status==='bookable';
export const isPackageTour = (value:CatalogEntry): value is Tour => value.status==='draft_requires_confirmation';
export function eur(amount:number):string { return new Intl.NumberFormat('en-IE', {style:'currency',currency:'EUR',maximumFractionDigits:0}).format(amount); }
export function findCatalogEntry(slug:string):CatalogEntry|undefined {return catalogItems.find(t=>t.slug===slug);}
export const tierOrder:Tier[] = ['economic','comfort','high'];
export const tierLabels: Record<Lang, Record<Tier,string>> = {
  tr: { economic:'Economic', comfort:'Comfort', high:'High' },
  en: { economic:'Economic', comfort:'Comfort', high:'High' },
  ru: { economic:'Эконом', comfort:'Комфорт', high:'Премиум' }
};
export function findTour(slug:string):Tour|undefined { return tours.find(t => t.slug===slug); }
export function minPrice(tour:Tour):number { return Math.min(...tierOrder.map(t=>tour.tiers[t].perPersonUSD)); }
export function money(amount:number):string { return new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:0}).format(amount); }
