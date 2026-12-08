import test from 'node:test'
import assert from 'node:assert/strict'
import {createIdentityAdapter} from '../.inquiry-test/family-identity-adapter.js'
test('only verified issuer and mapped active subject establish identity',async()=>{
 const adapter=createIdentityAdapter({verifyWithProvider:async t=>t==='valid'?{issuer:'fixture',subject:'s'}:t==='wrong'?{issuer:'other',subject:'s'}:t==='unknown'?{issuer:'fixture',subject:'u'}:null,findActiveAccount:async(i,s)=>i==='fixture'&&s==='s'?'internal-account':null},'fixture')
 assert.deepEqual(await adapter('valid'),{accountId:'internal-account'})
 for(const t of ['','wrong','unknown','forged'])assert.equal(await adapter(t),null)
})
