import test from 'node:test'
import assert from 'node:assert/strict'
import {localProviderIdentity} from '../.inquiry-test/local-provider-identity.js'
import {createIdentityAdapter} from '../.inquiry-test/family-identity-adapter.js'
test('local provider verification and active account mapping',async()=>{
 const provider=localProviderIdentity('http://127.0.0.1:54321','fixture-public',async(url,opts)=>{
 assert.equal(url,'http://127.0.0.1:54321/auth/v1/user')
 assert.equal(opts.headers.Authorization,'Bearer fixture-token')
 assert.equal(opts.redirect,'error')
 return new Response(JSON.stringify({id:'fixture-user'}))
 })
 const verify=createIdentityAdapter({...provider,findActiveAccount:async(i,s)=>i===provider.issuer&&s==='fixture-user'?'fixture-account':null},provider.issuer)
 assert.deepEqual(await verify('fixture-token'),{accountId:'fixture-account'})
})
test('reject hosted endpoints, rejected tokens, anonymous users and network failures',async()=>{
 assert.throws(()=>localProviderIdentity('https://example.org','fixture'))
 for(const request of [async()=>new Response('',{status:401}),async()=>new Response(JSON.stringify({id:'a',is_anonymous:true})),async()=>{throw Error('offline')} ]){
 const p=localProviderIdentity('http://localhost:54321','fixture',request)
 assert.equal(await p.verifyWithProvider('fixture'),null)
 }
})
