import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {tourEnquiryMessage,whatsappUrl,CONTACT_PHONE_WHATSAPP} from '../lib/contact.mjs';
const data=JSON.parse(readFileSync(new URL('../data/reference-tours.json', import.meta.url),'utf8'));
const pdf=JSON.parse(readFileSync(new URL('../data/tours.json', import.meta.url),'utf8'));
test('reference catalog covers multiple product types without fabricated prices',()=>{
 assert.ok(data.length>=30);
 const all=[...data,...pdf];
 assert.equal(new Set(all.map(t=>t.slug)).size,all.length);
 for(const t of data){
  assert.equal(t.status,'research_reference');
  assert.ok(!('tiers' in t));
  assert.ok(!('perPersonUSD' in t));
  assert.ok(t.sourceUrl.startsWith('https://getturkiyetours.com/'));
  for(const lng of ['tr','en','ru'])assert.ok(t.title[lng] && t.summary[lng] && t.highlights[lng].length);
 }
 for(const type of ['activity','day_tour','package'])assert.ok(data.some(t=>t.category===type));
});
test('business contact and privacy-safe URL encoding',()=>{
 assert.equal(CONTACT_PHONE_WHATSAPP,'905373678067');
 const url=whatsappUrl('Cappadocia & İstanbul');
 assert.ok(url.startsWith('https://wa.me/905373678067?text='));
 assert.ok(decodeURIComponent(url.split('text=')[1]).includes('İstanbul'));
});
test('enquiry prefill communicates that service must be confirmed',()=>{
 const text=tourEnquiryMessage('Ali','Kapadokya', '2027-05-10',2,'Comfort','2 single beds');
 assert.match(text,/Kapadokya/);
 assert.match(text,/2027-05-10/);
 assert.match(text,/Comfort/);
 assert.match(text,/teyit/);
});
