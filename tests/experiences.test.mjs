import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validateEnquiry} from '../lib/enquiries.mjs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const experiences=read('data/experiences.json');
const tours=read('data/tours.json');
const refs=read('data/reference-tours.json');
const all=[...experiences,...tours,...refs];
const LANGS=['tr','en','ru'];

test('experience catalogue is complete in all three languages',()=>{
 assert.ok(experiences.length>=8);
 for(const e of experiences){
  assert.equal(e.status,'bookable',e.slug);
  assert.ok(['balloon','day_tour','activity'].includes(e.category),e.slug);
  assert.match(e.slug,/^[a-z0-9-]+$/);
  for(const lang of LANGS){
   assert.ok(e.title[lang]?.trim(),`${e.slug} title ${lang}`);
   assert.ok(e.summary[lang]?.trim(),`${e.slug} summary ${lang}`);
   assert.ok(e.availability[lang]?.trim(),`${e.slug} availability ${lang}`);
   assert.ok(Array.isArray(e.highlights[lang])&&e.highlights[lang].length>0,`${e.slug} highlights ${lang}`);
   assert.ok(Array.isArray(e.included[lang]),`${e.slug} included ${lang}`);
  }
  assert.ok(e.priceFromEUR===null||(Number.isFinite(e.priceFromEUR)&&e.priceFromEUR>0),`${e.slug} price`);
 }
 assert.ok(experiences.some(e=>e.category==='balloon'));
});

test('slugs and ids are unique across every catalogue',()=>{
 assert.equal(new Set(all.map(t=>t.slug)).size,all.length);
 assert.equal(new Set(all.map(t=>t.id)).size,all.length);
});

test('every experience photo exists in public/',()=>{
 for(const e of experiences){
  assert.ok(e.image.startsWith('/images/'),e.slug);
  assert.ok(fs.existsSync(new URL('../public'+e.image,import.meta.url)),e.image);
 }
});

test('an experience can be requested without a client-supplied price',()=>{
 const find=slug=>all.find(t=>t.slug===slug);
 const entry=validateEnquiry({slug:experiences[0].slug,adults:2,travelDate:'2027-05-15',name:'Demo Guest',email:'demo@example.org',phone:'',notes:'',locale:'en',website:'',turnstileToken:'test-valid-token',totalUSD:1},find,new Date('2027-01-01T00:00:00.000Z'));
 assert.equal(entry.tourSlug,experiences[0].slug);
 assert.equal(entry.tier,null);
 assert.equal(entry.indicativeTotalUSD,null);
});
