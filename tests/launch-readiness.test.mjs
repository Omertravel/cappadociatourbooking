import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const content=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('read-only Cloudflare deploy is the default',()=>{
 const config=content('cloudflare.config.ts');
 assert.match(config,/process\.env\.CTB_ENABLE_ENQUIRIES === 'true'/);
 assert.match(config,/ENQUIRY_ACTIVE: bindings\.text\(enableEnquiries \? 'true' : 'false'\)/);
 assert.match(config,/TURNSTILE_SECRET: bindings\.secret\(\)/);
 assert.doesNotMatch(config,/sk_test_|rk_live_|sk_live_|-----BEGIN PRIVATE KEY/);
});
test('domain and server-side Cloudflare bindings are declared, without live payment',()=>{
 const config=content('cloudflare.config.ts');
 assert.match(config,/name: 'cappadociatourbooking'/);
 assert.match(config,/DB: bindings\.d1\(\{ name: 'cappadociatourbooking-enquiries' \}\)/);
 assert.match(config,/entrypoint: 'vinext\/server\/fetch-handler'/);
 assert.match(content('app/api/health/route.ts'),/payment: 'disabled'/);
 assert.match(content('app/layout.tsx'),/index:false/);
});
test('separate deployment and safety steps are documented',()=>{
 const doc=content('DEPLOYMENT.md');
 assert.match(doc,/Isimtescil/);
 assert.match(doc,/Turnstile/);
 assert.match(doc,/Access/);
 assert.match(doc,/secret binding/);
 assert.match(doc,/nameserver/i);
});
