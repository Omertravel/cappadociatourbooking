import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyAccessJwt} from '../lib/access-auth.mjs';
const b64=data=>Buffer.from(data).toString('base64url');
const now=Math.floor(Date.now()/1000);
const keys=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
const publicKey=await crypto.subtle.exportKey('jwk',keys.publicKey);
publicKey.kid='unit-test-key';
const config={teamDomain:'demo.cloudflareaccess.com',audience:'test-audience-value',allowEmails:'owner@example.org',nowSeconds:now,fetcher:async()=>({ok:true,json:async()=>({keys:[publicKey]})})};
async function sign(claims={},header={}){
 const head=b64(JSON.stringify({alg:'RS256',kid:'unit-test-key',...header}));
 const payload=b64(JSON.stringify({iss:'https://demo.cloudflareaccess.com',aud:['test-audience-value'],email:'owner@example.org',sub:'userid',exp:now+600,iat:now,...claims}));
 const bytes=new TextEncoder().encode(`${head}.${payload}`);
 const signature=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',keys.privateKey,bytes);
 return `${head}.${payload}.${b64(new Uint8Array(signature))}`;
}
test('Access JWT verifies RSA signature, allowed email, audience and expiration',async()=>{
 const jwt=await sign();
 assert.deepEqual(await verifyAccessJwt(jwt,config),{email:'owner@example.org',sub:'userid'});
 assert.equal(await verifyAccessJwt(jwt,{...config,allowEmails:'someoneelse@example.org'}),null);
 assert.equal(await verifyAccessJwt(jwt,{...config,audience:'other-audience'}),null);
 assert.equal(await verifyAccessJwt(jwt,{...config,teamDomain:'invalid.example.com'}),null);
});
test('reject forged, expired and modified Access tokens',async()=>{
 assert.equal(await verifyAccessJwt(await sign({exp:now-100}),config),null);
 assert.equal(await verifyAccessJwt(await sign({iss:'https://evil.example.org'}),config),null);
 assert.equal(await verifyAccessJwt(await sign({email:'other@example.org'}),config),null);
 assert.equal(await verifyAccessJwt(await sign({}, {alg:'none'}),config),null);
 const jwt=await sign();
 // Change a full 6-bit character inside the signature. (Replacing the last
 // characters can hit base64 padding bits and leave the bytes unchanged.)
 const [head,payload,signature]=jwt.split('.');
 const i=20;
 const tampered=`${head}.${payload}.${signature.slice(0,i)}${signature[i]==='A'?'B':'A'}${signature.slice(i+1)}`;
 assert.notEqual(tampered,jwt);
 assert.equal(await verifyAccessJwt(tampered,config),null);
 assert.equal(await verifyAccessJwt(null,config),null);
});
