import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../cappadociatourbooking-preview.html',import.meta.url),'utf8');
const data=JSON.parse(html.match(/<script type="application\/json" id="data">([\s\S]+?)<\/script>/)?.[1]||'null');
const js=html.match(/<script>([\s\S]+?)<\/script><\/body><\/html>/)?.[1];
test('self-contained preview includes 41 entries and contact',()=>{
 assert.equal(data.tours.length,41);
 assert.equal(data.tours.filter(t=>t.status==='research_reference').length,37);
 assert.ok(html.includes('905373678067'));
 assert.ok(html.includes('cappadociatourbooking.com'));
 assert.ok(html.includes('typographic-logo'));
 assert.ok(!html.includes('Road Runner Travel'));
 assert.ok(js);
 new vm.Script(js);
});
test('preview does not fabricate reference prices',()=>{
 const refs=data.tours.filter(t=>t.status==='research_reference');
 assert.ok(refs.every(t=>!('tiers' in t)));
 assert.ok(refs.every(t=>t.verificationNotes.length>=2));
});
