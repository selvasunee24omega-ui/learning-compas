import test from 'node:test'
import assert from 'node:assert/strict'
import {createAdminService} from '../.inquiry-test/admin-service.js'
function fixture(patch={}){
 const events=[];let executed=0
 const service=createAdminService({verify:async token=>token==='valid'?'staff-a':null,now:()=>100,transaction:async(id,action,target,work)=>work({session:async()=>({staffId:id,active:true,mfaVerified:true,expiresAt:200,roles:['editor'],...patch}),target:async()=>({authorId:'staff-a'}),append:e=>events.push(e),execute:async()=>++executed})})
 return {service,events,count:()=>executed}
}
test('verified staff can execute only granted action',async()=>{
 const f=fixture()
 assert.equal(await f.service('valid','content.edit','draft-a'),1)
 await assert.rejects(f.service('valid','staff.manage','staff-b'))
 await assert.rejects(f.service('invalid','content.edit','draft-a'))
 assert.equal(f.count(),1)
 assert.deepEqual(f.events.map(e=>e.outcome),['allowed','denied'])
})
test('expired, revoked, mismatched and self-review sessions cannot execute',async()=>{
 for(const patch of [{active:false},{mfaVerified:false},{expiresAt:100},{staffId:'other'}]){
 const f=fixture(patch);await assert.rejects(f.service('valid','content.edit','draft-a'));assert.equal(f.count(),0)
 }
 const f=fixture({roles:['reviewer']});await assert.rejects(f.service('valid','content.review','draft-a'));assert.equal(f.count(),0)
})
