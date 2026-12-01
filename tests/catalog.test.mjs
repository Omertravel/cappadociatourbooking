import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {calculateIndicativeQuote, dateIsValidFuture, sanitizePlainText} from '../lib/pricing.mjs';
const tours = JSON.parse(fs.readFileSync(new URL('../data/tours.json', import.meta.url), 'utf8'));
const expected = {
  'cap-2d-ist': [[625,255],[735,295],[860,355]],
  'eph-pam-2d-ist': [[580,310],[670,385],[780,495]],
  'cap-pam-3d': [[940,455],[1120,540],[1385,700]],
  'turkey-4d': [[1150,540],[1370,680],[1660,920]],
};
test('four unique PDF-source packages',()=>{
  assert.equal(tours.length,4);
  assert.equal(new Set(tours.map(t=>t.slug)).size,4);
  for(const t of tours){
    assert.equal(t.days.length,t.durationDays);
    assert.equal(t.status,'draft_requires_confirmation');
    assert.equal(t.guideLanguage,'English');
    assert.ok(t.sourceFile.endsWith('.pdf'));
    for(const language of ['tr','en','ru']){
      assert.ok(t.title[language]);
      assert.ok(t.summary[language]);
      for(const day of t.days){assert.ok(day.title[language]);assert.ok(day.text[language]);}
    }
    assert.ok(t.verificationNotes.length);
  }
});
test('PDF prices and single supplements match all 12 rows',()=>{
  for(const t of tours){
    for(const [i,tier] of ['economic','comfort','high'].entries()){
      const row=t.tiers[tier];
      assert.deepEqual([row.perPersonUSD,row.singleSupplementUSD],expected[t.id][i]);
    }
  }
});
test('one guest applies single supplement, two share without supplement',()=>{
  assert.equal(calculateIndicativeQuote(tours[0],'economic',1).totalUSD,880);
  assert.equal(calculateIndicativeQuote(tours[0],'economic',2).totalUSD,1250);
  assert.equal(calculateIndicativeQuote(tours[0],'comfort',2,2).totalUSD,2060);
});
test('3 or more guests require rooming quote instead of invented total',()=>{
  const quote=calculateIndicativeQuote(tours[3],'high',3);
  assert.equal(quote.totalUSD,null);
  assert.equal(quote.quoteOnly,true);
});
test('reject malformed pricing inputs',()=>{
  assert.throws(()=>calculateIndicativeQuote(tours[0],'nonexistent',2));
  assert.throws(()=>calculateIndicativeQuote(tours[0],'economic',0));
  assert.throws(()=>calculateIndicativeQuote(tours[0],'economic',9));
  assert.throws(()=>calculateIndicativeQuote(tours[0],'economic',1,0));
  assert.throws(()=>calculateIndicativeQuote(tours[0],'economic',2,3));
});
test('valid dates cannot be in past or impossible',()=>{
  assert.equal(dateIsValidFuture('2027-04-15',new Date('2026-11-27')),true);
  assert.equal(dateIsValidFuture('2026-11-26',new Date('2026-11-27')),false);
  assert.equal(dateIsValidFuture('2027-02-30',new Date('2026-11-27')),false);
  assert.equal(dateIsValidFuture('15/04/2027',new Date('2026-11-27')),false);
});
test('basic text cleanup',()=>{
  assert.equal(sanitizePlainText(' test\n'), 'test');
});
