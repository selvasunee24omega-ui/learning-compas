import test from 'node:test'
import assert from 'node:assert/strict'
import {createFamilyApi} from '../.inquiry-test/family-api.js'
test('API derives identity and purpose from trusted inputs',async()=>{
 const api=createFamilyApi({verify:async token=>token==='fixture'?{accountId:'parent'}:null,executeAuthorized:async(identity,command,purpose)=>({identity,command,purpose})})
 const scope={familyId:'f',childId:'a',accountId:'attacker'}
 const r=await api('fixture',scope,'write',{recordId:'r',revision:1,payload:{note:'fictional'},accountId:'attacker',purpose:'other'})
 assert.deepEqual(r.identity,{accountId:'parent'});assert.equal(r.purpose,'learning');assert.deepEqual(r.command.scope,{familyId:'f',childId:'a'})
 await assert.rejects(api('bad',scope,'read'));await assert.rejects(api('fixture',scope,'delete',{recordId:'r',revision:0}))
})
test('API propagates trusted transaction denial',async()=>{
 const api=createFamilyApi({verify:async()=>({accountId:'parent'}),executeAuthorized:async()=>{throw Error('Access denied')}})
 await assert.rejects(api('fixture',{familyId:'other',childId:'a'},'read'),/Access denied/)
})
