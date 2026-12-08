import test from 'node:test'
import assert from 'node:assert/strict'
import {adminDecision} from '../.inquiry-test/admin-audit.js'
const input={staffId:'fixture-staff',active:true,mfaVerified:true,expiresAt:200,now:100,roles:['editor'],action:'content.edit',password:'secret',journal:'private'}
test('audit contains only allowed metadata for grants and denials',()=>{
 const events=[]
 assert.equal(adminDecision(input,e=>events.push(e)),true)
 assert.equal(adminDecision({...input,mfaVerified:false},e=>events.push(e)),false)
 assert.deepEqual(events,[{staffId:'fixture-staff',action:'content.edit',at:100,outcome:'allowed'},{staffId:'fixture-staff',action:'content.edit',at:100,outcome:'denied'}])
 assert.ok(Object.isFrozen(events[0]))
})
test('audit failure prevents successful decision',()=>{
 assert.throws(()=>adminDecision(input,()=>{throw Error('audit unavailable')}))
})
